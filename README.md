# Sân chơi của bé

Trang chủ gom các trò chơi học tập cho bé, chạy bằng GitHub Pages:
https://buihuy89.github.io/home/

| Trò chơi | Đường dẫn | Thư mục |
|---|---|---|
| Bé vui học toán | https://buihuy89.github.io/home/be-hoc-toan/ | `be-hoc-toan/` |
| Bé tô màu | https://buihuy89.github.io/home/be-to-mau/ | `be-to-mau/` |
| Bé học tiếng Trung | https://buihuy89.github.io/home/be-hoc-tieng-trung/ | `be-hoc-tieng-trung/` |

## Thêm một game mới
1. Tạo thư mục mới, ví dụ `be-hoc-chu/`, đặt `index.html` và `icon-512.png` vào đó. Trong game chỉ dùng đường dẫn tương đối.
2. Trong `index.html` ở thư mục gốc, chép một khối `<a class="app">` và đổi đường dẫn, icon, tên.
3. Trong game, thêm nút về trang chủ trỏ tới `../`.
4. Nếu game có `sw.js` riêng: chỉ xoá cache có tiền tố của chính game (vì các game dùng chung bộ nhớ đệm của tên miền), và thêm thư mục game vào danh sách `own` trong `sw.js` của trang chủ.
5. Đổi `VERSION` trong `sw.js` (và trong `sw.js` của game nếu có) để máy tải bản mới.

## Cài lên iPad
Mở https://buihuy89.github.io/home/ bằng Safari, bấm **Chia sẻ → Thêm vào Màn hình chính**.
