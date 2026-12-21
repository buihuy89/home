/* Nhân vật của bé – logic: màn hình, giọng đọc, tách nền tranh, mê cung nhiều bậc, nhặt quà và đếm.
   Mê cung sinh trong maze.js; bậc khó, món quà và mọi câu đọc nằm trong data.js. */
{
const $ = id => document.getElementById(id);
const { DIRS } = Maze;
const KEY = 'nvcb1';
const MIN_CS = 46;                       // ô mê cung không nhỏ hơn 46px để ngón tay bé điều khiển được
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pick = a => a[Math.floor(Math.random() * a.length)];
const CAT = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 190"><g stroke="#2b2d42" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"><path d="M42 78 50 18 92 56Z" fill="#ffb347"/><path d="M158 78 150 18 108 56Z" fill="#ffb347"/><ellipse cx="100" cy="108" rx="72" ry="64" fill="#ffb347"/><circle cx="74" cy="100" r="10" fill="#2b2d42"/><circle cx="126" cy="100" r="10" fill="#2b2d42"/><path d="M92 124q8 9 16 0M22 112l34 6M22 134l34-6M178 112l-34 6M178 134l-34-6" fill="none"/></g><circle cx="100" cy="116" r="5" fill="#ff5a5f"/></svg>');

/* ---------------- Lưu cài đặt và tiến độ (trong trình duyệt của máy này) ---------------- */
const S = { kid: '', hero: 'Mèo', heroImg: '', gift: '🐟', giftImg: '', rounds: 3, voice: true, done: { maze: {}, pick: {} } };
try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && typeof s === 'object') Object.assign(S, s); } catch (e) {}
S.done = Object.assign({ maze: {}, pick: {} }, S.done);
function store() { try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch (e) { return false; } }

let cur = 'home', sess = null, G = null, draft = null, srcHero = null, gen = 0;
const heroPic = new Image(), giftPic = new Image();
function loadPics() { heroPic.src = S.heroImg || CAT; giftPic.src = S.giftImg || ''; }
loadPics();
const kid = () => S.kid.trim();
const hero = () => S.hero.trim() || 'Mèo';
const giftWord = () => S.giftImg ? GENERIC_GIFT : (GIFTS.find(g => g[0] === S.gift) || [0, GENERIC_GIFT])[1];

/* ---------------- Âm thanh ---------------- */
let AC = null;
const ctx = () => {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} }
  if (AC && AC.state === 'suspended') AC.resume().catch(() => {});
  return AC;
};
function tone(f, d, type, vol, delay) {
  const a = ctx(); if (!a) return;
  const t = a.currentTime + (delay || 0), o = a.createOscillator(), g = a.createGain();
  o.type = type || 'sine'; o.frequency.value = f;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol || .12, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + d);
  o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + .05);
}
const sfx = {
  step: () => tone(560, .08, 'triangle', .06),
  get: () => [660, 880, 1320].forEach((f, i) => tone(f, .16, 'triangle', .11, i * .07)),
  oops: () => { tone(300, .14, 'triangle', .1); tone(240, .2, 'triangle', .1, .1); },
  open: () => [523, 784].forEach((f, i) => tone(f, .2, 'triangle', .12, i * .09)),
  warp: () => [400, 600, 900, 1300].forEach((f, i) => tone(f, .12, 'sine', .09, i * .05)),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .3, 'triangle', .13, i * .12)),
};

/* ---------------- Giọng đọc tiếng Việt ----------------
   Dùng file mp3 thu sẵn bằng Google Cloud Text-to-Speech (giọng vi-VN-Chirp3-HD-Leda, giống Bé tập viết): audio/vi/*.mp3,
   danh mục câu → file trong audio-index.js, tạo bằng tools/gen_audio_google.py. Câu nào chưa có file thì dùng giọng của máy. */
const CLIPS = window.AUDIO_IDX || {}, BUF = new Map(), HAS_CLIPS = Object.keys(CLIPS).length > 0;
const clip = t => {
  if (!CLIPS[t]) { if (HAS_CLIPS) console.warn('thiếu lời dẫn mp3:', t); return Promise.resolve(null); }
  if (!BUF.has(t)) BUF.set(t, fetch('audio/vi/' + CLIPS[t] + '.mp3').then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); })
    .then(a => new Promise((ok, no) => { const c = ctx(); if (!c) return no(); c.decodeAudioData(a, ok, no); })).catch(() => { BUF.delete(t); return null; }));
  return BUF.get(t);
};
const hasTTS = 'speechSynthesis' in window;
const Voice = {
  v: null, src: null, gen: 0,
  load() { if (!hasTTS) return; try { const vs = speechSynthesis.getVoices() || []; this.v = vs.find(v => /^vi/i.test(v.lang) && /Linh|Premium|Enhanced|Google/i.test(v.name)) || vs.find(v => /^vi/i.test(v.lang)) || null; } catch (e) {} },
  halt() {
    if (this.src) { try { this.src.onended = null; this.src.stop(); } catch (e) {} this.src = null; }
    if (hasTTS) try { speechSynthesis.cancel(); } catch (e) {}
  },
  stop() { this.gen++; this.halt(); },
  preload(list) { list.forEach(clip); },
  async play(text, rate, g) {
    const buf = await clip(text);
    if (g !== this.gen) return;
    if (buf) {
      return new Promise(res => {
        try {
          const a = ctx(), n = a.createBufferSource();
          n.buffer = buf; n.connect(a.destination);
          n.onended = () => { if (this.src === n) this.src = null; res(); };
          this.src = n; n.start(0);
          setTimeout(res, buf.duration * 1000 + 400);
        } catch (e) { res(); }
      });
    }
    return this.tts(text, rate);
  },
  say(text, rate = .92, force) {
    if (!text || !(S.voice || force)) return Promise.resolve();
    const g = ++this.gen; this.halt();
    return this.play(text, rate, g);
  },
  async sayAll(list, force) {      // đọc lần lượt, câu mới chen vào thì dừng
    if (!(S.voice || force)) return;
    const g = ++this.gen; this.halt();
    for (const t of list) { if (g !== this.gen) return; await this.play(t, .92, g); }
  },
  tts(text, rate) {
    return new Promise(res => {
      if (!hasTTS) return res();
      if (!this.v) this.load();
      let done = false; const fin = () => { if (!done) { done = true; res(); } };
      try {
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'vi-VN'; if (this.v) u.voice = this.v; u.rate = rate; u.pitch = 1.15;
        u.onend = u.onerror = fin; speechSynthesis.speak(u);
      } catch (e) { fin(); }
      setTimeout(fin, 1200 + text.length * 120);
    });
  },
};
if (hasTTS) { Voice.load(); try { speechSynthesis.addEventListener('voiceschanged', () => { Voice.load(); if (cur === 'setup') vStat(); }); } catch (e) {} }
// iPad chỉ cho phát âm thanh sau lần chạm đầu tiên: mở khoá ngay khi bé chạm.
let unlocked = false;
addEventListener('pointerdown', () => {
  const a = ctx();
  if (a && !unlocked) { unlocked = true; try { const b = a.createBuffer(1, 1, 22050), n = a.createBufferSource(); n.buffer = b; n.connect(a.destination); n.start(0); } catch (e) {} }
}, { capture: true });
document.addEventListener('visibilitychange', () => { if (document.hidden) Voice.stop(); });

