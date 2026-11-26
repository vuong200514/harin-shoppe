# Harin Studios V11 - tu dong chon bang size theo nganh hang

- Ban V11 ke thua V10: Docker/Render, upload nhieu anh len Cloudinary, size S/M/L, nhieu mau, download tren dien thoai, No Brand, chi Thoi Trang Nu (mau nang cao 100017).
- Sua loi Shopee: voi nganh 100102 (Thoi Trang Nu/Vay) hoac 100401 (quan va chan vay do truyen thong), neu chon bang size da luu, cot N se tu dien 1504827701 (Quan/Vay), thay vi dung nham 1204838133 (Ao).
- Nhom ao (vi du 100352 Ao thun) tu dien 1204838133. Danh muc khong ro bang size thi yeu cau chon che do URL anh bang size (cot O) thay vi tu doan ID.
- Bo dropdown chon bang size thu cong. Danh muc duoc xem lai tai thoi diem export, bo qua chartGroup va chartId cu trong localStorage, ngan loi tu san pham da luu.
- Neu dung che do bang size co san tren Shopee: chi ghi cot N va de O trong. Neu dung anh Cloudinary: chi ghi cot O va de N trong. Khong bao gio ghi ca hai.
- Hai ID bang size da duoc doi chieu tu sheet "Danh sach Bang quy doi kich co" trong hai file ket qua Shopee do nguoi dung tai len 26/11/2026.
- Viec import thanh cong can duoc xac nhan qua Shopee Seller Centre (chua duoc thu tren tai khoan nguoi dung).

## Cap nhat Render

Giai nen, copy noi dung thu muc `harin_render_docker_v11` vao repository local cu (giu `.git`), sau do:

```powershell
cd "D:\Code\harin_render_docker"
git add .
git commit -m "Harin V11 auto size chart by category"
git push origin main
```

Render se auto-deploy neu da bat. Xoa cache trang bang Ctrl+Shift+R.
