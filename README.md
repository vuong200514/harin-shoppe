# Harin Studios V9 — Nhập nhiều màu sắc

- Ngay dưới mục chọn Size S/M/L có ô **Màu sắc**. Nhập tên màu + Enter hoặc bấm **Thêm màu**. Có thể dán `Đen, Trắng, Xanh pastel` để thêm cùng lúc; nhấn × để xóa màu.
- Nếu chọn S/M/L và Đen/Trắng, file Excel nâng cao Thời Trang Nữ `100017` sẽ xuất **6 dòng SKU** — 1 dòng cho mỗi tổ hợp size và màu. Cột F/G: Kích cỡ; cột I/J: Màu sắc.
- Nếu tắt phân loại size nhưng có màu, web dùng **Màu sắc ở nhóm phân loại 1 (F/G)**. Nếu không nhập màu, vẫn đăng size-only như bản V8.
- Tồn kho 50 là **cho mỗi tổ hợp phân loại**, không phải 50 cho cả sản phẩm.
- Ảnh Q-Y dùng chung cho sản phẩm. Ảnh theo từng màu ở cột H chưa có tính năng riêng, nên để trống.
- Giữ nguyên: Cloudinary tự tải nhiều ảnh, chỉ Thời Trang Nữ nâng cao, No Brand, bảng size cố định, vận chuyển Bật/Tắt.
- Giới hạn tên màu 20 ký tự nhằm tương thích với quy tắc trong hướng dẫn mẫu tải hàng loạt của Shopee; hãy kiểm tra giới hạn thực tế trong Seller Centre.
- Dữ liệu màu được tự lưu trong localStorage của từng trình duyệt.

## Nâng cấp Render

Giải nén ZIP, chép nội dung của thư mục `harin_render_docker_v9` đè lên repository hiện tại `D:\Code\harin_render_docker`, nhưng **giữ nguyên `.git`**. Sau đó:

```powershell
cd "D:\Code\harin_render_docker"
git add .
git commit -m "Harin V9 add multi-color variations"
git push origin main
```

Nếu bật Auto-Deploy trong Render, bản mới sẽ được triển khai sau lần push. Dùng Ctrl+Shift+R để tải lại web.

## Kỹ thuật

V9 phát triển từ V8. Cấu hình Cloudinary mặc định trong app là `p8nrkuot` / `harin_unsigned`; Render có thể cấp cấu hình qua `/api/public-config`. Không đưa API Secret vào frontend. Các biến truy cập Render xem trong `.env.example`.

**Chú ý:** Kết quả Excel được kiểm tra bằng cách đọc lại workbook. Chưa đảm bảo Shopee chấp nhận tất cả ảnh/thuộc tính nếu chưa nhập thử vào hệ thống người bán.