/* ---------------- Màn hình ---------------- */
function show(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id));
  cur = id; if (id !== 'play') { gen++; G = null; }
  if (id === 'home') paintHome();
}
function paintHome() { $('homeHero').src = heroPic.src; $('homeTitle').textContent = kid() ? `${hero()} của ${kid()}` : `${hero()} của bé`; }
function toast(m) { const t = $('toast'); t.textContent = m; t.style.display = 'block'; clearTimeout(toast.t); toast.t = setTimeout(() => t.style.display = 'none', 4500); }

$('m1').addEventListener('click', () => openLevels('maze'));
$('m2').addEventListener('click', () => openLevels('pick'));
$('levBack').addEventListener('click', () => { Voice.stop(); show('home'); });
$('playBack').addEventListener('click', () => { Voice.stop(); $('cheer').classList.remove('on'); openLevels(sess ? sess.mode : 'maze'); });
$('hintBtn').addEventListener('click', () => { if (G && G.hint && !G.done) G.hint(true); });

/* ---------------- Chọn bậc ---------------- */
function openLevels(mode) {
  sess = { mode, tier: 0, round: 0 };
  const tiers = mode === 'maze' ? MAZE_TIERS : PICK_TIERS, done = S.done[mode] || {};
  const next = tiers.findIndex((_, i) => !done[i]);
  $('levTitle').textContent = mode === 'maze' ? 'Mê cung: chọn bậc' : 'Nhặt quà: chọn bậc';
  $('tiles').innerHTML = tiers.map((t, i) => {
    const num = mode === 'maze' ? i + 1 : t.n;
    const ic = mode === 'maze' ? (t.stars ? '⭐' : '') + (t.doors ? '🔑' : '') + (t.portals ? '🌀' : '') : (t.d ? '🎯' : '');
    const label = mode === 'maze' ? `Bậc ${i + 1}` : `Nhặt ${t.n}`;
    return `<button class="tile${i === next ? ' next' : ''}" data-i="${i}" aria-label="${label}${done[i] ? ', đã xong' : ''}"><span class="n">${num}</span><span class="ic">${ic}</span>${done[i] ? '<span class="st">★</span>' : ''}</button>`;
  }).join('');
  show('levels');
}
$('tiles').addEventListener('click', e => { const b = e.target.closest('.tile'); if (b) start(sess.mode, +b.dataset.i); });

/* ---------------- Giữ 2 giây để vào cài đặt ---------------- */
let holdT = null; const gear = $('gear');
gear.addEventListener('pointerdown', e => { e.preventDefault(); gear.classList.add('hold'); holdT = setTimeout(() => { gear.classList.remove('hold'); openSetup(); }, 1600); });
['pointerup', 'pointerleave', 'pointercancel'].forEach(t => gear.addEventListener(t, () => { clearTimeout(holdT); gear.classList.remove('hold'); }));
gear.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openSetup(); } });

