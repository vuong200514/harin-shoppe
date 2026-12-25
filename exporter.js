/* Harin Shopee spreadsheet export engine (V12). Dynamically reads Shopee template schema, styles, validations and hidden sheets. */
(function (root) {
  'use strict';

  const DESCRIPTION = `📍 LƯU Ý KHI ĐẶT HÀNG

* Màu sắc thực tế có thể chênh lệch nhẹ do ánh sáng, góc chụp và màn hình hiển thị.
* Nếu phân vân về kích cỡ hoặc sản phẩm, đừng ngại nhắn tin để shop tư vấn.
* Shop luôn kiểm tra sản phẩm cẩn thận trước khi gửi đến bạn.

🧺 HƯỚNG DẪN BẢO QUẢN
• Giặt nhẹ bằng tay hoặc cho vào túi giặt nếu giặt máy.
• Không sử dụng chất tẩy mạnh.
• Lộn mặt trái khi giặt và phơi nơi thoáng mát.
• Hạn chế sấy ở nhiệt độ cao để giữ màu và form vải.

🤍 CAM KẾT CỦA SHOP
✓ Sản phẩm đúng hình, đúng mô tả.
✓ Hỗ trợ khách hàng nhanh chóng trước và sau khi nhận hàng.
✓ Luôn lắng nghe mọi góp ý để hoàn thiện chất lượng sản phẩm và dịch vụ.

Cảm ơn bạn đã lựa chọn 𝒉𝒂𝒓𝒊𝒏.𝒔𝒕𝒖𝒅𝒊𝒐𝒔. Hy vọng sản phẩm sẽ khiến bạn hài lòng. Nếu yêu thích, đừng quên dành cho shop một đánh giá 5⭐ để tiếp thêm động lực cho chúng mình nhé!`;

  const PREFIX = '𝙝𝙖𝙧𝙞𝙣.𝙨𝙩𝙪𝙙𝙞𝙤𝙨';
  const SIZE_IDS = { top: 1204838133, bottom: 1504827701 };

  const TEMPLATE_FORMAT_LABELS = {
    advanced: 'Mẫu nâng cao Thời Trang Nữ (100017)',
    basic: 'Mẫu cơ bản toàn ngành (Basic)',
  };

  // Shopee data-validation rules for shipping channels only allow "Bật" / "Tắt".
  const SHIPPING = { AD: 'Tắt', AE: 'Bật', AF: 'Bật', AG: 'Tắt', AH: 'Bật', AI: 'Bật', AJ: 'Bật' };
  const SHIPPING_LABELS = {
    AD: 'Hỏa Tốc',
    AE: 'Nhanh',
    AF: 'Hàng Cồng Kềnh',
    AG: 'Trong Ngày',
    AH: 'Viettel Smartbox',
    AI: 'Tủ nhận hàng SPX',
    AJ: 'Điểm nhận hàng',
  };
  const SHIPPING_CHANNELS = {
    AD: 'channel_id.5000',
    AE: 'channel_id.5001',
    AF: 'channel_id.5004',
    AG: 'channel_id.5012',
    AH: 'channel_id.50039',
    AI: 'channel_id.50052',
    AJ: 'channel_id.50053',
  };

  const ATTR_ORIGIN_KEY = 'ps_product_global_attribute.100037';
  const ATTR_MATERIAL_KEY = 'ps_product_global_attribute.100134';

  const CORE_COLUMNS = {
    ps_category: 'A',
    ps_product_name: 'B',
    ps_product_description: 'C',
    ps_sku_parent_short: 'D',
    et_title_variation_integration_no: 'E',
    et_title_variation_1: 'F',
    et_title_option_for_variation_1: 'G',
    ps_variation_1_option_image: 'H',
    et_title_variation_2: 'I',
    et_title_option_for_variation_2: 'J',
    ps_price: 'K',
    ps_stock: 'L',
    ps_sku_short: 'M',
    ps_new_size_chart: 'N',
    et_title_size_chart: 'O',
    ps_gtin_code: 'P',
    ps_item_cover_image: 'Q',
    ps_item_image_1: 'R',
    ps_item_image_2: 'S',
    ps_item_image_3: 'T',
    ps_item_image_4: 'U',
    ps_item_image_5: 'V',
    ps_item_image_6: 'W',
    ps_item_image_7: 'X',
    ps_item_image_8: 'Y',
    ps_weight: 'Z',
    ps_length: 'AA',
    ps_width: 'AB',
    ps_height: 'AC',
    'channel_id.5000': 'AD',
    'channel_id.5001': 'AE',
    'channel_id.5004': 'AF',
    'channel_id.5012': 'AG',
    'channel_id.50039': 'AH',
    'channel_id.50052': 'AI',
    'channel_id.50053': 'AJ',
    ps_product_pre_order_dts: 'AK',
  };

  const CORE_COL_STYLES = {
    A: 5, B: 6, C: 6, D: 6, E: 6, F: 6, G: 6, H: 6, I: 6, J: 6, K: 6, L: 5, M: 6, N: 5, O: 6, P: 6,
    Q: 6, R: 7, S: 7, T: 7, U: 7, V: 7, W: 7, X: 7, Y: 7,
    Z: 6, AA: 6, AB: 6, AC: 6, AD: 6, AE: 6, AF: 6, AG: 6, AH: 6, AI: 6, AJ: 6, AK: 5,
  };

  // Fallback schemas aligned with official Shopee 2026-12-25 workbooks when buildRows() is invoked without a ZIP.
  const DEFAULT_SCHEMAS = {
    advanced: {
      uploadSheetPath: 'xl/worksheets/sheet2.xml',
      type: 'advanced',
      hash: '5df24608888e24ef5a8a3f586b0f1bc8',
      categoryId: '100017',
      shopId: '482777073',
      date: '2026-12-25',
      colCount: 115,
      lastCol: 'DK',
      columns: {
        ...CORE_COLUMNS,
        ps_brand: 'AL',
        'ps_product_global_attribute.100022': 'AN',
        [ATTR_ORIGIN_KEY]: 'AO',
        'ps_product_global_attribute.100095': 'AP',
        [ATTR_MATERIAL_KEY]: 'AQ',
        et_title_reason: 'DK',
      },
      colStyles: { ...CORE_COL_STYLES, AL: 5, AO: 6, AQ: 6, DK: 8 },
      headers: { origin: 'Xuất xứ', material: 'Chất liệu', brand: 'Thương hiệu', reason: 'Lý do thất bại' },
      sizeChartIds: { ...SIZE_IDS },
      irrelevantByKey: { [ATTR_MATERIAL_KEY]: ['100410', '100412', '100413'] },
    },
    basic: {
      uploadSheetPath: 'xl/worksheets/sheet2.xml',
      type: 'basic',
      hash: 'ae50e365e331d47c98e394f5357ccecc',
      categoryId: '0',
      shopId: '482777073',
      date: '2026-12-25',
      colCount: 38,
      lastCol: 'AL',
      columns: {
        ...CORE_COLUMNS,
        et_title_reason: 'AL',
      },
      colStyles: { ...CORE_COL_STYLES, AL: 8 },
      headers: { origin: '', material: '', brand: '', reason: 'Lý do thất bại' },
      sizeChartIds: { ...SIZE_IDS },
      irrelevantByKey: {},
    },
  };

  function stripAccents(value) {
    return String(value || '')
      .toLocaleLowerCase('vi')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/\s+/g, ' ')
      .trim();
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

  function escapeXml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;')
      .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');
  }

  function colsToIndex(col) {
    let n = 0;
    for (const c of col) n = n * 26 + (c.charCodeAt(0) - 64);
    return n;
  }

  function indexToCol(index) {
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
    const wbFile = zip.file('xl/workbook.xml');
    const relsFile = zip.file('xl/_rels/workbook.xml.rels');
    if (!wbFile || !relsFile) return [];
    const wbXml = await wbFile.async('string');
    const relsXml = await relsFile.async('string');
    const relMap = new Map();
    const relRe = /<Relationship\b([^>]*?)\/?>/g;
    let rm;
    while ((rm = relRe.exec(relsXml)) !== null) {
      const attrs = rm[1];
      const idM = /\bId="([^"]+)"/.exec(attrs);
      const targetM = /\bTarget="([^"]+)"/.exec(attrs);
      if (idM && targetM) {
        const target = targetM[1].replace(/^\/+/, '');
        relMap.set(idM[1], target.startsWith('xl/') ? target : 'xl/' + target);
      }
    }
    const sheets = [];
    const sheetRe = /<sheet\b([^>]*?)\/?>/g;
    let sm;
    while ((sm = sheetRe.exec(wbXml)) !== null) {
      const attrs = sm[1];
      const nameM = /\bname="([^"]+)"/.exec(attrs);
      const idM = /\br:id="([^"]+)"/.exec(attrs);
      if (nameM && idM && relMap.has(idM[1])) {
        sheets.push({ name: decodeXml(nameM[1]), path: relMap.get(idM[1]) });
      }
    }
    return sheets;
  }

  function resolveSizeChartIds(sizeCharts) {
    const ids = { ...SIZE_IDS };
    if (!Array.isArray(sizeCharts) || !sizeCharts.length) return ids;
    for (const item of sizeCharts) {
      const id = Number(item.id);
      if (!Number.isFinite(id) || id <= 0) continue;
      const hint = stripAccents(`${item.groupLabel || ''} ${item.name || ''}`);
      if (/quan|vay|dam/.test(hint)) ids.bottom = id;
      else if (/\bao\b/.test(hint)) ids.top = id;
    }
    return ids;
  }

  function getDefaultSchema(format = 'advanced') {
    const mode = format === 'basic' ? 'basic' : 'advanced';
    const meta = root.SHOPEE_TEMPLATE_META && root.SHOPEE_TEMPLATE_META[mode];
    if (meta && meta.columns && meta.colCount) {
      return {
        uploadSheetPath: 'xl/worksheets/sheet2.xml',
        ...meta,
        sizeChartIds: resolveSizeChartIds(meta.sizeCharts),
      };
    }
    return DEFAULT_SCHEMAS[mode];
  }

  async function parseTemplateSchema(zip) {
    const sstFile = zip.file('xl/sharedStrings.xml');
    const sst = parseSharedStrings(sstFile ? await sstFile.async('string') : '');
    const sheets = await resolveSheets(zip);
    const uploadSheet =
      sheets.find(s => stripAccents(s.name) === 'ban dang tai') ||
      sheets[1] ||
      { name: 'Bản đăng tải', path: 'xl/worksheets/sheet2.xml' };
    const uploadFile = zip.file(uploadSheet.path);
    if (!uploadFile) throw new Error('Không tìm thấy sheet Bản đăng tải trong file mẫu Shopee.');
    const s2Xml = await uploadFile.async('string');
    if (!s2Xml.includes('</sheetData>')) throw new Error('Mẫu Shopee không có thẻ sheetData hợp lệ.');

    const headerRows = parseRows(s2Xml, sst, 6);
    const row1 = headerRows.get(1) || {};
    const row2 = headerRows.get(2) || {};
    const row3 = headerRows.get(3) || {};

    const columns = {};
    let colCount = 0;
    for (const [col, rawKey] of Object.entries(row1)) {
      const idx = colsToIndex(col);
      if (idx > colCount) colCount = idx;
      const key = String(rawKey || '').split('|')[0].trim();
      if (key) columns[key] = col;
    }

    const requiredKeys = ['ps_category', 'ps_product_name', 'ps_price', 'ps_stock'];
    const missingKeys = requiredKeys.filter(k => !columns[k]);
    if (missingKeys.length) {
      throw new Error(`File không phải biểu mẫu Shopee Mass Upload hợp lệ (thiếu khóa: ${missingKeys.join(', ')}).`);
    }

    const lastCol = indexToCol(colCount);
    const rawType = stripAccents(row2.A || '');
    const type = rawType === 'basic' ? 'basic' : rawType === 'advanced' ? 'advanced' : (columns.ps_brand ? 'advanced' : 'basic');

    // Parse native unlocked cell styles from <cols> so exported rows keep Shopee's cell formatting.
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
        const mx = Math.min(Number(maxM[1]), colCount);
        for (let i = mn; i <= mx; i++) colStyles[indexToCol(i)] = Number(styleM[1]);
      }
    }

    // Parse saved size charts from "Danh sách Bảng quy đổi kích cỡ".
    const sizeCharts = [];
    const chartSheet = sheets.find(s => stripAccents(s.name).includes('kich co'));
    if (chartSheet && zip.file(chartSheet.path)) {
      const chartRows = parseRows(await zip.file(chartSheet.path).async('string'), sst);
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

    // Parse irrelevant attribute flags per category from HiddenCatProps (when present).
    const irrelevantByKey = {};
    const catPropsSheet = sheets.find(s => s.name === 'HiddenCatProps');
    if (catPropsSheet && zip.file(catPropsSheet.path)) {
      const cpRows = parseRows(await zip.file(catPropsSheet.path).async('string'), sst);
      const colToKey = {};
      for (const [k, c] of Object.entries(columns)) colToKey[c] = k;
      for (const [rNum, cells] of cpRows.entries()) {
        if (rNum < 7) continue;
        const cidM = /^(\d+)-/.exec(String(cells.A || ''));
        if (!cidM) continue;
        const cid = cidM[1];
        for (const [col, status] of Object.entries(cells)) {
          if (col === 'A' || status !== 'IRRELEVANT') continue;
          const key = colToKey[col];
          if (!key) continue;
          if (!irrelevantByKey[key]) irrelevantByKey[key] = [];
          irrelevantByKey[key].push(cid);
        }
      }
    }

    // Parse allowed leaf categories from "Phạm vi ngày chuẩn bị hàng".
    const categories = [];
    const catSheet = sheets.find(s => stripAccents(s.name).includes('pham vi'));
    if (catSheet && zip.file(catSheet.path)) {
      const catRows = parseRows(await zip.file(catSheet.path).async('string'), sst);
      for (const [rNum, cells] of catRows.entries()) {
        if (rNum < 7) continue;
        const cid = String(cells.B || '').trim();
        const rawName = String(cells.A || '').trim();
        if (!cid || !rawName) continue;
        const name = rawName.startsWith(cid + '-') ? rawName.slice(cid.length + 1) : rawName;
        categories.push({ id: cid, name, advanced: type === 'advanced' });
      }
    }

    return {
      uploadSheetPath: uploadSheet.path,
      type,
      hash: String(row2.B || '').trim(),
      categoryId: String(row2.C || '').trim(),
      shopId: String(row2.D || '').trim(),
      colCount,
      lastCol,
      columns,
      colStyles,
      headers: {
        origin: row3[columns[ATTR_ORIGIN_KEY]] || '',
        material: row3[columns[ATTR_MATERIAL_KEY]] || '',
        brand: row3[columns.ps_brand] || '',
        reason: row3[columns.et_title_reason] || '',
      },
      sizeCharts,
      sizeChartIds: resolveSizeChartIds(sizeCharts),
      irrelevantByKey,
      categories,
    };
  }

  async function inspectTemplate(templateInput) {
    if (!root.JSZip) throw new Error('Thiếu JSZip, không thể đọc mẫu Shopee.');
    const zip = typeof templateInput === 'string'
      ? await root.JSZip.loadAsync(templateInput, { base64: true })
      : await root.JSZip.loadAsync(templateInput);
    return parseTemplateSchema(zip);
  }

  function isAttrIrrelevant(schema, attrKey, categoryId) {
    const list = schema && schema.irrelevantByKey && schema.irrelevantByKey[attrKey];
    if (!list) return false;
    const id = String(categoryId || '');
    return Array.isArray(list) ? list.includes(id) : list instanceof Set ? list.has(id) : false;
  }

  // Resolve from the category at EXPORT TIME. Never trust a previously stored chartGroup/chartId:
  // old web versions could persist "top" while the seller later selected skirts (100102).
  function sizeChartForCategory(categoryId, sizeChartIds, categoryList) {
    const id = String(categoryId || '');
    const pool = Array.isArray(categoryList) && categoryList.length ? categoryList : (root.SHOPEE_CATEGORIES || []);
    const c = pool.find(row => String(row.id) === id);
    if (!c || !String(c.name || '').startsWith('Thời Trang Nữ/')) return null;
    const sections = c.name.split('/').slice(1).map(stripAccents);
    const parent = sections[0] || '';
    const leaf = sections[sections.length - 1] || '';
    let group = null;
    // Known shirt/jacket groups use the saved "Áo" chart.
    if (['ao', 'ao khoac', 'ao len', 'hoodie va ao ni'].includes(parent)) group = 'top';
    // Known pants/skirts/dresses groups use "Quần/Váy".
    if (['quan', 'quan jeans', 'quan dui', 'vay', 'vay cuoi', 'dam'].includes(parent)) group = 'bottom';
    // Subgroups which unambiguously identify an apparel type.
    if (parent === 'do truyen thong') {
      if (/quan|chan vay|dam/.test(leaf)) group = 'bottom';
      else if (leaf === 'ao') group = 'top';
    }
    if (parent === 'do bau') {
      if (/quan|vay|dam/.test(leaf)) group = 'bottom';
      else if (/ao bau|ao nguc/.test(leaf)) group = 'top';
    }
    if (parent === 'do ngu') {
      if (leaf === 'vay ngu') group = 'bottom';
      else if (/^ao /.test(leaf)) group = 'top';
    }
    // No guessed chart for ambiguous categories such as fabric, accessories or bundles.
    if (!group) return null;
    const ids = sizeChartIds || SIZE_IDS;
    return {
      group,
      id: ids[group] || SIZE_IDS[group],
      label: group === 'top' ? 'Áo' : 'Quần/Váy',
      category: c.name,
    };
  }

  function normalizeShipping(input = {}) {
    const out = {};
    for (const col of Object.keys(SHIPPING)) {
      const raw = Object.prototype.hasOwnProperty.call(input, col) ? input[col] : SHIPPING[col];
      if (raw === 'Bật' || raw === 'Mở' || raw === true) out[col] = 'Bật';
      else if (raw === 'Tắt' || raw === false) out[col] = 'Tắt';
      else throw new Error(`Vận chuyển ${SHIPPING_LABELS[col]} (${col}) phải là Bật/Tắt; nhận được: ${raw}`);
    }
    return out;
  }

  // Heuristics only: surface a warning, never silently change the seller's chosen category.
  const CATEGORY_HINTS = [
    { re: /\bao thun\b|\bt-?shirt\b/, id: '100352', label: 'Áo › Áo thun' },
    { re: /\bao so mi\b/, id: '100353', label: 'Áo › Áo sơ mi' },
    { re: /\bao polo\b/, id: '100354', label: 'Áo › Áo polo' },
    { re: /\bao hai day\b|\bao ba lo\b/, id: '100350', label: 'Áo › Áo hai dây và ba lỗ' },
    { re: /\bao blazer\b/, id: '100369', label: 'Áo khoác › Áo blazer' },
    { re: /\bhoodie\b/, id: '100374', label: 'Hoodie và Áo nỉ › Áo hoodies' },
    { re: /\bquan jeans\b|\bquan jean\b/, id: '100103', label: 'Quần jeans' },
    { re: /\bquan legging\b/, id: '100357', label: 'Quần › Quần legging' },
    { re: /\bquan dui\b|\bquan short\b/, id: '100360', label: 'Quần đùi › Quần đùi' },
    { re: /\bvay cuoi\b/, id: '100105', label: 'Váy cưới' },
    { re: /\bao len\b/, id: '100108', label: 'Áo len' },
    { re: /\bao khoac\b/, prefix: 'Thời Trang Nữ/Áo khoác/', label: 'Áo khoác' },
    { re: /\bchan vay\b|\bvay ngan\b|\bvay dai\b/, id: '100102', label: 'Váy' },
    { re: /\bdam\b/, id: '100104', label: 'Đầm' },
  ];

  function categoryWarning(p, category) {
    if (!category || !String(category.name || '').startsWith('Thời Trang Nữ/')) return null;
    const name = stripAccents(p.name);
    const hint = CATEGORY_HINTS.find(h => h.re.test(name));
    if (!hint) return null;
    if (hint.id && String(category.id) === hint.id) return null;
    if (hint.prefix && String(category.name).startsWith(hint.prefix)) return null;
    return `Tên sản phẩm có vẻ thuộc “${hint.label}”, nhưng đang chọn “${category.name.replaceAll('/', ' › ')}” (ID ${category.id}). Hãy kiểm tra lại ngành hàng.`;
  }

  function numeric(value) {
    return Number(value);
  }

  function cell(col, row, value, colStyles) {
    if (value === undefined || value === null || value === '') return '';
    const pos = col + row;
    const styleId = colStyles && Number.isInteger(colStyles[col]) ? colStyles[col] : 6;
    if (typeof value === 'number' && Number.isFinite(value)) {
      return `<c r="${pos}" s="${styleId}"><v>${value}</v></c>`;
    }
    return `<c r="${pos}" s="${styleId}" t="inlineStr"><is><t xml:space="preserve">${escapeXml(value)}</t></is></c>`;
  }

  function fullTitle(name) {
    const stripped = String(name || '').trim().replace(/^𝙝𝙖𝙧𝙞𝙣\.𝙨𝙩𝙪𝙙𝙞𝙤𝙨\s*/u, '');
    return PREFIX + ' ' + stripped;
  }

  function normalizeSizes(sizes) {
    const arr = String(sizes || '').split(/[,;\n]+/).map(x => x.trim()).filter(Boolean);
    return [...new Set(arr)].slice(0, 30);
  }

  // A comma/semicolon/newline separates multiple seller-defined colors. Preserve spelling and accents.
  function normalizeColors(input) {
    const parts = Array.isArray(input) ? input : String(input || '').split(/[,;\n\r]+/);
    const output = [];
    const keys = new Set();
    for (const raw of parts) {
      const color = String(raw || '').replace(/\s+/g, ' ').trim();
      const key = stripAccents(color);
      if (color && !keys.has(key)) {
        output.push(color);
        keys.add(key);
      }
    }
    return output;
  }

  function variationsFor(p) {
    const sizes = p.hasSizes ? normalizeSizes(p.sizes) : [''];
    const colors = normalizeColors(p.colors);
    const variants = [];
    for (const size of sizes) {
      for (const color of (colors.length ? colors : [''])) {
        variants.push({ size, color });
      }
    }
    return variants;
  }

  function getImageUrls(p) {
    return (p.images || [])
      .map(img => (typeof img === 'string' ? img : img.url))
      .filter(url => /^https:\/\//i.test(String(url || '').trim()))
      .slice(0, 9);
  }

  function buildRows(products, options = {}) {
    const format = (options.schema && options.schema.type) || options.format || 'advanced';
    const schema = options.schema || getDefaultSchema(format);
    const cols = schema.columns || DEFAULT_SCHEMAS.advanced.columns;
    const colStyles = schema.colStyles || DEFAULT_SCHEMAS.advanced.colStyles;
    const colCount = schema.colCount || Object.keys(cols).length || 115;
    const shipping = normalizeShipping(options.shipping || {});
    const categoryPool = schema.categories && schema.categories.length ? schema.categories : (root.SHOPEE_CATEGORIES || []);

    const setByKey = (target, key, val) => {
      const col = cols[key];
      if (!col || val === undefined || val === null || val === '') return;
      target[col] = val;
    };

    let rowNo = 7;
    const out = [];
    for (let index = 0; index < products.length; index++) {
      const p = products[index];
      const variants = variationsFor(p);
      const urls = getImageUrls(p);
      const baseSku = (p.sku || `HARIN-${String(index + 1).padStart(4, '0')}`).trim().replace(/\s/g, '-');
      const groupId = baseSku;
      const colors = normalizeColors(p.colors);
      const withColors = colors.length > 0;
      const chartMode = p.chartMode || 'saved';
      const chart = chartMode === 'saved' ? sizeChartForCategory(p.category, schema.sizeChartIds, categoryPool) : null;
      const originVal = String(p.origin || '').trim();
      const materialVal = String(p.material || '').trim();

      for (let v = 0; v < variants.length; v++) {
        const { size, color } = variants[v];
        const colorIdx = withColors ? colors.indexOf(color) + 1 : 0;
        const sku = p.hasSizes && withColors
          ? `${baseSku}-${size.replace(/\s/g, '-')}-C${colorIdx}`
          : p.hasSizes
            ? `${baseSku}-${size.replace(/\s/g, '-')}`
            : withColors
              ? `${baseSku}-C${colorIdx}`
              : baseSku;

        const data = {};
        setByKey(data, 'ps_category', numeric(p.category));
        setByKey(data, 'ps_product_name', fullTitle(p.name));
        setByKey(data, 'ps_product_description', DESCRIPTION);
        setByKey(data, 'ps_sku_parent_short', baseSku);
        if (p.hasSizes || withColors) setByKey(data, 'et_title_variation_integration_no', groupId);
        if (p.hasSizes) {
          setByKey(data, 'et_title_variation_1', 'Kích cỡ');
          setByKey(data, 'et_title_option_for_variation_1', size);
          if (withColors) {
            setByKey(data, 'et_title_variation_2', 'Màu sắc');
            setByKey(data, 'et_title_option_for_variation_2', color);
          }
        } else if (withColors) {
          setByKey(data, 'et_title_variation_1', 'Màu sắc');
          setByKey(data, 'et_title_option_for_variation_1', color);
        }

        setByKey(data, 'ps_price', numeric(p.price));
        setByKey(data, 'ps_stock', numeric(p.stock ?? 50));
        setByKey(data, 'ps_sku_short', sku);

        if (chartMode === 'saved' && chart) {
          setByKey(data, 'ps_new_size_chart', chart.id);
        } else if (chartMode === 'image') {
          setByKey(data, 'et_title_size_chart', p.chartUrl || options.chartUrl || '');
        }

        if (urls[0]) setByKey(data, 'ps_item_cover_image', urls[0]);
        for (let u = 1; u < urls.length; u++) {
          setByKey(data, `ps_item_image_${u}`, urls[u]);
        }

        setByKey(data, 'ps_weight', 0.5);
        setByKey(data, 'ps_length', 15);
        setByKey(data, 'ps_width', 20);
        setByKey(data, 'ps_height', 5);

        for (const [shipCode, channelKey] of Object.entries(SHIPPING_CHANNELS)) {
          setByKey(data, channelKey, shipping[shipCode]);
        }

        // Write Brand (0 = No Brand) and global attributes ONLY when the active template defines those columns.
        if (cols.ps_brand) setByKey(data, 'ps_brand', 0);
        if (originVal && cols[ATTR_ORIGIN_KEY] && !isAttrIrrelevant(schema, ATTR_ORIGIN_KEY, p.category)) {
          setByKey(data, ATTR_ORIGIN_KEY, originVal);
        }
        if (materialVal && cols[ATTR_MATERIAL_KEY] && !isAttrIrrelevant(schema, ATTR_MATERIAL_KEY, p.category)) {
          setByKey(data, ATTR_MATERIAL_KEY, materialVal);
        }

        const sorted = Object.entries(data)
          .filter(([, val]) => val !== undefined && val !== null && val !== '')
          .sort((a, b) => colsToIndex(a[0]) - colsToIndex(b[0]));

        out.push(`<row r="${rowNo}" spans="1:${colCount}">${sorted.map(([col, val]) => cell(col, rowNo, val, colStyles)).join('')}</row>`);
        rowNo++;
      }
    }

    return { xml: out.join(''), rowCount: rowNo - 7, lastRow: Math.max(6, rowNo - 1), schema };
  }

  function stripExistingDataRows(sheetXml) {
    return sheetXml.replace(/<sheetData>([\s\S]*?)<\/sheetData>/, (_, body) => {
      const cleaned = body.replace(/<row\b[^>]*\br="(\d+)"[^>]*>(?:[\s\S]*?<\/row>)|<row\b[^>]*\br="(\d+)"[^>]*\/>/g, (match, r1, r2) => {
        const rowNum = Number(r1 || r2);
        return rowNum >= 7 ? '' : match;
      });
      return `<sheetData>${cleaned}</sheetData>`;
    });
  }

  function fixActivePane(xml) {
    if (!/activePane="(?:bottom_left|top_left|top_right|bottom_right)"/.test(xml)) return xml;
    return xml
      .replace(/activePane="bottom_left"/g, 'activePane="bottomLeft"')
      .replace(/activePane="top_left"/g, 'activePane="topLeft"')
      .replace(/activePane="top_right"/g, 'activePane="topRight"')
      .replace(/activePane="bottom_right"/g, 'activePane="bottomRight"');
  }

  async function exportWorkbook(templateInput, products, options = {}) {
    if (!root.JSZip) throw new Error('Thiếu JSZip, không thể xuất Excel.');
    const zip = typeof templateInput === 'string'
      ? await root.JSZip.loadAsync(templateInput, { base64: true })
      : await root.JSZip.loadAsync(templateInput);

    const schema = await parseTemplateSchema(zip);
    const format = schema.type || options.format || 'advanced';
    const preflight = validate(products, format, { ...options, schema });
    if (preflight.errors.length) throw new Error(preflight.errors.join(' | '));

    const path = schema.uploadSheetPath;
    let xml = await zip.file(path).async('string');
    xml = stripExistingDataRows(xml);
    const result = buildRows(products, { ...options, format, schema });
    xml = xml.replace('</sheetData>', result.xml + '</sheetData>');
    xml = xml.replace(
      /<dimension ref="[^"]+"\s*\/?>(?:<\/dimension>)?/,
      `<dimension ref="A1:${schema.lastCol}${result.lastRow}"></dimension>`
    );
    xml = fixActivePane(xml);
    zip.file(path, xml);

    // Correct the same non-standard pane enumeration in the other preserved sheets.
    const sheets = Object.keys(zip.files).filter(name => /^xl\/worksheets\/sheet\d+\.xml$/.test(name) && name !== path);
    for (const other of sheets) {
      const source = await zip.file(other).async('string');
      const fixed = fixActivePane(source);
      if (fixed !== source) zip.file(other, fixed);
    }

    const blob = await zip.generateAsync({
      type: options.outputType || 'blob',
      compression: 'DEFLATE',
      compressionOptions: { level: 6 },
    });
    return { blob, rows: result.rowCount, schema };
  }

  function validate(products, format = 'advanced', options = {}) {
    const errors = [];
    const warnings = [];
    const schema = options.schema || getDefaultSchema(format);
    const effectiveFormat = (schema && schema.type) || format || 'advanced';
    const cols = (schema && schema.columns) || {};
    const customCategories = options.schema && Array.isArray(options.schema.categories) && options.schema.categories.length
      ? options.schema.categories
      : null;
    const categoryPool = customCategories || (root.SHOPEE_CATEGORIES || []);
    const categoryById = new Map(categoryPool.map(c => [String(c.id), c]));

    if (!products.length) errors.push('Chưa có sản phẩm nào.');

    let shipping = null;
    try {
      shipping = normalizeShipping(options.shipping || {});
    } catch (err) {
      errors.push(err.message);
    }
    if (shipping && !Object.values(shipping).includes('Bật')) {
      errors.push('Phải bật ít nhất một kênh vận chuyển.');
    }
    if (shipping && shipping.AF === 'Bật') {
      warnings.push('Hàng Cồng Kềnh (AF) đang Bật với cân nặng mặc định 500 g và kiện 15 × 20 × 5 cm. Hãy tắt nếu shop không có dịch vụ này.');
    }

    let missingUrls = 0;
    let localImages = 0;
    let skippedBasicAttrs = 0;

    for (let i = 0; i < products.length; i++) {
      const p = products[i];
      const tag = `Sản phẩm ${i + 1}`;
      if (!p.name || !p.name.trim()) errors.push(`${tag}: chưa nhập tên.`);

      const cat = categoryById.get(String(p.category || ''));
      if (!cat) {
        if (customCategories) {
          errors.push(`${tag}: ngành hàng không nằm trong danh sách của file mẫu Shopee tùy chỉnh đang nạp.`);
        } else {
          errors.push(`${tag}: chưa chọn ngành hàng từ danh sách Shopee.`);
        }
      } else if (effectiveFormat === 'advanced' && !customCategories && (!cat.advanced || !cat.name.startsWith('Thời Trang Nữ/'))) {
        errors.push(`${tag}: ngành hàng không thuộc mẫu nâng cao Thời Trang Nữ 100017. Hãy đổi ngành hàng hoặc chuyển sang Mẫu cơ bản (Basic).`);
      } else {
        const mismatch = categoryWarning(p, cat);
        if (mismatch) warnings.push(`${tag}: ${mismatch}`);
      }

      if (!Number.isFinite(Number(p.price)) || Number(p.price) < 1000 || Number(p.price) > 120000000) {
        errors.push(`${tag}: giá phải trong khoảng 1.000 – 120.000.000đ.`);
      }
      if (fullTitle(p.name).length > 120) {
        errors.push(`${tag}: tên đầy đủ vượt 120 ký tự.`);
      }

      const sizes = p.hasSizes ? normalizeSizes(p.sizes) : [];
      if (p.hasSizes && !sizes.length) errors.push(`${tag}: thiếu danh sách kích cỡ.`);
      const colors = normalizeColors(p.colors);
      if (colors.some(c => c.length > 20)) {
        errors.push(`${tag}: mỗi tên màu tối đa 20 ký tự theo hướng dẫn phân loại Shopee.`);
      }

      const variants = variationsFor(p);
      const twoGroups = p.hasSizes && colors.length > 0;
      const oneGroup = (p.hasSizes && colors.length === 0) || (!p.hasSizes && colors.length > 0);
      if (twoGroups && variants.length > 50) {
        warnings.push(`${tag}: có ${variants.length} tổ hợp size × màu; hướng dẫn Shopee giới hạn tối đa 50 tổ hợp khi có 2 nhóm phân loại.`);
      } else if (oneGroup && variants.length > 20) {
        warnings.push(`${tag}: có ${variants.length} phân loại; hướng dẫn Shopee giới hạn tối đa 20 lựa chọn khi có 1 nhóm phân loại.`);
      }

      if (!Number.isInteger(Number(p.stock)) || Number(p.stock) < 0 || Number(p.stock) > 999999 || p.stock === '') {
        errors.push(`${tag}: tồn kho phải là số nguyên từ 0 đến 999.999.`);
      }

      const chartMode = p.chartMode || 'saved';
      if (chartMode === 'saved' && cat && !sizeChartForCategory(p.category, schema && schema.sizeChartIds, categoryPool)) {
        errors.push(`${tag}: chưa có bảng size đã lưu cho ngành này. Chọn “Dùng URL ảnh bảng size” hoặc “Không gắn bảng size”.`);
      }
      if (chartMode === 'image' && !/^https:\/\//i.test(p.chartUrl || '')) {
        errors.push(`${tag}: chế độ ảnh bảng size cần URL công khai (https://).`);
      }

      if (effectiveFormat === 'basic' && (String(p.origin || '').trim() || String(p.material || '').trim())) {
        skippedBasicAttrs++;
      }
      if (effectiveFormat === 'advanced' && String(p.material || '').trim() && cols[ATTR_MATERIAL_KEY] && isAttrIrrelevant(schema, ATTR_MATERIAL_KEY, p.category)) {
        warnings.push(`${tag}: ngành hàng này không hỗ trợ thuộc tính Chất liệu (${cols[ATTR_MATERIAL_KEY]}) theo HiddenCatProps nên hệ thống sẽ tự bỏ trống cột này.`);
      }

      const images = p.images || [];
      const urls = getImageUrls(p);
      localImages += images.filter(img => img.file && !img.url).length;
      if (!urls.length) missingUrls++;
      if (images.length > 9) errors.push(`${tag}: tối đa 9 ảnh (1 ảnh bìa + 8 ảnh phụ).`);
    }

    if (skippedBasicAttrs > 0) {
      warnings.push(`${skippedBasicAttrs} sản phẩm có điền Xuất xứ/Chất liệu nhưng Mẫu cơ bản (Basic) không có cột thuộc tính và thương hiệu nên các trường này sẽ bỏ qua.`);
    }

    return { errors, warnings, missingUrls, localImages };
  }

  root.HarinExport = {
    DESCRIPTION,
    PREFIX,
    SIZE_IDS,
    TEMPLATE_FORMAT_LABELS,
    DEFAULT_SCHEMAS,
    SHIPPING,
    SHIPPING_LABELS,
    SHIPPING_CHANNELS,
    getDefaultSchema,
    parseTemplateSchema,
    inspectTemplate,
    sizeChartForCategory,
    normalizeShipping,
    categoryWarning,
    normalizeSizes,
    normalizeColors,
    variationsFor,
    fullTitle,
    buildRows,
    exportWorkbook,
    validate,
  };
})(typeof window !== 'undefined' ? window : globalThis);
