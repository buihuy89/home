# Sân chơi của bé

Trang chủ gom các trò chơi học tập cho bé, chạy bằng GitHub Pages:
https://buihuy89.github.io/home/

| Trò chơi | Đường dẫn | Thư mục |
|---|---|---|
| Bé vui học toán (bản đồ phiêu lưu 6 vùng: đếm quả, chợ mini, chuỗi hình, robot, cân thăng bằng, chia kẹo) | https://buihuy89.github.io/home/be-hoc-toan/ | `be-hoc-toan/` |
| Bé tô màu | https://buihuy89.github.io/home/be-to-mau/ | `be-to-mau/` |
| Bé học tiếng Trung | https://buihuy89.github.io/home/be-hoc-tieng-trung/ | `be-hoc-tieng-trung/` |
| Bé tập viết | https://buihuy89.github.io/home/be-tap-viet/ | `be-tap-viet/` |
| Nhân vật của bé (mê cung 8 bậc, nhặt quà đếm tới 20) | https://buihuy89.github.io/home/nhan-vat-cua-be/ | `nhan-vat-cua-be/` |

## Thêm một game mới
1. Tạo thư mục mới, ví dụ `be-hoc-chu/`, đặt `index.html` và `icon-512.png` vào đó. Trong game chỉ dùng đường dẫn tương đối.
2. Trong `index.html` ở thư mục gốc, chép một khối `<a class="app">` và đổi đường dẫn, icon, tên.
3. Trong game, thêm nút về trang chủ trỏ tới `../`.
4. Nếu game có `sw.js` riêng: chỉ xoá cache có tiền tố của chính game (vì các game dùng chung bộ nhớ đệm của tên miền), và thêm thư mục game vào danh sách `own` trong `sw.js` của trang chủ.
5. Đổi `VERSION` trong `sw.js` (và trong `sw.js` của game nếu có) để máy tải bản mới.

## Giọng đọc trang chủ
Khi bé bấm một ô game, trang chủ phát file mp3 trong `audio/` (đặt ở thuộc tính `data-audio` của ô) rồi mới mở game. Nếu mp3 lỗi thì đọc bằng giọng của trình duyệt (`data-say`), nếu cả hai đều không có thì mở game ngay.
File được tạo bằng Google Cloud Text-to-Speech, giọng `vi-VN-Chirp3-HD-Leda` (nữ), tốc độ 0,95. Khóa API không nằm trong repo. Các game Bé tập viết và Nhân vật của bé cũng dùng đúng giọng này (mp3 thu sẵn trong `audio/vi/` của từng game, tạo bằng `tools/gen_audio_google.py` của game đó).

**Thêm câu cho game mới:**
1. Thêm một dòng vào `LINES` trong `tools/gen_hub_audio.py`, ví dụ `'be-hoc-chu': 'Mình cùng học chữ nhé!'`.
2. Chạy `GOOGLE_TTS_API_KEY=... python3 tools/gen_hub_audio.py` (chỉ tạo file còn thiếu; thêm `--force` để tạo lại tất cả).
3. Thêm `data-audio="audio/be-hoc-chu.mp3"` vào ô game trong `index.html`.
4. Thêm file mp3 vào `FILES` trong `sw.js` và đổi `VERSION`.

### Giọng đọc trong Bé vui học toán
Lời dẫn của game (đề bài, số đếm, lời khen…) cũng là mp3 giọng `vi-VN-Chirp3-HD-Leda`, nằm trong `be-hoc-toan/audio/`. Bảng "câu → file" nằm ở `be-hoc-toan/audio-index.js`; game tra bảng này, câu nào không có thì ghi cảnh báo "thiếu lời dẫn mp3" ở console và đọc bằng giọng trình duyệt.
- Mọi câu game đọc được định nghĩa ở **một nơi**: `be-hoc-toan/lines.js` (đối tượng `L` gồm các câu và hàm tạo câu, kèm hàm `all()` liệt kê mọi câu có thể xuất hiện). `app.js` lấy câu từ đó, còn `tools/gen_toan_audio.py` dùng `node` chạy `all()` để biết cần tạo mp3 nào.
- Khi sửa hoặc thêm câu: sửa `lines.js` (nhớ để `all()` bao hết các giá trị mà game có thể dùng), rồi chạy `GOOGLE_TTS_API_KEY=... python3 tools/gen_toan_audio.py` (chỉ tạo câu mới, xoá file không còn dùng; `--list` để xem danh sách câu).
- Sau đó đổi `VERSION` trong `sw.js` để máy tải bản mới. Service worker của trang chủ tự lưu sẵn các mp3 này (≈ 4 MB) để chạy offline.

### Cách Bé vui học toán hoạt động
- **Tiến độ** lưu ở `localStorage` (khóa `be-hoc-toan-v2`): sao, nhãn dán, bậc và số vòng thắng của từng trò. Trên iPad, ứng dụng thêm vào Màn hình chính có bộ nhớ riêng, tách khỏi Safari.
- **Tự chỉnh độ khó:** đúng liền 3 vòng không cần gợi ý thì lên bậc; 2 vòng liền phải nhờ máy làm mẫu hoặc sai từ 2 lần thì xuống bậc. Mỗi trò có 4–6 bậc, đề ra ngẫu nhiên theo bậc.
- **Gợi ý 3 tầng khi sai:** nhắc lại → đáp án sáng lên → máy làm mẫu (vòng đó không tính là "sạch").
- **Mở hết các vùng:** nút ở cuối bản đồ (lưu trong `P.free`) cho bé vào thẳng mọi vùng, bấm lần nữa để quay lại chơi theo thứ tự.
- **Đếm quả tự chọn:** thanh chọn ở đầu màn Đếm quả (Tự động / Đếm / Cộng / Trừ / Nhanh mắt, số lớn nhất 5, 10 hoặc 20; lưu trong `P.pref.g1`). Khi chọn tay, bậc không tự đổi. Cộng/trừ hiện phép tính (vd `6 + 1 = ?`) và đọc "sáu cộng một bằng bảy".
- **Bản đồ:** thắng 3 vòng ở một vùng thì mở vùng kế tiếp. Cứ 3–5 sao thì được một nhãn dán trong album (30 nhãn). Sau 8 vòng có "chặng nghỉ".
- **Thêm một trò mới:** thêm vào `GL`, `ZN`, `MAXLV` và `START` trong `app.js`, thêm khối `<div class="game" id="gN">` trong `index.html`, thêm câu vào `lines.js`.

## Cài lên iPad
Mở https://buihuy89.github.io/home/ bằng Safari, bấm **Chia sẻ → Thêm vào Màn hình chính**.