/* ---------------- Cài đặt cho phụ huynh ---------------- */
function openSetup() {
  draft = { ...S }; srcHero = null;
  $('fKid').value = S.kid; $('fHero').value = S.hero; $('fVoice').checked = S.voice; $('heroPrev').src = S.heroImg || CAT;
  renderGifts(); renderSeg(); vStat(); show('setup'); $('setup').scrollTop = 0;
}
function renderGifts() {
  $('chips').innerHTML = GIFTS.map(([e, n]) => `<button type="button" class="chip" data-g="${e}" aria-label="${n}" aria-pressed="${!draft.giftImg && draft.gift === e}">${e}</button>`).join('');
  const p = $('giftPrev'); p.textContent = '';
  if (draft.giftImg) { const im = new Image(); im.alt = 'Tranh món quà'; im.src = draft.giftImg; p.appendChild(im); } else p.textContent = draft.gift || '⭐';
}
function renderSeg() { $('seg').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.n === draft.rounds))); }
function vStat() {
  const el = $('vStat');
  if (HAS_CLIPS) { el.textContent = 'Giọng đọc: Google tiếng Việt (thu sẵn trong game, chạy được cả khi mất mạng).'; return; }
  if (!hasTTS) { el.textContent = 'Trình duyệt này không có giọng đọc, game vẫn chơi được nhưng không có tiếng nói.'; return; }
  Voice.load();
  el.textContent = Voice.v ? `Đang dùng giọng của máy (${Voice.v.name}) vì game chưa có giọng Google thu sẵn.` : 'Chưa thấy giọng tiếng Việt trên máy. Trên iPad: Cài đặt → Trợ năng → Nội dung được đọc → Giọng nói → Tiếng Việt, tải một giọng về rồi mở lại game.';
}
$('chips').addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; draft.gift = b.dataset.g; draft.giftImg = ''; renderGifts(); });
$('seg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; draft.rounds = +b.dataset.n; renderSeg(); });
$('heroReset').addEventListener('click', () => { srcHero = null; draft.heroImg = ''; $('heroPrev').src = CAT; });
$('vTest').addEventListener('click', () => Voice.say(SAY.hello, .92, true));

function fileToCanvas(file, max) {
  return new Promise((res, rej) => {
    const u = URL.createObjectURL(file), im = new Image();
    im.onload = () => {
      const k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k));
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); res(c);
    };
    im.onerror = () => { URL.revokeObjectURL(u); rej(new Error('Không đọc được ảnh')); };
    im.src = u;
  });
}
/* Tách nền giấy: điểm nhạt và ít màu thì trong suốt, rồi cắt sát hình. */
function cutout(src, rm, str, max) {
  const w = src.width, h = src.height, c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(src, 0, 0);
  let minX = 0, minY = 0, maxX = w - 1, maxY = h - 1;
  if (rm) {
    const d = x.getImageData(0, 0, w, h), p = d.data; let s = 0, n = 0;
    const add = (i, j) => { const o = (j * w + i) * 4; s += (p[o] + p[o + 1] + p[o + 2]) / 3; n++; };
    for (let i = 0; i < w; i += 2) { add(i, 0); add(i, h - 1); } for (let j = 0; j < h; j += 2) { add(0, j); add(w - 1, j); }
    const paper = s / n, cut = paper - (12 + str * .9), soft = 22;
    minX = w; minY = h; maxX = -1; maxY = -1;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const o = (j * w + i) * 4, r = p[o], g = p[o + 1], b = p[o + 2], l = (r + g + b) / 3, sat = Math.max(r, g, b) - Math.min(r, g, b);
      let a = 255; if (sat < 70) { if (l >= cut) a = 0; else if (l > cut - soft) a = Math.round(255 * (cut - l) / soft); }
      p[o + 3] = a; if (a > 60) { if (i < minX) minX = i; if (i > maxX) maxX = i; if (j < minY) minY = j; if (j > maxY) maxY = j; }
    }
    x.putImageData(d, 0, 0); if (maxX < 0) { minX = 0; minY = 0; maxX = w - 1; maxY = h - 1; }
  }
  const pad = 6; minX = Math.max(0, minX - pad); minY = Math.max(0, minY - pad); maxX = Math.min(w - 1, maxX + pad); maxY = Math.min(h - 1, maxY + pad);
  const cw = maxX - minX + 1, ch = maxY - minY + 1, k = Math.min(1, max / Math.max(cw, ch)), o = document.createElement('canvas');
  o.width = Math.max(1, Math.round(cw * k)); o.height = Math.max(1, Math.round(ch * k));
  o.getContext('2d').drawImage(c, minX, minY, cw, ch, 0, 0, o.width, o.height);
  return o.toDataURL('image/png');
}
let rq = 0;
function rebuildHero() { if (!srcHero) return; cancelAnimationFrame(rq); rq = requestAnimationFrame(() => { draft.heroImg = cutout(srcHero, $('fBg').checked, +$('fStr').value, 360); $('heroPrev').src = draft.heroImg; }); }
$('fHeroFile').addEventListener('change', async e => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (!f) return; try { srcHero = await fileToCanvas(f, 900); rebuildHero(); } catch (err) { toast('Không mở được ảnh này, thử chụp lại nhé.'); } });
$('fBg').addEventListener('change', rebuildHero); $('fStr').addEventListener('input', rebuildHero);
$('fGiftFile').addEventListener('change', async e => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (!f) return; try { const c = await fileToCanvas(f, 700); draft.giftImg = cutout(c, $('fBg').checked, +$('fStr').value, 240); draft.gift = ''; renderGifts(); } catch (err) { toast('Không mở được ảnh này, thử chụp lại nhé.'); } });
$('cancelBtn').addEventListener('click', () => show('home'));
$('saveBtn').addEventListener('click', () => {
  draft.kid = $('fKid').value.trim(); draft.hero = $('fHero').value.trim() || 'Mèo'; draft.voice = $('fVoice').checked;
  if (!draft.giftImg && !draft.gift) draft.gift = '⭐';
  Object.assign(S, draft); const ok = store(); loadPics(); show('home');
  if (!ok) toast('Máy không cho lưu, cài đặt sẽ mất khi tải lại trang.');
});

/* ---------------- Khung game (canvas) ---------------- */
const cv = $('cv'), cx = cv.getContext('2d'); let W = 0, H = 0; const col = {};
function readCol() { const s = getComputedStyle(document.documentElement); for (const k of ['floor', 'wall', 'trail', 'tray', 'slot', 'ink', 'sun', 'coral']) col[k] = s.getPropertyValue('--' + k).trim() || '#888'; }
function fit() {
  const r = cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1);
  if (!r.width || !r.height) return;
  W = r.width; H = r.height; cv.width = Math.round(W * d); cv.height = Math.round(H * d); cx.setTransform(d, 0, 0, d, 0, 0); readCol(); if (G) G.layout();
}
new ResizeObserver(fit).observe(cv);
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', readCol);
new MutationObserver(readCol).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

