# Bé tập viết ✏️

Trò chơi tập viết chữ tiếng Việt cho bé 5–6 tuổi (chuẩn bị vào lớp 1), dùng ngón tay hoặc Apple Pencil trên iPad.

## Chơi
- **Viết chữ cái** – 29 chữ thường. Mỗi chữ: đọc tên chữ + một từ ví dụ có hình, chạy mẫu từng nét (số thứ tự nét, mũi tên chỉ chiều viết, đọc tên nét), rồi bé viết qua 3 bậc:
  1. **Tô theo** – làn nét to, mũi tên, chấm số chỗ bắt đầu.
  2. **Theo chấm** – chỉ còn đường chấm mờ.
  3. **Tự viết** – chỉ có ô li và chấm bắt đầu.
  Game kiểm tra bé có bắt đầu đúng chỗ, đi đúng chiều và đúng thứ tự nét; chệch ra ngoài thì viết lại nét đó. Nhấc bút giữa chừng thì đặt lại ở chấm để viết tiếp.
- **Viết câu** – 116 câu chia 7 chủ đề (Gia đình, Trường lớp, Con vật, Cây cối và thiên nhiên, Thời tiết và mùa, Ăn uống và đồ vật, Việc hằng ngày), trong mỗi chủ đề xếp từ ngắn đến dài; màn hình chọn câu hiện số sao đã đạt. Vở ô li (chữ cỡ nhỏ: chữ thường cao 1 li, mỗi dòng 4 li): dòng 👀 chữ mẫu, 2 dòng ✏️ tô theo chữ mờ, 2 dòng ✍️ tự chép. Nghe đọc câu, giải nghĩa, chạm từng từ để nghe. Bấm “Con viết xong rồi” để được sao (tính theo phần chữ mờ đã tô và độ gọn trong nét).

Khi bé dùng Apple Pencil, chạm của lòng bàn tay bị bỏ qua (ngón tay dùng lại được sau khi bút rời màn hình 3 giây).

## Các file
| File | Nội dung |
|---|---|
| `index.html` | Khung trang + giao diện (CSS) |
| `app.js` | Logic: màn hình, giọng đọc, kiểm tra nét, vở ô li, chấm sao, lưu tiến độ |
| `data.js` | **Nét của 29 chữ cái**, **danh sách câu** và **mọi câu game đọc lên** (`SAY`) |
| `audio/vi/`, `audio-index.js` | Giọng đọc thu sẵn (Google Cloud Text-to-Speech); câu nào chưa có file thì dùng giọng của máy |
| `sw.js`, `manifest.webmanifest`, `icon-*.png` | Chạy offline (lưu sẵn trang, giọng đọc ≈ 2 MB và phông chữ; đổi `VERSION` khi cập nhật) và cài lên màn hình chính |
| `tools/` | `texts.js` lập danh sách câu cần đọc, `gen_audio_google.py` tạo file giọng |

## Giọng đọc
Cần khoá API Google Cloud Text-to-Speech lưu trong **Network secrets** của môi trường (máy chủ `texttospeech.googleapis.com`, header `X-Goog-Api-Key`). Chạy ở thư mục `be-tap-viet`:
`node tools/texts.js texts.json` rồi `python3 tools/gen_audio_google.py texts.json` (thêm `--voice <tên giọng>` để đổi giọng, `--force` để tạo lại hết).
Sửa câu trong `data.js` thì chạy lại hai lệnh trên.

Mẫu chữ: phông [Playwrite VN](https://fonts.google.com/specimen/Playwrite+VN) (mẫu chữ viết tay tiểu học Việt Nam, giấy phép SIL OFL).
Nét của chữ cái lấy theo đường giữa nét của phông, rồi chia nét, đặt thứ tự và chiều viết theo cách dạy lớp 1.

## Thêm câu
Trong `data.js`, thêm một dòng vào đúng chủ đề trong `SENT_GROUPS`: `['Câu viết.', 'Giải nghĩa cho bé.', '🐱🐭']` (câu, lời giải nghĩa, hình). Câu nên ngắn (tối đa khoảng 8 tiếng). Rồi chạy lại hai lệnh tạo giọng ở trên và đổi `VERSION` trong `sw.js`. Sao của bé lưu theo nội dung câu nên thêm hoặc sắp lại câu không làm lệch.

## Kế hoạch
- [x] **Demo**: 29 chữ thường, 3 bậc tô/viết, 10 câu (nay đã mở rộng lên 116 câu), giọng Google thu sẵn (vi-VN-Chirp3-HD-Leda).
- [x] **Bản 1 (phần đã xong)**: âm thanh thu sẵn; chạy offline (`sw.js`, `manifest`, icon); có trên trang chủ.
- [ ] **Bản 1 (còn lại)**: hình Twemoji; góc bố mẹ (bật/tắt giọng, chỉ dùng bút, xem tiến độ).
- [ ] **Mở rộng**: dấu thanh (sắc, huyền, hỏi, ngã, nặng); chữ số 0–9; ghép tiếng có nối nét (ba, bà, bé…); chữ hoa; thêm câu cho mỗi chủ đề.
- [ ] **Động lực**: sticker sưu tầm, chuỗi ngày tập, bảng vàng.

Tiến độ lưu trong trình duyệt của máy đó (`localStorage`, khoá `btv1`).
