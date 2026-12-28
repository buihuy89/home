/* Bé vui học toán – logic game.
   Cấu trúc: tiện ích → lưu tiến độ → giọng đọc → thưởng/bậc → 6 trò → bản đồ & album → khởi động.
   Mọi câu đọc nằm trong lines.js (TOAN_LINES.L) để có sẵn mp3. */
'use strict';
const { NUM, L, CUST, SHARE } = TOAN_LINES;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const wait = ms => new Promise(r => setTimeout(r, ms));
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]);

/* ================= tiến độ (lưu trên máy) ================= */
const GL = ['g1', 'g2', 'g3', 'g4', 'g5', 'g6'];
const MAXLV = { g1: 6, g2: 5, g3: 6, g4: 6, g5: 4, g6: 4 };
const ZN = {
  g1: { h: 'dem-qua', n: 'Đếm quả', c: '#ff9f43', ic: () => fruit('cam') },
  g2: { h: 'cho-mini', n: 'Chợ mini', c: '#ff6b8b', ic: () => cake() },
  g3: { h: 'chuoi-hinh', n: 'Chuỗi hình', c: '#2fb36b', ic: () => pic('shape', 'st') },
  g4: { h: 'robot', n: 'Robot', c: '#2f80ed', ic: () => ROBOT },
  g5: { h: 'can-bang', n: 'Cân thăng bằng', c: '#7b4bd1', ic: () => ICON_SCALE },
  g6: { h: 'chia-keo', n: 'Chia kẹo', c: '#e0508a', ic: () => ICON_CANDY }
};
const HASH = { 'ban-do': 'gmap', album: 'galbum' };
GL.forEach(g => HASH[ZN[g].h] = g);
const UNLOCK = 3;                      // thắng 3 vòng ở vùng trước thì mở vùng sau
const STAGE = 8;                       // sau 8 vòng thì có "chặng nghỉ"
const KEY = 'be-hoc-toan-v2';
const zero = v => Object.fromEntries(GL.map(g => [g, v]));
let P = { v: 2, stars: 0, stk: 0, lv: zero(1), wins: zero(0), st: zero(0), bad: zero(0), free: false, pref: { g1: { mode: 'lv', max: 10 } } };
try {
  const d = JSON.parse(localStorage.getItem(KEY) || 'null');
  if (d && d.v === 2) P = { ...P, ...d, lv: { ...P.lv, ...d.lv }, wins: { ...P.wins, ...d.wins }, st: { ...P.st, ...d.st }, bad: { ...P.bad, ...d.bad }, pref: { g1: { ...P.pref.g1, ...(d.pref && d.pref.g1) } } };
} catch (e) { }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) { } };
const S = { cur: 'gmap', sess: 0, stage0: P.stars };
const isOpen = g => { const i = GL.indexOf(g); return P.free || i === 0 || P.wins[GL[i - 1]] >= UNLOCK; };
const freeG1 = () => P.pref.g1.mode !== 'lv';   // bé tự chọn dạng bài: không tự đổi bậc
const needStars = i => i < 6 ? 3 * (i + 1) : 18 + 5 * (i - 5);   // số sao cần để có nhãn dán thứ i+1

/* ================= âm thanh nền (tiếng "ting", "bốp"…) ================= */
let ac, muted = false;
function ctx() { unlockVox(); try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) { } return ac; }
function tone(f, d, type = 'sine', vol = .18, to, when = 0) { const a = ctx(); if (!a || muted) return; const t = a.currentTime + when, o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + .02); }
const sfx = {
  pop: () => tone(520, .1, 'sine', .2, 900),
  ding: () => { tone(880, .15, 'triangle', .18); tone(1320, .3, 'triangle', .18, null, .12); },
  oops: () => tone(320, .25, 'triangle', .15, 180),
  step: () => tone(660, .06, 'square', .06),
  up: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, .22, 'triangle', .18, null, i * .1)); },
  trong: () => { tone(160, .35, 'sine', .5, 45); tone(90, .25, 'triangle', .25, 40); },
  chuong: () => { tone(1318, 1.1, 'sine', .18); tone(2637, .6, 'sine', .06); tone(1975, .8, 'sine', .05); },
  lac: () => { const a = ctx(); if (!a || muted) return; const n = a.sampleRate * .16, b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++)d[i] = (Math.random() * 2 - 1) * (1 - i / n); const s = a.createBufferSource(), h = a.createBiquadFilter(), g = a.createGain(); h.type = 'highpass'; h.frequency.value = 5000; g.gain.value = .5; s.buffer = b; s.connect(h).connect(g).connect(a.destination); s.start(); }
};

/* ================= giọng đọc =================
   Ưu tiên mp3 thu sẵn (audio-index.js); thiếu thì đọc bằng giọng trình duyệt.
   Dùng MỘT thẻ audio chung, mở khoá ở lần chạm đầu tiên để Safari iPad cho phát tiếp. */
const hasSpeech = 'speechSynthesis' in window;
let viVoice = null;
function pickVoice() { if (!hasSpeech) return; viVoice = speechSynthesis.getVoices().find(x => /^vi/i.test(x.lang)) || null; }
if (hasSpeech) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
const est = t => 400 + t.length * 75;
const vox = new Audio(); vox.preload = 'auto'; let voxOk = false, voxFin = null, vtok = 0;
const SILENT = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAESsAACJWAAACABAAZGF0YQAAAAA=';
function unlockVox() { if (voxOk) return; voxOk = true; try { vox.src = SILENT; const p = vox.play(); if (p && p.catch) p.catch(() => { voxOk = false; }); } catch (e) { voxOk = false; } }
function stopVoice() { vtok++; if (voxFin) { const f = voxFin; voxFin = null; f(); } try { vox.pause(); } catch (e) { } if (hasSpeech) speechSynthesis.cancel(); }
const missing = new Set();
// speak: đọc một câu, trả về promise khi đọc xong. keep=true: đang nằm trong speakAll nên không huỷ chuỗi.
function speak(t, keep) {
  if (!keep) vtok++;
  return new Promise(res => {
    let done = false, timer;
    const fin = () => { if (!done) { done = true; clearTimeout(timer); if (voxFin === fin) voxFin = null; res(); } };
    if (muted) { setTimeout(fin, Math.min(est(t), 2500)); return; }
    const was = vtok; if (voxFin) { const f = voxFin; voxFin = null; f(); } try { vox.pause(); } catch (e) { } if (hasSpeech) speechSynthesis.cancel(); vtok = was;
    const viaBrowser = () => {
      if (done) return;
      if (!hasSpeech || !viVoice) { setTimeout(fin, Math.min(est(t), 2500)); return; }
      try { const u = new SpeechSynthesisUtterance(t); u.lang = 'vi-VN'; u.voice = viVoice; u.rate = .85; u.pitch = 1.1; u.onend = u.onerror = fin; speechSynthesis.speak(u); } catch (e) { fin(); }
    };
    timer = setTimeout(fin, est(t) * 1.6 + 1500);
    const f = window.TOAN_AUDIO && window.TOAN_AUDIO[t];
    if (!f) { if (!missing.has(t)) { missing.add(t); console.warn('thiếu lời dẫn mp3:', t); } viaBrowser(); return; }
    voxFin = fin; vox.onended = fin; vox.onerror = () => { if (voxFin === fin) voxFin = null; viaBrowser(); };
    try { vox.src = 'audio/' + f; const p = vox.play(); if (p && p.catch) p.catch(() => { if (voxFin === fin) voxFin = null; viaBrowser(); }); } catch (e) { viaBrowser(); }
  });
}
// đọc lần lượt nhiều câu, nghỉ một nhịp giữa các câu; câu mới/huỷ giọng thì chuỗi cũ dừng
async function speakAll(list) {
  const my = ++vtok;
  for (const t of list) {
    if (my !== vtok) return;
    await speak(t, true);
    if (my !== vtok) return;
    await wait(220);
  }
}
const LAST = {};
function say(g, t, talk = true) { const a = Array.isArray(t) ? t : [t]; LAST[g] = a; $(`#${g} .say p`).textContent = a.join(' '); return talk ? speakAll(a) : Promise.resolve(); }

/* ================= luồng bất đồng bộ có thể bị huỷ =================
   Mỗi vòng chơi có một "tok"; chuyển trò/vòng mới thì các luồng cũ tự dừng ở lần chờ kế tiếp. */
const TOK = Object.fromEntries([...GL, 'gmap', 'galbum'].map(g => [g, 0]));
class Stale extends Error { }
function flow(g, fn) {
  const t = TOK[g];
  const ok = () => { if (TOK[g] !== t || S.cur !== g) throw new Stale(); };
  const c = { ok, w: async ms => { await wait(ms); ok(); }, say: async (l, talk = true) => { await say(g, l, talk); ok(); } };
  return fn(c).catch(e => { if (!(e instanceof Stale)) console.error(e); });
}

