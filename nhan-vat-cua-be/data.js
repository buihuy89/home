/* Nhân vật của bé – dữ liệu: các bậc khó, món quà, màu chìa khoá và MỌI câu game đọc lên.
   Giọng đọc là file mp3 thu sẵn nên câu phải cố định: tên bé và tên nhân vật chỉ hiện trên màn hình, không đọc. */

/* Mê cung: c × r là cỡ lưới trên máy tính bảng nằm ngang (máy nhỏ thì tự giảm cho ô đủ to để chạm).
   twist cao = hành lang dài ít rẽ; thấp = nhiều ngã rẽ, ngõ cụt. loops > 0 = có đường vòng (dễ hơn). */
window.MAZE_TIERS = [
  { c: 8,  r: 6,  twist: .85, loops: .10, stars: 0, doors: 0, portals: 0, best: 2 },
  { c: 10, r: 7,  twist: .75, loops: .04, stars: 0, doors: 0, portals: 0, best: 3 },
  { c: 12, r: 8,  twist: .60, loops: 0,   stars: 2, doors: 0, portals: 0, best: 4 },
  { c: 13, r: 9,  twist: .55, loops: 0,   stars: 3, doors: 1, portals: 0, best: 6 },
  { c: 15, r: 10, twist: .50, loops: 0,   stars: 3, doors: 2, portals: 0, best: 6 },
  { c: 16, r: 11, twist: .50, loops: 0,   stars: 4, doors: 2, portals: 1, best: 6 },
  { c: 18, r: 12, twist: .45, loops: 0,   stars: 5, doors: 3, portals: 1, best: 6 },
  { c: 20, r: 13, twist: .40, loops: 0,   stars: 6, doors: 4, portals: 2, best: 6 },
];

/* Nhặt quà: n = số quà cần nhặt, d = số món "gây nhầm" (khác món cần nhặt, chạm vào thì bật ra, không bị trừ gì). */
window.PICK_TIERS = [
  { n: 5,  d: 0 },
  { n: 8,  d: 0 },
  { n: 10, d: 3 },
  { n: 12, d: 4 },
  { n: 15, d: 5 },
  { n: 20, d: 6 },
];

/* [hình, tên đọc]. 🎁 "món quà" dùng khi bố mẹ chọn tranh bé vẽ làm quà. */
window.GIFTS = [['🐟', 'con cá'], ['⭐', 'ngôi sao'], ['🍎', 'quả táo'], ['🍌', 'quả chuối'], ['🥕', 'củ cà rốt'],
  ['🎈', 'quả bóng bay'], ['🍓', 'quả dâu'], ['🍪', 'cái bánh quy'], ['🦋', 'con bướm'], ['🌸', 'bông hoa']];
window.GENERIC_GIFT = 'món quà';

/* Cửa và chìa khoá: màu + hình (để bé không phân biệt được màu vẫn nhận ra: tròn, vuông, tam giác, thoi). */
window.KEY_COLORS = [
  { name: 'đỏ', hex: '#ff5a5f', dark: '#b52a30' },
  { name: 'xanh dương', hex: '#3f86e8', dark: '#1f56a8' },
  { name: 'xanh lá', hex: '#2fb257', dark: '#1b7a3a' },
  { name: 'tím', hex: '#a05cf0', dark: '#6a2eb5' },
];

const NUMW = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín', 'mười', 'mười một', 'mười hai', 'mười ba', 'mười bốn',
  'mười lăm', 'mười sáu', 'mười bảy', 'mười tám', 'mười chín', 'hai mươi'];
const cap = s => s[0].toUpperCase() + s.slice(1);

window.SAY = {
  hello: 'Xin chào! Mình cùng chơi nhé!',
  num: n => cap(NUMW[n]) + '!',
  // Mê cung
  mazeIntro: g => `Con ơi, dẫn nhân vật đi tìm ${g} nhé!`,
  needStars: n => `Nhặt đủ ${NUMW[n]} ngôi sao trước nhé!`,
  keysRule: 'Chìa khóa màu nào thì mở cửa màu đó nhé!',
  portalRule: 'Đi vào cổng xoáy để bay sang chỗ khác nhé!',
  starsDone: 'Đủ ngôi sao rồi! Giờ đi tìm quà nào!',
  starsLeft: k => `Còn thiếu ${NUMW[k]} ngôi sao. Mình đi tìm tiếp nhé!`,
  gotKey: c => `Con có chìa khóa màu ${KEY_COLORS[c].name} rồi!`,
  needKey: c => `Cửa này cần chìa khóa màu ${KEY_COLORS[c].name} nhé.`,
  doorOpen: 'Cửa mở rồi!',
  hint: 'Đi theo dấu chân nhé!',
  mazeWin: g => `Giỏi quá! Nhân vật tìm được ${g} rồi!`,
  // Nhặt quà
  pickIntro: (n, g) => `Con ơi, giúp nhân vật nhặt ${NUMW[n]} ${g} nhé!`,
  pickRule: 'Chỉ nhặt đúng món quà thôi nhé!',
  pickWrong: 'Ơ, cái này không phải. Mình nhặt món khác nhé!',
  pickWin: n => `Giỏi quá! Đủ ${NUMW[n]} rồi!`,
  // Chung
  end: 'Giỏi quá! Hôm nay mình chơi xong rồi. Mai mình chơi tiếp nhé!',
};

/* Mọi câu game có thể đọc (cho tools/texts.js → tools/gen_audio_google.py). Thêm câu mới trong SAY thì thêm vào đây. */
window.spokenTexts = () => {
  const S = window.SAY, t = new Set(), gifts = window.GIFTS.map(g => g[1]).concat([window.GENERIC_GIFT]);
  t.add(S.hello); t.add(S.keysRule); t.add(S.portalRule); t.add(S.starsDone); t.add(S.doorOpen); t.add(S.hint);
  t.add(S.pickRule); t.add(S.pickWrong); t.add(S.end);
  for (let n = 1; n <= 20; n++) t.add(S.num(n));
  for (const g of gifts) { t.add(S.mazeIntro(g)); t.add(S.mazeWin(g)); for (const p of window.PICK_TIERS) t.add(S.pickIntro(p.n, g)); }
  for (const m of window.MAZE_TIERS) if (m.stars) { t.add(S.needStars(m.stars)); for (let k = 1; k <= m.stars; k++) t.add(S.starsLeft(k)); }
  for (let c = 0; c < window.KEY_COLORS.length; c++) { t.add(S.gotKey(c)); t.add(S.needKey(c)); }
  for (const p of window.PICK_TIERS) t.add(S.pickWin(p.n));
  return { normal: [...t], slow: [] };
};
