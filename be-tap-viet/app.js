/* Bé tập viết – logic: màn hình, giọng đọc, tô chữ cái theo nét, viết câu trên vở ô li. */
{
const $ = id => document.getElementById(id);
const NS = 'http://www.w3.org/2000/svg';
const mk = (tag, attrs = {}, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.append(e); return e; };
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const pick = a => a[Math.floor(Math.random() * a.length)];
const wait = ms => new Promise(r => setTimeout(r, ms));
const COLORS = ['#ff7a2f', '#2f9bff', '#22b573', '#e84393'];

/* ---------------- Lưu tiến độ (trong trình duyệt của máy này) ---------------- */
const DB = { L: {}, S: {} };
try { const s = JSON.parse(localStorage.getItem('btv1') || '{}'); Object.assign(DB.L, s.L); Object.assign(DB.S, s.S); } catch (e) {}
// Sao của câu lưu theo nội dung câu (thêm câu mới không làm lệch). Bản cũ lưu theo số thứ tự 0–9: đổi sang theo câu.
['Bé đi học.', 'Mẹ bế bé.', 'Bà kể chuyện.', 'Bố đi xe máy.', 'Em yêu bố mẹ.', 'Mèo bắt chuột.', 'Gà trống gáy ò ó o.', 'Ông trồng cây.', 'Trời mưa to.', 'Cô dạy em tập viết.']
  .forEach((t, k) => { if (DB.S[k] != null) { DB.S[t] = Math.max(DB.S[t] || 0, DB.S[k]); delete DB.S[k]; } });
const save = () => { try { localStorage.setItem('btv1', JSON.stringify(DB)); } catch (e) {} };

/* ---------------- Âm thanh ---------------- */
let AC = null;
const tone = notes => {
  try {
    ctx();
    const t0 = AC.currentTime;
    for (const [f, t, d, type = 'sine', g = .16] of notes) {
      const o = AC.createOscillator(), v = AC.createGain();
      o.type = type; o.frequency.value = f;
      v.gain.setValueAtTime(0, t0 + t); v.gain.linearRampToValueAtTime(g, t0 + t + .015); v.gain.exponentialRampToValueAtTime(.001, t0 + t + d);
      o.connect(v).connect(AC.destination); o.start(t0 + t); o.stop(t0 + t + d + .05);
    }
  } catch (e) {}
};
const SFX = {
  ding: () => tone([[880, 0, .16], [1320, .07, .25]]),
  oops: () => tone([[330, 0, .16, 'triangle', .14], [247, .12, .22, 'triangle', .14]]),
  yay: () => tone([[523, 0, .2], [659, .1, .2], [784, .2, .2], [1047, .3, .45]]),
};

/* ---------------- Giọng đọc tiếng Việt ----------------
   Ưu tiên file thu sẵn (audio/vi/*.mp3, danh mục trong audio-index.js, tạo bằng Google Text-to-Speech);
   câu nào chưa có file thì dùng giọng đọc có sẵn của máy. */
const ctx = () => {
  AC = AC || new (window.AudioContext || window.webkitAudioContext)();
  if (AC.state === 'suspended') AC.resume();
  return AC;
};
// iPad chỉ cho phát âm thanh sau lần chạm đầu tiên: mở khoá ngay khi bé chạm.
addEventListener('pointerdown', () => { try { const c = ctx(), b = c.createBuffer(1, 1, 22050), n = c.createBufferSource(); n.buffer = b; n.connect(c.destination); n.start(0); } catch (e) {} }, { capture: true });
const CLIPS = window.AUDIO_IDX || {}, BUF = new Map();
const clip = t => {
  if (!CLIPS[t]) return Promise.resolve(null);
  if (!BUF.has(t)) BUF.set(t, fetch('audio/vi/' + CLIPS[t] + '.mp3').then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); })
    .then(a => new Promise((ok, no) => ctx().decodeAudioData(a, ok, no))).catch(() => null));
  return BUF.get(t);
};
const Voice = {
  v: null, src: null, gen: 0,
  load() { try { const vs = speechSynthesis.getVoices() || []; this.v = vs.find(v => /^vi/i.test(v.lang) && /Linh|Premium|Enhanced|Google/i.test(v.name)) || vs.find(v => /^vi/i.test(v.lang)) || null; } catch (e) {} },
  stop() {
    this.gen++;
    if (this.src) { try { this.src.onended = null; this.src.stop(); } catch (e) {} this.src = null; }
    try { speechSynthesis.cancel(); } catch (e) {}
  },
  preload(list) { list.forEach(clip); },
  async say(text, rate = .85) {
    if (!text) return;
    const g = ++this.gen;
    if (this.src) { try { this.src.onended = null; this.src.stop(); } catch (e) {} this.src = null; }
    const buf = await clip(text);
    if (g !== this.gen) return;
    if (buf) {
      return new Promise(res => {
        try {
          const n = ctx().createBufferSource(); n.buffer = buf; n.connect(ctx().destination);
          n.onended = () => { if (this.src === n) this.src = null; res(); };
          this.src = n; n.start(0);
          setTimeout(res, buf.duration * 1000 + 400);
        } catch (e) { res(); }
      });
    }
    return this.tts(text, rate);
  },
  tts(text, rate) {
    return new Promise(res => {
      if (!('speechSynthesis' in window)) return res();
      if (!this.v) this.load();
      let done = false; const fin = () => { if (!done) { done = true; res(); } };
      try {
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'vi-VN'; if (this.v) u.voice = this.v; u.rate = rate; u.pitch = 1.1;
        u.onend = u.onerror = fin; speechSynthesis.speak(u);
      } catch (e) { fin(); }
      setTimeout(fin, 1200 + text.length * 120);
    });
  },
};
if ('speechSynthesis' in window) { Voice.load(); try { speechSynthesis.addEventListener('voiceschanged', () => Voice.load()); } catch (e) {} }

