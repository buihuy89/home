/* Bé tập viết – dữ liệu.
   Toạ độ tính bằng ô li: x sang phải, y hướng xuống, y = 0 là đường kẻ dưới (dòng kẻ 1), y = -2 là đầu chữ thường (dòng kẻ 3).
   Nét chữ lấy theo đường giữa nét của phông Playwrite VN (mẫu chữ viết tay tiểu học Việt Nam, giấy phép SIL OFL),
   rồi chia nét và đặt thứ tự, chiều viết theo cách dạy lớp 1.
   Mỗi nét: p = các điểm "x,y" theo đúng chiều viết (dấu ! sau điểm = góc nhọn), n = tên nét; dot = dấu chấm. */
(() => {
const BOWL = '1.83,-1.83 1.3,-1.98 1.03,-1.97 0.81,-1.89 0.51,-1.57 0.39,-1.05 0.4,-0.74 0.49,-0.42 0.58,-0.27 0.81,-0.09 1.01,-0.04 1.31,-0.08 1.48,-0.17 1.69,-0.42 1.81,-0.7 1.83,-1.25 1.84,-1.8';
const HOOK = '1.84,-1.96 1.83,-1.2 1.82,-0.48 1.85,-0.21 1.96,-0.06 2.23,-0.06 2.4,-0.18';
const O = '1.3,-1.98 1.08,-1.98 0.86,-1.91 0.61,-1.72 0.48,-1.51 0.39,-1.16 0.43,-0.64 0.57,-0.34 0.79,-0.13 1.12,-0.03 1.37,-0.05 1.63,-0.18 1.87,-0.52 1.95,-0.88 1.9,-1.41 1.73,-1.73 1.51,-1.91 1.28,-1.98 1.12,-1.97';
const LOOP_UP = '-0.21,-0.04 -0.04,-0.07 0.14,-0.17 0.48,-0.54 0.66,-0.86 0.85,-1.26 1.01,-1.71 1.19,-2.4 1.33,-3.24 1.39,-3.95 1.38,-4.6 1.29,-4.88 1.11,-5.0 0.91,-4.99 0.78,-4.89 0.69,-4.7 0.66,-4.4 0.66,-1.21';
const U1 = '0.52,-1.92 0.53,-0.56 0.64,-0.23 0.78,-0.1 0.95,-0.04 1.31,-0.06 1.55,-0.18 1.75,-0.43 1.87,-0.7 1.9,-1.3 1.91,-1.92';
const CAP = (x) => `${(x - .58).toFixed(2)},-2.59 ${x.toFixed(2)},-3.18! ${(x + .58).toFixed(2)},-2.59`;
const E = '-0.1,-0.05 0.26,-0.13 0.64,-0.35 1.14,-0.82 1.33,-1.24 1.35,-1.5 1.28,-1.77 1.15,-1.91 1.01,-1.97 0.74,-1.97 0.61,-1.91 0.47,-1.77 0.36,-1.51 0.38,-0.91 0.5,-0.6 0.68,-0.33 0.93,-0.12 1.27,-0.04 1.54,-0.11 1.82,-0.35';

const L = (ch, say, word, emoji, strokes) => ({ ch, say, word, emoji, strokes });
const S = (p, n) => ({ p, n });
const DOT = (x, y) => ({ dot: [x, y], n: 'dấu chấm' });

window.LETTERS = [
  L('a', 'a', 'con gà', '🐔', [S(BOWL, 'nét cong kín'), S(HOOK, 'nét móc ngược')]),
  L('ă', 'á', 'mặt trăng', '🌙', [S(BOWL, 'nét cong kín'), S(HOOK, 'nét móc ngược'),
    S('0.63,-3.25 0.67,-3.01 0.76,-2.83 0.91,-2.69 1.12,-2.63 1.4,-2.66 1.57,-2.78 1.69,-2.96 1.74,-3.25', 'dấu trăng')]),
  L('â', 'ớ', 'cái cây', '🌳', [S(BOWL, 'nét cong kín'), S(HOOK, 'nét móc ngược'), S(CAP(1.19), 'dấu mũ')]),
  L('b', 'bờ', 'con bò', '🐄', [S(LOOP_UP + ' 0.65,-0.7', 'nét khuyết trên'),
    S('0.65,-0.7 0.8,-0.27 0.98,-0.1 1.32,-0.03 1.66,-0.13 1.93,-0.41 2.06,-0.73 2.11,-1.02 2.09,-1.5 2.01,-1.83 1.87,-2.0 1.72,-2.02 1.61,-1.95 1.58,-1.77 1.69,-1.63 1.9,-1.55 2.11,-1.55 2.35,-1.61 2.57,-1.75', 'nét thắt')]),
  L('c', 'cờ', 'con cá', '🐟', [S('1.74,-1.73 1.52,-1.9 1.32,-1.97 1.06,-1.98 0.8,-1.9 0.59,-1.72 0.46,-1.5 0.37,-0.92 0.41,-0.62 0.51,-0.38 0.66,-0.2 0.83,-0.09 1.11,-0.03 1.4,-0.06 1.61,-0.16 1.81,-0.35', 'nét cong trái')]),
  L('d', 'dờ', 'con dê', '🐐', [S(BOWL, 'nét cong kín'), S('1.84,-4.97 ' + HOOK.slice(HOOK.indexOf(' ') + 1), 'nét móc ngược')]),
  L('đ', 'đờ', 'cái đèn', '💡', [S(BOWL, 'nét cong kín'), S('1.84,-4.97 ' + HOOK.slice(HOOK.indexOf(' ') + 1), 'nét móc ngược'), S('1.22,-3.4 2.27,-3.4', 'nét ngang')]),
  L('e', 'e', 'que kem', '🍦', [S(E, 'nét thắt')]),
  L('ê', 'ê', 'quả lê', '🍐', [S(E, 'nét thắt'), S(CAP(0.86), 'dấu mũ')]),
  L('g', 'gờ', 'con gấu', '🐻', [S(BOWL, 'nét cong kín'),
    S('1.84,-1.96 1.83,-0.5 1.82,0.5 1.84,2.12 1.8,2.5 1.71,2.75 1.59,2.9 1.47,2.97 1.27,3.0 1.03,2.92 0.87,2.67 0.84,2.23 0.9,1.8 1.02,1.42 1.3,0.92 1.6,0.58 1.85,0.36 2.05,0.23 2.4,-0.04', 'nét khuyết dưới')]),
  L('h', 'hờ', 'bông hoa', '🌸', [S(LOOP_UP + ' 0.64,-0.06', 'nét khuyết trên'),
    S('0.64,-1.2 0.84,-1.53 1.0,-1.8 1.47,-1.98 1.71,-1.96 1.85,-1.89 1.98,-1.73 2.05,-1.46 2.05,-0.32 2.09,-0.16 2.18,-0.06 2.35,-0.04 2.49,-0.08 2.62,-0.19', 'nét móc hai đầu')]),
  L('i', 'i', 'con chim', '🐦', [S('0.52,-1.96 0.53,-1.0 0.54,-0.21 0.59,-0.11 0.71,-0.04 0.94,-0.07 1.1,-0.19', 'nét móc ngược'), DOT(0.53, -2.96)]),
  L('k', 'ca', 'cái kẹo', '🍬', [S(LOOP_UP + ' 0.64,-0.06', 'nét khuyết trên'),
    S('0.66,-1.3 0.82,-1.48 0.99,-1.69 1.39,-1.95 1.64,-1.97 1.81,-1.85 1.86,-1.67 1.8,-1.43 1.6,-1.22 0.91,-0.95 0.68,-0.95! 0.94,-0.82 1.25,-0.43 1.64,-0.08 1.79,-0.04 2.02,-0.07 2.25,-0.26', 'nét thắt giữa')]),
  L('l', 'lờ', 'chiếc lá', '🍃', [S(LOOP_UP + ' 0.64,-0.61 0.67,-0.22 0.77,-0.07 1.01,-0.05 1.16,-0.12 1.23,-0.21', 'nét khuyết trên')]),
  L('m', 'mờ', 'con mèo', '🐱', [S('0.52,-1.96 0.53,-1.0 0.52,-0.06', 'nét sổ'),
    S('0.54,-1.5 0.69,-1.6 0.98,-1.9 1.13,-1.96 1.41,-1.98 1.62,-1.91 1.75,-1.79 1.86,-1.51 1.87,-0.8 1.86,-0.06', 'nét móc xuôi'),
    S('1.87,-1.5 2.01,-1.58 2.15,-1.78 2.38,-1.93 2.75,-1.98 2.97,-1.9 3.1,-1.77 3.19,-1.52 3.2,-0.8 3.22,-0.2 3.3,-0.08 3.39,-0.04 3.64,-0.08 3.77,-0.19', 'nét móc hai đầu')]),
  L('n', 'nờ', 'chùm nho', '🍇', [S('0.52,-1.96 0.53,-1.0 0.52,-0.06', 'nét sổ'),
    S('0.54,-1.5 0.68,-1.59 0.93,-1.86 1.16,-1.96 1.46,-1.98 1.69,-1.9 1.84,-1.74 1.92,-1.49 1.93,-0.8 1.95,-0.19 2.04,-0.07 2.23,-0.04 2.37,-0.08 2.5,-0.19', 'nét móc hai đầu')]),
  L('o', 'o', 'con ong', '🐝', [S(O, 'nét cong kín')]),
  L('ô', 'ô', 'cái ô', '☂️', [S(O, 'nét cong kín'), S(CAP(1.17), 'dấu mũ')]),
  L('ơ', 'ơ', 'cái nơ', '🎀', [S('1.59,-1.92 1.28,-1.98 0.94,-1.95 0.75,-1.85 0.55,-1.64 0.42,-1.33 0.39,-0.86 0.46,-0.55 0.62,-0.28 0.87,-0.09 1.23,-0.03 1.59,-0.15 1.8,-0.38 1.94,-0.78 1.94,-1.23 1.86,-1.51 1.6,-1.91', 'nét cong kín'),
    S('1.6,-1.92 1.89,-2.05 2.03,-2.2 2.07,-2.42 1.97,-2.71', 'dấu râu')]),
  L('p', 'pờ', 'đèn pin', '🔦', [S('0.55,-1.94 0.56,0.5 0.55,2.97', 'nét sổ'),
    S('0.57,-1.5 0.69,-1.58 0.94,-1.85 1.18,-1.96 1.47,-1.98 1.71,-1.89 1.89,-1.66 1.95,-1.39 1.84,-0.52 1.87,-0.23 2.0,-0.08 2.11,-0.04 2.35,-0.07 2.5,-0.18', 'nét móc hai đầu')]),
  L('q', 'cu', 'quả táo', '🍎', [S(BOWL, 'nét cong kín'), S('1.84,-1.94 1.83,0.5 1.84,2.97', 'nét sổ')]),
  L('r', 'rờ', 'con rùa', '🐢', [S('-0.22,-0.03 0.09,-0.14 0.31,-0.45 0.47,-1.03 0.53,-1.75 0.53,-2.0 0.44,-2.23 0.35,-2.28 0.19,-2.24 0.13,-2.05 0.19,-1.88 0.31,-1.79 0.55,-1.77', 'nét thắt'),
    S('0.55,-1.77 0.77,-1.78 1.26,-1.92 1.54,-1.87 1.66,-1.63 1.64,-0.9 1.62,-0.22 1.65,-0.14 1.79,-0.04 1.97,-0.05 2.17,-0.18', 'nét móc ngược')]),
  L('s', 'sờ', 'ngôi sao', '⭐', [S('-0.22,-0.04 0.06,-0.13 0.34,-0.46 0.54,-0.89 0.75,-1.6 0.81,-1.96 0.87,-2.09', 'nét hất'),
    S('0.87,-2.09 0.81,-1.9 0.82,-1.64 1.2,-1.32 1.61,-1.0 1.73,-0.77 1.75,-0.54 1.66,-0.24 1.43,-0.06 1.06,-0.03 0.68,-0.17', 'nét cong phải')]),
  L('t', 'tờ', 'con tôm', '🦐', [S('0.65,-2.8 0.65,-1.5 0.65,-0.39 0.69,-0.21 0.81,-0.07 1.05,-0.04 1.2,-0.09 1.36,-0.24', 'nét móc ngược'), S('0.19,-1.91 1.29,-1.91', 'nét ngang')]),
  L('u', 'u', 'con cú', '🦉', [S(U1, 'nét móc ngược'), S('1.91,-1.94 1.9,-1.2 1.89,-0.5 1.92,-0.22 2.04,-0.05 2.31,-0.06 2.47,-0.18', 'nét móc ngược')]),
  L('ư', 'ư', 'sư tử', '🦁', [S(U1, 'nét móc ngược'), S('1.91,-1.94 1.9,-1.2 1.89,-0.5 1.92,-0.22 2.04,-0.05 2.31,-0.06 2.47,-0.18', 'nét móc ngược'),
    S('1.93,-1.98 2.31,-2.08 2.44,-2.21 2.49,-2.45 2.37,-2.72', 'dấu râu')]),
  L('v', 'vờ', 'con voi', '🐘', [S('-0.13,-1.46 -0.07,-1.75 0.07,-1.92 0.31,-1.97 0.54,-1.85 0.62,-1.61 0.63,-0.66 0.68,-0.41 0.88,-0.13 1.08,-0.04 1.25,-0.03 1.6,-0.14 1.84,-0.43 1.96,-0.86 1.96,-1.53', 'nét móc hai đầu'),
    S('1.96,-1.53 1.88,-1.82 1.75,-1.98 1.6,-2.03 1.47,-1.92 1.46,-1.72 1.62,-1.59 1.91,-1.55 2.19,-1.6 2.43,-1.75', 'nét thắt nhỏ')]),
  L('x', 'xờ', 'xe ô tô', '🚗', [S('0.34,-1.4 0.42,-1.67 0.53,-1.85 0.66,-1.95 0.9,-1.98 1.04,-1.94 1.17,-1.83 1.35,-1.41 1.41,-1.05 1.35,-0.62 1.13,-0.23 0.92,-0.06 0.71,-0.04 0.54,-0.1 0.32,-0.36', 'nét cong phải'),
    S('2.45,-1.52 2.4,-1.72 2.25,-1.92 1.98,-1.98 1.86,-1.95 1.7,-1.82 1.52,-1.43 1.43,-1.05 1.48,-0.66 1.64,-0.23 1.88,-0.05 2.21,-0.07 2.38,-0.2 2.5,-0.37', 'nét cong trái')]),
  L('y', 'i dài', 'máy bay', '✈️', [S(U1, 'nét móc ngược'),
    S('1.91,-1.94 1.89,-0.5 1.89,0.5 1.91,2.05 1.86,2.55 1.77,2.77 1.65,2.91 1.47,2.99 1.26,2.99 1.03,2.85 0.93,2.63 0.9,2.36 0.99,1.7 1.09,1.4 1.41,0.85 1.69,0.57 1.92,0.35 2.09,0.25 2.46,-0.04', 'nét khuyết dưới')]),
];

/* Câu tập viết: chia theo chủ đề, trong mỗi chủ đề xếp từ ngắn đến dài. [câu, lời giải nghĩa, hình].
   Thêm câu: chép một dòng vào chủ đề, rồi chạy lại tools/texts.js + tools/gen_audio_google.py để có giọng đọc. */
window.SENT_GROUPS = [
  ['Gia đình', '👨‍👩‍👧', [
    ['Mẹ bế bé.', 'Mẹ ôm em bé vào lòng.', '👩‍🍼'],
    ['Bố đi làm.', 'Buổi sáng bố đi đến chỗ làm việc.', '👨‍💼'],
    ['Bé chào bà.', 'Bé khoanh tay chào bà thật lễ phép.', '👵'],
    ['Bà kể chuyện.', 'Bà kể cho các cháu nghe một câu chuyện hay.', '👵📖'],
    ['Bố đi xe máy.', 'Bố ngồi trên xe máy đi làm.', '👨🛵'],
    ['Em yêu bố mẹ.', 'Em rất thương bố và mẹ của em.', '👨‍👩‍👧❤️'],
    ['Bà ru bé ngủ.', 'Bà hát ru để em bé ngủ ngon.', '👵😴'],
    ['Ông đọc báo.', 'Ông ngồi đọc tờ báo mới.', '👴📰'],
    ['Chị cho em quả táo.', 'Chị lấy quả táo đưa cho em ăn.', '👧🍎'],
    ['Anh dắt em đi chơi.', 'Anh nắm tay em và cùng đi chơi.', '👦🧒'],
    ['Mẹ nấu cơm cho cả nhà.', 'Mẹ làm bữa cơm để cả nhà cùng ăn.', '👩‍🍳🍚'],
    ['Bé giúp mẹ quét nhà.', 'Bé cầm chổi quét nhà cho sạch, giúp mẹ đỡ mệt.', '🧹👩'],
    ['Bé tặng hoa cho bà.', 'Bé hái bông hoa tươi đem tặng bà.', '💐👵'],
    ['Cả nhà ăn cơm vui vẻ.', 'Bố mẹ và các con cùng ngồi ăn cơm, ai cũng vui.', '👨‍👩‍👧‍👦🍲'],
    ['Bố mẹ đưa bé đi công viên.', 'Cuối tuần bố mẹ đưa bé ra công viên chơi.', '👨‍👩‍👧🌳'],
    ['Ông bà rất yêu các cháu.', 'Ông bà thương yêu và chăm sóc các cháu.', '👴👵🧒'],
    ['Chủ nhật cả nhà đi chơi xa.', 'Ngày Chủ nhật cả nhà cùng đi chơi ở một nơi xa.', '🚗🏞️'],
    ['Con ngoan nghe lời bố mẹ.', 'Bé biết nghe lời bố mẹ dạy bảo.', '👶👨‍👩‍👧'],
  ]],
  ['Trường lớp', '🏫', [
    ['Bé đi học.', 'Bạn nhỏ đeo cặp sách đi đến trường.', '🎒🏫'],
    ['Em đọc sách.', 'Em mở sách ra và đọc từng chữ.', '📖'],
    ['Em tô màu đỏ.', 'Em cầm bút màu đỏ tô vào tranh.', '🖍️'],
    ['Em chào cô giáo.', 'Vào lớp, em chào cô giáo thật lễ phép.', '🙇‍♀️👩‍🏫'],
    ['Em có cái cặp mới.', 'Mẹ mua cho em một chiếc cặp sách mới.', '🎒✨'],
    ['Cô dạy em tập viết.', 'Cô giáo chỉ cho em cách viết chữ đẹp.', '👩‍🏫✏️'],
    ['Em cầm bút viết bài.', 'Em cầm bút và viết bài vào vở.', '✏️📓'],
    ['Em xếp hàng vào lớp.', 'Nghe tiếng trống, em xếp hàng ngay ngắn rồi vào lớp.', '🧒🧒🧒🏫'],
    ['Em học bài chăm chỉ.', 'Em ngồi học bài thật chăm, không lười biếng.', '📚🧒'],
    ['Lớp em có nhiều bạn nhỏ.', 'Trong lớp có rất nhiều bạn cùng học với em.', '🧒👧👦'],
    ['Em kết bạn với bạn mới.', 'Em làm quen và chơi cùng một bạn mới đến lớp.', '🤝🧒'],
    ['Em cất sách vở vào cặp.', 'Học xong, em xếp sách vở gọn gàng vào cặp.', '📚🎒'],
    ['Em xin phép cô ra ngoài.', 'Muốn ra ngoài, em giơ tay xin phép cô giáo.', '🙋👩‍🏫'],
    ['Cô khen em viết chữ đẹp.', 'Em viết chữ rất đẹp nên cô giáo khen em.', '👩‍🏫👍'],
    ['Giờ ra chơi bé chơi nhảy dây.', 'Đến giờ ra chơi, bé cùng các bạn chơi nhảy dây.', '🪢🧒'],
    ['Bạn Lan hay giúp đỡ mọi người.', 'Bạn Lan luôn sẵn lòng giúp các bạn trong lớp.', '👧🤲'],
    ['Trường em có sân chơi rộng.', 'Sân trường em rộng nên các bạn chạy nhảy thoải mái.', '🏫⛹️'],
    ['Em đến trường với bạn bè.', 'Sáng nào em cũng đi học cùng các bạn.', '🚶🚶‍♀️🏫'],
  ]],
  ['Con vật', '🐶', [
    ['Mèo bắt chuột.', 'Chú mèo chạy theo để bắt con chuột.', '🐱🐭'],
    ['Chó giữ nhà.', 'Con chó trông nhà, thấy người lạ là sủa.', '🐶🏠'],
    ['Bò ăn cỏ.', 'Con bò đứng gặm cỏ xanh trên đồng.', '🐄🌿'],
    ['Cá bơi trong nước.', 'Đàn cá bơi lội dưới nước.', '🐟💧'],
    ['Vịt bơi dưới ao.', 'Đàn vịt vừa bơi vừa kêu cạp cạp dưới ao.', '🦆'],
    ['Chim hót líu lo.', 'Chú chim hót những tiếng líu lo thật vui tai.', '🐦🎶'],
    ['Ếch kêu ộp ộp.', 'Chú ếch ngồi bên ao và kêu ộp ộp.', '🐸'],
    ['Rùa bò rất chậm.', 'Con rùa đi chậm lắm, từng bước từng bước một.', '🐢'],
    ['Voi có vòi dài.', 'Con voi to lớn có chiếc vòi dài để uống nước.', '🐘'],
    ['Thỏ thích ăn cà rốt.', 'Chú thỏ trắng rất thích gặm củ cà rốt.', '🐰🥕'],
    ['Bướm bay trên hoa.', 'Chú bướm đủ màu sắc bay lượn trên những bông hoa.', '🦋🌸'],
    ['Gà trống gáy ò ó o.', 'Buổi sáng chú gà trống kêu ò ó o để gọi mọi người dậy.', '🐓🌅'],
    ['Chú mèo ngủ trên ghế.', 'Chú mèo cuộn tròn ngủ ngon lành trên chiếc ghế.', '🐈😴'],
    ['Ong chăm chỉ hút mật hoa.', 'Con ong bay đi bay lại để hút mật từ những bông hoa.', '🐝🌼'],
    ['Gà mẹ dẫn đàn gà con.', 'Gà mẹ đi trước, đàn gà con chạy theo sau.', '🐔🐥'],
    ['Con khỉ leo cây rất giỏi.', 'Con khỉ nhanh nhẹn trèo lên cây cao.', '🐒🌳'],
    ['Sư tử gầm lên rất to.', 'Chú sư tử gầm lên một tiếng thật to làm các con vật sợ.', '🦁'],
    ['Chú cá heo nhảy trên sóng.', 'Chú cá heo thông minh nhảy lên khỏi mặt biển.', '🐬🌊'],
  ]],
  ['Cây cối và thiên nhiên', '🌳', [
    ['Hoa hồng đỏ.', 'Bông hoa hồng có màu đỏ thật đẹp.', '🌹'],
    ['Lá cây xanh.', 'Những chiếc lá trên cây có màu xanh.', '🍃'],
    ['Mặt trời mọc.', 'Buổi sáng, mặt trời nhô lên và trời sáng dần.', '🌅'],
    ['Sao lấp lánh.', 'Ban đêm những ngôi sao sáng lấp lánh trên trời.', '🌟🌌'],
    ['Ông trồng cây.', 'Ông đào đất và trồng một cái cây nhỏ.', '👴🌱'],
    ['Bé tưới cây.', 'Bé cầm bình tưới nước cho cây mau lớn.', '🧒🪴'],
    ['Cây cao bóng mát.', 'Cây to có nhiều lá nên che mát cho mọi người.', '🌳'],
    ['Trăng rất sáng.', 'Đêm rằm, mặt trăng tròn và sáng.', '🌕'],
    ['Gió thổi nhẹ nhàng.', 'Làn gió nhẹ thổi làm lá cây đung đưa.', '🍃💨'],
    ['Sông chảy ra biển.', 'Dòng sông chảy mãi rồi đổ ra biển lớn.', '🏞️🌊'],
    ['Hoa sen nở trong hồ.', 'Bông sen hồng nở thơm giữa mặt hồ.', '🪷'],
    ['Núi cao có mây trắng.', 'Trên đỉnh núi cao có những đám mây trắng bay qua.', '⛰️☁️'],
    ['Chim làm tổ trên cây.', 'Chim mẹ làm tổ trên cành cây để đẻ trứng.', '🪺🌳'],
    ['Cánh đồng lúa chín vàng.', 'Lúa chín nên cả cánh đồng có màu vàng óng.', '🌾'],
    ['Vườn nhà em có nhiều hoa.', 'Trong vườn nhà em trồng rất nhiều loài hoa.', '🏡🌷'],
    ['Bé nhặt lá rơi trong sân.', 'Lá rụng đầy sân, bé cúi xuống nhặt từng chiếc.', '🍂🧒'],
  ]],
  ['Thời tiết và mùa', '🌦️', [
    ['Trời mưa to.', 'Mưa rơi rất nhiều, bé nhớ mang ô nhé.', '🌧️☂️'],
    ['Trời nắng đẹp.', 'Hôm nay trời nắng, bầu trời trong xanh.', '☀️'],
    ['Mùa xuân hoa nở.', 'Mùa xuân đến, các loài hoa đua nhau nở.', '🌸'],
    ['Mùa hè trời nóng.', 'Mùa hè nắng gắt nên trời rất nóng.', '🥵☀️'],
    ['Mùa đông trời lạnh.', 'Mùa đông gió rét nên trời rất lạnh.', '🥶❄️'],
    ['Bé mặc áo ấm.', 'Trời lạnh nên bé mặc áo ấm để khỏi bị ốm.', '🧥🧒'],
    ['Gió thổi lá rơi.', 'Mùa thu gió thổi làm lá vàng rơi xuống.', '🍂'],
    ['Trời tối đèn sáng.', 'Khi trời tối, mọi người bật đèn cho sáng.', '🌙💡'],
    ['Sấm chớp đùng đùng.', 'Trời có sấm chớp, nghe tiếng đùng đùng thật to.', '⛈️'],
    ['Trung thu bé rước đèn.', 'Đêm Trung thu, bé cầm đèn lồng đi chơi cùng các bạn.', '🏮🌕'],
    ['Mưa tạnh cầu vồng hiện ra.', 'Mưa tạnh rồi, trên trời hiện ra chiếc cầu vồng nhiều màu.', '🌈'],
    ['Tết đến nhà em có hoa đào.', 'Tết đến, nhà em cắm cành đào hồng để đón xuân.', '🎋🌸'],
    ['Hôm nay trời nắng bé đội mũ.', 'Trời nắng to nên bé đội mũ khi ra ngoài chơi.', '👒☀️'],
  ]],
  ['Ăn uống và đồ vật', '🍎', [
    ['Bé ăn cơm.', 'Đến bữa, bé ngồi vào bàn ăn cơm.', '🍚🧒'],
    ['Quả táo đỏ.', 'Quả táo chín có màu đỏ, ăn rất ngon.', '🍎'],
    ['Bé uống sữa.', 'Mỗi ngày bé uống sữa để mau lớn.', '🥛'],
    ['Cam ngọt quá.', 'Quả cam chín ăn rất ngọt.', '🍊'],
    ['Chuối chín vàng.', 'Nải chuối chín có màu vàng thơm.', '🍌'],
    ['Mẹ rửa rau.', 'Mẹ rửa rau thật sạch trước khi nấu.', '🥬👩'],
    ['Canh chua ngon.', 'Bát canh chua có vị chua chua rất ngon miệng.', '🍲'],
    ['Cái bát đựng cơm.', 'Chiếc bát được dùng để đựng cơm cho bé ăn.', '🥣'],
    ['Cái bàn có bốn chân.', 'Chiếc bàn đứng được là nhờ có bốn cái chân.', '🪑'],
    ['Đèn sáng cả nhà.', 'Bật đèn lên thì cả căn nhà sáng rõ.', '💡🏠'],
    ['Bé thích ăn bánh mì.', 'Bé thích ăn bánh mì mềm và thơm.', '🥖'],
    ['Bé cầm thìa xúc cơm.', 'Bé tự cầm thìa và xúc cơm ăn.', '🥄🍚'],
    ['Nhà em có cái quạt.', 'Quạt quay vù vù làm cho mát.', '🌀'],
    ['Em rửa tay trước khi ăn.', 'Trước khi ăn em rửa tay bằng xà phòng cho sạch.', '🧼🙌'],
    ['Quả xoài chín thơm lừng.', 'Quả xoài chín vàng, có mùi thơm thật dễ chịu.', '🥭'],
    ['Mẹ mua cho bé quả dưa hấu.', 'Mẹ mua về quả dưa hấu ruột đỏ, ngọt mát.', '🍉👩'],
    ['Mẹ cắt bưởi cho cả nhà ăn.', 'Mẹ bóc và chia múi bưởi cho mọi người cùng ăn.', '🍊👩‍🍳'],
  ]],
  ['Việc hằng ngày', '🏃', [
    ['Bé ngủ ngon.', 'Bé nằm ngủ một giấc thật say.', '😴🛏️'],
    ['Bé rửa mặt.', 'Sáng dậy, bé rửa mặt cho tỉnh táo.', '🧼😊'],
    ['Bé đánh răng.', 'Bé chải răng sạch sẽ mỗi ngày.', '🪥😁'],
    ['Em tập thể dục.', 'Buổi sáng em tập thể dục cho khỏe người.', '🤸'],
    ['Bé vẽ tranh.', 'Bé cầm bút màu và vẽ một bức tranh đẹp.', '🎨🖌️'],
    ['Bé đạp xe đạp.', 'Bé ngồi lên xe và đạp vòng quanh sân.', '🚲'],
    ['Em hát bài hát vui.', 'Em cất tiếng hát một bài hát vui.', '🎤🎶'],
    ['Bé chạy nhảy trên sân.', 'Bé chạy nhảy vui vẻ trên sân chơi.', '🏃‍♀️'],
    ['Bé thích chơi với bạn.', 'Bé thích cùng các bạn chơi trò chơi.', '🧒🧸'],
    ['Buổi sáng em dậy sớm.', 'Mỗi sáng em thức dậy thật sớm để đi học.', '⏰🌅'],
    ['Bé xếp đồ chơi gọn gàng.', 'Chơi xong, bé cất đồ chơi vào hộp cho gọn.', '🧸📦'],
    ['Em cất giày dép ngay ngắn.', 'Em xếp giày dép thẳng hàng ở góc nhà.', '👟👟'],
    ['Buổi tối bé đi ngủ sớm.', 'Tối đến, bé đi ngủ sớm để mai dậy khỏe.', '🌙🛏️'],
    ['Em nói lời cảm ơn và xin lỗi.', 'Em biết nói cảm ơn khi được giúp và xin lỗi khi mắc lỗi.', '🙏😊'],
    ['Bé tắm cho búp bê.', 'Bé tắm rửa và mặc áo cho búp bê của mình.', '🪆🛁'],
    ['Em biết xếp hàng lần lượt.', 'Em đứng chờ đến lượt chứ không chen lấn.', '🧒🧒🧒'],
  ]],
];
window.SENTENCES = [];
window.SENT_GROUPS.forEach(([name, emoji, items], g) => items.forEach(([t, m, e]) => window.SENTENCES.push({ t, m, e, g })));
})();