/* ================= phần thưởng, bậc, chặng ================= */
function renderTop() { $('#stars').textContent = P.stars; $('#stkN').textContent = P.stk; }
function setLv(g) { const e = $(`#${g} .lv`); if (e) e.textContent = g === 'g1' && freeG1() ? 'Tự chọn' : 'Bậc ' + P.lv[g]; }
function addStar(n = 1) { P.stars += n; renderTop(); save(); }
function yay() {
  sfx.ding(); const st = $('#stage'), y = document.createElement('div'); y.className = 'yay';
  const cs = ['#ff7a2f', '#ffc21a', '#2f80ed', '#2fb36b', '#e8413c', '#7b4bd1'];
  y.innerHTML = '<b>Giỏi quá!</b>' + Array.from({ length: 30 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${cs[i % 6]};animation-delay:${Math.random() * .4}s"></i>`).join('');
  st.appendChild(y); addStar(); setTimeout(() => y.remove(), 1900);
}
function fly(el, target, size, done) {
  const r = el.getBoundingClientRect(), t = target.getBoundingClientRect(), c = el.cloneNode(true);
  c.removeAttribute('id');
  Object.assign(c.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', margin: 0, zIndex: 70, transform: 'none', transition: 'all .38s cubic-bezier(.4,1.4,.6,1)', pointerEvents: 'none', visibility: 'visible' });
  document.body.appendChild(c);
  requestAnimationFrame(() => requestAnimationFrame(() => { Object.assign(c.style, { left: (t.left + t.width / 2 - size / 2) + 'px', top: (t.top + t.height / 2 - size / 2) + 'px', width: size + 'px', height: size + 'px' }); }));
  setTimeout(() => { c.remove(); done(); }, 400);
}
// thẻ thông báo giữa màn hình; trả về id nút được bấm
function card(o) {
  return new Promise(res => {
    const ov = document.createElement('div'); ov.className = 'ov';
    ov.innerHTML = `<div class="cardx"><div class="big">${o.big}</div><h3>${o.title}</h3><p>${o.sub}</p><div class="row2">${o.btns.map(([id, t, pri]) => `<button data-id="${id}" class="${pri ? 'pri' : ''}">${t}</button>`).join('')}</div></div>`;
    $('#stage').appendChild(ov);
    let done = false; const close = id => { if (done) return; done = true; ov.remove(); res(id); };
    ov.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { ctx(); close(b.dataset.id); } });
    const fin = () => { if (o.auto) setTimeout(() => close(o.btns[0][0]), o.auto); };
    if (o.say) speakAll(o.say).then(fin); else fin();
  });
}
function banner(title, sub) {
  const b = document.createElement('div'); b.className = 'lvup'; b.innerHTML = `<div><b>${title}</b><span>${sub}</span></div>`;
  $('#stage').appendChild(b); setTimeout(() => b.remove(), 2400);
}
// sau mỗi vòng thắng: tính bậc, nhãn dán, vùng mới, chặng nghỉ. Trả về 'go' | 'map' | 'to:gX'
async function roundEnd(c, g, miss, assisted) {
  P.wins[g]++; S.sess++;
  const clean = !miss && !assisted, bad = miss >= 2 || assisted, fixed = g === 'g1' && freeG1();
  let up = false;
  if (fixed) { /* bé tự chọn dạng bài: giữ nguyên bậc */ } else if (clean) { P.st[g]++; if (P.st[g] >= 3 && P.lv[g] < MAXLV[g]) { P.lv[g]++; P.st[g] = 0; up = true; } } else P.st[g] = 0;
  if (fixed) { } else if (bad) { P.bad[g]++; if (P.bad[g] >= 2 && P.lv[g] > 1) { P.lv[g]--; P.bad[g] = 0; } } else P.bad[g] = 0;
  save(); setLv(g);
  if (up) { sfx.up(); banner('Bậc mới!', 'Bậc ' + P.lv[g]); await c.say([L.levelUp]); await c.w(500); }
  while (P.stk < STK.length && P.stars >= needStars(P.stk)) {
    P.stk++; save(); renderTop();
    await card({ big: STK[P.stk - 1], title: 'Nhãn dán mới!', sub: `Con có ${P.stk}/${STK.length} nhãn dán.`, btns: [['ok', 'Hay quá!', 1]], say: [L.sticker], auto: 1600 });
    c.ok();
  }
  const i = GL.indexOf(g);
  if (P.wins[g] === UNLOCK && i < GL.length - 1) {
    const nx = GL[i + 1];
    const r = await card({ big: ZN[nx].ic(), title: 'Vùng mới: ' + ZN[nx].n, sub: 'Con mở được một vùng mới rồi!', btns: [['to:' + nx, 'Đi ngay', 1], ['go', 'Chơi tiếp']], say: [L.zone] });
    c.ok(); if (r !== 'go') return r;
  }
  if (S.sess >= STAGE) {
    S.sess = 0; const gain = P.stars - S.stage0; S.stage0 = P.stars;
    const r = await card({ big: '🏆', title: 'Xong một chặng!', sub: `Con được ${gain} sao. Nghỉ mắt một chút nhé!`, btns: [['go', 'Chơi tiếp', 1], ['map', 'Về bản đồ']], say: [L.stage1, L.stage2] });
    c.ok(); return r;
  }
  return 'go';
}
// khen: pháo giấy + sao, đọc lời khen đến hết, rồi nghỉ một nhịp
async function win(c, g, lines) { yay(); await c.w(700); await c.say(lines); await c.w(1300); }
async function finish(c, g, miss, assisted, lines) {
  await win(c, g, lines);
  const r = await roundEnd(c, g, miss, assisted);
  if (r === 'map') { location.hash = 'ban-do'; return; }
  if (r.startsWith('to:')) { location.hash = ZN[r.slice(3)].h; return; }
  await nextRound(c, g);
}
// vòng mới: hiện cảnh mới, nghỉ một nhịp rồi mới đọc đề
async function nextRound(c, g) {
  const el = $('#' + g); el.classList.remove('swap'); void el.offsetWidth; el.classList.add('swap'); c.ok();
  START[g](false); await wait(900); if (S.cur === g) speakCur(g);
}
// chọn số: hiện 3 nút số; sai 1 lần nhắc, sai 2 lần số đúng sáng lên, sai 3 lần máy làm mẫu
function choose(c, g, ans, o = {}) {
  const box = $(`#${g} .ans`), max = o.max || 12;
  let cand = [ans]; for (const d of shuffle([-2, -1, 1, 2, 3, -3])) { const v = ans + d; if (v >= 1 && v <= max && cand.length < 3) cand.push(v); }
  cand = shuffle(cand); box.hidden = false; box.dataset.lock = '';
  box.innerHTML = cand.map(v => `<button class="n" data-v="${v}" aria-label="${v}">${v}</button>`).join('');
  return new Promise(res => {
    let miss = 0;
    box.onclick = e => {
      const b = e.target.closest('button.n'); if (!b || box.dataset.lock) return;
      try { c.ok(); } catch (x) { return; }
      ctx(); const v = +b.dataset.v, right = box.querySelector(`[data-v="${ans}"]`);
      if (v === ans) { box.dataset.lock = 1; sfx.pop(); res({ miss, assisted: false }); return; }
      miss++; sfx.oops(); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
      if (o.onMiss) o.onMiss(miss);
      if (miss === 1) say(g, [o.wrong || L.recount]);
      else if (miss === 2) { right.classList.add('glow'); say(g, [L.tryLit]); }
      else { box.dataset.lock = 1; right.classList.add('glow'); say(g, [L.together]); setTimeout(() => res({ miss, assisted: true }), 1300); }
    };
  });
}
const clearAns = g => { const b = $(`#${g} .ans`); if (b) { b.hidden = true; b.innerHTML = ''; b.onclick = null; } };

/* ================= trò 1: đếm quả ================= */
const POS = [[28, 16], [50, 10], [72, 16], [20, 30], [40, 26], [60, 28], [80, 32], [30, 44], [50, 40], [70, 46], [22, 56], [78, 58]];
const POSD = [[38, 12], [50, 12], [62, 12], [28, 22], [39, 22], [50, 22], [61, 22], [72, 22], [22, 33], [33, 33], [44, 33], [55, 33], [66, 33], [77, 33], [24, 44], [35, 44], [46, 44], [57, 44], [68, 44], [79, 44], [30, 54], [42, 54], [54, 54], [66, 54]];
const g1 = { dense: false, mode: 'auto', goal: 0, n: 0, kind: 'cam', lock: false, miss: 0, a: 0, b: 0, added: 0, removed: 0, stack: [], last: '' };
$('#tree').innerHTML = TREE + '<div id="fr"></div>';
$('#basket').innerHTML = BASKET_BACK + '<div class="pile" id="pile"></div>' + BASKET_FRONT + '<div class="tally"><b id="cnt">0</b><div class="dots" id="dots"></div></div>';
const posL = () => g1.dense ? POSD : POS;
const fruitBtn = s => `<button class="fruit" data-s="${s}" style="left:${posL()[s][0]}%;top:${posL()[s][1]}%" aria-label="Quả ${FR[g1.kind].n}">${fruit(g1.kind)}</button>`;
function tally1() { $('#cnt').textContent = g1.n; $('#dots').innerHTML = Array.from({ length: g1.goal }, (_, i) => `<i class="${i < g1.n ? 'on' : ''}"></i>`).join(''); }
function g1Make() {
  const lv = P.lv.g1, pf = P.pref.g1, X = pf.max; let r, tries = 0;
  do {
    if (pf.mode === 'count') r = pick(['auto', 'done']) === 'auto' ? { mode: 'auto', goal: rnd(1, X) } : { mode: 'done', goal: rnd(3, X) };
    else if (pf.mode === 'add') { const a = rnd(1, X - 1), b = rnd(1, Math.min(X > 10 ? 9 : 5, X - a)); r = { mode: 'add', a, b, goal: a + b }; }
    else if (pf.mode === 'sub') { const a = rnd(3, X), b = rnd(1, Math.min(X > 10 ? 9 : 5, a - 1)); r = { mode: 'take', a, b, goal: a - b }; }
    else if (pf.mode === 'flash') r = { mode: 'flash', goal: rnd(3, X > 10 ? 12 : Math.min(9, X)) };
    else if (lv === 1) r = { mode: 'auto', goal: rnd(1, 5) };
    else if (lv === 2) r = { mode: 'auto', goal: rnd(4, 8) };
    else if (lv === 3) r = { mode: 'done', goal: rnd(3, 8) };
    else if (lv === 4) r = { mode: 'done', goal: rnd(6, 10) };
    else {
      const tot = lv === 5 ? 7 : 10, m = pick(lv === 5 ? ['add', 'take'] : ['add', 'take', 'flash']);
      if (m === 'add') { const a = rnd(1, Math.min(6, tot - 1)), b = rnd(1, Math.min(5, tot - a)); r = { mode: 'add', a, b, goal: a + b }; }
      else if (m === 'take') { const a = rnd(3, tot), b = rnd(1, Math.min(5, a - 1)); r = { mode: 'take', a, b, goal: a - b }; }
      else r = { mode: 'flash', goal: rnd(3, 9) };
    }
    r.kind = pick(['cam', 'tao']); r.sig = r.mode + r.goal + (r.a || '') + (r.b || '');
  } while (r.sig === g1.last && ++tries < 8);
  g1.last = r.sig; return r;
}
const eqT = done => `${g1.a} ${g1.mode === 'add' ? '+' : '−'} ${g1.b} = ${done ? g1.goal : '?'}`;
function pickBar() {
  const pf = P.pref.g1, M = [['lv', 'Tự động'], ['count', 'Đếm'], ['add', 'Cộng +'], ['sub', 'Trừ −'], ['flash', 'Nhanh mắt']];
  $('#g1pick').innerHTML = '<div>' + M.map(([k, t]) => `<button data-m="${k}" class="${pf.mode === k ? 'on' : ''}">${t}</button>`).join('') + '</div>'
    + (pf.mode === 'lv' ? '' : '<div class="rg"><span>Số lớn nhất</span>' + [5, 10, 20].map(x => `<button data-x="${x}" class="${pf.max === x ? 'on' : ''}">${x}</button>`).join('') + '</div>');
}
$('#g1pick').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; ctx();
  const pf = P.pref.g1; if (b.dataset.m) pf.mode = b.dataset.m; else if (b.dataset.x) pf.max = +b.dataset.x; else return;
  save(); stopVoice(); g1.lock = false; g1Start(true);
});
function g1Start(talk) {
  TOK.g1++; const R = g1Make();
  Object.assign(g1, { a: 0, b: 0 }, R, { n: 0, added: 0, removed: 0, lock: false, miss: 0, stack: [] });
  $('#basket').classList.toggle('blind', ['add', 'take', 'flash'].includes(R.mode));
  $('#basket').classList.toggle('nodots', R.mode !== 'auto');
  $('#basket').classList.toggle('big', R.mode !== 'auto');
  clearAns('g1'); setLv('g1'); pickBar(); $('#eq').textContent = '';
  const m = R.mode === 'auto' ? Math.min(22, R.goal + 2 + rnd(0, 1)) : R.mode === 'done' ? Math.min(22, R.goal + 2) : R.mode === 'add' ? R.b + 3 : 0;
  g1.dense = Math.max(m, R.goal) > 12; $('#fr').classList.toggle('dense', g1.dense); $('#basket').classList.toggle('xl', Math.max(R.goal, R.a || 0) > 10);
  $('#fr').innerHTML = posL().slice(0, m).map((_, s) => fruitBtn(s)).join('');
  $$('#fr .fruit').forEach(drag1);
  const sp = k => `<span class="${k}">${fruit(R.kind)}</span>`;
  $('#pile').innerHTML = R.mode === 'add' ? Array.from({ length: R.a }, () => sp('pre')).join('') : R.mode === 'take' ? Array.from({ length: R.a }, () => sp('tk')).join('') : '';
  tally1();
  const k = FR[R.kind].n;
  if (R.mode === 'auto') say('g1', [L.g1auto(R.goal, k)], talk);
  else if (R.mode === 'done') { say('g1', [L.g1done(R.goal, k)], talk); const a = $('#g1 .ans'); a.hidden = false; a.innerHTML = `<button class="ok">${IC.check}<span>Xong rồi</span></button>`; }
  else if (R.mode === 'add') say('g1', [L.g1has(R.a), L.g1add(R.b)], talk);
  else if (R.mode === 'take') say('g1', [L.g1has(R.a), L.g1take(R.b)], talk);
  else { say('g1', [L.g1flash], false); if (talk) g1Flash(); }
}
function into1(el) {
  const s = +el.dataset.s; g1.stack.push(s); g1.n++; const n = g1.n;
  fly(el, $('#pile'), 34, () => { const sp = document.createElement('span'); sp.className = 'mine' + (g1.mode === 'done' ? ' tk' : ''); sp.dataset.s = s; sp.innerHTML = fruit(g1.kind); $('#pile').appendChild(sp); });
  el.remove(); sfx.pop();
  if (g1.mode === 'add') {
    g1.added++; speak(NUM[g1.added]);
    if (g1.added === g1.b) { g1.lock = true; flow('g1', async c => { await c.w(800); await g1Ask(c); }); }
    return;
  }
  const sp = speak(NUM[n]); tally1();
  if (g1.mode === 'auto' && n === g1.goal) { g1.lock = true; flow('g1', async c => { await sp; c.ok(); await c.w(600); await finish(c, 'g1', 0, false, [L.g1ok(n, FR[g1.kind].n)]); }); }
}
async function g1Ask(c) {
  $('#eq').textContent = eqT(0);
  await c.say([L.g1ask]);
  const r = await choose(c, 'g1', g1.goal, { max: 21 });
  $('#eq').textContent = eqT(1);
  await finish(c, 'g1', g1.miss + r.miss, r.assisted, [L.g1in(g1.goal), L.g1eq(g1.a, g1.b, g1.goal, g1.mode === 'take')]);
}
function g1Flash() {
  TOK.g1++; flow('g1', async c => {
    clearAns('g1'); $('#fr').innerHTML = '';
    await c.say([L.g1flash]); await c.w(400);
    const show = async ms => { $('#fr').innerHTML = posL().slice(0, g1.goal).map((_, s) => fruitBtn(s)).join(''); $$('#fr .fruit').forEach(e => e.style.pointerEvents = 'none'); await c.w(ms); $('#fr').innerHTML = ''; };
    await show(1800);
    const r = await choose(c, 'g1', g1.goal, { max: 21, onMiss: n => { if (n === 1) { $('#fr').innerHTML = posL().slice(0, g1.goal).map((_, s) => fruitBtn(s)).join(''); setTimeout(() => { if (TOK.g1 && S.cur === 'g1') $('#fr').innerHTML = ''; }, 2600); } } });
    await finish(c, 'g1', r.miss, r.assisted, [L.g1flashOk(g1.goal)]);
  });
}
$('#pile').addEventListener('click', e => {
  const sp = e.target.closest('span'); if (!sp || g1.lock) return; ctx();
  if (g1.mode === 'done' && sp.classList.contains('mine')) {          // lấy bớt: quả quay về cây
    const s = +sp.dataset.s, i = g1.stack.lastIndexOf(s); if (i >= 0) g1.stack.splice(i, 1);
    sp.remove(); g1.n--; $('#fr').insertAdjacentHTML('beforeend', fruitBtn(s)); drag1($('#fr').lastElementChild); sfx.pop(); tally1(); if (g1.n > 0) speak(NUM[g1.n]);
  } else if (g1.mode === 'take' && sp.classList.contains('tk')) {     // lấy ra khỏi giỏ
    sp.classList.remove('tk'); sp.classList.add('out'); g1.removed++; sfx.pop(); speak(NUM[g1.removed]); setTimeout(() => sp.remove(), 330);
    if (g1.removed === g1.b) { g1.lock = true; flow('g1', async c => { await c.w(900); await g1Ask(c); }); }
  }
});
$('#g1 .ans').addEventListener('click', e => {
  const b = e.target.closest('.ok'); if (!b || g1.lock || g1.mode !== 'done') return; ctx();
  const n = g1.n, goal = g1.goal;
  if (n === goal) { g1.lock = true; flow('g1', async c => { await c.w(200); await finish(c, 'g1', g1.miss, false, [L.g1ok(n, FR[g1.kind].n)]); }); return; }
  g1.miss++; sfx.oops();
  if (g1.miss >= 3) {                                                  // máy làm mẫu: xếp đúng số quả
    g1.lock = true; $('#pile').innerHTML = Array.from({ length: goal }, () => `<span class="mine">${fruit(g1.kind)}</span>`).join(''); g1.n = goal; tally1();
    flow('g1', async c => { await c.say([L.together]); await c.w(500); await finish(c, 'g1', g1.miss, true, [L.g1ok(goal, FR[g1.kind].n)]); });
  } else say('g1', [n < goal ? L.g1few : L.g1many]);
});
function drag1(el) {
  el.addEventListener('pointerdown', e => {
    if (g1.lock) return; e.preventDefault(); ctx();
    const r = el.getBoundingClientRect(), home = el.getAttribute('style'), ox = e.clientX - r.left, oy = e.clientY - r.top, sx = e.clientX, sy = e.clientY; let moved = false;
    el.classList.add('drag'); Object.assign(el.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px' });
    const bk = $('#basket');
    const hit = ev => { const b = bk.getBoundingClientRect(); return ev.clientX > b.left - 40 && ev.clientX < b.right + 40 && ev.clientY > b.top - 80 && ev.clientY < b.bottom + 20; };
    const mv = ev => { if (Math.hypot(ev.clientX - sx, ev.clientY - sy) > 8) moved = true; el.style.left = (ev.clientX - ox) + 'px'; el.style.top = (ev.clientY - oy) + 'px'; bk.classList.toggle('hot', hit(ev)); };
    const up = ev => {
      removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); bk.classList.remove('hot');
      if (!g1.lock && (!moved || hit(ev))) { into1(el); return; }
      el.style.transition = 'left .3s,top .3s'; el.style.left = r.left + 'px'; el.style.top = r.top + 'px';
      setTimeout(() => { el.classList.remove('drag'); el.setAttribute('style', home); }, 310);
    };
    addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  });
}