/* ---------------- Bút: Apple Pencil hoặc ngón tay ---------------- */
// Khi đang dùng bút, chạm của lòng bàn tay bị bỏ qua (chỉ nhận ngón tay khi bút đã rời > 3 giây).
let lastPen = 0;
function pad(cv, h) {
  let id = null;
  cv.addEventListener('pointerdown', e => {
    if (e.pointerType === 'pen') lastPen = Date.now();
    else if (Date.now() - lastPen < 3000) return;
    if (id !== null) return;
    id = e.pointerId;
    try { cv.setPointerCapture(id); } catch (err) {}
    e.preventDefault(); h.down(e);
  });
  cv.addEventListener('pointermove', e => {
    if (e.pointerId !== id) return;
    if (e.pointerType === 'pen') lastPen = Date.now();
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
    for (const c of evs.length ? evs : [e]) h.move(c);
    e.preventDefault();
  });
  const end = e => { if (e.pointerId !== id) return; id = null; h.up(e); };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  cv.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
}
// Đổi toạ độ màn hình ↔ toạ độ ô li của hình SVG.
const toUnits = (svg, e) => { const m = svg.getScreenCTM(); return { x: (e.clientX - m.e) / m.a, y: (e.clientY - m.f) / m.d }; };
function sizeCanvas(cv) {
  const r = cv.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
  return dpr;
}
function drawInk(cv, svg, lines, width, maxPx) {
  const ctx = cv.getContext('2d'), m = svg.getScreenCTM(), r = cv.getBoundingClientRect(), k = cv.width / (r.width || 1);
  if (!m) return;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
  ctx.setTransform(m.a * k, 0, 0, m.d * k, (m.e - r.left) * k, (m.f - r.top) * k);
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const l of lines) {
    ctx.strokeStyle = l.color; ctx.lineWidth = Math.min(width, maxPx / m.a); ctx.globalAlpha = l.fade ? .35 : 1;
    ctx.beginPath(); ctx.moveTo(l.pts[0].x, l.pts[0].y);
    if (l.pts.length === 1) ctx.lineTo(l.pts[0].x + .001, l.pts[0].y);
    for (const p of l.pts) ctx.lineTo(p.x, p.y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

/* ---------------- Màn hình ---------------- */
function show(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id));
  Voice.stop();
  if (id === 'abc') renderTiles();
  if (id === 'sents') renderSents();
  if (id === 'sent') openSent(SS.i);
}
document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => show(b.dataset.go)));

function burst() {
  const r = innerWidth / 2, t = innerHeight / 2;
  for (let i = 0; i < 16; i++) {
    const s = document.createElement('span'); s.className = 'burst'; s.textContent = pick(['⭐', '🌟', '✨', '💜']);
    const a = Math.random() * Math.PI * 2, d = 140 + Math.random() * 220;
    s.style.left = r + 'px'; s.style.top = t + 'px';
    s.style.setProperty('--dx', Math.cos(a) * d + 'px'); s.style.setProperty('--dy', Math.sin(a) * d + 'px');
    document.body.append(s); setTimeout(() => s.remove(), 1200);
  }
}
function modal(stars, title, text, btns) {
  $('mStars').querySelectorAll('i').forEach((e, i) => e.classList.toggle('on', i < stars));
  $('mStars').style.display = stars ? '' : 'none';
  $('mTitle').textContent = title; $('mText').textContent = text;
  $('mBtns').innerHTML = '';
  for (const [label, cls, fn] of btns) {
    const b = document.createElement('button'); b.className = 'pill ' + cls; b.textContent = label;
    b.onclick = () => { $('modal').classList.remove('on'); fn(); };
    $('mBtns').append(b);
  }
  $('modal').classList.add('on');
}