/* Chuỗi điểm → đường cong mượt (Catmull-Rom → Bézier), dùng chung cho hình vẽ và để kiểm tra nét bé viết. */
window.strokePath = (p) => {
  const pts = p.trim().split(/\s+/).map(s => { const c = s.endsWith('!'); const [x, y] = s.replace('!', '').split(',').map(Number); return { x, y, c }; });
  const runs = [[]];
  pts.forEach((q, i) => { runs[runs.length - 1].push(q); if (q.c && i < pts.length - 1) runs.push([q]); });
  const f = n => +n.toFixed(3);
  let d = `M${f(pts[0].x)} ${f(pts[0].y)}`;
  for (const r of runs) for (let i = 0; i < r.length - 1; i++) {
    const p0 = r[i - 1] || r[i], p1 = r[i], p2 = r[i + 1], p3 = r[i + 2] || p2;
    d += `C${f(p1.x + (p2.x - p0.x) / 6)} ${f(p1.y + (p2.y - p0.y) / 6)} ${f(p2.x - (p3.x - p1.x) / 6)} ${f(p2.y - (p3.y - p1.y) / 6)} ${f(p2.x)} ${f(p2.y)}`;
  }
  return d;
};

/* Chiều viết của một nét, tính từ đoạn đầu (khoảng 0,8 li) của nét. */
window.strokeDir = (s) => {
  if (s.dot) return 'chấm một chấm nhỏ ở trên đầu';
  const pts = s.p.trim().split(/\s+/).map(t => t.replace('!', '').split(',').map(Number));
  let a = pts[0], b = pts[pts.length - 1], run = 0;
  for (let i = 1; i < pts.length; i++) {
    run += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (run >= .8) { b = pts[i]; break; }
  }
  const dx = b[0] - a[0], dy = b[1] - a[1];
  if (Math.abs(dy) > Math.abs(dx) * 1.3) return dy > 0 ? 'viết từ trên xuống' : 'viết từ dưới lên';
  if (Math.abs(dx) > Math.abs(dy) * 1.3) return dx > 0 ? 'viết từ trái sang phải' : 'viết từ phải sang trái';
  return dy < 0 ? (dx > 0 ? 'đưa bút chéo lên bên phải' : 'đưa bút chéo lên bên trái') : (dx > 0 ? 'đưa bút chéo xuống bên phải' : 'đưa bút chéo xuống bên trái');
};

