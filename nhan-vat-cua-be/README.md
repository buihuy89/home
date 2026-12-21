# Nhân vật của bé 🐱

Trò chơi mê cung và đếm số cho bé 5–6 tuổi, chơi trên iPad/điện thoại. Bố mẹ chụp tranh bé tự vẽ, game tách nền giấy và biến tranh thành nhân vật đi trong mê cung.

## Chơi
Bé chọn **Mê cung** hoặc **Nhặt quà**, rồi chọn một **bậc** (bậc nào cũng mở sẵn, bậc nên chơi tiếp được viền vàng). Mỗi lần chơi là một số lượt cố định (3/5/7, bố mẹ chọn, mặc định 3), mỗi lượt một mê cung mới; hết lượt thì game nói "mai chơi tiếp nhé" và dừng. Không có thua, không đếm giờ, không trừ điểm; sai thì gợi ý.

### Mê cung – 8 bậc
| Bậc | Lưới (máy tính bảng nằm ngang) | Có thêm |
|---|---|---|
| 1 | 8×6 | còn vài đường vòng (xấp xỉ lượt cuối của bản cũ) |
| 2 | 10×7 | ít đường vòng |
| 3 | 12×8 | không còn đường vòng, 2 ⭐ |
| 4 | 13×9 | 3 ⭐, 1 🔑 chìa + cửa màu |
| 5 | 15×10 | 3 ⭐, 2 chìa + 2 cửa |
| 6 | 16×11 | 4 ⭐, 2 chìa + 2 cửa, 1 cặp cổng xoáy 🌀 |
| 7 | 18×12 | 5 ⭐, 3 chìa + 3 cửa, 1 cặp cổng xoáy |
| 8 | 20×13 | 6 ⭐, 4 chìa + 4 cửa, 2 cặp cổng xoáy |

- Xuất phát và quà luôn ở hai đầu xa nhất của mê cung; bậc cao nhiều ngã rẽ và ngõ cụt (≈ 30 % ô là ngõ cụt), đường ngắn nhất 25 → ~70 bước, còn đi nhặt đủ sao và chìa ở bậc 6–8 thường 130–200 bước.
- ⭐ sao: nhặt đủ mới lấy được quà (tới quà sớm thì quà mờ, có khoá, game nhắc còn thiếu mấy sao). Mỗi sao được đọc số "một, hai, ba…".
- 🔑 chìa khoá và cửa cùng màu **và cùng hình** (tròn, vuông, tam giác, thoi) để bé khó phân biệt màu vẫn chơi được. Chìa luôn nằm ở ngõ cụt trong khu vực bé tới được trước cửa của nó; cầm chìa đi vào cửa thì cửa mở.
- 🌀 cổng xoáy nằm ở ngõ cụt, đi vào thì bay sang cổng kia (không bao giờ nhảy qua cửa, không chặn hành lang).
- Cách điều khiển: đặt và kéo ngón tay (hoặc Apple Pencil); nhân vật đi từng ô về phía ngón tay, bị tường chặn thì dừng. Chạm vào ô đã đi qua thì nhân vật tự quay lại theo đường cũ (để lùi ra khỏi ngõ cụt). Bàn phím có phím mũi tên.
- Gợi ý: nút 💡 hoặc đứng yên 10 giây thì hiện dấu chân tới việc cần làm tiếp theo (sao hoặc chìa gần nhất, hết thì tới quà) và đọc "đi theo dấu chân nhé".
- Máy nhỏ hoặc xoay dọc thì lưới tự giảm/đổi chiều để mỗi ô ≥ 46 px, đủ to cho ngón tay.

### Nhặt quà – 6 bậc (đếm tới 20)
Nhặt 5 → 8 → 10 → 12 → 15 → 20 món. Từ bậc 3 có thêm các món khác hình (🎯) gây nhầm: chạm vào thì bật ra chỗ khác, game nhắc "chỉ nhặt đúng món quà thôi". Mỗi món nhặt được bay vào khay và được đọc số.