function rr(x, y, w, h, r) { cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r); cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath(); }
function dot(x, y, r) { cx.beginPath(); cx.arc(x, y, r, 0, Math.PI * 2); cx.fill(); }
function drawImg(im, x, y, s) { if (!im.complete || !im.naturalWidth) return; const k = s / Math.max(im.naturalWidth, im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k; cx.drawImage(im, x - w / 2, y - h / 2, w, h); }
function drawEmoji(e, x, y, s) { cx.font = `${Math.round(s * .82)}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = col.ink; cx.fillText(e, x, y + s * .06); }
function drawHero(x, y, s, lift) { cx.fillStyle = 'rgba(0,0,0,.16)'; cx.beginPath(); cx.ellipse(x, y + s * .42, s * .32, s * .08, 0, 0, Math.PI * 2); cx.fill(); drawImg(heroPic, x, y - lift, s); }
function drawGift(x, y, s) { if (S.giftImg && giftPic.complete && giftPic.naturalWidth) drawImg(giftPic, x, y, s); else drawEmoji(S.giftImg ? '🎁' : (S.gift || '⭐'), x, y, s); }
function starPath(x, y, R) { cx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * .45 : R; cx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r); } cx.closePath(); }
function shape(k, x, y, r) { // 0 tròn, 1 vuông, 2 tam giác, 3 thoi: bé không phân biệt được màu vẫn nhận ra hình
  cx.beginPath();
  if (k === 0) cx.arc(x, y, r * .8, 0, Math.PI * 2);
  else if (k === 1) cx.rect(x - r * .7, y - r * .7, r * 1.4, r * 1.4);
  else if (k === 2) { cx.moveTo(x, y - r * .9); cx.lineTo(x + r * .95, y + r * .7); cx.lineTo(x - r * .95, y + r * .7); cx.closePath(); }
  else { cx.moveTo(x, y - r); cx.lineTo(x + r, y); cx.lineTo(x, y + r); cx.lineTo(x - r, y); cx.closePath(); }
  cx.fill();
}
const SYM = ['<circle cx="12" cy="12" r="5"/>', '<rect x="7" y="7" width="10" height="10" rx="1.5"/>', '<path d="M12 6.5 18.5 17.5h-13z"/>', '<path d="M12 5.2 18.8 12 12 18.8 5.2 12z"/>'];

/* ---------------- Một phiên chơi: số lượt cố định ---------------- */
function start(mode, tier) { gen++; sess = { mode, tier, round: 0 }; $('cheer').classList.remove('on'); show('play'); requestAnimationFrame(() => { fit(); newRound(); }); }
function newRound() {
  readCol(); gen++; const my = gen;
  G = sess.mode === 'maze' ? MazeGame(sess.tier) : PickGame(sess.tier);
  $('hintBtn').style.visibility = G.hint ? '' : 'hidden';
  paintDots(); hud();
  const g = G; Voice.stop();
  setTimeout(() => { if (G === g && !g.done && gen === my) Voice.sayAll(g.intro); }, 350);
}
function paintDots() { $('dots').innerHTML = Array.from({ length: S.rounds }, (_, i) => `<i class="${i < sess.round || (i === sess.round && G && G.done) ? 'done' : i === sess.round ? 'now' : ''}"></i>`).join(''); }
function hud() { $('hud').innerHTML = G ? G.hudHTML() : ''; }

let pressing = false;
const pt = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
cv.addEventListener('pointerdown', e => { pressing = true; try { cv.setPointerCapture(e.pointerId); } catch (_) {} if (G && !G.done) G.down(...pt(e)); });
cv.addEventListener('pointermove', e => { if (pressing && G && !G.done) G.move(...pt(e)); });
['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, () => { pressing = false; if (G && G.up) G.up(); }));
addEventListener('keydown', e => { const d = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 }[e.key]; if (d !== undefined && cur === 'play' && G && !G.done && G.key) { e.preventDefault(); G.key(d); } });

function win(line) { const g = gen; G.done = true; paintDots(); hud(); sfx.win(); burst(); setTimeout(() => { if (g === gen && cur === 'play') cheer(line); }, 900); }
function cheer(line) {
  const end = sess.round >= S.rounds - 1, k = kid();
  $('chImg').src = heroPic.src;
  $('chTxt').textContent = end ? 'Xong rồi! Mai chơi tiếp nhé' : `Giỏi quá${k ? ', ' + k : ''}!`;
  $('chBtn').textContent = end ? 'Về nhà' : 'Chơi tiếp';
  $('cheer').classList.add('on');
  if (end) { S.done[sess.mode][sess.tier] = (S.done[sess.mode][sess.tier] || 0) + 1; store(); }
  Voice.say(end ? SAY.end : line);
  $('chBtn').focus();
}
$('chBtn').addEventListener('click', () => {
  $('cheer').classList.remove('on'); Voice.stop();
  if (sess.round >= S.rounds - 1) show('home'); else { sess.round++; newRound(); }
});

/* ---------------- Chế độ 1: mê cung nhiều bậc ---------------- */
function MazeGame(ti) {
  const T = MAZE_TIERS[ti];
  // Cỡ lưới theo bậc; máy dọc thì đổi chiều, máy nhỏ thì giảm để mỗi ô ≥ MIN_CS.
  let c = T.c, r = T.r; if (H > W * 1.1) [c, r] = [r, c];
  c = Math.max(4, Math.min(c, Math.floor((W - 28) / MIN_CS))); r = Math.max(4, Math.min(r, Math.floor((H - 28) / MIN_CS)));
  const m = Maze.make({ ...T, c, r }, Math.random), cid = (x, y) => y * m.c + x;
  const me = { x: m.start[0], y: m.start[1], px: m.start[0], py: m.start[1] };
  const trail = new Set([cid(me.x, me.y)]), keysHeld = new Set(), opened = new Set(), keyGot = new Set(), starGot = new Set(), fxs = [];
  let cs = 0, ox = 0, oy = 0, idle = 0, hintCells = null, lift = 0, aim = null, acc = 0, lock = -1, shake = 0, freeze = 0, lastBump = 0, lastSay = 0, lastLeft = 0;
  const gw = giftWord();
  const intro = [SAY.mazeIntro(gw)];
  if (m.stars.length) intro.push(SAY.needStars(m.stars.length));
  if (m.doors.length) intro.push(SAY.keysRule);
  if (m.portals.length) intro.push(SAY.portalRule);
  const o = { done: false, intro, m, state: () => ({ x: me.x, y: me.y, keys: [...keysHeld], opened: [...opened], stars: starGot.size }) };   // state: để kiểm thử tự động
  Voice.preload(intro.concat([SAY.hint, SAY.doorOpen, SAY.starsDone, SAY.mazeWin(gw), SAY.end]));
  o.layout = () => { cs = Math.floor(Math.min((W - 28) / m.c, (H - 28) / m.r)); ox = (W - cs * m.c) / 2; oy = (H - cs * m.r) / 2; }; o.layout();

  const doorAt = (x, y, bit) => m.doors.find(d => (d.x === x && d.y === y && d.bit === bit) || (d.x2 === x && d.y2 === y && DIRS.find(z => z[2] === d.bit)[3] === bit));
  const portalAt = (x, y) => m.portals.find(p => (p.a[0] === x && p.a[1] === y) || (p.b[0] === x && p.b[1] === y));
  const canMove = d => { // 0 tường, 1 đi được, 2 cửa khoá chưa có chìa, 3 cửa khoá nhưng đã có chìa
    const bit = DIRS[d][2]; if (m.g[me.y][me.x] & bit) return 0;
    const dr = doorAt(me.x, me.y, bit); if (!dr || opened.has(dr.id)) return 1;
    return keysHeld.has(dr.id) ? 3 : 2;
  };
  const pop = (x, y, color) => fxs.push({ x, y, t: 0, color });
  function bump(d) {
    const dr = doorAt(me.x, me.y, DIRS[d][2]), now = performance.now();
    shake = .35; idle = 0;
    if (now - lastBump > 900) { sfx.oops(); lastBump = now; }
    if (now - lastSay > 6000) { lastSay = now; Voice.say(SAY.needKey(dr.id)); }
  }
  function step(d) {
    const s = canMove(d);
    if (s === 0) return false;
    if (s === 2) { bump(d); return false; }
    const [dx, dy, bit] = DIRS[d];
    if (s === 3) { const dr = doorAt(me.x, me.y, bit); opened.add(dr.id); keysHeld.delete(dr.id); sfx.open(); Voice.say(SAY.doorOpen); pop(me.x + dx / 2, me.y + dy / 2, KEY_COLORS[dr.id].hex); hud(); }
    me.x += dx; me.y += dy; arrive();
    return true;
  }
  function arrive() {
    const k = cid(me.x, me.y);
    if (lock !== k) lock = -1;
    trail.add(k); idle = 0; hintCells = null; sfx.step();
    const si = m.stars.findIndex((s, i) => !starGot.has(i) && s.x === me.x && s.y === me.y);
    if (si >= 0) {
      starGot.add(si); sfx.get(); pop(me.x, me.y, '#ffd23f'); hud();
      const n = starGot.size; Voice.say(SAY.num(n));
      if (n === m.stars.length) setTimeout(() => { if (G === o && !o.done) Voice.say(SAY.starsDone); }, 900);
    }
    const ki = m.keys.find(q => !keyGot.has(q.id) && q.x === me.x && q.y === me.y);
    if (ki) { keyGot.add(ki.id); keysHeld.add(ki.id); sfx.get(); pop(me.x, me.y, KEY_COLORS[ki.id].hex); hud(); Voice.say(SAY.gotKey(ki.id)); }
    const p = portalAt(me.x, me.y);
    if (p && lock !== k) {
      const toB = p.a[0] === me.x && p.a[1] === me.y, d = toB ? p.b : p.a;
      pop(me.x, me.y, '#20c5c5'); me.x = d[0]; me.y = d[1]; me.px = me.x; me.py = me.y; lock = cid(me.x, me.y); freeze = .25; sfx.warp(); pop(me.x, me.y, '#20c5c5'); trail.add(lock);
      return;
    }
    if (me.x === m.goal[0] && me.y === m.goal[1]) {
      const left = m.stars.length - starGot.size;
      if (left > 0) { const now = performance.now(); sfx.oops(); shake = .35; if (now - lastLeft > 5000) { lastLeft = now; Voice.say(SAY.starsLeft(left)); } }
      else { o.done = true; win(SAY.mazeWin(gw)); }
    }
  }
  /* Hướng đi tiếp theo khi ngón tay ở ô (tx, ty): ô đã đi qua thì quay lại theo đường cũ, ô mới thì tiến về phía ngón tay. */
  function plan(tx, ty) {
    if (tx === me.x && ty === me.y) return -1;
    if (trail.has(cid(tx, ty))) {
      const p = Maze.path(m, [me.x, me.y], (x, y) => x === tx && y === ty, { keys: keysHeld, opened, only: trail });
      if (p && p.length) { const d = DIRS.findIndex(z => me.x + z[0] === p[0][0] && me.y + z[1] === p[0][1]); if (d >= 0) return d; }
    }
    const dx = tx - me.x, dy = ty - me.y, h = dx ? (dx > 0 ? 1 : 3) : -1, v = dy ? (dy > 0 ? 2 : 0) : -1;
    const order = Math.abs(dx) >= Math.abs(dy) ? [h, v] : [v, h];
    for (const d of order) if (d >= 0 && canMove(d)) return d;   // cửa khoá cũng trả về: step() sẽ báo cần chìa
    return -1;
  }
  const cellAt = (x, y) => { const i = Math.floor((x - ox) / cs), j = Math.floor((y - oy) / cs); return i >= 0 && j >= 0 && i < m.c && j < m.r ? [i, j] : null; };
  const go = () => { if (!aim) return false; const d = plan(aim[0], aim[1]); if (d < 0) return false; return step(d); };
  o.down = (x, y) => { aim = cellAt(x, y); acc = 0; if (freeze <= 0) go(); };
  o.move = (x, y) => { aim = cellAt(x, y); };
  o.up = () => { aim = null; };
  o.key = d => { if (freeze <= 0) step(d); };

  /* Việc cần làm tiếp theo: sao hoặc chìa gần nhất, hết thì tới quà. */
  function route() {
    const opts = { keys: keysHeld, opened, portals: true };
    const stars = m.stars.filter((s, i) => !starGot.has(i)), keys = m.keys.filter(q => !keyGot.has(q.id));
    let p = null;
    if (stars.length || keys.length) p = Maze.path(m, [me.x, me.y], (x, y) => stars.some(s => s.x === x && s.y === y) || keys.some(q => q.x === x && q.y === y), opts);
    if (!p || !p.length) p = Maze.path(m, [me.x, me.y], (x, y) => x === m.goal[0] && y === m.goal[1], opts);
    return p;
  }
  o.hint = manual => {
    const p = route(); if (!p) return;
    const out = [];
    for (const q of p) { out.push(q); if (out.length >= (manual ? 6 : 4) || portalAt(q[0], q[1])) break; }
    hintCells = out; idle = 0;
    Voice.say(SAY.hint);
  };
  o.hudHTML = () => {
    let h = '';
    if (m.stars.length) h += '<div class="hg" aria-label="Sao">' + m.stars.map((_, i) => `<svg viewBox="0 0 24 24" class="${starGot.has(i) ? '' : 'off'}"><polygon points="12,2 14.9,8.6 22,9.3 16.6,14 18.2,21 12,17.3 5.8,21 7.4,14 2,9.3 9.1,8.6" fill="${starGot.has(i) ? '#ffd23f' : 'none'}" stroke="${starGot.has(i) ? '#b7791f' : '#fff'}" stroke-width="1.6" stroke-linejoin="round"/></svg>`).join('') + '</div>';
    if (m.doors.length) h += '<div class="hg" aria-label="Chìa khoá">' + m.doors.map(d => {
      const kc = KEY_COLORS[d.id], st = opened.has(d.id) ? 'open' : keysHeld.has(d.id) ? 'have' : 'no';
      return `<svg viewBox="0 0 24 24" class="${st === 'no' ? 'off' : ''}"><circle cx="12" cy="12" r="11" fill="${st === 'no' ? 'none' : kc.hex}" stroke="${st === 'no' ? kc.hex : '#fff'}" stroke-width="2"/><g fill="${st === 'no' ? kc.hex : '#fff'}">${SYM[d.id]}</g>${st === 'open' ? '<path d="M6.5 12.5l3.6 3.6 7.4-7.6" fill="none" stroke="#1d2440" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' : ''}</svg>`;
    }).join('') + '</div>';
    return h;
  };

  o.update = dt => {
    const f = 1 - Math.pow(.0004, dt);
    me.px += (me.x - me.px) * f; me.py += (me.y - me.py) * f;
    const moving = Math.abs(me.x - me.px) + Math.abs(me.y - me.py) > .02; lift = moving ? cs * .08 : 0;
    if (shake > 0) shake -= dt; if (freeze > 0) freeze -= dt;
    for (const e of fxs) e.t += dt; while (fxs.length && fxs[0].t > .7) fxs.shift();
    if (o.done) return;
    if (aim && freeze <= 0) { acc += dt; while (acc >= .11 && !o.done) { acc -= .11; if (!go()) { acc = 0; break; } } }
    idle += dt;
    if (idle > 10 && !hintCells) o.hint(false);
  };

  o.draw = t => {
    const wallW = Math.max(4, cs * .1), mx = x => ox + (x + .5) * cs, my = y => oy + (y + .5) * cs;
    cx.fillStyle = col.floor; rr(ox - 8, oy - 8, cs * m.c + 16, cs * m.r + 16, cs * .22); cx.fill();
    cx.fillStyle = col.trail; for (const s of trail) { const i = s % m.c, j = (s - i) / m.c; dot(mx(i), my(j), cs * .07); }
    // cổng xoáy
    m.portals.forEach((p, n) => [p.a, p.b].forEach(q => {
      const x = mx(q[0]), y = my(q[1]), hue = n ? '#e84393' : '#20c5c5', a = reduce ? 0 : t * 2.2;
      cx.save(); cx.translate(x, y); cx.lineCap = 'round'; cx.strokeStyle = hue; cx.lineWidth = Math.max(3, cs * .07);
      for (let k = 0; k < 3; k++) { cx.globalAlpha = 1 - k * .25; cx.beginPath(); cx.arc(0, 0, cs * (.36 - k * .09), a + k * 1.7, a + k * 1.7 + 4.2); cx.stroke(); }
      cx.restore(); cx.globalAlpha = 1;
    }));
    // quà (mờ và có khoá khi chưa đủ sao)
    const gx = mx(m.goal[0]), gy = my(m.goal[1]), lockedGoal = starGot.size < m.stars.length;
    cx.fillStyle = col.sun; cx.globalAlpha = lockedGoal ? .25 : .6; dot(gx, gy, cs * .42); cx.globalAlpha = lockedGoal ? .55 : 1;
    drawGift(gx, gy + (reduce ? 0 : Math.sin(t * 3) * cs * .04), cs * (o.done ? .85 : .66)); cx.globalAlpha = 1;
    if (lockedGoal) { cx.fillStyle = '#1d2440'; rr(gx + cs * .06, gy + cs * .02, cs * .3, cs * .24, cs * .05); cx.fill(); cx.strokeStyle = '#1d2440'; cx.lineWidth = Math.max(2, cs * .05); cx.beginPath(); cx.arc(gx + cs * .21, gy + cs * .02, cs * .08, Math.PI, 0); cx.stroke(); }
    // sao
    m.stars.forEach((s, i) => {
      if (starGot.has(i)) return;
      const y = my(s.y) + (reduce ? 0 : Math.sin(t * 3 + i) * cs * .04);
      starPath(mx(s.x), y, cs * .3); cx.fillStyle = '#ffd23f'; cx.fill(); cx.strokeStyle = '#b7791f'; cx.lineWidth = Math.max(2, cs * .05); cx.lineJoin = 'round'; cx.stroke();
    });
    // chìa khoá
    m.keys.forEach(q => {
      if (keyGot.has(q.id)) return;
      const kc = KEY_COLORS[q.id], x = mx(q.x), y = my(q.y) + (reduce ? 0 : Math.sin(t * 3 + q.id) * cs * .04), u = cs * .1;
      cx.save(); cx.translate(x, y); cx.rotate(-.5);
      cx.fillStyle = kc.hex; cx.strokeStyle = kc.dark; cx.lineWidth = Math.max(2, cs * .045); cx.lineJoin = 'round';
      rr(-u * .4, -u * .45, u * 3.4, u * .9, u * .3); cx.fill(); cx.stroke();
      rr(u * 1.9, 0, u * .7, u * 1.1, u * .15); cx.fill(); cx.stroke(); rr(u * 2.9, 0, u * .5, u * 1.5, u * .15); cx.fill(); cx.stroke();
      cx.beginPath(); cx.arc(-u * .8, 0, u * 1.6, 0, Math.PI * 2); cx.fill(); cx.stroke();
      cx.fillStyle = '#fff'; shape(q.id, -u * .8, 0, u * 1.0);
      cx.restore();
    });
    // dấu chân gợi ý
    if (hintCells) {
      cx.globalAlpha = .55 + .35 * Math.sin(t * 5); cx.fillStyle = col.coral;
      hintCells.forEach(([i, j], n) => { const x = mx(i), y = my(j), s = cs * .07, sx = n % 2 ? s : -s; dot(x + sx, y + s, s * 1.5); dot(x + sx - s * 1.4, y - s * 1.2, s * .7); dot(x + sx, y - s * 1.8, s * .7); dot(x + sx + s * 1.4, y - s * 1.2, s * .7); });
      cx.globalAlpha = 1;
    }
    // cửa
    m.doors.forEach(d => {
      const kc = KEY_COLORS[d.id], x0 = ox + d.x * cs, y0 = oy + d.y * cs, ins = cs * .1;
      let ax, ay, bx, by;
      if (d.bit === 1) { ax = x0 + ins; ay = y0; bx = x0 + cs - ins; by = y0; } else if (d.bit === 4) { ax = x0 + ins; ay = y0 + cs; bx = x0 + cs - ins; by = y0 + cs; }
      else if (d.bit === 2) { ax = x0 + cs; ay = y0 + ins; bx = x0 + cs; by = y0 + cs - ins; } else { ax = x0; ay = y0 + ins; bx = x0; by = y0 + cs - ins; }
      cx.lineCap = 'round';
      if (opened.has(d.id)) { cx.globalAlpha = .35; cx.setLineDash([cs * .08, cs * .12]); cx.strokeStyle = kc.hex; cx.lineWidth = Math.max(3, cs * .07); cx.beginPath(); cx.moveTo(ax, ay); cx.lineTo(bx, by); cx.stroke(); cx.setLineDash([]); cx.globalAlpha = 1; return; }
      cx.strokeStyle = kc.dark; cx.lineWidth = Math.max(8, cs * .26); cx.beginPath(); cx.moveTo(ax, ay); cx.lineTo(bx, by); cx.stroke();
      cx.strokeStyle = kc.hex; cx.lineWidth = Math.max(4, cs * .16); cx.beginPath(); cx.moveTo(ax, ay); cx.lineTo(bx, by); cx.stroke();
      cx.fillStyle = '#fff'; dot((ax + bx) / 2, (ay + by) / 2, cs * .15); cx.fillStyle = kc.dark; shape(d.id, (ax + bx) / 2, (ay + by) / 2, cs * .1);
    });
    // tường
    cx.strokeStyle = col.wall; cx.lineWidth = wallW; cx.lineCap = 'round'; cx.beginPath();
    for (let j = 0; j < m.r; j++) for (let i = 0; i < m.c; i++) {
      const x0 = ox + i * cs, y0 = oy + j * cs, w = m.g[j][i];
      if (w & 1) { cx.moveTo(x0, y0); cx.lineTo(x0 + cs, y0); } if (w & 8) { cx.moveTo(x0, y0); cx.lineTo(x0, y0 + cs); }
      if (j === m.r - 1 && (w & 4)) { cx.moveTo(x0, y0 + cs); cx.lineTo(x0 + cs, y0 + cs); } if (i === m.c - 1 && (w & 2)) { cx.moveTo(x0 + cs, y0); cx.lineTo(x0 + cs, y0 + cs); }
    }
    cx.stroke();
    // nhân vật
    const sh = shake > 0 && !reduce ? Math.sin(shake * 60) * cs * .06 : 0;
    drawHero(mx(me.px) + sh, my(me.py), cs * .8, o.done && !reduce ? Math.abs(Math.sin(t * 8)) * cs * .15 : lift);
    // lấp lánh khi nhặt
    for (const e of fxs) {
      const k = e.t / .7, x = mx(e.x), y = my(e.y);
      cx.globalAlpha = 1 - k; cx.strokeStyle = e.color; cx.lineWidth = Math.max(3, cs * .08); cx.beginPath(); cx.arc(x, y, cs * (.2 + k * .6), 0, Math.PI * 2); cx.stroke(); cx.globalAlpha = 1;
    }
  };
  return o;
}

/* ---------------- Chế độ 2: nhặt quà và đếm tới 20 ---------------- */
function PickGame(ti) {
  const T = PICK_TIERS[ti], n = T.n, items = [], gw = giftWord();
  let got = 0, size = 0, hs = 0, sp = 0, per = n, rows = 1, trayH = 0, moving = false, aim = null, lastWrong = 0;
  const me = { u: .5, v: .72 };
  const intro = [SAY.pickIntro(n, gw)]; if (T.d) intro.push(SAY.pickRule);
  const o = { done: false, n, intro, state: () => ({ got, n, items: items.map(it => ({ x: it.u * W, y: it.v * H, bad: it.bad, st: it.st })) }) };   // state: để kiểm thử tự động
  Voice.preload(intro.concat([SAY.pickWrong, SAY.pickWin(n), SAY.end], Array.from({ length: n }, (_, i) => SAY.num(i + 1))));
  o.layout = () => {
    const mn = Math.min(W, H);
    rows = n > 10 ? 2 : 1; per = Math.ceil(n / rows);
    sp = Math.min(mn * .13, (W * .84) / per); trayH = rows * sp * 1.12 + 12;
    size = Math.min(mn * .12, Math.sqrt(W * Math.max(100, H - trayH - 20) / ((n + T.d) * 2.3)));
    hs = mn * .2;
  };
  o.layout();
  const top = () => (8 + trayH + size * .7) / H;
  const others = GIFTS.map(g => g[0]).filter(e => e !== S.gift || S.giftImg);
  for (let q = 0; q < n + T.d; q++) {
    let u, v, tries = 0;
    do { u = (size + Math.random() * (W - 2 * size)) / W; v = top() + Math.random() * (1 - top() - size * .8 / H); tries++; }
    while (tries < 200 && (Math.hypot((u - me.u) * W, (v - me.v) * H) < hs * 1.1 || items.some(it => Math.hypot((it.u - u) * W, (it.v - v) * H) < size * (tries < 120 ? 1.3 : 1.05))));
    items.push({ u, v, st: 0, t: 0, slot: 0, ph: Math.random() * 6, bad: q >= n, emo: q >= n ? pick(others) : '', fu: 0, fv: 0, tu: 0, tv: 0 });
  }
  const slotXY = i => {
    const row = Math.floor(i / per), cnt = row < rows - 1 ? per : n - per * (rows - 1), col2 = i % per;
    return [W / 2 + (col2 - (cnt - 1) / 2) * sp, 8 + sp * .62 + row * sp * 1.12];
  };
  o.hudHTML = () => `<div class="hg"><b style="font-size:32px;line-height:1;min-width:1.2em;text-align:center;color:#fff">${got}</b>${S.giftImg ? `<img src="${S.giftImg}" alt="" height="30" style="height:30px">` : `<span style="font-size:26px">${S.gift}</span>`}</div>`;
  const aimTo = (x, y) => { aim = [Math.min(1, Math.max(0, x / W)), Math.min(1, Math.max(top() - .02, y / H))]; };
  o.down = aimTo; o.move = aimTo;
  o.update = dt => {
    moving = false;
    if (aim) { const f = 1 - Math.pow(.015, dt), du = aim[0] - me.u, dv = aim[1] - me.v; me.u += du * f; me.v += dv * f; moving = Math.hypot(du * W, dv * H) > 4; }
    const mx = me.u * W, my = me.v * H;
    for (const it of items) {
      if (it.st === 0 && !o.done && Math.hypot(it.u * W - mx, it.v * H - my) < hs * .42 + size * .4) {
        if (it.bad) { // món gây nhầm: bật ra chỗ khác, không bị trừ gì
          it.st = 3; it.t = 0; it.fu = it.u; it.fv = it.v;
          let tu, tv, k = 0; do { tu = (size + Math.random() * (W - 2 * size)) / W; tv = top() + Math.random() * (1 - top() - size * .8 / H); k++; } while (k < 60 && Math.hypot((tu - me.u) * W, (tv - me.v) * H) < hs * 1.2);
          it.tu = tu; it.tv = tv; sfx.oops();
          const now = performance.now(); if (now - lastWrong > 7000) { lastWrong = now; Voice.say(SAY.pickWrong); }
          continue;
        }
        it.st = 1; it.t = 0; it.slot = got; got++; sfx.get(); Voice.say(SAY.num(got)); hud();
        if (got === n) { const line = SAY.pickWin(n); setTimeout(() => { if (G === o) { o.done = true; win(line); } }, 700); }
      }
      if (it.st === 1) { it.t += dt * 2.4; if (it.t >= 1) it.st = 2; }
      if (it.st === 3) { it.t += dt * 1.6; const e = Math.min(1, it.t); it.u = it.fu + (it.tu - it.fu) * e; it.v = it.fv + (it.tv - it.fv) * e; if (it.t >= 1) it.st = 0; }
    }
  };
  const draw1 = (it, x, y, s) => it.bad ? drawEmoji(it.emo, x, y, s) : drawGift(x, y, s);
  o.draw = t => {
    cx.fillStyle = 'rgba(255,255,255,.22)'; [[.15, .55, .11], [.82, .4, .09], [.6, .88, .13]].forEach(([u, v, s]) => { const x = u * W, y = v * H, R = Math.min(W, H) * s; dot(x, y, R * .6); dot(x + R * .55, y + R * .1, R * .45); dot(x - R * .55, y + R * .12, R * .42); });
    const tw = per * sp + 24; cx.fillStyle = col.tray; rr(W / 2 - tw / 2, 8, tw, trayH, sp * .58); cx.fill();
    cx.strokeStyle = col.slot; cx.lineWidth = 3; cx.setLineDash([6, 6]); for (let i = 0; i < n; i++) { const [x, y] = slotXY(i); cx.beginPath(); cx.arc(x, y, sp * .38, 0, Math.PI * 2); cx.stroke() } cx.setLineDash([]);
    for (const it of items) {
      const bob = reduce ? 0 : Math.sin(t * 2.5 + it.ph) * size * .06;
      if (it.st === 0) draw1(it, it.u * W, it.v * H + bob, size);
      else if (it.st === 3) draw1(it, it.u * W, it.v * H - Math.sin(Math.min(1, it.t) * Math.PI) * size * .8, size);
      else { const [sx, sy] = slotXY(it.slot); if (it.st === 2) draw1(it, sx, sy, sp * .72); else { const e = 1 - Math.pow(1 - it.t, 3), x = it.u * W + (sx - it.u * W) * e, y = it.v * H + (sy - it.v * H) * e - Math.sin(e * Math.PI) * size; draw1(it, x, y, size + (sp * .72 - size) * e); } }
    }
    drawHero(me.u * W, me.v * H, hs, o.done && !reduce ? Math.abs(Math.sin(t * 8)) * hs * .12 : moving && !reduce ? Math.abs(Math.sin(t * 12)) * hs * .05 : 0);
  };
  return o;
}

/* ---------------- Pháo giấy ---------------- */
const fc = $('fx'), fctx = fc.getContext('2d'); let parts = [], fdirty = false;
function fitFx() { const d = Math.min(2, window.devicePixelRatio || 1); fc.width = Math.round(innerWidth * d); fc.height = Math.round(innerHeight * d); fctx.setTransform(d, 0, 0, d, 0, 0); }
fitFx(); addEventListener('resize', fitFx);
function burst() { if (reduce) return; const cs = ['#ffd23f', '#ff5a5f', '#3f86e8', '#2ec4b6', '#ffffff']; for (let i = 0; i < 100; i++) parts.push({ x: innerWidth / 2, y: innerHeight * .45, vx: (Math.random() - .5) * 1000, vy: -Math.random() * 900 - 250, r: Math.random() * 6, vr: (Math.random() - .5) * 12, s: 7 + Math.random() * 9, c: cs[i % cs.length], life: 2.4 }); }
function fx(dt) {
  if (!parts.length && !fdirty) return; fctx.clearRect(0, 0, innerWidth, innerHeight); fdirty = parts.length > 0;
  for (const p of parts) { p.vy += 1500 * dt; p.vx *= .99; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; p.life -= dt; fctx.save(); fctx.translate(p.x, p.y); fctx.rotate(p.r); fctx.fillStyle = p.c; fctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); fctx.restore(); }
  parts = parts.filter(p => p.life > 0 && p.y < innerHeight + 40);
}

/* ---------------- Vòng lặp ---------------- */
let last = 0;
function loop(t) {
  const dt = Math.min(.05, (t - (last || t)) / 1000); last = t;
  if (cur === 'play' && G && W) { try { G.update(dt); cx.clearRect(0, 0, W, H); G.draw(t / 1000); } catch (e) { console.error(e); } }
  fx(dt); requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

if (/[?&]debug\b/.test(location.search)) window.__nvcb = { game: () => G, sess: () => sess, S, Voice };   // chỉ để kiểm thử tự động
paintHome(); show('home');
}
