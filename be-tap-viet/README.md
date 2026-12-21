# Bé tập viết ✏️

Trò chơi tập viết chữ tiếng Việt cho bé 5–6 tuổi (chuẩn bị vào lớp 1), dùng ngón tay hoặc Apple Pencil trên iPad.

## Chơi
- **Viết chữ cái** – 29 chữ thường. Mỗi chữ: đọc tên chữ + một từ ví dụ có hình, chạy mẫu từng nét (số thứ tự nét, mũi tên chỉ chiều viết, đọc tên nét), rồi bé viết qua 3 bậc:
  1. **Tô theo** – làn nét to, mũi tên, chấm số chỗ bắt đầu.
  2. **Theo chấm** – chỉ còn đường chấm mờ.
  3. **Tự viết** – chỉ có ô li và chấm bắt đầu.
  Game kiểm tra bé có bắt đầu đúng chỗ, đi đúng chiều và đúng thứ tự nét; chệch ra ngoài thì viết lại nét đó. Nhấc bút giữa chừng thì đặt lại ở chấm để viết tiếp.
- **Viết câu** – vở ô li (chữ cỡ nhỏ: chữ thường cao 1 li, mỗi dòng 4 li): dòng 👀 chữ mẫu, 2 dòng ✏️ tô theo chữ mờ, 2 dòng ✍️ tự chép. Nghe đọc câu, giải nghĩa, chạm từng từ để nghe. Bấm “Con viết xong rồi” để được sao (tính theo phần chữ mờ đã tô và độ gọn trong nét).

Khi bé dùng Apple Pencil, chạm của lòng bàn tay bị bỏ qua (ngón tay dùng lại được sau khi bút rời màn hình 3 giây).

## Các file
| File | Nội dung |
|---|---|
| `index.html` | Khung trang + giao diện (CSS) |
| `app.js` | Logic: màn hình, giọng đọc, kiểm tra nét, vở ô li, chấm sao, lưu tiến độ |
| `data.js` | **Nét của 29 chữ cái** và **danh sách câu** – thêm câu ở đây |

Mẫu chữ: phông [Playwrite VN](https://fonts.google.com/specimen/Playwrite+VN) (mẫu chữ viết tay tiểu học Việt Nam, giấy phép SIL OFL).
Nét của chữ cái lấy theo đường giữa nét của phông, rồi chia nét, đặt thứ tự và chiều viết theo cách dạy lớp 1.

## Thêm câu
Trong `data.js`, thêm một dòng vào `SENTENCES`: `{ t: 'Câu viết.', m: 'Giải nghĩa cho bé.', e: '🐱🐭' }`. Câu nên ngắn (tối đa khoảng 6 tiếng).

## Kế hoạch
- [x] **Demo**: 29 chữ thường, 3 bậc tô/viết, 10 câu, giọng đọc của máy.
- [ ] **Bản 1**: âm thanh thu sẵn (tên chữ, tên nét, câu, giải nghĩa) để không phụ thuộc giọng máy; chạy offline (`sw.js`, `manifest`, icon); thêm vào trang chủ; hình Twemoji; góc bố mẹ (bật/tắt giọng, chỉ dùng bút, xem tiến độ).
- [ ] **Mở rộng**: dấu thanh (sắc, huyền, hỏi, ngã, nặng); chữ số 0–9; ghép tiếng có nối nét (ba, bà, bé…); chữ hoa; khoảng 40 câu theo chủ đề, dài dần.
- [ ] **Động lực**: sticker sưu tầm, chuỗi ngày tập, bảng vàng.

Tiến độ lưu trong trình duyệt của máy đó (`localStorage`, khoá `btv1`).
