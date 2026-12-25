# Harin Studios V12 · Kiến trúc động theo biểu mẫu Shopee mới (2026-12-25)

## Thay đổi kiến trúc ở bản V12

- **Đồng bộ biểu mẫu Shopee 2026-12-25**:
  - Mẫu nâng cao **Thời Trang Nữ (`100017`)**: cập nhật mã phiên bản `5df24608888e24ef5a8a3f586b0f1bc8`, mở rộng từ **80 cột (`A–CB`) lên 115 cột (`A–DK`)**.
  - Mẫu cơ bản **Basic**: cập nhật bản `2026-12-25` (`ae50e365e331d47c98e394f5357ccecc`, **38 cột `A–AL`**, đủ **1.813 ngành hàng** trên 27 nhóm).
- **Khắc phục lệch cột nghiêm trọng trên mẫu mới**:
  - Trước V12, cột thuộc tính bị hardcode (`AN` cho Xuất xứ, `AO` cho Chất liệu, `spans="1:80"`, `dimension A1:CB...`).
  - Ở mẫu Shopee 2026-12-25, cột `AN` đã chuyển thành `Gender` (`100022`), **`AO`** là **Xuất xứ (`100037`)**, `AP` là `Weight` (`100095`), **`AQ`** là **Chất liệu (`100134`)**, và cột cuối là **`DK` (`Lý do thất bại`)**.
- **Động cơ xuất Excel đọc schema trực tiếp từ XML (`exporter.js`)**:
  - Tự động đọc dòng 1 (khóa trường Shopee), dòng 2 (loại mẫu & mã phiên bản), `<cols>` (style mở khóa gốc của từng cột), `HiddenCatProps` (bỏ qua thuộc tính `IRRELEVANT` theo ngành như `Chất liệu` ở 3 ngành Vải `100410/100412/100413`), và `Danh sách Bảng quy đổi kích cỡ` (ID Áo `1204838133` / Quần/Váy `1504827701`).
  - Tự sinh đúng `spans="1:<colCount>"` và `<dimension ref="A1:<lastCol><lastRow>">` cho cả mẫu Nâng cao (`115` cột `A–DK`), mẫu Cơ bản (`38` cột `A–AL`), và bất kỳ file `.xlsx` Shopee mới nào được nạp tại mục 05.
- **Giữ nguyên thói quen làm việc của shop**:
  - Mặc định vẫn là **Mẫu nâng cao Thời Trang Nữ 100017** + **No Brand (`AL = 0`)**, giữ nguyên cấu hình Cloudinary, mô tả mặc định, tiền tố `𝙝𝙖𝙧𝙞𝙣.𝙨𝙩𝙪𝙙𝙞𝙤𝙨`, kích thước kiện `0.5 kg / 15 × 20 × 5 cm`, vận chuyển `Bật/Tắt`, và lưu nháp `localStorage`.
  - Bổ sung chế độ chọn **Mẫu cơ bản Basic (1.813 ngành)**, chế độ **Không gắn bảng size**, và tính năng **nạp file mẫu Shopee `.xlsx` mới ngay trên trình duyệt**.

## Cập nhật biểu mẫu Shopee trong tương lai (CLI)

Khi Shopee phát hành bản mẫu `.xlsx` mới hơn, chạy lệnh đồng bộ (không cần cài thêm npm package):

```powershell
cd "D:\Code\harin_render_docker"
node scripts/sync-templates.mjs --advanced "C:\path\to\Shopee_mass_upload_YYYY-MM-DD_100017.xlsx" --basic "C:\path\to\Shopee_mass_upload_YYYY-MM-DD_basic_template.xlsx"
```

## Chạy cục bộ & Triển khai Render

```powershell
cd "D:\Code\harin_render_docker"
node server.mjs
```

Hoặc đẩy lên GitHub để Render tự động deploy Docker image:

```powershell
cd "D:\Code\harin_render_docker"
git add .
git commit -m "Harin V12 dynamic schema architecture for Shopee 2026-12-25 templates"
git push origin main
```

Sau khi Render hoàn tất deploy, nhấn `Ctrl+Shift+R` trên trình duyệt để làm mới cache.

> Lưu ý: Kiểm thử cục bộ đã xác nhận cấu trúc XML, dịch cột, validation và mở file chuẩn; kết quả import cuối cùng vẫn cần xác nhận trực tiếp trên Shopee Seller Centre.
