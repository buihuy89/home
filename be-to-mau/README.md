# Bé Tô Màu 🎨

Trò chơi tô màu cho bé 5–6 tuổi, dùng Apple Pencil hoặc ngón tay trên iPad.
36 hình hoạt hình (kỳ lân, nàng tiên cá, mèo, thỏ, khủng long, lâu đài, xe cứu hỏa, người máy…), bút cầu vồng, bút lấp lánh, đổ màu, tem dán, chế độ tô trong nét.
Phóng to/thu nhỏ tranh (tới 4 lần) bằng nút ➕ ➖ hoặc chụm hai ngón; khi đã phóng to, kéo hai ngón hoặc bấm ✋ để di chuyển, 🖼️ để xem lại cả tranh. Phóng to thì nét bút và tem trên tranh cũng nhỏ lại để tô chi tiết.

## Chơi
Mở https://buihuy89.github.io/home/be-to-mau/ (hoặc trang chủ https://buihuy89.github.io/home/) bằng Safari trên iPad, bấm **Chia sẻ → Thêm vào Màn hình chính**.
Sau lần mở đầu tiên game chạy được cả khi không có mạng.

## Cấu trúc
- `index.html` – game (một file, đã gắn sẵn font)
- `manifest.webmanifest`, `sw.js`, `icon-*.png` – để cài như app và chạy offline
- `src/` – mã nguồn tách file (hình vẽ SVG trong `art*.js`, logic trong `app.js`)

Khi sửa game, nhớ đổi `VERSION` trong `sw.js` để máy tải bản mới.
