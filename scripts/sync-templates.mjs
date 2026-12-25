#!/usr/bin/env node
/**
 * Sync official Shopee mass-upload .xlsx templates into template-data.js and category-data.js.
 * Usage:
 *   node scripts/sync-templates.mjs --advanced <100017.xlsx> --basic <basic.xlsx>
 */
import { readFile, writeFile } from 'node:fs/promises';
import { resolve, basename } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const JSZip = require(resolve(import.meta.dirname, '..', 'vendor', 'jszip.min.js'));

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--advanced' && argv[i + 1]) args.advanced = argv[++i];
    else if (argv[i] === '--basic' && argv[i + 1]) args.basic = argv[++i];
  }
  return args;
}

function decodeXml(str) {
  return String(str || '')
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

function colToIdx(col) {
  let n = 0;
  for (const ch of col) n = n * 26 + (ch.charCodeAt(0) - 64);
  return n;
}

function idxToCol(index) {
  let n = index;
  let col = '';
  while (n > 0) {
    const rem = (n - 1) % 26;
    col = String.fromCharCode(65 + rem) + col;
    n = Math.floor((n - 1) / 26);
  }
  return col;
}

function parseSharedStrings(xml) {
  const out = [];
  if (!xml) return out;
  const siRe = /<si\b[^>]*>([\s\S]*?)<\/si>/g;
  let m;
  while ((m = siRe.exec(xml)) !== null) {
    let text = '';
    const tRe = /<t\b[^>]*>([\s\S]*?)<\/t>/g;
    let tm;
    while ((tm = tRe.exec(m[1])) !== null) text += decodeXml(tm[1]);
    out.push(text);
  }
  return out;
}

function parseCellsInRow(rowXml, sst) {
  const cells = {};
  const cellRe = /<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g;
  let m;
  while ((m = cellRe.exec(rowXml)) !== null) {
    const attrs = m[1];
    const body = m[2] || '';
    const refM = /\br="([A-Z]+)\d+"/.exec(attrs);
    if (!refM) continue;
    const col = refM[1];
    const typeM = /\bt="([^"]+)"/.exec(attrs);
    const t = typeM ? typeM[1] : '';
    let value = '';
    if (t === 's') {
      const vM = /<v>(\d+)<\/v>/.exec(body);
      if (vM) value = sst[Number(vM[1])] ?? '';
    } else if (t === 'inlineStr') {
      const tRe = /<t\b[^>]*>([\s\S]*?)<\/t>/g;
      let tm;
      while ((tm = tRe.exec(body)) !== null) value += decodeXml(tm[1]);
    } else {
      const vM = /<v>([\s\S]*?)<\/v>/.exec(body);
      if (vM) value = decodeXml(vM[1]);
    }
    cells[col] = value;
  }
  return cells;
}

function parseRows(sheetXml, sst, maxRow = Infinity) {
  const rows = new Map();
  const rowRe = /<row\b([^>]*)>([\s\S]*?)<\/row>/g;
  let m;
  while ((m = rowRe.exec(sheetXml)) !== null) {
    const rM = /\br="(\d+)"/.exec(m[1]);
    if (!rM) continue;
    const rowNum = Number(rM[1]);
    if (rowNum > maxRow) continue;
    rows.set(rowNum, parseCellsInRow(m[2], sst));
  }
  return rows;
}

async function resolveSheets(zip) {
  const wbXml = await zip.file('xl/workbook.xml').async('string');
  const relsXml = await zip.file('xl/_rels/workbook.xml.rels').async('string');
  const relMap = new Map();
  const relRe = /<Relationship\b[^>]*\bId="([^"]+)"[^>]*\bTarget="([^"]+)"[^>]*\/?>/g;
  let rm;
  while ((rm = relRe.exec(relsXml)) !== null) {
    relMap.set(rm[1], 'xl/' + rm[2].replace(/^\/+/, ''));
  }
  // Handle reversed attribute order if present
  const relReAlt = /<Relationship\b[^>]*\bTarget="([^"]+)"[^>]*\bId="([^"]+)"[^>]*\/?>/g;
  while ((rm = relReAlt.exec(relsXml)) !== null) {
    if (!relMap.has(rm[2])) relMap.set(rm[2], 'xl/' + rm[1].replace(/^\/+/, ''));
  }
  const sheets = [];
  const sheetRe = /<sheet\b([^>]*?)\/?>/g;
  let sm;
  while ((sm = sheetRe.exec(wbXml)) !== null) {
    const attrs = sm[1];
    const nameM = /\bname="([^"]+)"/.exec(attrs);
    const idM = /\br:id="([^"]+)"/.exec(attrs);
    if (nameM && idM) {
      sheets.push({ name: decodeXml(nameM[1]), path: relMap.get(idM[1]) });
    }
  }
  return sheets;
}