/* ================= trò 2: chợ mini ================= */
const g2 = { c: 'gau', n: 0, p: 1, T: 0, v: 0, x: 0, mode: 'pay', ph: 'cake', cnt: 0, sum: 0, lock: false, miss: 0, last: '', coins: [] };
$('#awn').innerHTML = Array.from({ length: 10 }, (_, i) => `<rect x="${i * 40}" y="0" width="40" height="34" fill="${i % 2 ? '#fff' : '#e8413c'}"/><path d="M${i * 40} 34a20 18 0 0 0 40 0z" fill="${i % 2 ? '#fff' : '#e8413c'}"/>`).join('') + '<rect width="400" height="6" fill="#b51f1b"/>';
function g2Make() {
  const lv = P.lv.g2, c = pick(Object.keys(CUST).filter(k => k !== g2.last));
  let p = 1, n, mode = 'pay', v = 0, coins = [];
  const rep = (x, k) => Array(k).fill(x);
  if (lv === 1) { n = rnd(1, 4); coins = rep(1, n + 3); }
  else if (lv === 2) { p = 2; n = rnd(1, 3); coins = rep(1, 2 * n + 2); }
  else if (lv === 3) { p = 2; n = rnd(2, 4); coins = [...rep(2, n + 1), ...rep(1, 3)]; }
  else if (lv === 4) { n = rnd(1, 4); mode = 'change'; v = 5; coins = rep(1, 5 - n + 2); }
  else { p = 2; n = rnd(1, 3); mode = 'change'; v = (2 * n <= 4 && Math.random() < .5) ? 5 : 10; const x = v - 2 * n; coins = [...rep(2, Math.floor(x / 2) + 1), ...rep(1, 3)]; }
  const T = p * n;
  return { c, p, n, T, mode, v, x: mode === 'change' ? v - T : 0, coins: shuffle(coins) };
}
function g2Start(talk) {
  TOK.g2++; const R = g2Make(); g2.last = R.c;
  Object.assign(g2, R, { ph: 'cake', cnt: 0, sum: 0, lock: false, miss: 0 });
  setLv('g2');
  $('#who').innerHTML = animal(R.c); $('#who').classList.remove('bob'); void $('#who').offsetWidth; $('#who').classList.add('bob');
  $('#shelf').innerHTML = Array.from({ length: 6 }, () => `<button class="cake" aria-label="Bánh">${cake()}</button>`).join('');
  $('#tray').innerHTML = ''; $('#box').innerHTML = ''; $('#wallet').innerHTML = ''; $('#wallet').classList.add('idle'); $('#wlbl').textContent = `Ví của ${CUST[R.c][0]}`;
  say('g2', [L.g2buy(R.c, R.n)], talk);
}
async function g2Pay(c) {
  g2.ph = 'coin'; g2.lock = false; sfx.ding();
  const pay = g2.mode === 'pay';
  $('#wallet').classList.remove('idle'); $('#wlbl').textContent = pay ? `Ví của ${CUST[g2.c][0]}` : 'Tiền thối của bé';
  $('#wallet').innerHTML = g2.coins.map((v, i) => `<button class="coin" data-v="${v}" data-i="${i}" aria-label="${v} xu">${coin(v)}</button>`).join('');
  if (pay) await c.say([L.g2price(g2.p), L.g2take(g2.T)]);
  else { $('#box').innerHTML = `<span class="cn note">${coin(g2.v)}</span>`; await c.say([L.g2cost(g2.T), L.g2gave(g2.v), L.g2back(g2.x)]); }
}
$('#shelf').addEventListener('click', e => {
  const b = e.target.closest('.cake'); if (!b || g2.lock || g2.ph !== 'cake' || b.classList.contains('gone')) return; ctx();
  b.classList.add('gone'); g2.cnt++; const n = g2.cnt; sfx.pop(); const sp = speak(NUM[n]);
  fly(b, $('#tray'), 34, () => { const s = document.createElement('span'); s.innerHTML = cake(); $('#tray').appendChild(s); });
  if (n === g2.n) { g2.lock = true; flow('g2', async c => { await sp; await c.w(700); sfx.ding(); await c.say([L.g2cakes(n)]); await c.w(900); await g2Pay(c); }); }
});
$('#wallet').addEventListener('click', e => {
  const b = e.target.closest('.coin'); if (!b || g2.lock || g2.ph !== 'coin' || b.classList.contains('gone')) return; ctx();
  const v = +b.dataset.v, goal = g2.mode === 'pay' ? g2.T : g2.x;
  if (g2.sum + v > goal) {                                              // đồng này làm vượt số cần
    sfx.oops(); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); g2.miss++;
    say('g2', [L.g2big]);
    if (g2.miss >= 2) $$('#wallet .coin').forEach(x => x.classList.toggle('hint', !x.classList.contains('gone') && +x.dataset.v <= goal - g2.sum));
    return;
  }
  b.classList.add('gone'); b.classList.remove('hint'); g2.sum += v; sfx.pop(); const sp = speak(NUM[g2.sum]);
  const dest = g2.mode === 'pay' ? $('#box') : $('#tray');
  fly(b, dest, v >= 5 ? 48 : 34, () => { const s = document.createElement('span'); s.className = 'cn'; s.dataset.i = b.dataset.i; s.dataset.v = v; s.innerHTML = coin(v); dest.appendChild(s); });
  if (g2.sum === goal) {
    g2.lock = true;
    flow('g2', async c => { await sp; await c.w(600); await finish(c, 'g2', g2.miss, false, [g2.mode === 'pay' ? L.g2paid(g2.T) : L.g2backOk(g2.x)]); });
  }
});
['#box', '#tray'].forEach(sel => $(sel).addEventListener('click', e => {   // chạm vào đồng xu đã đưa để lấy lại
  const s = e.target.closest('.cn'); if (!s || s.dataset.i === undefined || g2.lock || g2.ph !== 'coin') return; ctx();
  const w = $(`#wallet .coin[data-i="${s.dataset.i}"]`); if (!w) return;
  s.remove(); w.classList.remove('gone'); g2.sum -= +s.dataset.v; sfx.pop();
}));