/* ---------------- Bảng chữ cái ---------------- */
function renderTiles() {
  $('tiles').innerHTML = LETTERS.map((l, i) => {
    const s = DB.L[l.ch] || 0;
    return `<button class="tile" data-i="${i}" aria-label="Chữ ${l.say}"><span class="hw">${l.ch}</span><span class="st">${'<i>★</i>'.repeat(s)}${'★'.repeat(3 - s)}</span></button>`;
  }).join('');
}
$('tiles').addEventListener('click', e => { const t = e.target.closest('.tile'); if (t) openLetter(+t.dataset.i); });

/* ---------------- Viết chữ cái ---------------- */
// Ba bậc: 0 = tô theo nét (có làn và mũi tên), 1 = viết theo chấm mờ, 2 = tự viết (chỉ có chấm bắt đầu).
const LEVELS = [{ name: 'Tô theo', tol: .5, start: .75 }, { name: 'Theo chấm', tol: .6, start: .8 }, { name: 'Tự viết', tol: .75, start: .95 }];
const LS = { token: 0, demo: false, keep: [0, 0], i: 0, lvl: 0, k: 0, prog: 0, active: false, blocked: false, off: 0, busy: false, strokes: [], ink: [], cur: null, last: null, vb: null };
const bsvg = $('bsvg'), bink = $('bink');

const dirText = s => strokeDir(s.src);

function openLetter(i) {
  LS.i = (i + LETTERS.length) % LETTERS.length;
  const l = LETTERS[LS.i];
  show('letter');
  $('lt').textContent = l.ch;
  $('word').innerHTML = `<span class="em">${l.emoji}</span>${l.word}`;
  // Tính sẵn đường nét (đơn vị ô li) và các điểm mẫu dọc theo nét để kiểm tra.
  bsvg.innerHTML = '';
  LS.strokes = l.strokes.map(s => {
    if (s.dot) return { dot: { x: s.dot[0], y: s.dot[1] }, n: s.n, src: s };
    const d = strokePath(s.p), p = mk('path', { d }, bsvg), len = p.getTotalLength();
    const N = Math.max(4, Math.ceil(len / .04)), pts = [];
    for (let q = 0; q <= N; q++) { const P = p.getPointAtLength(len * q / N); pts.push({ x: P.x, y: P.y }); }
    return { d, len, pts, step: len / N, n: s.n, src: s };
  });
  setLevel(0, true);
  Voice.stop();
  // Đọc tên chữ rồi tự chạy mẫu một lần (trừ khi bé đã bắt đầu viết).
  Voice.preload([SAY.intro(l), ...l.strokes.map(SAY.stroke), SAY.name(l), SAY.word(l)]);
  Voice.say(SAY.intro(l)).then(() => {
    if (LETTERS[LS.i] === l && $('letter').classList.contains('on') && !LS.ink.length && !LS.busy) demo();
  });
}

function setLevel(lvl, quiet) {
  LS.lvl = lvl; LS.k = 0; LS.prog = 0; LS.active = false; LS.ink = []; LS.cur = null;
  $('steps').innerHTML = LEVELS.map((L, j) => `<button class="step${j === lvl ? ' cur' : ''}${(DB.L[LETTERS[LS.i].ch] || 0) > j ? ' done' : ''}" data-l="${j}">${(DB.L[LETTERS[LS.i].ch] || 0) > j ? '★' : j + 1} ${L.name}</button>`).join('');
  layoutBoard();
  if (!quiet) Voice.say(SAY.levels[lvl]);
}
$('steps').addEventListener('click', e => { const b = e.target.closest('.step'); if (!b) return; stopDemo(); if (!LS.busy) setLevel(+b.dataset.l); });