async function inspectWorkbook(filePath) {
  const raw = await readFile(filePath);
  const zip = await JSZip.loadAsync(raw);
  const sstXml = zip.file('xl/sharedStrings.xml')
    ? await zip.file('xl/sharedStrings.xml').async('string')
    : '';
  const sst = parseSharedStrings(sstXml);
  const sheets = await resolveSheets(zip);

  const uploadSheet = sheets.find(s => s.name === 'Bản đăng tải') || sheets[1];
  const s2Xml = await zip.file(uploadSheet.path).async('string');
  const headerRows = parseRows(s2Xml, sst, 6);
  const row1 = headerRows.get(1) || {};
  const row2 = headerRows.get(2) || {};
  const row3 = headerRows.get(3) || {};

  const columns = {};
  let maxIdx = 0;
  for (const [col, rawKey] of Object.entries(row1)) {
    const idx = colToIdx(col);
    if (idx > maxIdx) maxIdx = idx;
    const key = String(rawKey || '').split('|')[0].trim();
    if (key) columns[key] = col;
  }

  // Parse default column styles from <cols>
  const colStyles = {};
  const colRe = /<col\b([^>]*?)\/?>/g;
  let cm;
  while ((cm = colRe.exec(s2Xml)) !== null) {
    const attrs = cm[1];
    const minM = /\bmin="(\d+)"/.exec(attrs);
    const maxM = /\bmax="(\d+)"/.exec(attrs);
    const styleM = /\bstyle="(\d+)"/.exec(attrs);
    if (minM && maxM && styleM) {
      const mn = Number(minM[1]);
      const mx = Math.min(Number(maxM[1]), maxIdx);
      for (let i = mn; i <= mx; i++) colStyles[idxToCol(i)] = Number(styleM[1]);
    }
  }

  // Extract categories from Phạm vi ngày chuẩn bị hàng
  const catSheet = sheets.find(s => s.name.includes('Phạm vi'));
  const categories = [];
  if (catSheet && zip.file(catSheet.path)) {
    const catXml = await zip.file(catSheet.path).async('string');
    const catRows = parseRows(catXml, sst);
    for (const [rNum, cells] of catRows.entries()) {
      if (rNum < 7) continue;
      const cid = String(cells.B || '').trim();
      const rawName = String(cells.A || '').trim();
      if (!cid || !rawName) continue;
      const name = rawName.startsWith(cid + '-') ? rawName.slice(cid.length + 1) : rawName;
      categories.push({ id: cid, name });
    }
  }

  // Extract size charts from Danh sách Bảng quy đổi kích cỡ
  const chartSheet = sheets.find(s => s.name.includes('kích cỡ'));
  const sizeCharts = [];
  if (chartSheet && zip.file(chartSheet.path)) {
    const chartXml = await zip.file(chartSheet.path).async('string');
    const chartRows = parseRows(chartXml, sst);
    for (const [rNum, cells] of chartRows.entries()) {
      if (rNum < 7) continue;
      const id = Number(cells.A);
      if (!Number.isFinite(id) || id <= 0) continue;
      sizeCharts.push({
        id,
        name: String(cells.B || '').trim(),
        groupLabel: String(cells.C || '').trim(),
      });
    }
  }

  // Extract irrelevant attribute map from HiddenCatProps (if present)
  const irrelevantByKey = {};
  const catPropsSheet = sheets.find(s => s.name === 'HiddenCatProps');
  if (catPropsSheet && zip.file(catPropsSheet.path)) {
    const cpXml = await zip.file(catPropsSheet.path).async('string');
    const cpRows = parseRows(cpXml, sst);
    const colToKey = {};
    for (const [k, c] of Object.entries(columns)) colToKey[c] = k;
    for (const [rNum, cells] of cpRows.entries()) {
      if (rNum < 7) continue;
      const rawCat = String(cells.A || '');
      const cidM = /^(\d+)-/.exec(rawCat);
      if (!cidM) continue;
      const cid = cidM[1];
      for (const [col, status] of Object.entries(cells)) {
        if (col === 'A' || status !== 'IRRELEVANT') continue;
        const key = colToKey[col];
        if (key === 'ps_product_global_attribute.100037' || key === 'ps_product_global_attribute.100134') {
          if (!irrelevantByKey[key]) irrelevantByKey[key] = [];
          irrelevantByKey[key].push(cid);
        }
      }
    }
  }

  const dateMatch = /(\d{4}-\d{2}-\d{2})/.exec(basename(filePath));
  return {
    fileName: basename(filePath),
    date: dateMatch ? dateMatch[1] : '',
    base64: raw.toString('base64'),
    meta: {
      type: String(row2.A || '').trim(),
      hash: String(row2.B || '').trim(),
      categoryId: String(row2.C || '').trim(),
      shopId: String(row2.D || '').trim(),
      date: dateMatch ? dateMatch[1] : '',
      fileName: basename(filePath),
      colCount: maxIdx,
      lastCol: idxToCol(maxIdx),
      columns,
      colStyles,
      headers: {
        origin: row3[columns['ps_product_global_attribute.100037']] || '',
        material: row3[columns['ps_product_global_attribute.100134']] || '',
        brand: row3[columns['ps_brand']] || '',
        reason: row3[columns['et_title_reason']] || '',
      },
      sizeCharts,
      irrelevantByKey,
    },
    categories,
  };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.advanced || !args.basic) {
    console.error('Usage: node scripts/sync-templates.mjs --advanced <100017.xlsx> --basic <basic.xlsx>');
    process.exit(1);
  }

  const repoRoot = resolve(import.meta.dirname, '..');
  const adv = await inspectWorkbook(resolve(args.advanced));
  const bas = await inspectWorkbook(resolve(args.basic));

  if (adv.meta.type !== 'advanced' || adv.meta.categoryId !== '100017') {
    throw new Error(`Expected advanced 100017 template, got type=${adv.meta.type}, cat=${adv.meta.categoryId}`);
  }
  if (bas.meta.type !== 'basic') {
    throw new Error(`Expected basic template, got type=${bas.meta.type}`);
  }

  const advIds = new Set(adv.categories.map(c => c.id));
  const mergedMap = new Map();
  for (const c of bas.categories) {
    mergedMap.set(c.id, { id: c.id, name: c.name, advanced: advIds.has(c.id) });
  }
  for (const c of adv.categories) {
    if (!mergedMap.has(c.id)) {
      mergedMap.set(c.id, { id: c.id, name: c.name, advanced: true });
    }
  }
  const allCategories = [...mergedMap.values()].sort((a, b) => a.name.localeCompare(b.name, 'vi'));
  const allRoots = [...new Set(allCategories.map(c => c.name.split('/')[0]))].sort((a, b) => a.localeCompare(b, 'vi'));
  const advancedRoots = [...new Set(allCategories.filter(c => c.advanced).map(c => c.name.split('/')[0]))].sort((a, b) => a.localeCompare(b, 'vi'));

  const templateJs =
    `/* Official Shopee mass-upload workbooks (${adv.meta.date || 'latest'}), embedded for offline and Docker/Render export. */\n` +
    `window.SHOPEE_TEMPLATES = {\n` +
    `  advanced: ${JSON.stringify(adv.base64)},\n` +
    `  basic: ${JSON.stringify(bas.base64)}\n` +
    `};\n` +
    `window.SHOPEE_TEMPLATE_META = ${JSON.stringify({ advanced: adv.meta, basic: bas.meta })};\n`;

  const categoryJs =
    `/* ${allCategories.length} official Shopee leaf categories (${advIds.size} advanced 100017 Thời Trang Nữ) synced from ${bas.fileName} & ${adv.fileName}. */\n` +
    `window.SHOPEE_CATEGORIES = ${JSON.stringify(allCategories)};\n` +
    `window.SHOPEE_ROOTS = ${JSON.stringify(allRoots)};\n` +
    `window.SHOPEE_ADVANCED_ROOTS = ${JSON.stringify(advancedRoots)};\n`;

  await writeFile(resolve(repoRoot, 'template-data.js'), templateJs, 'utf8');
  await writeFile(resolve(repoRoot, 'category-data.js'), categoryJs, 'utf8');

  console.log('Synced successfully:');
  console.log(`  advanced: ${adv.fileName} | hash=${adv.meta.hash} | cols=${adv.meta.colCount} (A..${adv.meta.lastCol}) | cats=${advIds.size} | origin=${adv.meta.columns['ps_product_global_attribute.100037']} | material=${adv.meta.columns['ps_product_global_attribute.100134']}`);
  console.log(`  basic:    ${bas.fileName} | hash=${bas.meta.hash} | cols=${bas.meta.colCount} (A..${bas.meta.lastCol}) | cats=${allCategories.length}`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