/* ================= trò 3: chuỗi hình ================= */
const CAT = {
  color: { keys: Object.keys(COL), name: k => COL[k][0] },
  shape: { keys: Object.keys(SHP), name: k => SHP[k] },
  animal: { keys: Object.keys(ANI), name: k => ANI[k] },
  sound: { keys: Object.keys(SND), name: k => SND[k] },
  num: { keys: [], name: k => NUM[k] }
};
const nm3 = (t, k) => CAT[t].name(k);
const g3 = { mode: 'next', t: 'color', seq: [], ans: [], opts: [], oi: -1, fi: 0, miss: 0, lock: false, done: false, itok: 0, last: '' };
function g3Build(mode, units, cats) {
  if (mode === 'num') {
    const d = pick([1, 1, 2, -1, -2]), s = d > 0 ? rnd(1, 4) : rnd(9, 12), v = Array.from({ length: 6 }, (_, i) => s + i * d);
    let o = [v[5]]; for (const x of shuffle([-2, -1, 1, 2])) { if (v[5] + x >= 0 && o.length < 3) o.push(v[5] + x); }
    return { mode, t: 'num', seq: v.slice(0, 5), ans: [v[5]], opts: shuffle(o), oi: -1, sig: 'num' + v.join() };
  }
  const t = pick(cats), unit = pick(units), sy = [...new Set(unit)];
  const keys = shuffle(CAT[t].keys).slice(0, sy.length), map = {}; sy.forEach((s, i) => map[s] = keys[i]);
  const full = Array.from({ length: 7 }, (_, i) => map[unit[i % unit.length]]);
  let seq, ans, oi = -1;
  if (mode === 'next') { seq = full.slice(0, 5); ans = [full[5]]; }
  else if (mode === 'fill3') { seq = full.slice(0, 4); ans = full.slice(4, 7); }
  else { seq = full.slice(0, 6); oi = rnd(1, 5); seq[oi] = pick(CAT[t].keys.filter(k => k !== full[oi])); ans = [full[oi]]; }
  const opts = [...keys]; for (const k of shuffle(CAT[t].keys)) { if (opts.length < 3 && !opts.includes(k)) opts.push(k); }
  return { mode, t, seq, ans, opts: shuffle(opts), oi, sig: mode + t + seq.join() };
}
function g3Make() {
  const lv = P.lv.g3, ALL = ['color', 'shape', 'animal', 'sound']; let R, tries = 0;
  do {
    if (lv === 1) R = g3Build('next', ['AB'], ['color', 'shape']);
    else if (lv === 2) R = g3Build('next', ['AB', 'AAB', 'ABB'], ALL);
    else if (lv === 3) R = g3Build('next', ['ABC', 'AABB', 'AAB', 'ABB'], ALL);
    else if (lv === 4) R = pick([0, 1]) ? g3Build('next', ['ABC', 'AABB'], ALL) : g3Build('fill3', ['AB', 'ABC', 'AAB'], ALL);
    else if (lv === 5) R = pick([0, 1]) ? g3Build('odd', ['AB', 'ABC', 'AAB'], ['color', 'shape', 'animal']) : g3Build('fill3', ['AB', 'ABC', 'AAB'], ALL);
    else { const m = pick(['num', 'odd', 'fill3']); R = m === 'num' ? g3Build('num') : m === 'odd' ? g3Build('odd', ['AB', 'ABC', 'AAB'], ['color', 'shape', 'animal']) : g3Build('fill3', ['AB', 'ABC', 'AAB'], ALL); }
  } while (R.sig === g3.last && ++tries < 8);
  g3.last = R.sig; return R;
}
const g3Instr = () => g3.mode === 'odd' ? L.g3odd : g3.mode === 'fill3' ? L.g3fill : L.g3ask[g3.t];
function g3Start(talk) {
  TOK.g3++; g3.itok++; const R = g3Make(); Object.assign(g3, R, { fi: 0, miss: 0, lock: false, done: false });
  setLv('g3');
  const nb = R.mode === 'fill3' ? 3 : R.mode === 'odd' ? 0 : 1;
  $('#seq').style.setProperty('--n', R.seq.length + nb);
  $('#seq').innerHTML = R.seq.map((k, i) => `<button class="tile${R.mode === 'odd' ? ' odd' : ''}" data-i="${i}" data-k="${k}" style="animation-delay:${i * .12}s" aria-label="${nm3(R.t, k)}">${pic(R.t, k)}</button>`).join('') + Array.from({ length: nb }, (_, j) => `<div class="tile q" data-b="${j}">?</div>`).join('');
  $('#opts').innerHTML = R.mode === 'odd' ? '' : R.opts.map(k => `<button class="tile" data-k="${k}" aria-label="${nm3(R.t, k)}">${pic(R.t, k)}</button>`).join('');
  const words = R.seq.map(k => nm3(R.t, k)).join(', '), ins = g3Instr();
  $('#g3 .say p').textContent = R.mode === 'odd' ? ins : (R.t === 'sound' ? 'Nghe nhé: ' + words : words[0].toUpperCase() + words.slice(1)) + '… ' + ins;
  LAST.g3 = [ins];
  if (talk) g3Intro();
}
// đọc dãy từng ô một (ô sáng lên theo giọng đọc), xong mới hỏi
async function g3Intro() {
  const my = ++g3.itok; if (g3.done) return;
  const tiles = $$('#seq .tile:not(.q)');
  if (g3.t === 'sound') g3.lock = true;
  if (g3.mode !== 'odd') {
    for (let i = 0; i < tiles.length; i++) {
      if (my !== g3.itok) return;
      tiles[i].classList.add('ring');
      if (g3.t === 'sound') { sfx[g3.seq[i]](); await wait(620); } else { await speak(nm3(g3.t, g3.seq[i])); await wait(120); }
      tiles[i].classList.remove('ring');
    }
  }
  if (my !== g3.itok) return;
  g3.lock = false; await speakAll([g3Instr()]);
}
$('#seq').addEventListener('click', e => {
  const t = e.target.closest('.tile:not(.q)'); if (!t || g3.lock || g3.done) return; ctx();
  if (g3.mode === 'odd') { g3Odd(+t.dataset.i, t); return; }
  if (g3.t === 'sound') sfx[t.dataset.k](); else speak(nm3(g3.t, t.dataset.k));
});
function g3Miss(hintEl) {
  g3.miss++; sfx.oops();
  const ln = g3.t === 'sound' ? L.g3listenAgain : L.g3lookAgain;
  if (g3.miss === 1) say('g3', [g3.mode === 'odd' ? L.g3lookAgain : ln]);
  else if (g3.miss === 2) { hintEl().classList.add('hint'); say('g3', [g3.mode === 'odd' ? L.g3oddHint : g3.t === 'sound' ? L.g3hintListen : L.g3hintLook]); }
  return g3.miss >= 3;
}
function g3Praise() { return g3.mode === 'fill3' ? L.g3done : g3.mode === 'odd' ? L.g3oddOk : L.g3ok(nm3(g3.t, g3.ans[0])); }
function g3Win(assisted) {
  g3.done = true; g3.lock = true;
  flow('g3', async c => { await c.w(g3.t === 'sound' ? 900 : 300); await finish(c, 'g3', g3.miss, assisted, [g3Praise()]); });
}
function g3Fill(j, k) { const q = $(`#seq .q[data-b="${j}"]`); if (q) { q.className = 'tile fill'; q.innerHTML = pic(g3.t, k); } }
function g3Odd(i, t) {
  if (i === g3.oi) { t.classList.add('wrong'); sfx.ding(); g3Win(false); return; }
  t.classList.remove('shake'); void t.offsetWidth; t.classList.add('shake');
  if (g3Miss(() => $(`#seq .tile[data-i="${g3.oi}"]`))) {
    const o = $(`#seq .tile[data-i="${g3.oi}"]`); o.classList.add('wrong'); g3.lock = true;
    flow('g3', async c => { await c.say([L.together]); await c.w(400); g3.done = true; await finish(c, 'g3', g3.miss, true, [g3Praise()]); });
  }
}
$('#opts').addEventListener('click', e => {
  const t = e.target.closest('.tile'); if (!t || g3.lock || g3.done) return; ctx(); g3.itok++; stopVoice();
  const k = t.dataset.k; if (g3.t === 'sound') sfx[k]();
  if (String(g3.ans[g3.fi]) === k) {
    g3Fill(g3.fi, g3.ans[g3.fi]); g3.fi++; t.classList.remove('hint');
    if (g3.fi === g3.ans.length) g3Win(false);
    else say('g3', [g3.ans.length - g3.fi === 2 ? L.g3left2 : L.g3left1]);
    return;
  }
  t.classList.remove('shake'); void t.offsetWidth; t.classList.add('shake'); setTimeout(() => sfx.oops(), g3.t === 'sound' ? 500 : 0);
  if (g3Miss(() => $(`#opts .tile[data-k="${g3.ans[g3.fi]}"]`))) {          // máy điền mẫu từng ô
    g3.lock = true;
    flow('g3', async c => {
      await c.say([L.together]);
      while (g3.fi < g3.ans.length) { await c.w(450); g3Fill(g3.fi, g3.ans[g3.fi]); sfx.pop(); g3.fi++; }
      g3.done = true; await finish(c, 'g3', g3.miss, true, [g3Praise()]);
    });
  }
});

