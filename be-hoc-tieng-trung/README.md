# Bé học tiếng Trung

Trò chơi học tiếng Trung cho bé 5 tuổi: 8 chủ đề (con vật, gia đình, món ăn, bạn bè & thầy cô, đồ vật, màu sắc, số đếm, cơ thể) với 176 từ có hình, giọng đọc, ghép cụm từ và câu, bài kiểm tra cuối chặng, ôn tập ngắt quãng.

## Chơi
Mở https://buihuy89.github.io/home/be-hoc-tieng-trung/ (hoặc trang chủ https://buihuy89.github.io/home/). Trên iPad/iPhone dùng Safari, bấm **Chia sẻ → Thêm vào Màn hình chính**; trên Android/Chrome chọn **Cài đặt ứng dụng**.
Sau lần mở đầu tiên game chạy được cả khi không có mạng. Tiến độ học lưu trong trình duyệt của máy đó.

## Các file
| File | Nội dung |
|---|---|
| `index.html` | Khung trang + giao diện (CSS) |
| `app.js` | Logic: màn hình, giọng đọc, ghép từ, kiểm tra, ôn tập, lưu tiến độ |
| `data.js` | **Toàn bộ từ vựng** – thêm từ / chủ đề ở đây |
| `images.js` | Hình Twemoji (CC-BY 4.0) đóng gói sẵn |
| `audio/`, `audio-index.js` | Âm thanh thu sẵn từng từ, cụm từ, câu (xem `tools/README.md`) |
| `manifest.webmanifest`, `sw.js`, `icon-*.png` | Để cài như app và chạy offline |

Mở `index.html` trực tiếp trong trình duyệt cũng chơi được (khi đó tiến độ lưu trong trình duyệt).

## Thêm từ mới
1. Trong `data.js`, thêm một dòng vào chặng mong muốn, ví dụ:
   `{ id: "gongji", zh: "公鸡", py: "gōngjī", vi: "con gà trống", vb: "gà trống", en: "rooster", img: "1f413", cl: "只", a: "大", h: "漂亮", v: "唱歌" }`
2. `img` là mã Twemoji của emoji (tra trên https://github.com/jdecked/twemoji, thư mục `assets/svg`).
   Sau đó cần cập nhật `images.js` (nhờ Claude chạy lại bước tải hình).
3. Cụm từ (cấp 1) và câu ngắn (cấp 2) được tự tạo từ `cl`, `a`, `h`, `v`; muốn tự viết thì dùng `p` và `s`.

## Luật chơi
- Mở thẻ từ = đã học. Học hết chặng → mở bài kiểm tra (10 câu gồm 4 dạng: nghe chọn hình, nhìn hình chọn chữ, nối chữ với hình, ghép các thẻ thành câu).
- Đúng ≥ 80% → 3 sao, qua chặng, mở chặng tiếp. ≥ 60% → 2 sao. Còn lại 1 sao.
- Ôn tập ngắt quãng: đúng thì ôn lại sau 1 → 2 → 4 → 7 → 14 ngày; sai thì vào danh sách “Ôn lại” ngay.
- Màn hình chính có thẻ **Ôn lại hôm nay** và số ngày bé học liên tục. Ôn tập ưu tiên từ quá hạn lâu và từ bé hay nhầm.
- ⚙ **Góc bố mẹ**: bật/tắt pinyin, tiếng Anh, giọng đọc; xem tiến độ và các từ bé hay nhầm; **Lưu bản sao tiến độ** (file .json) và **Khôi phục từ file** để chuyển sang máy khác.

## Thêm chủ đề / từ khác kiểu
Mỗi chủ đề có `kind` (animal, food, family, school, thing, color, num, body) quyết định cách tự tạo cụm từ và câu — xem hàm `gen()` trong `app.js` và chú thích đầu `data.js`.
Sau khi thêm từ: `node tools/build_images.js data.js images.js` (hình), `node tools/enum.js texts.json` rồi `python3 tools/gen_audio_google.py texts.json` (âm thanh, cần khóa Google Cloud Text-to-Speech), cuối cùng đổi `VERSION` trong `sw.js`.

Khi sửa game, nhớ đổi `VERSION` trong `sw.js` để máy tải bản mới.