## Các file
| File | Nội dung |
|---|---|
| `index.html` | Khung trang + giao diện (CSS) |
| `app.js` | Logic: màn hình, giọng đọc, tách nền tranh, chơi mê cung, chơi nhặt quà, cài đặt cho bố mẹ |
| `maze.js` | **Bộ sinh mê cung** (growing tree, cửa, chìa, sao, cổng xoáy), tìm đường, và `check()` kiểm tra mê cung giải được. Không phụ thuộc giao diện, chạy được cả trong Node |
| `data.js` | **Các bậc khó** (`MAZE_TIERS`, `PICK_TIERS`), món quà, màu chìa, và **mọi câu game đọc lên** (`SAY`, `spokenTexts()`) |
| `audio/vi/`, `audio-index.js` | Giọng đọc thu sẵn (Google Cloud Text-to-Speech, `vi-VN-Chirp3-HD-Leda`, cùng giọng với Bé tập viết); câu nào chưa có file thì dùng giọng của máy |
| `sw.js`, `manifest.webmanifest`, `icon-*.png` | Chạy offline (lưu sẵn trang, giọng đọc ≈ 2 MB và phông chữ; đổi `VERSION` khi cập nhật) và cài lên màn hình chính |
| `tools/` | `texts.js` lập danh sách câu cần đọc, `gen_audio_google.py` tạo file giọng |

## Giọng đọc
Cần khoá API Google Cloud Text-to-Speech lưu trong **Network secrets** của môi trường (máy chủ `texttospeech.googleapis.com`, header `X-Goog-Api-Key`). Chạy ở thư mục `nhan-vat-cua-be`:
`node tools/texts.js texts.json` rồi `python3 tools/gen_audio_google.py texts.json` (thêm `--voice <tên giọng>` để đổi giọng, `--force` để tạo lại hết; xoá `texts.json` sau khi chạy).

Vì giọng là file thu sẵn nên **câu phải cố định**: tên bé và tên nhân vật (bố mẹ nhập) chỉ hiện chữ trên màn hình, không đọc. Món quà chọn từ danh sách có sẵn thì được đọc đúng tên; dùng tranh bé vẽ làm quà thì đọc là "món quà". Muốn thêm hay sửa câu: sửa `SAY` trong `data.js`, đảm bảo câu đó có trong `spokenTexts()`, chạy lại hai lệnh trên, đổi `VERSION` trong `sw.js`. Câu nào thiếu file mp3 thì console báo `thiếu lời dẫn mp3: …` và đọc bằng giọng của máy.

## Chỉnh độ khó
Sửa `MAZE_TIERS` trong `data.js`: `c`, `r` (cỡ lưới), `twist` (cao = hành lang dài ít rẽ, thấp = nhiều ngã rẽ), `loops` (đường vòng, chỉ dùng khi không có cửa), `stars`, `doors` (tối đa 4), `portals`, `best` (sinh bấy nhiêu mê cung rồi giữ cái có đường đi dài nhất). Thêm hoặc bớt số sao thì cũng chạy lại tạo giọng (câu "nhặt đủ N ngôi sao").

## Kiểm thử
- Mê cung: sinh hàng nghìn mê cung ở mọi bậc rồi gọi `Maze.check(m)` (cần `window = globalThis`, nạp `data.js` rồi `require('./maze.js')`); phải không có lỗi nào.
- Trong trình duyệt: mở `index.html?debug` thì có `window.__nvcb` (`game()`, `sess()`, `S`, `Voice`) để Playwright lấy mê cung đang chơi và đi thử bằng phím mũi tên; mọi câu đọc phải nằm trong `spokenTexts()`.

## Lưu trữ
Cài đặt, ảnh nhân vật/quà (PNG dạng dataURL) và dấu ★ các bậc đã chơi xong lưu trong trình duyệt của máy đó (`localStorage`, khoá `nvcb1`), không gửi đi đâu. **Không commit ảnh thật của bé vào repo.**