/* ================= trò 4: robot đi mũi tên ================= */
const N4 = 5, D = { u: [-1, 0], d: [1, 0], l: [0, -1], r: [0, 1] };
const inb = (r, c) => r >= 0 && r < N4 && c >= 0 && c < N4;
const sameC = (a, b) => a[0] === b[0] && a[1] === b[1];
const cellRnd = () => [rnd(0, 4), rnd(0, 4)];
function bfs(s, g, rk) {                                              // đường ngắn nhất (danh sách hướng) hoặc null
  const key = (r, c) => r * N4 + c, blocked = new Set(rk.map(([r, c]) => key(r, c))), seen = new Set([key(s[0], s[1])]), q = [[s[0], s[1], []]];
  while (q.length) {
    const [r, c, p] = q.shift(); if (r === g[0] && c === g[1]) return p;
    for (const d of ['u', 'd', 'l', 'r']) { const nr = r + D[d][0], nc = c + D[d][1]; if (!inb(nr, nc)) continue; const k = key(nr, nc); if (seen.has(k) || blocked.has(k)) continue; seen.add(k); q.push([nr, nc, [...p, d]]); }
  }
  return null;
}
function simulate(m, moves) {
  let [r, c] = m.r; const left = m.a.map(x => x.slice());
  for (let i = 0; i < moves.length; i++) {
    r += D[moves[i]][0]; c += D[moves[i]][1];
    if (!inb(r, c) || m.rk.some(x => x[0] === r && x[1] === c)) return { st: 'bump', i };
    const j = left.findIndex(x => x[0] === r && x[1] === c); if (j >= 0) { left.splice(j, 1); if (!left.length) return { st: 'win', i }; }
  }
  return { st: left.length === m.a.length ? 'short' : 'some', i: moves.length };
}
const compress = mv => { const o = []; mv.forEach(k => { const l = o[o.length - 1]; if (l && l.k === k && l.rep < 4) l.rep++; else o.push({ k, rep: 1 }); }); return o; };
function rocksFor(n, s, avoid) {
  const rk = []; let guard = 0;
  while (rk.length < n && guard++ < 60) { const x = cellRnd(); if (!sameC(x, s) && !avoid.some(a => sameC(a, x)) && !rk.some(a => sameC(a, x))) rk.push(x); }
  return rk;
}
function g4Make() {
  const lv = P.lv.g4;
  for (let t = 0; t < 600; t++) {
    let m = null; const s = cellRnd();
    if (lv === 1) {
      const dir = pick(['u', 'd', 'l', 'r']), dist = rnd(2, 3), a = [s[0] + D[dir][0] * dist, s[1] + D[dir][1] * dist];
      if (inb(a[0], a[1])) m = { r: s, a: [a], rk: [], max: 5, text: 'first', best: dist, sol: Array(dist).fill(dir) };
    } else if (lv === 2) {
      const a = cellRnd(), dr = Math.abs(s[0] - a[0]), dc = Math.abs(s[1] - a[1]);
      if (dr >= 1 && dc >= 1 && dr + dc >= 3 && dr + dc <= 5) m = { r: s, a: [a], rk: [], max: 6, text: 'turn', best: dr + dc, sol: bfs(s, a, []) };
    } else if (lv === 3) {
      const a = cellRnd(), md = Math.abs(s[0] - a[0]) + Math.abs(s[1] - a[1]);
      if (md >= 4 && md <= 6) {
        const rk = rocksFor(3, s, [a]), sol = bfs(s, a, rk), lo = Math.min(s[0], a[0]), hi = Math.max(s[0], a[0]), cl = Math.min(s[1], a[1]), ch = Math.max(s[1], a[1]);
        if (sol && rk.some(([r, c]) => r >= lo && r <= hi && c >= cl && c <= ch)) m = { r: s, a: [a], rk, max: Math.min(10, Math.max(6, sol.length + 2)), text: 'rock', best: sol.length, sol };
      }
    } else if (lv === 4) {
      const a1 = cellRnd(), a2 = cellRnd();
      if (!sameC(a1, a2) && !sameC(s, a1) && !sameC(s, a2)) {
        const rk = rocksFor(2, s, [a1, a2]), p1 = bfs(s, a1, rk), p2 = p1 && bfs(a1, a2, rk), q1 = bfs(s, a2, rk), q2 = q1 && bfs(a2, a1, rk);
        const A = p1 && p2 ? [...p1, ...p2] : null, B = q1 && q2 ? [...q1, ...q2] : null, sol = A && B ? (A.length <= B.length ? A : B) : A || B;
        if (sol && sol.length >= 5 && sol.length <= 9) m = { r: s, a: [a1, a2], rk, max: Math.min(10, sol.length + 2), text: 'multi', best: 0, sol };
      }
    } else if (lv === 5) {
      const dr = pick([-1, 1]) * rnd(3, 4), dc = pick([-1, 1]) * rnd(3, 4), a = [s[0] + dr, s[1] + dc];
      if (inb(a[0], a[1])) m = { r: s, a: [a], rk: [], max: 4, text: 'loop', best: Math.abs(dr) + Math.abs(dc), sol: [...Array(Math.abs(dr)).fill(dr < 0 ? 'u' : 'd'), ...Array(Math.abs(dc)).fill(dc < 0 ? 'l' : 'r')] };
    } else {
      const a = cellRnd(), md = Math.abs(s[0] - a[0]) + Math.abs(s[1] - a[1]);
      if (md >= 3 && md <= 6) {
        const rk = pick([0, 1]) ? rocksFor(3, s, [a]) : [], sol = bfs(s, a, rk);
        if (sol && sol.length >= 3 && sol.length <= 8) {
          let prog0 = null;
          for (let k = 0; k < 30 && !prog0; k++) { const q = [...sol], i = rnd(0, q.length - 1); q[i] = pick(['u', 'd', 'l', 'r'].filter(d => d !== q[i])); if (simulate({ r: s, a: [a], rk }, q).st !== 'win') prog0 = q; }
          if (prog0) m = { r: s, a: [a], rk, max: Math.min(10, sol.length + 2), text: 'fix', best: sol.length, sol, prog0 };
        }
      }
    }
    if (m) { m.sig = [lv, m.r, m.a, m.rk].join('|'); if (m.sig !== g4.last) { g4.last = m.sig; return m; } }
  }
  const a = [2, 3]; return { r: [2, 0], a: [a], rk: [], max: 5, text: 'first', best: 3, sol: ['r', 'r', 'r'], sig: 'fb' };
}
const g4 = { m: null, prog: [], sel: -1, run: false, miss: 0, last: '' };
$('#undo').innerHTML = IC.back + 'Xoá'; $('#reset').innerHTML = IC.redo + 'Lại'; $('#run').innerHTML = IC.play + 'Chạy';
function drawBoard() {
  const m = g4.m;
  $('#board').innerHTML = Array.from({ length: 25 }, (_, i) => {
    const r = Math.floor(i / 5), c = i % 5, rk = m.rk.some(x => x[0] === r && x[1] === c), ap = m.a.some(x => x[0] === r && x[1] === c);
    return `<div class="c" data-r="${r}" data-c="${c}">${rk ? ROCK : ap ? fruit('tao') : ''}</div>`;
  }).join('') + `<div class="bot" id="bot">${ROBOT}</div>`;
  g4.pos = [...m.r]; place();
}
function place() { const b = $('#bot'); b.style.left = g4.pos[1] * 20 + '%'; b.style.top = g4.pos[0] * 20 + '%'; }
function drawProg(cur = -1) {
  $('#prog').innerHTML = Array.from({ length: g4.m.max }, (_, i) => {
    const s = g4.prog[i];
    return s ? `<i class="f${i === cur ? ' now' : ''}${i === g4.sel ? ' sel' : ''}" data-i="${i}">${arrow(s.k, ARR[s.k][2])}${s.rep > 1 ? `<em>×${s.rep}</em>` : ''}</i>` : '<i></i>';
  }).join('');
}
function g4Start(talk) {
  TOK.g4++; const m = g4Make(); g4.m = m; g4.prog = (m.prog0 || []).map(k => ({ k, rep: 1 })); g4.sel = -1; g4.run = false; g4.miss = 0; setLv('g4');
  $('#pad').innerHTML = ['l', 'u', 'd', 'r'].map(k => `<button class="arw" data-k="${k}" style="background:${ARR[k][2]}" aria-label="${ARR[k][0]}">${arrow(k)}</button>`).join('')
    + (P.lv.g4 >= 5 ? [1, 2, 3, 4].map(n => `<button class="arw rep" data-rep="${n}" aria-label="${n === 1 ? 'một lần' : 'lặp ' + L.g4times[n]}">×${n}</button>`).join('') : '');
  drawBoard(); drawProg();
  say('g4', [L.g4i[m.text]], talk);
}
const flat4 = prog => prog.flatMap((s, i) => Array.from({ length: s.rep }, () => ({ k: s.k, i })));
$('#pad').addEventListener('click', e => {
  if (g4.run) return; ctx();
  const r = e.target.closest('.rep');
  if (r) { const i = g4.sel >= 0 ? g4.sel : g4.prog.length - 1; if (i < 0) return; const n = +r.dataset.rep; g4.prog[i].rep = n; sfx.step(); if (n > 1) speak(L.g4times[n]); drawProg(); return; }
  const b = e.target.closest('.arw'); if (!b) return;
  if (g4.sel >= 0) { g4.prog[g4.sel].k = b.dataset.k; g4.sel = -1; }
  else { if (g4.prog.length >= g4.m.max) return; g4.prog.push({ k: b.dataset.k, rep: 1 }); }
  sfx.step(); speak(L.g4arrow[b.dataset.k]); drawProg();
});
$('#prog').addEventListener('click', e => { const i = e.target.closest('i.f'); if (!i || g4.run) return; const n = +i.dataset.i; g4.sel = g4.sel === n ? -1 : n; drawProg(); });
$('#undo').addEventListener('click', () => { if (g4.run) return; if (g4.sel >= 0) { g4.prog.splice(g4.sel, 1); g4.sel = -1; } else g4.prog.pop(); drawProg(); });
$('#reset').addEventListener('click', () => { if (g4.run) return; g4.prog = (g4.m.prog0 || []).map(k => ({ k, rep: 1 })); g4.sel = -1; drawBoard(); drawProg(); });
$('#run').addEventListener('click', () => {
  if (g4.run) return; ctx();
  if (!g4.prog.length) { say('g4', [L.g4empty]); return; }
  g4.sel = -1; flow('g4', c => g4Run(c, false));
});
async function g4Run(c, assisted) {
  const m = g4.m; g4.run = true; drawBoard();
  const steps = flat4(g4.prog), left = m.a.map(x => x.slice());
  const fail = async msg => {
    sfx.oops(); g4.miss++; await c.say([msg]); await c.w(400);
    g4.run = false; drawBoard(); drawProg();
    if (g4.miss >= 3 && !assisted) await g4Assist(c);
  };
  await c.w(250);
  for (let i = 0; i < steps.length; i++) {
    drawProg(steps[i].i);
    const [dr, dc] = D[steps[i].k], nr = g4.pos[0] + dr, nc = g4.pos[1] + dc;
    if (!inb(nr, nc) || m.rk.some(x => x[0] === nr && x[1] === nc)) { const b = $('#bot'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); return fail(L.g4bump); }
    g4.pos = [nr, nc]; place(); sfx.step();
    const j = left.findIndex(x => x[0] === nr && x[1] === nc);
    if (j >= 0) { left.splice(j, 1); const cell = $(`#board .c[data-r="${nr}"][data-c="${nc}"]`); if (cell) cell.innerHTML = ''; sfx.pop(); }
    if (!left.length) {
      const used = steps[i].i + 1, exec = i + 1;
      await c.w(500); $('#bot').classList.add('win'); drawProg();
      const lines = [m.a.length > 1 ? L.g4all : L.g4win(used)];
      if (m.best && !assisted && exec === m.best) { lines.push(L.g4best); addStar(); }
      return finish(c, 'g4', g4.miss, assisted, lines);
    }
    await c.w(450);
  }
  return fail(m.a.length > 1 && left.length < m.a.length ? L.g4some : L.g4short);
}
async function g4Assist(c) {                                          // máy xếp sẵn đường đi đúng rồi cho robot chạy
  await c.say([L.together]);
  g4.prog = (P.lv.g4 >= 5 ? compress(g4.m.sol) : g4.m.sol.map(k => ({ k, rep: 1 }))); g4.sel = -1;
  g4.m.max = Math.max(g4.m.max, g4.prog.length); drawProg(); await c.w(700);
  return g4Run(c, true);
}

