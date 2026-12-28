/* Lời dẫn của Bé vui học toán: MỘT nơi duy nhất định nghĩa mọi câu mà game đọc.
   - Game (app.js) lấy câu từ TOAN_LINES.L; câu nào cũng được tra trong audio-index.js để phát mp3.
   - tools/gen_toan_audio.py chạy `all()` bằng node để biết cần tạo mp3 cho những câu nào.
   Thêm câu mới: sửa file này, rồi chạy `python3 tools/gen_toan_audio.py`. */
(function (root) {
  'use strict';
  const NUM = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín', 'mười', 'mười một', 'mười hai', 'mười ba', 'mười bốn', 'mười lăm', 'mười sáu', 'mười bảy', 'mười tám', 'mười chín', 'hai mươi'];
  const FRUIT = ['cam', 'táo'];
  const CUST = { gau: ['Bác Gấu', 'bác'], tho: ['Cô Thỏ', 'cô'], meo: ['Bạn Mèo', 'bạn'] };
  const NAMES = {
    color: ['đỏ', 'xanh dương', 'vàng', 'xanh lá', 'cam', 'tím'],
    shape: ['hình tròn', 'hình vuông', 'hình tam giác', 'hình ngôi sao', 'hình trái tim'],
    animal: ['mèo', 'gà con', 'cá', 'gấu', 'thỏ'],
    sound: ['tùng', 'keng', 'xoẹt']
  };
  /* Chia kẹo: [số kẹo, số bạn] theo từng bậc (bậc 1 ở vị trí 0). Game cũng dùng bảng này để ra đề. */
  const SHARE = [
    [[2, 2], [4, 2], [6, 2], [8, 2]],
    [[6, 3], [9, 3], [12, 3], [10, 2], [12, 2]],
    [[5, 2], [7, 2], [9, 2], [7, 3], [8, 3], [10, 3]],
    [[8, 4], [12, 4], [10, 4], [11, 4], [9, 4], [11, 3]]
  ];
  const L = {
    // ---- chung ----
    levelUp: 'Giỏi quá! Con lên bậc mới rồi!',
    sticker: 'Con nhận được một nhãn dán mới!',
    zone: 'Con mở được một vùng mới rồi!',
    locked: 'Con chơi thêm vùng trước để mở khóa nhé!',
    map: 'Chào con! Con chạm vào một vùng để bắt đầu nhé!',
    album: 'Đây là album nhãn dán của con!',
    albumMore: 'Chơi thêm để nhận nhãn dán mới nhé!',
    stage1: 'Con hoàn thành một chặng rồi! Con giỏi quá!',
    stage2: 'Con nghỉ mắt một chút, hoặc mình chơi tiếp nhé!',
    recount: 'Chưa đúng rồi, con đếm lại nhé!',
    tryLit: 'Con thử số đang sáng xem!',
    together: 'Mình làm cùng con nhé!',
    // ---- đếm quả ----
    g1auto: (n, k) => `Con bỏ ${n} quả ${k} vào giỏ nhé!`,
    g1done: (n, k) => `Con bỏ ${n} quả ${k} vào giỏ, rồi bấm nút Xong rồi nhé!`,
    g1ok: (n, k) => `Đúng rồi! ${n} quả ${k}. Con đếm giỏi quá!`,
    g1few: 'Chưa đủ, con bỏ thêm nhé!',
    g1many: 'Nhiều quá rồi, con lấy bớt ra nhé!',
    g1has: a => `Trong giỏ có ${a} quả.`,
    g1add: b => `Con bỏ thêm ${b} quả nữa nhé!`,
    g1take: b => `Con lấy ra ${b} quả nhé!`,
    g1ask: 'Bây giờ trong giỏ có mấy quả?',
    g1in: n => `Đúng rồi! Trong giỏ có ${n} quả.`,
    g1flash: 'Nhìn nhanh nhé! Có mấy quả?',
    g1flashOk: n => `Đúng rồi! Có ${n} quả.`,
    g1eq: (a, b, s, sub) => `${NUM[a]} ${sub ? 'trừ' : 'cộng'} ${NUM[b]} bằng ${NUM[s]}.`,
    // ---- chợ mini ----
    g2buy: (c, n) => `${CUST[c][0]} mua ${n} cái bánh. Con đưa bánh cho ${CUST[c][1]} nhé!`,
    g2cakes: n => `Đủ ${n} cái bánh rồi!`,
    g2price: p => `Mỗi cái bánh ${p} đồng xu.`,
    g2take: t => `Con lấy đủ ${t} xu từ ví nhé!`,
    g2paid: t => `Đủ ${t} xu rồi. Cảm ơn con nhé!`,
    g2big: 'Đồng này nhiều quá, con chọn đồng nhỏ hơn nhé!',
    g2cost: t => `Bánh giá ${t} xu.`,
    g2gave: v => `Khách đưa con ${v} xu.`,
    g2back: x => `Con thối lại ${x} xu cho khách nhé!`,
    g2backOk: x => `Thối đủ ${x} xu rồi. Cảm ơn con nhé!`,
    // ---- chuỗi hình ----
    g3ask: { color: 'Tiếp theo là màu gì?', shape: 'Tiếp theo là hình gì?', animal: 'Tiếp theo là con gì?', sound: 'Tiếp theo là tiếng gì?', num: 'Tiếp theo là số mấy?' },
    g3ok: name => `Đúng rồi! Là ${name}.`,
    g3lookAgain: 'Chưa đúng rồi, con nhìn lại nhé!',
    g3listenAgain: 'Chưa đúng rồi, con nghe lại nhé!',
    g3hintLook: 'Con nhìn lại từ đầu nhé, thử hình đang sáng xem!',
    g3hintListen: 'Con nghe lại từ đầu, rồi thử hình đang sáng nhé!',
    g3fill: 'Con điền ba ô còn thiếu nhé!',
    g3left2: 'Còn thiếu hai ô nữa!',
    g3left1: 'Còn thiếu một ô nữa!',
    g3done: 'Chuỗi hoàn thành rồi! Con giỏi quá!',
    g3odd: 'Có một ô bị sai. Con tìm ô sai nhé!',
    g3oddOk: 'Đúng rồi! Ô này bị sai.',
    g3oddHint: 'Con nhìn kỹ lại, thử ô đang sáng xem!',
    // ---- robot ----
    g4arrow: { u: 'lên', r: 'sang phải', d: 'xuống', l: 'sang trái' },
    g4times: { 2: 'hai lần', 3: 'ba lần', 4: 'bốn lần' },
    g4i: {
      first: 'Robot muốn ăn táo! Con xếp mũi tên rồi bấm nút Chạy nhé.',
      turn: 'Con xếp mũi tên để robot tới chỗ quả táo nhé!',
      rock: 'Có đá chắn đường! Con tìm đường khác cho robot nhé.',
      multi: 'Có nhiều quả táo! Con cho robot ăn hết nhé.',
      loop: 'Robot đi xa lắm! Con bấm mũi tên, rồi bấm nhân lên để đi nhiều ô nhé.',
      fix: 'Robot đi sai đường rồi! Con chạm vào mũi tên sai để sửa nhé.'
    },
    g4empty: 'Con bấm mũi tên trước, rồi mới bấm Chạy nhé!',
    g4short: 'Chưa tới quả táo. Con thêm mũi tên nhé!',
    g4some: 'Chưa ăn hết các quả táo. Con thêm mũi tên nhé!',
    g4bump: 'Ối, đụng rồi! Con sửa lại mũi tên nhé.',
    g4win: n => `Robot ăn được táo rồi! Con dùng ${n} mũi tên.`,
    g4all: 'Robot ăn hết các quả táo rồi!',
    g4best: 'Con đi đường ngắn nhất, siêu quá!',
    // ---- cân thăng bằng ----
    g5left: n => `Bên trái có ${n} quả.`,
    g5right: n => `Bên phải có ${n} quả.`,
    g5add1: 'Con thêm quả vào bên phải cho cân bằng nhé!',
    g5add2: 'Con thêm quả cho hai bên cân bằng nhé!',
    g5blk: t => `Bên trái nặng ${t}. Con chọn các khối để bên phải cũng nặng ${t} nhé!`,
    g5over: 'Nhiều quá rồi, con bỏ bớt ra nhé!',
    g5ok: 'Cân bằng rồi! Hai bên bằng nhau.',
    g5okBlk: t => `Đúng rồi! Hai bên cùng nặng ${t}.`,
    // ---- chia kẹo ----
    g6ask: (n, k) => `Có ${n} cái kẹo. Con chia đều cho ${k} bạn nhé${n % k ? ', kẹo thừa thì để lại' : ''}!`,
    g6uneven: 'Chưa đều rồi! Con chạm vào kẹo để lấy bớt ra nhé.',
    g6even: 'Chia đều rồi!',
    g6q: 'Mỗi bạn được mấy cái kẹo?',
    g6ok: (m, r) => r ? `Đúng rồi! Mỗi bạn được ${m} cái kẹo, còn thừa ${r} cái.` : `Đúng rồi! Mỗi bạn được ${m} cái kẹo.`
  };

  /* Mọi câu game có thể đọc (để tạo mp3). Phải bao hết các khoảng giá trị mà app.js dùng. */
  function all() {
    const s = [], add = x => { if (x && !s.includes(x)) s.push(x); };
    const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
    NUM.slice(1).forEach(add);
    (function walk(o) { Object.values(o).forEach(v => { if (typeof v === 'string') add(v); else if (v && typeof v === 'object') walk(v); }); })(L);
    FRUIT.forEach(k => {
      range(1, 20).forEach(n => add(L.g1auto(n, k)));
      range(3, 20).forEach(n => add(L.g1done(n, k)));
      range(1, 20).forEach(n => add(L.g1ok(n, k)));
    });
    range(1, 20).forEach(n => { add(L.g1has(n)); add(L.g1in(n)); add(L.g1flashOk(n)); });
    range(1, 9).forEach(n => { add(L.g1add(n)); add(L.g1take(n)); });
    range(1, 19).forEach(a => range(1, Math.min(9, 20 - a)).forEach(b => add(L.g1eq(a, b, a + b, false))));
    range(2, 20).forEach(a => range(1, Math.min(9, a - 1)).forEach(b => add(L.g1eq(a, b, a - b, true))));
    Object.keys(CUST).forEach(c => range(1, 5).forEach(n => add(L.g2buy(c, n))));
    range(1, 5).forEach(n => add(L.g2cakes(n)));
    [1, 2].forEach(p => add(L.g2price(p)));
    range(1, 10).forEach(t => { add(L.g2take(t)); add(L.g2paid(t)); });
    range(1, 8).forEach(t => add(L.g2cost(t)));
    [5, 10].forEach(v => add(L.g2gave(v)));
    range(1, 9).forEach(x => { add(L.g2back(x)); add(L.g2backOk(x)); });
    Object.values(NAMES).forEach(a => a.forEach(n => { add(n); add(L.g3ok(n)); }));
    range(0, 20).forEach(n => add(L.g3ok(NUM[n])));
    range(1, 10).forEach(n => add(L.g4win(n)));
    range(1, 9).forEach(n => add(L.g5left(n)));
    range(1, 8).forEach(n => add(L.g5right(n)));
    range(4, 15).forEach(t => { add(L.g5blk(t)); add(L.g5okBlk(t)); });
    SHARE.forEach(lv => lv.forEach(([n, k]) => { add(L.g6ask(n, k)); add(L.g6ok(Math.floor(n / k), n % k)); }));
    return s;
  }

  const api = { NUM, FRUIT, CUST, NAMES, SHARE, L, all };
  root.TOAN_LINES = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
