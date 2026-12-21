# Tạo lại file âm thanh (audio/)

Âm thanh trong `audio/` được tạo sẵn (chạy offline khi chơi):

- Tiếng Trung: Google Cloud Text-to-Speech, giọng `cmn-CN-Wavenet-A`, tốc độ 0.85. Từ đơn một chữ (猫, 狗…) được ép pinyin bằng SSML
  `<phoneme alphabet="pinyin" ph="mao1">` để không bị đọc sai. Script: `tools/gen_zh_google.py` (cần khóa API trong biến/secret của môi trường
  và `texts.json` do `node tools/enum.js` tạo ra).
- Tiếng Việt: `vits-piper-vi_VN-vais1000-medium` chạy bằng `sherpa-onnx` 1.12.x; mô hình tải từ
  https://github.com/k2-fsa/sherpa-onnx/releases/tag/tts-models

Tên file = mã Unicode của câu, nối bằng dấu gạch (ví dụ 猫 → `732b.mp3`). `audio-index.js` liệt kê các file có sẵn.
Khi thêm từ mới: chạy `node tools/enum.js` để lập danh sách câu, tạo lại âm thanh (`tools/gen_zh_google.py`),
cập nhật `audio-index.js`, rồi đổi `VERSION` trong `sw.js`.

Giọng tổng hợp có thể đọc chưa chuẩn một số từ. Nếu nghe thấy từ nào sai, hãy báo để thay bằng bản thu giọng người.