/* ================= trò 5: cân thăng bằng ================= */
const g5 = { mode: 'fruit', kind: 'cam', Lw: 0, lb: [], pre: 0, added: [], avail: [], max: 6, miss: 0, over: false, lock: false, last: '' };
const sv = (svg, w) => svg.replace('<svg ', `<svg width="${w}" height="${w}" `);
function panItems(list, w, clickable) {                              // list: [{html,j?}]; xếp thành hàng trên đĩa cân
  const n = list.length, cols = n > 4 ? 5 : 4;
  return list.map((it, i) => {
    const r = Math.floor(i / cols), cI = i % cols, rowN = Math.min(cols, n - r * cols), x = -(rowN * w) / 2 + cI * w, y = 86 - w * (r + 1) + 1, hit = clickable && it.j !== undefined;
    return `<g class="${hit ? 'it' : ''}" ${it.j !== undefined ? `data-j="${it.j}"` : ''} transform="translate(${x} ${y})">${hit ? `<rect x="-3" y="-3" width="${w + 6}" height="${w + 6}" fill="transparent"/>` : ''}${sv(it.html, w)}</g>`;
  }).join('');
}
function g5Make() {
  const lv = P.lv.g5; let R, tries = 0;
  do {
    if (lv === 1) { const n = rnd(1, 5); R = { mode: 'fruit', Lw: n, lb: [], pre: 0 }; }
    else if (lv === 2) { const n = rnd(4, 9); R = { mode: 'fruit', Lw: n, lb: [], pre: rnd(1, n - 2) }; }
    else if (lv === 3) { const T = rnd(4, 9); R = { mode: 'block', Lw: T, lb: [T], pre: 0, max: 6 }; }
    else { const T = rnd(8, 15), a = rnd(Math.max(3, T - 9), Math.min(9, T - 3)); R = { mode: 'block', Lw: T, lb: [a, T - a], pre: 0, max: 9 }; }
    R.kind = pick(['cam', 'tao']); R.sig = [R.mode, R.Lw, R.pre, R.lb.join('+')].join('|');
  } while (R.sig === g5.last && ++tries < 8);
  g5.last = R.sig; return R;
}
const g5R = () => g5.pre + g5.added.reduce((s, x) => s + x.v, 0);
function g5Draw(instant) {
  const Lw = g5.Lw, Rw = g5R(), th = Math.max(-18, Math.min(18, (Rw - Lw) * 6)), rad = th * Math.PI / 180, dx = 140 * Math.cos(rad), dy = 140 * Math.sin(rad), sc = $('#sc5');
  if (instant) sc.classList.add('nt');
  $('#beam').style.transform = `rotate(${th}deg)`;
  $('#panL').style.transform = `translate(${200 - dx}px,${70 - dy}px)`; $('#panR').style.transform = `translate(${200 + dx}px,${70 + dy}px)`;
  if (instant) { void sc.getBoundingClientRect(); sc.classList.remove('nt'); }
  const fr = () => fruit(g5.kind);
  const left = g5.mode === 'fruit' ? Array.from({ length: g5.Lw }, () => ({ html: fr() })) : g5.lb.map(v => ({ html: block(v) }));
  const pre = g5.mode === 'fruit' ? Array.from({ length: g5.pre }, () => ({ html: fr() })) : [];
  const add = g5.added.map((x, j) => ({ j, html: g5.mode === 'fruit' ? fr() : block(x.v) }));
  const w = g5.mode === 'fruit' ? 32 : 33;
  $('#panL .items').innerHTML = panItems(left, w, false); $('#panR .items').innerHTML = panItems([...pre, ...add], w, true);
}
const sc5css = document.createElement('style'); sc5css.textContent = '.sc5.nt #beam,.sc5.nt .pan{transition:none!important}'; document.head.appendChild(sc5css);
function g5Start(talk) {
  TOK.g5++; const R = g5Make(); Object.assign(g5, { lb: [], pre: 0, max: 6 }, R, { added: [], miss: 0, over: false, lock: false }); setLv('g5');
  if (R.mode === 'fruit') {
    const need = R.Lw - R.pre, n = need + 2; g5.avail = Array(n).fill(true);
    $('#sh5').innerHTML = Array.from({ length: n }, (_, s) => `<button class="sb" data-s="${s}" aria-label="Quả">${fruit(R.kind)}</button>`).join('');
    say('g5', R.pre ? [L.g5left(R.Lw), L.g5right(R.pre), L.g5add2] : [L.g5left(R.Lw), L.g5add1], talk);
  } else {
    $('#sh5').innerHTML = Array.from({ length: R.max }, (_, i) => `<button class="sb" data-v="${i + 1}" aria-label="Khối ${i + 1}">${block(i + 1)}</button>`).join('');
    say('g5', [L.g5blk(R.Lw)], talk);
  }
  g5Draw(true);
}
function g5Check(spoke) {
  const diff = g5R() - g5.Lw;
  g5Draw();
  if (diff === 0) {
    g5.lock = true; const sc = $('#sc5'); setTimeout(() => { sc.classList.remove('wob'); void sc.getBoundingClientRect(); sc.classList.add('wob'); }, 700);
    flow('g5', async c => { await c.w(1000); await finish(c, 'g5', g5.miss, false, [g5.mode === 'fruit' ? L.g5ok : L.g5okBlk(g5.Lw)]); });
  } else if (diff > 0) {
    if (!g5.over) {
      g5.over = true; g5.miss++; sfx.oops();
      if (g5.miss >= 3) {                                             // máy làm mẫu: bỏ bớt rồi xếp lại cho cân
        g5.lock = true;
        flow('g5', async c => {
          await c.say([L.together]); g5.added = []; $$('#sh5 .sb').forEach(b => b.classList.remove('used')); g5.avail = g5.avail.map(() => true); g5Draw(); await c.w(500);
          let rest = g5.Lw - g5.pre;
          while (rest > 0) { const v = g5.mode === 'fruit' ? 1 : Math.min(g5.max, rest); if (g5.mode === 'fruit') { const s = g5.avail.indexOf(true); g5.avail[s] = false; $(`#sh5 .sb[data-s="${s}"]`).classList.add('used'); g5.added.push({ v, s }); } else g5.added.push({ v }); rest -= v; sfx.pop(); g5Draw(); await c.w(500); }
          g5.over = false; await c.w(900); await finish(c, 'g5', g5.miss, true, [g5.mode === 'fruit' ? L.g5ok : L.g5okBlk(g5.Lw)]);
        });
      } else say('g5', [L.g5over]);
    }
  } else { g5.over = false; if (spoke && g5R() > 0) speak(NUM[g5R()]); }
}
$('#sh5').addEventListener('click', e => {
  const b = e.target.closest('.sb'); if (!b || g5.lock || b.classList.contains('used')) return; ctx(); sfx.pop();
  if (g5.mode === 'fruit') { const s = +b.dataset.s; g5.avail[s] = false; b.classList.add('used'); g5.added.push({ v: 1, s }); }
  else g5.added.push({ v: +b.dataset.v });
  g5Check(true);
});
$('#sc5').addEventListener('click', e => {                           // chạm vào món trên đĩa phải để bỏ ra
  const it = e.target.closest('.it'); if (!it || g5.lock) return; ctx();
  const x = g5.added.splice(+it.dataset.j, 1)[0]; if (!x) return; sfx.pop();
  if (g5.mode === 'fruit') { g5.avail[x.s] = true; $(`#sh5 .sb[data-s="${x.s}"]`).classList.remove('used'); }
  g5.over = g5R() > g5.Lw; g5Check(true);
});