// Vẽ lại toàn bộ bảng: ô li, làn nét, phần đã tô, mũi tên, chấm bắt đầu.
function layoutBoard() {
  const box = $('board').getBoundingClientRect();
  if (!box.width) return;
  let x0 = 1e9, x1 = -1e9, y0 = -2, y1 = 0;
  for (const s of LS.strokes) for (const P of s.pts || [s.dot]) { x0 = Math.min(x0, P.x); x1 = Math.max(x1, P.x); y0 = Math.min(y0, P.y); y1 = Math.max(y1, P.y); }
  // Khung vừa chiều cao chữ (+ lề) để chữ to nhất có thể, nhưng không quá 150 px mỗi ô li.
  const r = box.width / box.height, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  let H = Math.max(y1 - y0 + 2.6, box.height / 150), W = Math.max(x1 - x0 + 3, H * r);
  H = W / r;
  LS.vb = [cx - W / 2, cy - H / 2, W, H];
  bsvg.setAttribute('viewBox', LS.vb.join(' '));
  bsvg.innerHTML = '';
  const g = mk('g', {}, bsvg);
  for (let y = Math.ceil(LS.vb[1]); y <= LS.vb[1] + H; y++)
    mk('line', { x1: LS.vb[0], x2: LS.vb[0] + W, y1: y, y2: y, stroke: y === 0 ? '#9b86ee' : y === -2 ? '#bfb1f5' : '#ddd6f7', 'stroke-width': y === 0 ? .06 : y === -2 ? .045 : .025 }, g);
  for (let x = Math.ceil(LS.vb[0]); x <= LS.vb[0] + W; x++)
    mk('line', { y1: LS.vb[1], y2: LS.vb[1] + H, x1: x, x2: x, stroke: '#eee9fb', 'stroke-width': .02 }, g);
  LS.lane = mk('g', {}, bsvg); LS.fill = mk('g', {}, bsvg); LS.marks = mk('g', {}, bsvg);
  LS.fills = LS.strokes.map((s, j) => {
    if (s.dot) {
      if (LS.lvl === 0) mk('circle', { cx: s.dot.x, cy: s.dot.y, r: .24, fill: '#e6e0fa' }, LS.lane);
      if (LS.lvl === 1) mk('circle', { cx: s.dot.x, cy: s.dot.y, r: .1, fill: '#b7a9e6' }, LS.lane);
      return mk('circle', { cx: s.dot.x, cy: s.dot.y, r: .2, fill: COLORS[j % 4], opacity: 0 }, LS.fill);
    }
    if (LS.lvl === 0) {
      mk('path', { d: s.d, fill: 'none', stroke: '#e6e0fa', 'stroke-width': .62, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, LS.lane);
      mk('path', { d: s.d, fill: 'none', stroke: '#c4b8ee', 'stroke-width': .05, 'stroke-dasharray': '.12 .12' }, LS.lane);
    } else if (LS.lvl === 1) {
      mk('path', { d: s.d, fill: 'none', stroke: '#b7a9e6', 'stroke-width': .13, 'stroke-linecap': 'round', 'stroke-dasharray': '0 .3' }, LS.lane);
    }
    const f = mk('path', { d: s.d, fill: 'none', stroke: COLORS[j % 4], 'stroke-width': .4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': `${s.len} ${s.len + 1}`, 'stroke-dashoffset': s.len }, LS.fill);
    return f;
  });
  LS.strokes.forEach((s, j) => setFill(j, j < LS.k ? 1 : j === LS.k ? LS.prog / (s.pts ? s.pts.length - 1 : 1) : 0));
  LS.pen = mk('g', { opacity: 0 }, bsvg);
  mk('circle', { r: .32, fill: '#fff', stroke: '#4b2fc9', 'stroke-width': .07 }, LS.pen);
  mk('text', { 'font-size': .5, x: -.05, y: -.08 }, LS.pen).textContent = '✏️';
  marks();
  sizeCanvas(bink); redrawInk();
}
function setFill(j, t) {
  const s = LS.strokes[j], f = LS.fills && LS.fills[j];
  if (!f) return;
  const show = LS.lvl < 2 || LS.showModel;
  if (s.dot) { f.setAttribute('opacity', t >= 1 && show ? 1 : 0); return; }
  f.setAttribute('stroke-dashoffset', s.len * (1 - t));
  f.setAttribute('opacity', show ? 1 : 0);
}
// Chấm số thứ tự ở chỗ bắt đầu nét đang viết, và mũi tên chỉ chiều viết (bậc 1).
function marks(j = LS.k, from = LS.prog) {
  LS.marks.innerHTML = '';
  const s = LS.strokes[j];
  if (!s) return;
  const c = COLORS[j % 4];
  if (s.pts && LS.lvl === 0) {
    const every = Math.max(1, Math.round(.7 / s.step));
    for (let q = from + Math.round(every * .6); q < s.pts.length - 2; q += every) {
      const a = s.pts[q], b = s.pts[q + 1], ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
      mk('path', { d: 'M-.12 -.12L.06 0L-.12 .12', fill: 'none', stroke: c, 'stroke-width': .07, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', transform: `translate(${a.x} ${a.y}) rotate(${ang})` }, LS.marks);
    }
  }
  const P = s.dot || s.pts[from];
  const b = mk('g', { transform: `translate(${P.x} ${P.y})` }, LS.marks);
  const inner = mk('g', { class: 'pulse' }, b);
  mk('circle', { r: .27, fill: c, stroke: '#fff', 'stroke-width': .06 }, inner);
  mk('text', { 'font-size': .34, 'text-anchor': 'middle', y: .12, fill: '#fff', 'font-family': 'Baloo 2, sans-serif', 'font-weight': 800 }, inner).textContent = j + 1;
  hint(`Nét ${j + 1}: ${s.n} – ${dirText(s)}`, c);
}
function hint(t, c) { $('hint').innerHTML = ''; const s = document.createElement('span'); s.textContent = t; if (c) s.style.color = c; $('hint').append(s); }
function redrawInk() { drawInk(bink, bsvg, LS.ink, .24, 20); }

pad(bink, {
  down(e) {
    if (LS.demo) stopDemo();
    if (LS.busy) return;
    const P = toUnits(bsvg, e), s = LS.strokes[LS.k], L = LEVELS[LS.lvl];
    LS.blocked = false; LS.off = 0; LS.last = P;
    if (!s) return;
    if (s.dot) {
      LS.cur = { k: LS.k, pts: [P], color: '#4b2fc9' }; LS.ink.push(LS.cur); redrawInk();
      if (dist(P, s.dot) <= L.start) complete(); else stray();
      return;
    }
    // Bắt đầu nét ở chấm số, hoặc viết tiếp từ chỗ vừa nhấc bút.
    if (LS.prog > 0 && dist(P, s.pts[LS.prog]) <= L.start) LS.active = true;
    else if (dist(P, s.pts[0]) <= L.start) {
      if (LS.prog > 0) { LS.ink = LS.ink.filter(l => l.k !== LS.k); LS.prog = 0; setFill(LS.k, 0); }
      LS.active = true;
    } else LS.active = false;
    LS.cur = { k: LS.active ? LS.k : -1, pts: [P], color: '#4b2fc9' }; LS.ink.push(LS.cur); redrawInk();
  },
  move(e) {
    if (LS.busy || !LS.cur || LS.blocked) return;
    const P = toUnits(bsvg, e), A = LS.last || P;
    LS.cur.pts.push(P); LS.last = P;
    // Chia nhỏ quãng giữa hai lần chạm để không bỏ sót khi bé đưa bút nhanh.
    const n = Math.max(1, Math.ceil(dist(A, P) / .15));
    for (let i = 1; i <= n && LS.active && !LS.blocked; i++) track({ x: A.x + (P.x - A.x) * i / n, y: A.y + (P.y - A.y) * i / n });
    if (!LS.active && !LS.blocked) chain(P);
    redrawInk();
  },
  up() {
    if (LS.busy) return;
    const s = LS.strokes[LS.k];
    if (LS.active && s && s.pts && LS.prog >= .9 * (s.pts.length - 1)) complete();
    else if (LS.active && LS.prog > 0) { marks(); hint(`Con đặt bút ở chấm số ${LS.k + 1} để viết tiếp nhé!`, COLORS[LS.k % 4]); }
    else if (LS.cur && LS.cur.k === -1 && LS.cur.pts.length > 3) stray();
    LS.active = false; LS.cur = null;
  },
});
function track(P) {
  const s = LS.strokes[LS.k], L = LEVELS[LS.lvl], pts = s.pts, N = pts.length - 1;
  const W = Math.ceil(.9 / s.step);
  let best = -1, bd = 1e9;
  for (let q = LS.prog; q <= Math.min(N, LS.prog + W); q++) { const d = dist(P, pts[q]); if (d < bd) { bd = d; best = q; } }
  if (bd <= L.tol) { if (best > LS.prog) LS.prog = best; LS.off = 0; }
  else {
    let near = 1e9;
    for (let q = Math.max(0, LS.prog - W); q <= Math.min(N, LS.prog + W); q++) near = Math.min(near, dist(P, pts[q]));
    if (near > L.tol * 1.8 && ++LS.off >= 3) return fail();
  }
  setFill(LS.k, LS.prog / N);
  if (LS.prog >= N - Math.ceil(.08 / s.step)) complete();
}
// Viết liền: xong nét này mà bút đang ở đầu nét sau thì nhận luôn, không cần nhấc bút.
function chain(P) {
  const s = LS.strokes[LS.k];
  if (!s || s.dot || LS.prog > 0 || !LS.cur || LS.cur.k === -1) return;
  if (dist(P, s.pts[0]) <= LEVELS[LS.lvl].start * .8) { LS.active = true; LS.cur = { k: LS.k, pts: [P], color: '#4b2fc9' }; LS.ink.push(LS.cur); }
}
function complete() {
  const k = LS.k;
  setFill(k, 1); SFX.ding();
  LS.ink.forEach(l => { if (l.k === k) l.ok = true; });
  LS.k++; LS.prog = 0; LS.active = false;
  if (LS.cur) LS.cur.k = k;
  if (LS.k >= LS.strokes.length) return finishLevel();
  marks();
}
function fail() {
  LS.blocked = true; LS.active = false;
  SFX.oops();
  $('board').classList.remove('shake'); void $('board').offsetWidth; $('board').classList.add('shake');
  setTimeout(() => {
    LS.ink = LS.ink.filter(l => l.ok);
    LS.prog = 0; setFill(LS.k, 0); marks(); redrawInk();
  }, 350);
  hint(`Ồ, bút chạy ra ngoài rồi. Con viết lại nét ${LS.k + 1} nhé!`, '#e84393');
}
function stray() {
  SFX.oops();
  const L = LS.cur;
  if (L) L.fade = true;
  redrawInk();
  setTimeout(() => { LS.ink = LS.ink.filter(l => l !== L); redrawInk(); }, 600);
  hint(`Con bắt đầu từ chấm số ${LS.k + 1} nhé!`, COLORS[LS.k % 4]);
}
function finishLevel() {
  const l = LETTERS[LS.i], lvl = LS.lvl;
  LS.marks.innerHTML = '';
  DB.L[l.ch] = Math.max(DB.L[l.ch] || 0, lvl + 1); save();
  SFX.yay(); burst();
  if (lvl === 2) { LS.showModel = true; LS.strokes.forEach((s, j) => setFill(j, 1)); LS.fill.setAttribute('opacity', .35); LS.showModel = false; }
  const msg = pick(SAY.praise);
  hint(msg + ' ⭐');
  Voice.stop(); Voice.say(msg);
  if (lvl < 2) { LS.busy = true; setTimeout(() => { LS.busy = false; if ($('letter').classList.contains('on')) setLevel(lvl + 1); }, 1700); return; }
  setTimeout(() => modal(3, `Con viết xong chữ ${l.ch} rồi!`, 'Con đã tô, viết theo chấm và tự viết được chữ này.', [
    ['🔁 Viết lại', '', () => setLevel(0)],
    ['Chữ tiếp theo ▶', 'go', () => openLetter(LS.i + 1)],
  ]), 900);
}

// Xem mẫu: bút chạy theo từng nét, đọc tên nét và chiều viết.
function stopDemo() {
  if (!LS.demo) return;
  LS.token++; LS.demo = false; LS.busy = false; $('demo').disabled = false;
  LS.k = LS.keep[0]; LS.prog = LS.keep[1];
  Voice.stop(); layoutBoard();
}
async function demo() {
  if (LS.busy) return;
  LS.busy = LS.demo = true; $('demo').disabled = true;
  LS.keep = [LS.k, LS.prog];
  const token = (LS.token = (LS.token || 0) + 1);
  const alive = () => token === LS.token && $('letter').classList.contains('on');
  Voice.stop();
  LS.fill.setAttribute('opacity', 1);
  LS.strokes.forEach((s, j) => { setFill(j, 0); if (LS.fills[j]) LS.fills[j].setAttribute('opacity', 1); });
  for (let j = 0; j < LS.strokes.length && alive(); j++) {
    const s = LS.strokes[j];
    const lvl = LS.lvl; LS.lvl = 0; marks(j, 0); LS.lvl = lvl;
    const talk = Voice.say(SAY.stroke(s.src, j), .9);
    await wait(500);
    if (!alive()) break;
    LS.marks.innerHTML = '';
    if (s.dot) { LS.fills[j].setAttribute('opacity', 1); await wait(300); }
    else {
      const T = Math.min(3200, Math.max(900, s.len * 600)), t0 = performance.now();
      LS.pen.setAttribute('opacity', 1);
      await new Promise(res => {
        const f = now => {
          if (!alive()) return res();
          const t = Math.min(1, (now - t0) / T), q = s.pts[Math.round(t * (s.pts.length - 1))];
          LS.fills[j].setAttribute('stroke-dashoffset', s.len * (1 - t));
          LS.pen.setAttribute('transform', `translate(${q.x} ${q.y})`);
          t < 1 ? requestAnimationFrame(f) : res();
        };
        requestAnimationFrame(f);
      });
      LS.pen.setAttribute('opacity', 0);
    }
    await talk;
  }
  await wait(500);
  if (token === LS.token) {
    const was = alive();
    stopDemo();
    if (was) Voice.say(SAY.yourTurn[LS.lvl === 0 ? 0 : 1]);
  }
}
$('demo').onclick = demo;
$('redo').onclick = () => { stopDemo(); if (!LS.busy) setLevel(LS.lvl, true); };
$('prevL').onclick = () => { stopDemo(); openLetter(LS.i - 1); };
$('nextL').onclick = () => { stopDemo(); openLetter(LS.i + 1); };
$('lt').onclick = () => { const l = LETTERS[LS.i]; Voice.stop(); Voice.say(SAY.name(l)); };
$('word').onclick = () => { const l = LETTERS[LS.i]; Voice.stop(); Voice.say(SAY.word(l)); };
document.querySelectorAll('#letter [data-go]').forEach(b => b.addEventListener('click', stopDemo));
new ResizeObserver(() => { if ($('letter').classList.contains('on') && !LS.busy) layoutBoard(); }).observe($('board'));

/* ---------------- Viết câu trên vở ô li ---------------- */
// Chữ cỡ nhỏ: chữ thường cao 1 li, mỗi dòng 4 li. Dòng 1 là chữ mẫu, dòng 2–3 tô theo chữ mờ, dòng 4–5 bé tự chép.
const INKS = ['#5b3cc4', '#1f6fd1', '#2b2b2b', '#e0457b'];
const SS = { i: 0, ink: [], cur: null, color: INKS[0], vb: [0, 0, 1, 1], tw: 0 };
const psvg = $('psvg'), pink = $('pink');
const ROWS = 5, TOP = .6, LEFT = 3, base = r => TOP + 4 * r + 3;
$('colors').innerHTML = INKS.map((c, i) => `<button class="sw${i ? '' : ' on'}" data-c="${c}" style="background:${c}" aria-label="Màu bút"></button>`).join('');
$('colors').addEventListener('click', e => { const b = e.target.closest('.sw'); if (!b) return; SS.color = b.dataset.c; $('colors').querySelectorAll('.sw').forEach(x => x.classList.toggle('on', x === b)); });

/* Chọn câu: các chủ đề, mỗi câu một ô có số sao đã đạt. */
function renderSents() {
  let k = 0;
  $('slist').innerHTML = SENT_GROUPS.map(([name, emoji, items]) => {
    const cells = items.map(([t]) => {
      const i = k++, st = DB.S[t] || 0;
      return `<button class="sc${i === SS.i ? ' cur' : ''}" data-i="${i}" aria-label="Câu ${i + 1}: ${t}"><span class="n">Câu ${i + 1}</span><span class="hw">${t}</span><span class="st">${'<i>★</i>'.repeat(st)}${'★'.repeat(3 - st)}</span></button>`;
    }).join('');
    const done = items.filter(([t]) => DB.S[t]).length;
    return `<div class="sg"><span class="gi">${emoji}</span>${name}<small>${done}/${items.length} câu</small></div><div class="sgrid">${cells}</div>`;
  }).join('');
  const cur = $('slist').querySelector('.cur');
  if (cur) cur.scrollIntoView({ block: 'center' });
}
$('slist').addEventListener('click', e => { const c = e.target.closest('.sc'); if (!c) return; SS.i = +c.dataset.i; show('sent'); });

function openSent(i) {
  const n = SENTENCES.length;
  SS.i = (i + n) % n; SS.ink = []; SS.cur = null;
  const s = SENTENCES[SS.i];
  const gi = SENT_GROUPS[s.g], first = SENTENCES.findIndex(x => x.g === s.g);
  $('sNum').textContent = `${gi[0]} · ${SS.i - first + 1}/${gi[2].length}`;
  $('sPic').textContent = s.e; $('sMean').textContent = s.m;
  const words = s.t.split(' ');
  $('chips').innerHTML = `<button class="chip say" data-t="">🔊</button>` + words.map(w => `<button class="chip" data-t="${SAY.chip(w)}">${w}</button>`).join('');
  Voice.preload([s.t, s.m, ...words.map(SAY.chip)]);
  layoutPaper();
  readSent();
}
$('chips').addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; Voice.stop(); b.dataset.t ? Voice.say(b.dataset.t, .75) : readSent(); });
async function readSent() {
  const s = SENTENCES[SS.i];
  Voice.stop();
  await Voice.say(s.t, .75);
  await wait(350);
  if ($('sent').classList.contains('on') && SENTENCES[SS.i] === s) Voice.say(s.m, .9);
}

let fontReady = null;
async function layoutPaper() {
  const s = SENTENCES[SS.i];
  fontReady = fontReady || (document.fonts ? document.fonts.load('300 40px "Playwrite VN"').catch(() => {}) : Promise.resolve());
  await fontReady;
  const box = $('paper').getBoundingClientRect();
  if (!box.width) return;
  psvg.innerHTML = '';
  const t = mk('text', { 'font-family': 'Playwrite VN', 'font-weight': 300, 'font-size': 2, x: 0, y: 0 }, psvg);
  t.textContent = s.t;
  SS.tw = t.getComputedTextLength(); t.remove();
  const r = box.width / box.height, needH = TOP + ROWS * 4 + .6;
  let W = Math.max(LEFT + SS.tw + 2, needH * r, box.width / 24), H = W / r;
  if (H < needH) { H = needH; W = H * r; }
  SS.vb = [0, 0, W, H];
  psvg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const g = mk('g', {}, psvg);
  for (let j = 0; TOP + j <= H; j++) {
    const y = TOP + j, b = j % 4 === 3;
    mk('line', { x1: 0, x2: W, y1: y, y2: y, stroke: b ? '#a99be6' : '#d6cef3', 'stroke-width': b ? .07 : .035 }, g);
  }
  for (let x = LEFT; x <= W; x += 4) mk('line', { x1: x, x2: x, y1: 0, y2: H, stroke: '#e4def8', 'stroke-width': .04 }, g);
  mk('line', { x1: LEFT - .7, x2: LEFT - .7, y1: 0, y2: H, stroke: '#f28aa0', 'stroke-width': .08 }, g);
  const icons = ['👀', '✏️', '✏️', '✍️', '✍️'];
  for (let r_ = 0; r_ < ROWS; r_++) {
    mk('text', { x: .35, y: base(r_) - .2, 'font-size': 1.5 }, psvg).textContent = icons[r_];
    if (r_ < 3) {
      const tx = mk('text', { x: LEFT, y: base(r_), 'font-family': 'Playwrite VN', 'font-weight': 300, 'font-size': 2, fill: r_ ? '#d9d1f3' : '#3a2a8f' }, psvg);
      tx.textContent = s.t;
    } else mk('circle', { cx: LEFT + .2, cy: base(r_) - .5, r: .16, fill: '#c9bdf2' }, psvg);
  }
  sizeCanvas(pink); redrawPaper();
}
function redrawPaper() { drawInk(pink, psvg, SS.ink, .2, 7); }
new ResizeObserver(() => { if ($('sent').classList.contains('on')) layoutPaper(); }).observe($('paper'));

pad(pink, {
  down(e) { SS.cur = { pts: [toUnits(psvg, e)], color: SS.color }; SS.ink.push(SS.cur); redrawPaper(); },
  move(e) { if (!SS.cur) return; SS.cur.pts.push(toUnits(psvg, e)); redrawPaper(); },
  up() { SS.cur = null; },
});
$('undo').onclick = () => { SS.ink.pop(); redrawPaper(); };
$('wipe').onclick = () => { SS.ink = []; redrawPaper(); };
$('prevS').onclick = () => openSent(SS.i - 1);
$('nextS').onclick = () => openSent(SS.i + 1);

// Chấm điểm phần tô (dòng 2–3): độ phủ = phần chữ mờ đã được tô; độ gọn = phần mực nằm sát nét chữ (tô lem ra ngoài bị trừ).
// Dòng 4–5 chỉ khen nếu bé có tự chép.
function scoreSent() {
  const k = 10, [, , W, H] = SS.vb, cw = Math.ceil(W * k), ch = Math.ceil(H * k), s = SENTENCES[SS.i];
  const layer = (fn) => { const c = document.createElement('canvas'); c.width = cw; c.height = ch; const x = c.getContext('2d'); x.lineCap = x.lineJoin = 'round'; fn(x); return x.getImageData(0, 0, cw, ch).data; };
  const text = (x, grow) => {
    x.font = `300 ${2 * k}px "Playwrite VN"`;
    for (const r of [1, 2]) { x.fillText(s.t, LEFT * k, base(r) * k); if (grow) { x.lineWidth = grow * k; x.strokeText(s.t, LEFT * k, base(r) * k); } }
  };
  const ink = w => x => {
    x.lineWidth = w * k;
    for (const l of SS.ink) { x.beginPath(); x.moveTo(l.pts[0].x * k, l.pts[0].y * k); for (const p of l.pts) x.lineTo(p.x * k, p.y * k); x.lineTo(l.pts[l.pts.length - 1].x * k + .1, l.pts[l.pts.length - 1].y * k); x.stroke(); }
  };
  const glyph = layer(x => text(x)), near = layer(x => text(x, .5)), fat = layer(ink(.55)), thin = layer(ink(.2));
  const yTop = (TOP + 4) * k, yEnd = (base(2) + 1.7) * k;
  let tot = 0, hit = 0, inR = 0, ok = 0, own = 0;
  for (let i = 3, px = 0; i < glyph.length; i += 4, px++) {
    const y = px / cw;
    if (glyph[i] > 128) { tot++; if (fat[i]) hit++; }
    if (thin[i]) { if (y >= yTop && y < yEnd) { inR++; if (near[i]) ok++; } else if (y >= yEnd) own++; }
  }
  const cover = tot ? hit / tot : 0, neat = inR ? ok / inR : 1;
  return { cover, neat, score: cover * Math.min(1, neat / .85), wrote: own > 25 * k };
}
$('doneS').onclick = () => {
  const { cover, neat, score, wrote } = scoreSent();
  if (cover < .12 && !wrote) {
    Voice.stop(); Voice.say(SAY.sent[4]);
    return modal(0, 'Con tô theo chữ mờ nhé!', 'Dòng có bút chì ✏️ là để tô theo. Dòng có bàn tay ✍️ là để con tự viết.', [['Được ạ', 'go', () => {}]]);
  }
  const stars = score >= .7 && neat >= .7 ? 3 : score >= .45 ? 2 : 1;
  const key = SENTENCES[SS.i].t; DB.S[key] = Math.max(DB.S[key] || 0, stars); save();
  SFX.yay(); burst();
  const msg = SAY.sent[stars === 3 ? 0 : stars === 2 ? 1 : neat < .6 ? 2 : 3];
  Voice.stop(); Voice.say(msg);
  modal(stars, msg, `Tô phủ nét mẫu: ${Math.round(cover * 100)}%, tô gọn trong nét: ${Math.round(neat * 100)}%.${wrote ? ' Con còn tự chép được câu nữa, giỏi quá!' : ' Con thử tự chép câu ở dòng ✍️ nhé.'}`, [
    ['🔁 Viết lại', '', () => { SS.ink = []; redrawPaper(); }],
    ['Câu tiếp theo ▶', 'go', () => openSent(SS.i + 1)],
  ]);
};
}