/* Mọi câu game đọc lên. Âm thanh thu sẵn (audio/) được tạo từ đúng các câu này – sửa câu ở đây thì chạy lại tools/gen_audio_google.py. */
window.SAY = {
  intro: l => `Chữ ${l.say}. ${l.say}, ${l.word}.`,
  name: l => `Chữ ${l.say}.`,
  word: l => `${l.say}, ${l.word}.`,
  stroke: (s, j) => `Nét ${j + 1}: ${s.n}, ${strokeDir(s)}.`,
  levels: ['Bây giờ con tô theo nét nhé.', 'Bây giờ con viết theo các chấm nhé.', 'Bây giờ con tự viết nhé. Bắt đầu từ chấm màu.'],
  praise: ['Giỏi quá!', 'Con viết đẹp lắm!', 'Tuyệt vời!', 'Đúng rồi, giỏi lắm!'],
  yourTurn: ['Con tô theo nhé!', 'Đến lượt con!'],
  sent: ['Con viết đẹp quá!', 'Con viết tốt lắm!', 'Con tô gọn trong nét chữ hơn nhé!', 'Con cố gắng lắm! Lần sau tô kín nét hơn nhé.', 'Con hãy tô theo các chữ màu tím nhạt trước nhé!'],
  chip: w => w.replace(/[.,!?]/g, ''),
};
/* slow: câu cho bé tập viết và từng từ (đọc chậm hơn). */
window.spokenTexts = () => {
  const S = window.SAY, normal = new Set(), slow = new Set();
  for (const l of LETTERS) { [S.intro(l), S.name(l), S.word(l)].forEach(t => normal.add(t)); l.strokes.forEach((s, j) => normal.add(S.stroke(s, j))); }
  [...S.levels, ...S.praise, ...S.yourTurn, ...S.sent].forEach(t => normal.add(t));
  for (const s of SENTENCES) { slow.add(s.t); normal.add(s.m); s.t.split(' ').forEach(w => slow.add(S.chip(w))); }
  return { normal: [...normal].filter(t => !slow.has(t)), slow: [...slow] };
};