/* ================= trò 6: chia kẹo đều ================= */
const g6 = { n: 0, k: 2, plates: [], pile: 0, rem: false, miss: 0, lock: false, assisted: false, color: '#ff5d8f', last: '' };
const CANDY = ['#ff5d8f', '#ffa52e', '#7b4bd1', '#2fb36b', '#2f9be0'];
function g6Make() { const list = SHARE[P.lv.g6 - 1]; let p, tries = 0; do { p = pick(list); } while (p.join() === g6.last && ++tries < 8); g6.last = p.join(); return { n: p[0], k: p[1] }; }
const cdHtml = (cls = '') => `<button class="cd ${cls}" aria-label="Kẹo">${candy(g6.color)}</button>`;
function g6Start(talk) {
  TOK.g6++; const R = g6Make(); setLv('g6');
  Object.assign(g6, R, { plates: Array(R.k).fill(0), pile: R.n, rem: R.n % R.k > 0, miss: 0, lock: false, assisted: false, color: pick(CANDY) });
  clearAns('g6');
  const fr = shuffle(['gau', 'tho', 'meo', 'ga']).slice(0, R.k);
  $('#fr6').style.setProperty('--k', R.k);
  $('#fr6').innerHTML = fr.map((a, i) => `<div class="fc" data-i="${i}"><div class="av">${a === 'ga' ? pic('animal', 'ga') : animal(a, 1)}</div><div class="plate"></div></div>`).join('');
  $('#pile6').innerHTML = Array.from({ length: R.n }, () => cdHtml()).join('');
  say('g6', [L.g6ask(R.n, R.k)], talk);
}
$('#fr6').addEventListener('click', e => {
  if (g6.lock) return; const card = e.target.closest('.fc'); if (!card) return; ctx();
  const i = +card.dataset.i, cd = e.target.closest('.cd');
  if (cd) {                                                           // lấy kẹo về đĩa
    g6.plates[i]--; g6.pile++; cd.remove(); $('#pile6').insertAdjacentHTML('beforeend', cdHtml()); sfx.pop(); if (g6.plates[i] > 0) speak(NUM[g6.plates[i]]); return;
  }
  if (g6.pile <= 0) { sfx.oops(); return; }
  const src = $('#pile6').lastElementChild; g6.pile--; g6.plates[i]++; sfx.pop();
  const plate = card.querySelector('.plate'), sp = speak(NUM[g6.plates[i]]);
  card.classList.remove('bump'); void card.offsetWidth; card.classList.add('bump');
  fly(src, plate, 34, () => plate.insertAdjacentHTML('beforeend', cdHtml())); src.remove();
  g6Check(sp);
});
function g6Check(sp) {
  const even = g6.plates.every(x => x === g6.plates[0]);
  if (even && (g6.rem ? g6.pile < g6.k : g6.pile === 0)) {
    g6.lock = true;
    flow('g6', async c => { await sp; c.ok(); await c.w(500); await c.say([L.g6even]); await c.w(400); await g6Ask(c); });
  } else if (g6.pile === 0) {                                         // đã chia hết kẹo mà chưa đều (còn thừa thì phải để lại)
    g6.miss++; sfx.oops(); say('g6', [L.g6uneven]);
    if (g6.miss >= 3) {                                               // máy chia mẫu lần lượt từng bạn
      g6.lock = true; g6.assisted = true;
      flow('g6', async c => {
        await c.say([L.together]);
        g6.plates = Array(g6.k).fill(0); g6.pile = g6.n; $('#pile6').innerHTML = Array.from({ length: g6.n }, () => cdHtml()).join(''); $$('#fr6 .plate').forEach(p => p.innerHTML = ''); await c.w(500);
        let i = 0; while (g6.rem ? g6.pile >= g6.k : g6.pile > 0) { g6.pile--; g6.plates[i % g6.k]++; $('#pile6').lastElementChild.remove(); $$('#fr6 .plate')[i % g6.k].insertAdjacentHTML('beforeend', cdHtml()); sfx.pop(); i++; await c.w(400); }
        await c.say([L.g6even]); await c.w(400); await g6Ask(c);
      });
    }
  }
}
async function g6Ask(c) {
  const m = Math.floor(g6.n / g6.k), r = g6.n % g6.k;
  await c.say([L.g6q]);
  const a = await choose(c, 'g6', m, { max: 8 });
  await finish(c, 'g6', g6.miss + a.miss, g6.assisted || a.assisted, [L.g6ok(m, r)]);
}

/* ================= bản đồ phiêu lưu & album ================= */
const START = { g1: g1Start, g2: g2Start, g3: g3Start, g4: g4Start, g5: g5Start, g6: g6Start };
function drawMap(talk) {
  const pts = [[27, 12], [73, 27], [27, 42], [73, 57], [27, 72], [73, 86]];
  let d = `M${pts[0][0]} ${pts[0][1]}`; for (let i = 1; i < pts.length; i++) { const [x1, y1] = pts[i - 1], [x2, y2] = pts[i], my = (y1 + y2) / 2; d += ` C${x1} ${my} ${x2} ${my} ${x2} ${y2}`; }
  const road = `<svg class="road" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="22" stroke-linecap="round" vector-effect="non-scaling-stroke"/><path d="${d}" fill="none" stroke="#c99a5b" stroke-width="4" stroke-dasharray="2 12" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;
  const deco = `<div class="deco" style="left:4%;top:20%;font-size:34px">🌳</div><div class="deco" style="right:5%;top:40%;font-size:38px">🌷</div><div class="deco" style="left:6%;top:56%;font-size:34px">🌳</div><div class="deco" style="right:6%;top:74%;font-size:34px">🌼</div><div class="deco" style="left:46%;top:95%;font-size:40px;transform:translateX(-50%)">🚩</div>`;
  const zones = GL.map((g, i) => {
    const open = isOpen(g), z = ZN[g];
    return `<button class="zone${open ? '' : ' lock'}${S.newZone === g ? ' new' : ''}" data-g="${g}" style="left:${pts[i][0]}%;top:${pts[i][1]}%;--zc:${z.c}" aria-label="${z.n}${open ? '' : ', chưa mở'}"><span class="ico">${z.ic()}<span class="lk">${IC.lock}</span></span><b>${z.n}</b><span class="pips" aria-hidden="true">${Array.from({ length: MAXLV[g] }, (_, k) => `<i class="${k < P.lv[g] ? 'on' : ''}"></i>`).join('')}</span></button>`;
  }).join('');
  $('#world').innerHTML = road + deco + zones;
  $('#freeBtn').textContent = P.free ? '🔒 Chơi theo thứ tự' : '🔓 Mở hết các vùng';
  say('gmap', [L.map], talk);
}
$('#freeBtn').addEventListener('click', () => { ctx(); P.free = !P.free; save(); sfx.ding(); drawMap(false); });
$('#world').addEventListener('click', e => {
  const z = e.target.closest('.zone'); if (!z) return; ctx();
  if (z.classList.contains('lock')) { z.classList.remove('shake'); void z.offsetWidth; z.classList.add('shake'); sfx.oops(); say('gmap', [L.locked]); return; }
  location.hash = ZN[z.dataset.g].h;
});
function drawAlbum(talk) {
  const n = STK.length, from = P.stk ? needStars(P.stk - 1) : 0;
  let cap, pct;
  if (P.stk >= n) { cap = 'Con đã sưu tầm đủ tất cả nhãn dán!'; pct = 100; }
  else { const to = needStars(P.stk); cap = `Còn ${to - P.stars} sao nữa là có nhãn dán mới!`; pct = Math.max(4, Math.round((P.stars - from) / (to - from) * 100)); }
  $('#alb').innerHTML = `<div class="cap">Nhãn dán của con: ${P.stk}/${n}</div><div class="meter" aria-hidden="true"><i style="width:${pct}%"></i></div><div class="cap">${cap}</div><div class="grid">${STK.map((s, i) => i < P.stk ? `<div class="stk"><span>${s}</span></div>` : `<div class="stk no"><span>${s}</span></div>`).join('')}</div>`;
  say('galbum', P.stk >= n ? [L.album] : [L.album, L.albumMore], talk);
}

/* ================= chuyển màn hình ================= */
function show(h, talk) {
  let id = HASH[h] || 'gmap';
  if (GL.includes(id) && !isOpen(id)) { id = 'gmap'; history.replaceState(null, '', '#ban-do'); }
  stopVoice(); g3.itok++; $$('.ov,.lvup,.yay').forEach(e => e.remove());
  const prev = S.cur; S.cur = id; TOK[prev] = (TOK[prev] || 0) + 1;
  $$('.game').forEach(e => e.classList.toggle('on', e.id === id));
  if (GL.includes(id)) START[id](talk);
  else if (id === 'galbum') drawAlbum(talk);
  else drawMap(talk);
  window.scrollTo({ top: 0 });
}
addEventListener('hashchange', () => show(location.hash.slice(1), true));
function speakCur(id) {
  if (id === 'g3') return g3Intro();
  if (id === 'g1' && g1.mode === 'flash' && !g1.lock) return g1Flash();
  return speakAll(LAST[id] || []);
}

/* ================= khởi động ================= */
$$('.game').forEach(g => {
  const r = g.querySelector('.say'); if (!r) return;
  r.innerHTML = (g.id === 'gmap' ? '' : `<button class="mapbtn" aria-label="Về bản đồ">${IC.map}<span>Bản đồ</span></button>`) + '<p></p>' + (GL.includes(g.id) ? '<span class="lv"></span>' : '') + `<button class="spk" aria-label="Nghe lại">${IC.spk}</button>`;
  const mb = r.querySelector('.mapbtn'); if (mb) mb.addEventListener('click', () => { ctx(); location.hash = 'ban-do'; });
  r.querySelector('.spk').addEventListener('click', () => { ctx(); speakCur(g.id); });
});
$('#starIcon').innerHTML = IC.star; $('#albIcon').innerHTML = IC.album; $('#muteIcon').innerHTML = IC.spkd;
$('#mute').addEventListener('click', () => { muted = !muted; $('#mute').classList.toggle('off', muted); $('#mute').setAttribute('aria-pressed', muted); $('#muteIcon').innerHTML = muted ? IC.mutd : IC.spkd; $('#muteTx').textContent = muted ? 'Tắt' : 'Tiếng'; if (muted) stopVoice(); });
$('#albumBtn').addEventListener('click', ctx);
addEventListener('pointerdown', () => ctx(), true);
renderTop();
show(location.hash.slice(1) || 'ban-do', false);
window.__toan = { P, S, g1, g2, g3, g4, g5, g6, show, save, missing, KEY };  // chỉ để kiểm thử
