/* Bé học tiếng Trung – logic trò chơi (MVP) */
{
const D = window.GAME_DATA, IMG = window.IMG || {};
const TOPICS = D.TOPICS;
const WORDS = {}, BYZH = {};
TOPICS.forEach(t => t.stages.forEach((st, i) => st.forEach(w => {
  w.topic = t.id; w.stage = i; WORDS[w.id] = w; if (!BYZH[w.zh]) BYZH[w.zh] = w;
})));
const topicById = id => TOPICS.find(t => t.id === id);
const $ = id => document.getElementById(id);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------------- Biểu tượng ---------------- */
const S = (d, sw = 2.4) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICON = {
  back: S('<path d="M15 5l-7 7 7 7"/>', 2.6),
  next: S('<path d="M9 5l7 7-7 7"/>', 2.6),
  close: S('<path d="M6 6l12 12M18 6L6 18"/>', 2.8),
  speaker: S('<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12"/>', 2.2),
  check: S('<path d="M5 12l5 5 9-10"/>', 3),
  lock: S('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', 2.2),
  refresh: S('<path d="M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5"/>'),
  house: S('<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v10h13V10"/><path d="M10 20v-5h4v5"/>'),
  gear: S('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>', 2),
  paw: S('<circle cx="7" cy="10" r="2"/><circle cx="12" cy="6.5" r="2"/><circle cx="17" cy="10" r="2"/><path d="M8 18c0-3 2-5 4-5s4 2 4 5c0 1.5-1.5 2-4 2s-4-.5-4-2z"/>', 2),
  house: S('<path d="M3 11l9-7 9 7v9H3z"/><path d="M10 20v-6h4v6"/>', 2),
  bowl: S('<path d="M3 11h18a9 9 0 0 1-18 0z"/><path d="M9 3l2 8M16 3l-3 8"/>', 2),
  people: S('<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6M15 14.5c3 0 6 2 6 5.5"/>', 2),
  box: S('<rect x="4" y="8" width="16" height="12" rx="2"/><path d="M9 8V5h6v3M4 13h16"/>', 2),
  drop: S('<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/>', 2),
  flame: S('<path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z"/>', 2),
  hash: S('<path d="M9 4L7 20M17 4l-2 16M4 9h16M3 15h16"/>', 2),
  body: S('<circle cx="12" cy="5" r="2.5"/><path d="M5 10h14M12 10v5M12 15l-4 6M12 15l4 6"/>', 2)
};
const star = on => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" fill="${on ? '#FFB627' : '#fff'}" stroke="${on ? '#C2560C' : '#C9D0DC'}" stroke-width="1.5" stroke-linejoin="round"/></svg>`;
const PANDA = '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="24" cy="26" r="13" fill="#1E2A45"/><circle cx="76" cy="26" r="13" fill="#1E2A45"/><circle cx="50" cy="55" r="38" fill="#fff" stroke="#1E2A45" stroke-width="3"/><ellipse cx="35" cy="52" rx="9" ry="12" fill="#1E2A45" transform="rotate(-20 35 52)"/><ellipse cx="65" cy="52" rx="9" ry="12" fill="#1E2A45" transform="rotate(20 65 52)"/><circle cx="36" cy="51" r="3" fill="#fff"/><circle cx="64" cy="51" r="3" fill="#fff"/><ellipse cx="50" cy="66" rx="6" ry="4" fill="#1E2A45"/><path d="M44 74 q6 5 12 0" stroke="#1E2A45" stroke-width="3" fill="none" stroke-linecap="round"/></svg>';
const pic = (w, cls = '') => `<span class="pic ${cls}">${IMG[w.img] || ''}</span>`;
const tvars = t => `--tb:${t.bg};--tl:${t.line};--tk:${t.ink}`;

/* ---------------- Tiến độ ---------------- */
const KEY = 'bhtt.progress.v1', DAY = 864e5, INT = [0, 1, 2, 4, 7, 14];
const fresh = () => ({ v: 1, updated: 0, w: {}, st: {}, day: { d: '', n: 0, r: 0 }, streak: { last: '', n: 0 }, set: { py: true, en: true, vi: true, slow: false, unlock: false } });
function normalize(o) { const p = Object.assign(fresh(), o || {}); p.set = Object.assign(fresh().set, p.set || {}); delete p.set.rec; p.day = Object.assign(fresh().day, p.day || {}); p.streak = Object.assign(fresh().streak, p.streak || {}); return p; }
let P = fresh();
try { const s = localStorage.getItem(KEY); if (s) P = normalize(JSON.parse(s)); } catch (e) {}
const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const midnight = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); };
const dayKey = off => { const d = new Date(Date.now() - off * DAY); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
function touchStreak() { const t = today(); if (P.streak.last === t) return; P.streak = { last: t, n: P.streak.last === dayKey(1) ? P.streak.n + 1 : 1 }; }
const streakDays = () => (P.streak.last === today() || P.streak.last === dayKey(1)) ? P.streak.n : 0;
function dayRoll() { const t = today(); if (P.day.d !== t) P.day = { d: t, n: 0, r: 0 }; }
function saveLocal() { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} }
function save() { P.updated = Date.now(); saveLocal(); Cloud.push(); }
const learned = id => !!P.w[id];
function markLearned(id) {
  dayRoll(); touchStreak();
  const s = P.w[id];
  if (!s) { P.w[id] = { l: Date.now(), b: 1, due: midnight() + DAY, ok: 0, bad: 0, c: 1 }; P.day.n++; }
  else s.c = (s.c || 0) + 1;
  save();
}
function grade(id, ok) {
  dayRoll(); touchStreak();
  const s = P.w[id] || (P.w[id] = { l: Date.now(), b: 1, due: 0, ok: 0, bad: 0, c: 0 });
  if (ok) { s.b = Math.min(5, (s.b || 1) + 1); s.ok++; s.due = midnight() + INT[s.b] * DAY; }
  else { s.b = 1; s.bad++; s.due = 0; }
  P.day.r++;
}
const learnedIds = () => Object.keys(P.w).filter(id => WORDS[id]);
const dueList = () => { const now = Date.now(); return learnedIds().filter(id => (P.w[id].due || 0) <= now); };
const stKey = (t, i) => t + '-' + i;
const passed = (t, i) => !!(P.st[stKey(t, i)] && P.st[stKey(t, i)].pass);
const unlocked = (t, i) => i === 0 || P.set.unlock || passed(t, i - 1);
const stageLearned = (t, i) => topicById(t).stages[i].filter(w => learned(w.id)).length;
const stageReady = (t, i) => P.set.unlock || stageLearned(t, i) === topicById(t).stages[i].length;
const totalStars = () => Object.values(P.st).reduce((a, s) => a + (s.stars || 0), 0);
function curStage(tid) {
  const t = topicById(tid); let last = 0;
  for (let i = 0; i < t.stages.length; i++) { if (!unlocked(tid, i)) break; last = i; if (!passed(tid, i)) return i; }
  return passed(tid, last) ? 0 : last;
}

/* Lưu lên tài khoản Claude khi mở bằng đường link (không có thì chỉ lưu trong trình duyệt) */
const Cloud = {
  ref: null, busy: false, dirty: false, timer: 0,
  async init() {
    try {
      const c = window.claude; if (!c || !c.use) return;
      const [db, user] = await Promise.all([c.use('db'), c.use('user')]);
      if (!db || !user) return;
      const id = await user.id(); if (!id) return;
      const ref = db.doc('data/users/' + id + '/progress');
      const snap = await ref.get();
      this.ref = ref;
      if (snap.exists) {
        const r = JSON.parse(JSON.stringify(snap.data() || {}));
        if (r.v === 1 && (r.updated || 0) > (P.updated || 0)) { P = normalize(r); saveLocal(); render(); renderModal(); }
        else if ((P.updated || 0) > (r.updated || 0)) this.push();
      } else if (!(snap.metadata && snap.metadata.fromCache) && P.updated) this.push();
      renderModal();
    } catch (e) {}
  },
  push() { if (!this.ref) return; clearTimeout(this.timer); this.timer = setTimeout(() => this.flush(), 1500); },
  async flush() {
    if (this.busy) { this.dirty = true; return; }
    this.busy = true;
    try { await this.ref.set(JSON.parse(JSON.stringify(P))); } catch (e) {}
    this.busy = false;
    if (this.dirty) { this.dirty = false; this.flush(); }
  }
};

/* ---------------- Giọng đọc ---------------- */
/* File âm thanh thu sẵn (audio/zh, audio/vi): tên file = mã Unicode của câu, nối bằng dấu gạch */
const AU = window.AUDIO_INDEX || { zh: [], vi: [] };
const AUSET = { zh: new Set(AU.zh), vi: new Set(AU.vi) };
const hexn = t => Array.from(t).map(c => c.codePointAt(0).toString(16)).join('-');
const IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.platform || navigator.userAgent) && navigator.maxTouchPoints > 1);
const SP = {
  au: null, pend: null, devFails: 0, testDev: false,
  /* iPad/iPhone: giọng máy hay im lặng, nên ưu tiên giọng thu sẵn. Bố mẹ đổi được trong ⚙. Máy đã im lặng một lần thì lần sau dùng file thu sẵn ngay. */
  vm() { return P.set.vm || 'auto'; },
  rec() { const v = this.vm(); return v === 'rec' || (v === 'auto' && IOS); },
  preferRec() { return !this.testDev && (this.rec() || (this.vm() !== 'dev' && this.devFails > 0)); },
  /* Safari chỉ cho phát file âm thanh ngoài cú chạm nếu thẻ audio đã được "mở khóa" bằng một cú chạm trước đó. */
  unlock() {
    if (this.unlocked) return; this.unlocked = true;
    try {
      const a = this.au || (this.au = new Audio());
      if (!a.paused || a.src) return;
      a.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
      const p = a.play(); if (p && p.catch) p.catch(() => {});
    } catch (e) {}
  },
  fileSay(kind, text, slow) {
    if (!AUSET[kind].has(hexn(text))) return Promise.resolve(false);
    return new Promise(res => {
      const a = this.au || (this.au = new Audio());
      let done = false, to = 0;
      const fin = r => { if (done) return; done = true; clearTimeout(to); a.onended = a.onerror = null; if (this.pend === fin) this.pend = null; res(r); };
      try { a.pause(); } catch (e) {}
      if (this.pend) this.pend('stopped');
      this.pend = fin;
      a.onended = () => fin(true);
      a.onerror = () => { SP.setLast('error', 'audio'); fin(false); };
      a.src = 'audio/' + kind + '/' + hexn(text) + '.mp3';
      a.defaultPlaybackRate = a.playbackRate = slow ? 0.7 : 1;
      to = setTimeout(() => fin(false), 8000 + text.length * 600);
      let p; try { p = a.play(); } catch (e) { SP.setLast('error', e && e.name); return fin(false); }
      if (p && p.then) p.then(() => SP.setLast('ok', '', 'giọng thu sẵn')).catch(e => { SP.setLast('error', e && e.name); fin(false); });
    });
  },
  ok: 'speechSynthesis' in window, zh: null, vi: null, tts: null,
  load() {
    if (!this.ok) return;
    let v = []; try { v = speechSynthesis.getVoices() || []; } catch (e) {}
    const zh = v.filter(x => /^(zh|cmn)/i.test(x.lang));
    const cn = x => /(zh|cmn)[-_](CN|Hans)/i.test(x.lang);
    const pref = /Tingting|Ting-Ting|Xiaoxiao|Yaoyao|Huihui|Xiaoyi|Yunxi|Lili|Google/i;
    this.zh = zh.find(x => cn(x) && pref.test(x.name)) || zh.find(cn) || zh.find(x => !/HK|yue/i.test(x.lang)) || null;
    this.vi = v.find(x => /^vi/i.test(x.lang)) || null;
  },
  stop() {
    /* Chỉ ngắt khi đang đọc: Safari/Chrome bỏ qua lệnh phát đến ngay sau cancel() khi không có gì đang đọc. */
    try { if (this.ok && this.busy()) speechSynthesis.cancel(); } catch (e) {}
    try { if (this.tts) this.tts.stop(); } catch (e) {}
    try { if (this.au) this.au.pause(); if (this.pend) this.pend('stopped'); } catch (e) {}
  },
  busy() { try { return this.ok && (speechSynthesis.speaking || speechSynthesis.pending); } catch (e) { return false; } },
  warned: false, last: null, cur: null,
  count() { let v = []; try { v = speechSynthesis.getVoices() || []; } catch (e) {} return [v.length, v.filter(x => /^(zh|cmn)/i.test(x.lang)).length]; },
  setLast(state, err, src) { this.last = { state, err: err || '', src: src || '' }; const el = document.getElementById('vstat'); if (el) el.textContent = this.statText(); },
  statText() {
    const l = this.last; if (!l) return 'chưa thử';
    return l.state === 'ok' ? 'đã phát bằng ' + (l.src || 'giọng máy') + '. Nếu vẫn không nghe tiếng: tăng âm lượng, tắt chế độ im lặng.'
      : l.state === 'error' ? 'máy báo lỗi “' + l.err + '”' : 'máy không phản hồi (không bắt đầu đọc được)';
  },
  warn() {
    if (this.warned) return; this.warned = true;
    toast('Chưa nghe được tiếng? Bố mẹ kiểm tra: bật âm lượng, tắt chế độ im lặng, rồi vào ⚙ Góc bố mẹ → Thử giọng.');
  },
  device(text, lang, voice, rate) {
    /* Trả về true nếu máy đã đọc (hoặc bị ngắt chủ động), false nếu máy im lặng/báo lỗi để còn dùng giọng thu sẵn. */
    return new Promise(res => {
      let done = false, started = false, to2 = 0;
      const fin = r => { if (!done) { done = true; clearTimeout(to1); clearTimeout(to2); res(r); } };
      const to1 = setTimeout(() => {
        if (started) return;
        SP.setLast('silent'); SP.devFails++; try { speechSynthesis.cancel(); } catch (e) {} fin(false);
      }, 1800);
      try {
        const u = new SpeechSynthesisUtterance(text);
        u.lang = lang; if (voice) u.voice = voice; u.rate = rate;
        u.onstart = () => { started = true; SP.setLast('ok', '', 'giọng máy'); to2 = setTimeout(() => fin(true), 6000 + text.length * 800 / rate); };
        u.onend = () => fin(true);
        u.onerror = ev => {
          if (ev && (ev.error === 'canceled' || ev.error === 'interrupted')) return fin(true);
          SP.setLast('error', ev && ev.error); SP.devFails++; fin(false);
        };
        SP.cur = u; /* giữ tham chiếu để trình duyệt không thu dọn giữa chừng */
        try { speechSynthesis.resume(); } catch (e) {}
        speechSynthesis.speak(u);
      } catch (e) { SP.setLast('error', 'exception'); fin(false); }
    });
  },
  async claudeSay(text, opt) {
    try { await this.tts.speak(text, opt); }
    catch (e) { if (e && e.code === 'not_granted') this.tts = null; }
  },
  /* Mặc định dùng giọng có sẵn trên máy (Tingting, Linh...). Máy không đọc được thì dùng file thu sẵn. */
  async zhSay(text, slow) {
    slow = slow || P.set.slow;
    const first = this.preferRec();
    if (first && await this.fileSay('zh', text, slow)) return;
    if (this.ok && !this.zh) this.load();
    if (this.zh || (this.ok && !this.tts)) {
      if (await this.device(text, 'zh-CN', this.zh, slow ? 0.55 : 0.85)) return;
    } else if (this.tts) return this.claudeSay(text, { language: 'zh-CN', rate: slow ? 0.7 : 0.9 });
    if (!first && await this.fileSay('zh', text, slow)) return;
    this.warn();
  },
  async viSay(text) {
    if (!P.set.vi) return;
    const first = this.preferRec();
    if (first && await this.fileSay('vi', text, false)) return;
    if (this.ok && !this.vi) this.load();
    if (this.vi) { if (await this.device(text, 'vi-VN', this.vi, 1)) return; }
    else if (this.tts) return this.claudeSay(text, { language: 'vi' });
    if (!first) await this.fileSay('vi', text, false);
  }
};
if (SP.ok) { SP.load(); try { speechSynthesis.addEventListener('voiceschanged', () => { SP.load(); renderModal(); }); } catch (e) {} }

let talkId = 0;
async function seq(parts, el) {
  const id = ++talkId;
  /* Phải gọi lệnh phát ngay khi bé chạm (iPad/Safari chặn nếu chờ), nên chỉ chờ khi đang có tiếng cần ngắt. */
  const busy = SP.busy();
  SP.stop(); if (busy) await sleep(150);
  if (el) el.classList.add('speaking');
  for (const [lang, txt] of parts) {
    if (id !== talkId) break;
    if (lang === 'vi') await SP.viSay(txt); else await SP.zhSay(txt, lang === 'zhslow');
  }
  if (el) el.classList.remove('speaking');
  return id === talkId;
}
const say = (zh, el, slow) => seq([[slow ? 'zhslow' : 'zh', zh]], el);

/* Âm thanh vui (tự tạo, không cần file) */
let AC = null;
function ac() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { AC = null; } return AC; }
function tones(freqs, dur, type, gap) {
  const a = ac(); if (!a) return;
  const t0 = a.currentTime;
  freqs.forEach((f, i) => {
    const o = a.createOscillator(), g = a.createGain(), t = t0 + i * gap;
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
  });
}
const sfx = k => k === 'ok' ? tones([784, 988, 1319], 0.25, 'sine', 0.09) : k === 'bad' ? tones([330, 262], 0.3, 'triangle', 0.15) : tones([523, 659, 784, 1047], 0.4, 'triangle', 0.12);

/* ---------------- Ghép từ ---------------- */
function tok(x, w) {
  if (x === 'W') return { zh: w.zh, py: w.py, t: w.t || 'n', main: 1 };
  const d = D.TOK[x]; if (d) return { zh: x, py: d[0], t: d[1] };
  const o = BYZH[x]; if (o) return { zh: o.zh, py: o.py, t: o.t || 'n' };
  return { zh: x, py: '', t: 'o' };
}
const toks = (s, w) => s.split(' ').map(x => tok(x, w));
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const art = w => w.ea || (/^[aeiou]/i.test(w.en) ? 'an' : 'a');
const ep = w => w.ep || (w.m ? w.en : w.en + 's');
const vb = w => w.vb || w.vi;
function gen(w, t) {
  const T = x => D.TOK[x], Pp = [], Ss = [], k = t.kind, pl = !!w.pl;
  const add = (arr, s, vi, en) => arr.push({ toks: toks(s, w), vi, en });
  const addT = (arr, ks, vi, en) => arr.push({ toks: ks, vi, en });
  const c = D.CLS[w.cl];
  const clVi = c ? (c[2] ? c[2] + ' ' + vb(w) : 'một ' + w.vi) : '';
  const clEn = c ? (c[3] ? c[3] + ' ' + (c[4] ? ep(w) : w.en) : art(w) + ' ' + w.en) : '';
  const clTok = c ? { zh: c[0], py: c[1], t: 'o' } : null;
  const isAre = pl ? 'are' : 'is', plural = pl || (!w.m && ep(w) === w.en);
  const exW = k === 'color' && w.ex ? BYZH[w.ex] : null;
  const num = k === 'num' && w.ex ? { o: BYZH[w.ex[0]], cl: w.ex[1] } : null;
  /* số đứng trước lượng từ: 一 đọc yì, 二 dùng 两 */
  const nEn = o => w.zh === '一' ? o.en : ep(o);
  const numTok = () => w.zh === '一' ? { zh: '一', py: 'yì', t: 'o', main: 1 } : w.zh === '二' ? { zh: '两', py: 'liǎng', t: 'o', main: 1 } : tok('W', w);
  if (w.p) w.p.forEach(x => add(Pp, ...x));
  else if (k === 'family') add(Pp, '我的 W', w.vi + ' của con', 'my ' + w.en);
  else if (k === 'color') {
    if (exW) add(Pp, 'W 的 ' + w.ex, exW.vi + ' ' + w.vc, w.en + ' ' + exW.en);
  } else if (k === 'num') {
    if (num) addT(Pp, [numTok(), tok(num.cl, w), tok(w.ex[0], w)], w.vi + ' ' + num.o.vi, w.en + ' ' + nEn(num.o));
  } else {
    if (k === 'school' || k === 'body') add(Pp, '我的 W', w.vi + ' của con', 'my ' + w.en);
    if (c) Pp.push({ toks: [clTok, tok('W', w)], vi: clVi, en: clEn });
    if (w.a) { const a = T(w.a); add(Pp, w.a + ' W', (k === 'food' ? vb(w) : w.vi) + ' ' + a[2], a[3] + ' ' + (pl ? ep(w) : w.en)); }
  }
  if (w.s) w.s.forEach(x => add(Ss, ...x));
  else if (k === 'animal') {
    add(Ss, '这 是 W', 'Đây là ' + w.vi + '.', 'This is ' + art(w) + ' ' + w.en + '.');
    if (w.h) { const h = T(w.h); add(Ss, 'W 很 ' + w.h, cap(w.vi) + ' rất ' + h[2] + '.', 'The ' + w.en + ' is very ' + h[3] + '.'); }
    if (w.v) { const v = T(w.v); add(Ss, 'W 在 ' + w.v, cap(w.vi) + ' đang ' + v[2] + '.', 'The ' + w.en + ' is ' + v[4] + '.'); }
    add(Ss, '我 喜欢 W', 'Con thích ' + vb(w) + '.', 'I like ' + ep(w) + '.');
  } else if (k === 'food') {
    const plOnly = !w.m && ep(w) === w.en;
    add(Ss, '这 是 W', 'Đây là ' + w.vi + '.', w.m ? 'This is ' + w.en + '.' : plOnly ? 'These are ' + w.en + '.' : 'This is ' + art(w) + ' ' + w.en + '.');
    if (w.v) { const v = T(w.v); add(Ss, '我 ' + w.v + ' W', 'Con ' + v[2] + ' ' + vb(w) + '.', 'I ' + v[3] + ' ' + ep(w) + '.'); }
    if (w.h) { const h = T(w.h); add(Ss, 'W 很 ' + w.h, cap(vb(w)) + ' rất ' + h[2] + '.', cap(ep(w)) + (w.m ? ' is' : ' are') + ' very ' + h[3] + '.'); }
  } else if (k === 'thing') {
    add(Ss, '这 是 W', 'Đây là ' + w.vi + '.', pl ? 'These are ' + ep(w) + '.' : 'This is ' + art(w) + ' ' + w.en + '.');
    if (c) addT(Ss, [tok('我', w), tok('有', w), clTok, tok('W', w)], 'Con có ' + clVi + '.', 'I have ' + clEn + '.');
    if (w.h) { const h = T(w.h); add(Ss, 'W 很 ' + w.h, cap(w.vi) + ' rất ' + h[2] + '.', (plural ? 'The ' + ep(w) + ' are' : 'The ' + w.en + ' is') + ' very ' + h[3] + '.'); }
    add(Ss, '我 喜欢 W', 'Con thích ' + vb(w) + '.', 'I like ' + ep(w) + '.');
  } else if (k === 'school') {
    add(Ss, '这 是 我的 W', 'Đây là ' + w.vi + ' của con.', (pl ? 'These are my ' : 'This is my ') + w.en + '.');
    add(Ss, '我 喜欢 W', 'Con thích ' + vb(w) + '.', 'I like ' + ep(w) + '.');
    if (w.v) { const v = T(w.v); add(Ss, 'W 在 ' + w.v, cap(w.vi) + ' đang ' + v[2] + '.', 'The ' + w.en + ' is ' + v[4] + '.'); }
    if (w.h) { const h = T(w.h); add(Ss, 'W 很 ' + w.h, cap(w.vi) + ' rất ' + h[2] + '.', 'The ' + w.en + ' ' + isAre + ' very ' + h[3] + '.'); }
  } else if (k === 'body') {
    add(Ss, '这 是 我的 W', 'Đây là ' + w.vi + ' của con.', (pl ? 'These are my ' : 'This is my ') + w.en + '.');
    if (w.h) { const h = T(w.h); add(Ss, '我的 W 很 ' + w.h, cap(w.vi) + ' của con rất ' + h[2] + '.', 'My ' + w.en + ' ' + isAre + ' very ' + h[3] + '.'); }
    if (w.v) { const v = T(w.v); add(Ss, '我 用 W ' + w.v, 'Con ' + v[2] + ' bằng ' + vb(w) + '.', 'I ' + v[3] + ' with my ' + w.en + '.'); }
  } else if (k === 'color') {
    add(Ss, '这 是 W', 'Đây là ' + w.vi + '.', 'This is ' + w.en + '.');
    add(Ss, '我 喜欢 W', 'Con thích ' + w.vi + '.', 'I like ' + w.en + '.');
    if (exW) add(Ss, w.ex + ' 是 W 的', cap(exW.vi) + ' ' + w.vi + '.', 'The ' + exW.en + ' is ' + w.en + '.');
  } else if (k === 'num') {
    if (num) addT(Ss, [tok('我', w), tok('有', w), numTok(), tok(num.cl, w), tok(w.ex[0], w)], 'Con có ' + w.vi + ' ' + num.o.vi + '.', 'I have ' + w.en + ' ' + nEn(num.o) + '.');
    add(Ss, '这 是 W', 'Đây là số ' + w.vi + '.', 'This is the number ' + w.en + '.');
  } else {
    add(Ss, '这 是 我的 W', 'Đây là ' + w.vi + ' của con.', 'This is my ' + w.en + '.');
    add(Ss, '我 爱 W', 'Con yêu ' + w.vi + '.', 'I love my ' + w.en + '.');
    if (w.v) { const v = T(w.v); add(Ss, 'W 在 ' + w.v, cap(w.vi) + ' đang ' + v[2] + '.', 'My ' + w.en + ' is ' + v[4] + '.'); }
    if (w.h) { const h = T(w.h); add(Ss, 'W 很 ' + w.h, cap(w.vi) + ' rất ' + h[2] + '.', 'My ' + w.en + ' is very ' + h[3] + '.'); }
  }
  let B = null;
  if ((w.t || 'n') === 'n') {
    if (k === 'family') B = { f: '我 爱', vi: x => 'Con yêu ' + x.vi + '.', en: x => 'I love my ' + x.en + '.' };
    else if (['animal', 'food', 'thing', 'school', 'color'].includes(k)) B = { f: '我 喜欢', vi: x => 'Con thích ' + vb(x) + '.', en: x => 'I like ' + ep(x) + '.' };
  }
  return { p: Pp, s: Ss, b: B };
}

/* ---------------- Màn hình ---------------- */
let R = { s: 'home' }, Q = null, M = null;
const app = $('app');

function render() {
  dayRoll();
  const v = { home: vHome, topic: vTopic, word: vWord, quiz: vQuiz, result: vResult }[R.s] || vHome;
  app.innerHTML = v();
}
function go(r) { if (r.s !== 'result') $('fx').innerHTML = ''; R = r; render(); window.scrollTo(0, 0); }

function topicCard(t) {
  const all = t.stages.flat(), n = all.length, l = all.filter(w => learned(w.id)).length;
  const stars = t.stages.reduce((a, s, i) => a + ((P.st[stKey(t.id, i)] || {}).stars || 0), 0);
  const done = l === n && t.stages.every((s, i) => passed(t.id, i));
  const stat = done ? `Hoàn thành ${n}/${n} · ${stars} sao` : l ? `Đã học ${l}/${n} · Chặng ${curStage(t.id) + 1}` : 'Chưa học · Bắt đầu nào!';
  return `<button class="tcard" data-act="topic" data-t="${t.id}" style="${tvars(t)}">
    <span class="trow"><span class="zh tzh">${t.zh}</span><span class="ticon">${ICON[t.icon]}</span></span>
    ${P.set.py ? `<span class="mut small" style="font-weight:700">${t.py}</span>` : ''}
    <span class="tvi">${t.vi}</span>
    <span class="mut small">${P.set.en ? t.en + ' · ' : ''}${n} từ · ${t.stages.length} chặng</span>
    <span class="bar"><i style="width:${Math.round(l / n * 100)}%"></i></span>
    <span class="tstat"${l ? '' : ' style="color:var(--mut)"'}>${stat}</span></button>`;
}
const soonCard = s => `<div class="tcard soon"><span class="trow"><span class="zh tzh">${s.zh}</span><span class="ticon">${ICON[s.icon]}</span></span>
  ${P.set.py ? `<span class="small" style="font-weight:700">${s.py}</span>` : ''}<span class="tvi">${s.vi}</span><span class="small" style="font-weight:800;margin-top:auto">Sắp có</span></div>`;

function readyStage() {
  for (const t of TOPICS) for (let i = 0; i < t.stages.length; i++)
    if (unlocked(t.id, i) && !passed(t.id, i) && stageLearned(t.id, i) === t.stages[i].length) return { t, i };
  return null;
}

function vHome() {
  const due = dueList().length, rd = readyStage();
  return `<div class="wrap">
  <header class="top">
    <a class="ibtn hub" href="../" aria-label="Về Sân chơi của bé">${ICON.house}</a>
    <span class="pill">${star(true)} ${totalStars()}<span class="hs"> sao</span></span>
    <span class="sp"></span>
    <button class="btn blue" data-act="review">${ICON.refresh} Ôn lại${due ? ` <span class="badge">${due}</span>` : ''}</button>
    <button class="ibtn" data-act="settings" aria-label="Góc bố mẹ – cài đặt">${ICON.gear}</button>
  </header>
  <div class="top herorow">
    <button class="mascot" data-act="hello" aria-label="Gấu trúc chào bé">${PANDA}</button>
    <div class="hello"><div class="hi"><span class="zh">你好！</span><span class="mut" style="font-weight:800;font-size:18px">Nǐ hǎo! Chào bé!</span></div>
      <div class="mut">Hôm nay mình học chủ đề nào nhỉ?</div></div>
    <div class="stats">
      <span class="pill">Đã học <b class="g">${learnedIds().length}</b> từ</span>${streakDays() ? `<span class="pill">${ICON.flame} <b class="g">${streakDays()}</b> ngày liên tục</span>` : ''}
    </div>
  </div>
  <div class="rowhead"><h1>Chọn chủ đề</h1><p class="mut">Mỗi chủ đề có các chặng khoảng 10 từ · học hết chặng thì làm bài kiểm tra</p></div>
  <div class="topics">${TOPICS.map(topicCard).join('')}${(D.SOON || []).map(soonCard).join('')}</div>
  <div class="homebar">
    <div class="panel today"><b>Hôm nay</b><span><b class="g">${P.day.n}</b> từ mới</span><span><b class="g">${P.day.r}</b> câu hỏi đã làm</span><span class="mut">Cần ôn: <b>${due}</b> từ</span></div>
    ${due ? `<button class="sunbtn rv" data-act="review"><span><b style="font-size:18px">Ôn lại hôm nay</b><br><span style="font-weight:700">${due} từ cần ôn · khoảng ${Math.max(2, Math.min(8, due) * 0.6 | 0)} phút</span></span><span class="go">Bắt đầu</span></button>` : ''}
    ${rd ? `<button class="sunbtn" data-act="quiz" data-t="${rd.t.id}" data-i="${rd.i}"><span><b style="font-size:18px">Bài kiểm tra đã sẵn sàng!</b><br><span style="font-weight:700">${rd.t.vi} · Chặng ${rd.i + 1}</span></span><span class="go">Làm bài</span></button>` : ''}
  </div>
  <p class="credit">Hình minh họa: Twemoji © Twitter và cộng tác viên, giấy phép CC-BY 4.0</p>
  </div>`;
}

function wordCard(w) {
  const l = learned(w.id);
  return `<button class="wcard" data-act="word" data-w="${w.id}">
    ${l ? `<span class="okb" aria-label="Đã học">${ICON.check}</span>` : '<span class="newb">Mới</span>'}
    ${pic(w)}<span class="zh hz">${w.zh}</span>${P.set.py ? `<span class="py">${w.py}</span>` : ''}
    <span class="mean">${w.vi}${P.set.en ? ' · ' + w.en : ''}</span></button>`;
}

function vTopic() {
  const t = topicById(R.t), i = R.i, st = t.stages[i], n = st.length, l = stageLearned(t.id, i);
  const rec = P.st[stKey(t.id, i)], ready = stageReady(t.id, i);
  const msg = l < n && !P.set.unlock ? `Bé đã học ${l}/${n} từ — còn ${n - l} từ nữa là mở bài kiểm tra!`
    : rec ? (rec.pass ? `Đã qua chặng ${i + 1}! Điểm cao nhất ${rec.best}/${rec.n} · ${rec.stars} sao` : `Lần trước đúng ${rec.best}/${rec.n} — làm lại để qua chặng nhé (cần đúng 8/10)`)
    : `Giỏi quá! Bé đã học đủ ${n} từ — làm bài kiểm tra nhé!`;
  return `<div class="wrap" style="${tvars(t)}">
  <header class="top">
    <button class="ibtn" data-act="home" aria-label="Về trang chủ">${ICON.back}</button>
    <h1 class="th"><span class="zh">${t.zh}</span><span>${t.vi}</span><small>${P.set.py ? t.py : ''}${P.set.py && P.set.en ? ' · ' : ''}${P.set.en ? t.en : ''}</small></h1>
    <button class="btn white" data-act="playall" aria-label="Nghe cả chặng">${ICON.speaker}<span class="lb"> Nghe cả chặng</span></button>
  </header>
  <div class="tabs">${t.stages.map((s, j) => {
    const u = unlocked(t.id, j), p = passed(t.id, j);
    return `<button class="tab${j === i ? ' on' : ''}" data-act="stage" data-i="${j}" ${u ? '' : 'disabled'} aria-pressed="${j === i}">Chặng ${j + 1} · ${s.length} từ
      ${j === i ? `<span class="cnt">${stageLearned(t.id, j)}/${s.length}</span>` : ''}${!u ? ICON.lock : p ? `<span aria-label="đã qua">${star(true)}</span>` : ''}</button>`;
  }).join('')}
    <span class="mut small" style="margin-left:auto;align-self:center">${unlocked(t.id, i + 1) || i + 1 >= t.stages.length ? '' : 'Qua bài kiểm tra để mở chặng sau'}</span></div>
  <div class="grid">${st.map(wordCard).join('')}</div>
  <div class="panel qbar">
    <div class="grow"><b>${msg}</b><span class="bar"><i style="width:${Math.round(l / n * 100)}%"></i></span></div>
    <button class="btn blue" data-act="quiz" ${ready ? '' : 'disabled'}>${rec ? 'Làm lại bài kiểm tra' : 'Làm bài kiểm tra'}</button>
  </div></div>`;
}

function tokHtml(k) {
  return `<button class="tk t-${k.t}${k.main ? ' main' : ''}" data-act="say" data-zh="${k.zh}"><b class="zh">${k.zh}</b>${P.set.py && k.py ? `<i>${k.py}</i>` : ''}</button>`;
}
const zhOf = ks => ks.map(k => k.zh).join('');
const pyOf = ks => cap(ks.map(k => k.py).filter(Boolean).join(' '));
const spk = (zh, label) => `<button class="spk" data-act="say" data-zh="${zh}" aria-label="${label}">${ICON.speaker}</button>`;

function vWord() {
  const w = WORDS[R.w], t = topicById(w.topic), st = t.stages[w.stage], idx = st.indexOf(w), g = gen(w, t);
  const en = P.set.en;
  let build = '';
  if (g.b) {
    const frame = toks(g.b.f, w), ch = R.b ? WORDS[R.b] : null;
    const all = ch ? [...frame, { zh: ch.zh, py: ch.py, t: 'n', main: 1 }] : frame;
    build = `<h3>Cấp 3 · Bé tự ghép câu</h3>
    <div class="srow build"><div class="toks">${frame.map(tokHtml).join('')}${ch ? tokHtml(all[all.length - 1]) : '<span class="slot" aria-label="chỗ trống">?</span>'}</div>
      <span class="mut" style="font-weight:800">Chọn:</span>
      <div class="opts">${R.opts.map(id => `<button class="ochip${R.b === id ? ' on' : ''}" data-act="build" data-w="${id}" aria-label="${WORDS[id].vi}">${pic(WORDS[id])}</button>`).join('')}</div></div>
    ${ch ? `<div class="bres">${spk(zhOf(all), 'Nghe câu')}<b class="zh">${zhOf(all)}</b><span>${P.set.py ? pyOf(all) + ' · ' : ''}<b>${g.b.vi(ch)}</b>${en ? ' · <span class="mut">' + g.b.en(ch) + '</span>' : ''}</span></div>`
         : '<p class="mut">Bấm vào một hình để ghép thành câu, máy sẽ đọc cả câu.</p>'}`;
  }
  return `<div class="wrap" style="${tvars(t)}">
  <header class="top">
    <button class="btn white" data-act="topic" data-t="${t.id}" data-i="${w.stage}" aria-label="Về ${t.vi} · Chặng ${w.stage + 1}">${ICON.back}<span class="lb"> ${t.vi} · Chặng ${w.stage + 1}</span></button>
    <div class="dots" aria-label="Từ ${idx + 1} trên ${st.length}">${st.map((x, j) => `<i class="${j === idx ? 'cur' : learned(x.id) ? 'done' : ''}"></i>`).join('')}</div>
    <button class="ibtn" data-act="wnav" data-d="-1" ${idx === 0 ? 'disabled' : ''} aria-label="Từ trước">${ICON.back}</button>
    <button class="ibtn dark" data-act="wnav" data-d="1" aria-label="${idx === st.length - 1 ? 'Xong chặng, về danh sách từ' : 'Từ tiếp theo'}">${ICON.next}</button>
  </header>
  <div class="wbody">
    <section class="panel wbig">
      <span class="ltag">${ICON.check} Đã học</span>
      <button class="bigpic" data-act="say" data-zh="${w.zh}" aria-label="Nghe từ ${w.vi}">${IMG[w.img] || ''}</button>
      <button class="zh huge" data-act="say" data-zh="${w.zh}">${w.zh}</button>
      ${P.set.py ? `<div class="py big">${w.py}</div>` : ''}
      <div class="vi">${w.vi}</div>${en ? `<div class="mut en">${w.en}</div>` : ''}
      <div class="acts"><button class="btn blue" data-act="say" data-zh="${w.zh}">${ICON.speaker} Nghe</button>
        <button class="btn line" data-act="say" data-zh="${w.zh}" data-slow="1">Đọc chậm</button></div>
    </section>
    <section class="panel combos">
      <div class="chead"><h2>Ghép từ với <span class="zh">${w.zh}</span></h2>
        <div class="legend"><span style="color:#1E6BD6">Danh từ</span><span style="color:#B04E0B">Tính từ</span><span style="color:#157A41">Động từ</span><span style="color:#6B32B5">Trạng từ</span><span style="color:#4F5A72">Từ khác</span></div></div>
      ${g.p.length ? `<h3>Cấp 1 · Cụm từ</h3><div class="phr">${g.p.map(x => `<div class="phc"><div class="toks">${x.toks.map(tokHtml).join('')}</div>
        <div class="pfoot">${spk(zhOf(x.toks), 'Nghe cụm từ')}<span>${x.vi}${en ? `<br><span class="mut">${x.en}</span>` : ''}</span></div></div>`).join('')}</div>` : ''}
      ${g.s.length ? `<h3>Cấp 2 · Câu ngắn</h3>${g.s.map(x => `<div class="srow"><div class="toks">${x.toks.map(tokHtml).join('')}</div>
        <div class="smean"><b>${x.vi}</b>${en ? `<span class="mut">${x.en}</span>` : ''}</div>${spk(zhOf(x.toks), 'Nghe câu')}</div>`).join('')}` : ''}
      ${build}
    </section>
  </div></div>`;
}

/* ---------------- Kiểm tra & ôn tập ---------------- */
/* Các dạng câu hỏi: L nghe → chọn hình · P nhìn hình → chọn chữ · M nối chữ với hình · S ghép câu */
const QPAT = ['L', 'P', 'L', 'M', 'P', 'S', 'L', 'P', 'M', 'S'], RPAT = ['L', 'P', 'M', 'L', 'S', 'P', 'L', 'S'];
const sentOf = q => zhOf(q.toks);
function mkQ(w, j, pat) {
  let type = pat[j % pat.length];
  /* hình/chữ nhiễu: ưu tiên từ cùng chặng, rồi từ đã học cùng chủ đề, rồi phần còn lại */
  const t = topicById(w.topic), same = x => x.stage === w.stage;
  const rest = t.stages.flat().filter(x => x.id !== w.id);
  const pool = [...shuffle(rest.filter(same)), ...shuffle(rest.filter(x => !same(x) && learned(x.id))), ...shuffle(rest.filter(x => !same(x) && !learned(x.id)))];
  if (type === 'S') {
    const ss = gen(w, t).s.filter(x => x.toks.length >= 3 && x.toks.length <= 6);
    if (ss.length) {
      const s = ss[Math.floor(Math.random() * ss.length)], n = s.toks.length;
      let order = shuffle([...Array(n).keys()]), tries = 0;
      while (order.every((v, k) => v === k || s.toks[v].zh === s.toks[k].zh) && tries++ < 10) order = shuffle(order);
      return { w: w.id, type, toks: s.toks, vi: s.vi, order, placed: [], miss: 0, bad: -1, res: '' };
    }
    type = 'P';
  }
  if (type === 'M') {
    const ids = [w, ...pool.slice(0, 2)].map(x => x.id);
    return { w: w.id, type, ids, left: shuffle(ids.slice()), right: shuffle(ids.slice()), done: [], sel: null, miss: 0, missed: [], bad: null, res: '' };
  }
  const n = type === 'L' ? 4 : 3;
  return { w: w.id, type, opts: shuffle([w, ...pool.slice(0, n - 1)]).map(x => x.id), res: '' };
}
function startQuiz(tid, i) {
  const words = shuffle(topicById(tid).stages[i].slice()).slice(0, 10);
  Q = { mode: 'stage', t: tid, i, qs: words.map((w, j) => mkQ(w, j, QPAT)), k: 0, score: 0, wrong: [], ans: null };
  go({ s: 'quiz' }); askQ();
}
function startReview() {
  let ids = dueList(), practice = false;
  if (!ids.length) { ids = learnedIds(); practice = true; }
  if (!ids.length) { toast('Bé chưa học từ nào. Chọn một chủ đề để bắt đầu nhé!'); return; }
  /* từ quá hạn lâu nhất và hay nhầm nhất được ôn trước */
  const sc = id => { const s = P.w[id]; return (s.due || 0) - 1e9 * ((s.bad || 0) > (s.ok || 0) ? 1 : 0) + Math.random() * 1e6; };
  ids = (practice ? shuffle(ids) : ids.sort((x, y) => sc(x) - sc(y))).slice(0, 8);
  ids = shuffle(ids);
  Q = { mode: 'review', practice, qs: ids.map((id, j) => mkQ(WORDS[id], j, RPAT)), k: 0, score: 0, wrong: [], ans: null };
  go({ s: 'quiz' }); askQ();
}
function askQ() {
  const q = Q.qs[Q.k], w = WORDS[q.w], parts = [];
  if (q.type === 'L') { if (!Q.saidL) { Q.saidL = 1; parts.push(['vi', 'Bé nghe và chọn đúng hình nhé.']); } parts.push(['zh', w.zh]); }
  else if (q.type === 'M') parts.push(['vi', 'Bé nối chữ với hình nhé.']);
  else if (q.type === 'S') { if (!Q.saidS) { Q.saidS = 1; parts.push(['vi', 'Bé ghép các thẻ thành câu nhé.']); } parts.push(['zh', sentOf(q)]); }
  else parts.push(['vi', 'Chữ nào là ' + w.vi + '?']);
  seq(parts);
}
async function pick(id) {
  if (!Q || Q.ans) return;
  const q = Q.qs[Q.k], ok = id === q.w, qq = Q, k = Q.k;
  Q.ans = { id, ok }; q.res = ok ? 'ok' : 'bad';
  if (ok) Q.score++; else Q.wrong.push(q.w);
  grade(q.w, ok); save(); sfx(ok ? 'ok' : 'bad'); render();
  await sleep(380);
  if (Q !== qq || Q.k !== k) return;
  const fin = await seq([['zh', WORDS[q.w].zh]]);
  if (ok && fin) { await sleep(550); if (Q === qq && Q.k === k && Q.ans) nextQ(); }
}
/* Kết thúc câu M / S: chấm, lưu, đọc lại, tự sang câu sau nếu đúng */
async function endQ(ok, ids, speak) {
  const q = Q.qs[Q.k], qq = Q, k = Q.k;
  Q.ans = { id: q.w, ok }; q.res = ok ? 'ok' : 'bad';
  if (ok) Q.score++; else Q.wrong.push(...ids.filter(Boolean));
  save(); sfx(ok ? 'ok' : 'bad'); render();
  await sleep(380);
  if (Q !== qq || Q.k !== k) return;
  const fin = await seq([['zh', speak]]);
  if (ok && fin) { await sleep(550); if (Q === qq && Q.k === k && Q.ans) nextQ(); }
}
function matchPic(id) {
  const q = Q && Q.qs[Q.k]; if (!q || q.type !== 'M' || Q.ans || q.done.includes(id)) return;
  q.sel = id; q.bad = null; render();
  say(WORDS[id].zh);
}
function matchZh(id) {
  const q = Q && Q.qs[Q.k]; if (!q || q.type !== 'M' || Q.ans || q.done.includes(id)) return;
  if (!q.sel) { toast('Chạm một hình trước, rồi chạm chữ giống hình nhé.'); return; }
  if (q.sel === id) {
    q.done.push(id); q.sel = null; q.bad = null; sfx('ok');
    if (q.done.length === q.ids.length) {
      q.ids.forEach(x => grade(x, !q.missed.includes(x)));
      endQ(q.miss === 0, q.missed, WORDS[q.w].zh);
    } else { render(); say(WORDS[id].zh); }
  } else {
    q.miss++; if (!q.missed.includes(q.sel)) q.missed.push(q.sel); q.bad = id; q.sel = null; sfx('bad'); render();
  }
}
function pickTok(i) {
  const q = Q && Q.qs[Q.k]; if (!q || q.type !== 'S' || Q.ans || q.placed.includes(i)) return;
  const want = q.toks[q.placed.length];
  if (q.toks[i].zh === want.zh) {
    q.placed.push(i); q.bad = -1;
    if (q.placed.length === q.toks.length) {
      const ok = q.miss <= 1; grade(q.w, ok); endQ(ok, [q.w], sentOf(q));
    } else { render(); say(want.zh); }
  } else { q.miss++; q.bad = i; sfx('bad'); render(); }
}
function nextQ() {
  if (!Q) return;
  Q.k++; Q.ans = null;
  if (Q.k >= Q.qs.length) return finish();
  render(); askQ();
}
function finish() {
  const n = Q.qs.length, sc = Q.score, ratio = sc / n;
  const stars = ratio >= 0.8 ? 3 : ratio >= 0.6 ? 2 : 1, pass = ratio >= 0.8;
  let openedNext = false;
  if (Q.mode === 'stage') {
    const key = stKey(Q.t, Q.i), old = P.st[key] || {};
    openedNext = pass && !old.pass && Q.i + 1 < topicById(Q.t).stages.length;
    P.st[key] = { best: Math.max(old.best || 0, sc), n, stars: Math.max(old.stars || 0, stars), pass: !!(old.pass || pass) };
    save();
  }
  Q.res = { n, sc, stars, pass, openedNext };
  go({ s: 'result' });
  if (pass) { confetti(); sfx('win'); }
  seq([['vi', pass ? 'Giỏi quá!' : 'Bé làm tốt lắm!'], ['zh', pass ? '太棒了！' : '加油！']]);
}

function vQuiz() {
  const q = Q.qs[Q.k], w = WORDS[q.w], t = topicById(w.topic), a = Q.ans;
  const title = Q.mode === 'stage' ? `Bài kiểm tra · ${t.vi} chặng ${Q.i + 1}` : Q.practice ? 'Luyện tập từ đã học' : 'Ôn lại từ cần ôn';
  const cls = id => !a ? '' : id === q.w ? ' right' : id === a.id ? ' wrong' : ' dim';
  const flag = id => a && id === q.w && a.ok ? '<span class="flag"><span class="zh">对了！</span> Đúng rồi!</span>' : '';
  const ask = t.ask || (t.kind === 'family' ? 'Ai vừa được gọi tên?' : t.kind === 'food' ? 'Món nào vừa được đọc?' : 'Con vật nào vừa được đọc?');
  const zhCard = (id, cx) => { const o = WORDS[id]; return `<span class="zh">${o.zh}</span>${P.set.py ? `<span class="py">${o.py}</span>` : ''}`; };
  const body = q.type === 'M'
    ? `<div class="qprompt"><div><div class="lbl">Câu ${Q.k + 1} · Nối chữ với hình</div><div class="qtitle">Chạm một hình, rồi chạm chữ giống hình</div><div class="mut">Nối đúng cả ${q.ids.length} cặp nhé.</div></div></div>
       <div class="mgrid"><div class="mcol">${q.left.map(id => `<button class="mc mp${q.done.includes(id) ? ' done' : q.sel === id ? ' sel' : ''}" data-act="mpic" data-w="${id}" ${q.done.includes(id) || a ? 'disabled' : ''} aria-label="${WORDS[id].vi}">${pic(WORDS[id])}</button>`).join('')}</div>
         <div class="mcol">${q.right.map(id => `<button class="mc mz${q.done.includes(id) ? ' done' : q.bad === id ? ' wrong' : ''}" data-act="mzh" data-w="${id}" ${q.done.includes(id) || a ? 'disabled' : ''}>${zhCard(id)}</button>`).join('')}</div></div>`
    : q.type === 'S'
    ? `<div class="qprompt"><button class="bigspk" data-act="qsay" aria-label="Nghe lại câu">${ICON.speaker}</button>
        <div><div class="lbl">Câu ${Q.k + 1} · Ghép câu</div><div class="qtitle">${q.vi}</div><div class="mut">Chạm các thẻ theo đúng thứ tự để ghép thành câu.</div></div></div>
       <div class="sline">${q.toks.map((k, n) => n < q.placed.length ? `<span class="tk t-${k.t} put"><b class="zh">${k.zh}</b>${P.set.py && k.py ? `<i>${k.py}</i>` : ''}</span>` : '<span class="slot sm"></span>').join('')}</div>
       <div class="sbank">${q.order.filter(i => !q.placed.includes(i)).map(i => { const k = q.toks[i]; return `<button class="tk t-${k.t}${q.bad === i ? ' wrong' : ''}" data-act="stok" data-i="${i}"><b class="zh">${k.zh}</b>${P.set.py && k.py ? `<i>${k.py}</i>` : ''}</button>`; }).join('')}</div>`
    : q.type === 'L'
    ? `<div class="qprompt"><button class="bigspk" data-act="qsay" aria-label="Nghe lại">${ICON.speaker}</button>
        <div><div class="lbl">Câu ${Q.k + 1} · Nghe và chọn hình</div><div class="qtitle">${ask}</div><div class="mut">Bấm loa để nghe lại bao nhiêu lần cũng được.</div></div></div>
       <div class="opts4">${q.opts.map(id => { const o = WORDS[id]; return `<button class="ch${cls(id)}" data-act="pick" data-w="${id}" ${a ? 'disabled' : ''} aria-label="${o.vi}">${flag(id)}${pic(o)}${a && id === q.w ? `<span class="chl"><b class="zh">${o.zh}</b>${P.set.py ? `<span class="py">${o.py}</span>` : ''}</span>` : ''}</button>`; }).join('')}</div>`
    : `<div class="qprompt"><button class="qpic" data-act="noop" aria-label="${w.vi}">${pic(w)}</button>
        <div><div class="lbl">Câu ${Q.k + 1} · Nhìn hình chọn chữ</div><div class="qtitle">Chữ nào là “${w.vi}”?</div><div class="mut">Chọn một thẻ chữ bên dưới.</div></div></div>
       <div class="opts3">${q.opts.map(id => { const o = WORDS[id]; return `<button class="ch chz${cls(id)}" data-act="pick" data-w="${id}" ${a ? 'disabled' : ''}>${flag(id)}<span class="zh">${o.zh}</span>${P.set.py ? `<span class="py">${o.py}</span>` : ''}</button>`; }).join('')}</div>`;
  return `<div class="wrap" style="${tvars(t)}">
  <header class="top">
    <button class="ibtn" data-act="quitquiz" aria-label="Thoát bài">${ICON.close}</button>
    <div class="qt"><h1 style="font-size:22px">${title}</h1><div class="mut">${Q.qs.length} câu · đúng ${Q.score}</div></div>
    <div class="qdots" aria-label="Câu ${Q.k + 1} trên ${Q.qs.length}">${Q.qs.map((x, j) => `<i class="${x.res === 'ok' ? 'q-ok' : x.res === 'bad' ? 'q-bad' : j === Q.k ? 'q-cur' : ''}">${j + 1}</i>`).join('')}</div>
  </header>
  ${body}
  <div class="qfoot">${a ? (a.ok ? '<div class="fb yes">Giỏi quá!</div>'
    : q.type === 'M' ? `<div class="fb no">Gần đúng rồi! Mình sẽ ôn lại những cặp này nhé.</div><button class="btn blue" data-act="qnext">Câu tiếp theo ${ICON.next}</button>`
    : q.type === 'S' ? `<div class="fb no">Câu đúng là <b class="zh">${sentOf(q)}</b> (${q.vi})</div><button class="btn blue" data-act="qnext">Câu tiếp theo ${ICON.next}</button>`
    : `<div class="fb no">Chưa đúng rồi — đáp án là <b class="zh">${w.zh}</b> ${P.set.py ? w.py : ''} (${w.vi})</div><button class="btn blue" data-act="qnext">Câu tiếp theo ${ICON.next}</button>`) : ''}</div>
  </div>`;
}

function vResult() {
  const r = Q.res, stage = Q.mode === 'stage', t = stage ? topicById(Q.t) : null;
  const wrong = [...new Set(Q.wrong)];
  const hasNext = stage && Q.i + 1 < t.stages.length && passed(Q.t, Q.i);
  return `<div class="wrap"><div class="panel rcard">
    <div class="rstars">${[1, 2, 3].map(j => star(j <= r.stars)).join('')}</div>
    <h1>${r.pass ? (stage ? 'Giỏi quá! Bé đã qua chặng!' : 'Giỏi quá!') : 'Bé làm tốt lắm! Mình luyện thêm nhé!'}</h1>
    <p class="score">Đúng <b>${r.sc}</b> / ${r.n} câu</p>
    ${r.openedNext ? `<p class="g" style="font-weight:900;font-size:18px">Đã mở khóa ${t.vi} · Chặng ${Q.i + 2}!</p>` : ''}
    ${stage && !r.pass ? '<p class="mut">Đúng từ 8/10 trở lên là qua chặng và mở chặng tiếp theo.</p>' : ''}
    ${!stage ? `<p class="mut">Ngày mai bé cần ôn khoảng <b>${learnedIds().filter(id => (P.w[id].due || 0) <= midnight() + DAY).length}</b> từ.</p>` : ''}
    ${wrong.length ? `<h3>Từ cần ôn lại (bấm để nghe)</h3><div class="wlist">${wrong.map(id => { const w = WORDS[id]; return `<button class="mini" data-act="say" data-zh="${w.zh}">${pic(w)}<span class="zh">${w.zh}</span><span class="mut">${w.vi}</span></button>`; }).join('')}</div>` : ''}
    <div class="ract">
      ${stage ? `<button class="btn line" data-act="again">Làm lại</button><button class="btn line" data-act="topic" data-t="${Q.t}" data-i="${Q.i}">Về chủ đề</button>
        ${hasNext ? `<button class="btn blue" data-act="topic" data-t="${Q.t}" data-i="${Q.i + 1}">Học chặng ${Q.i + 2} ${ICON.next}</button>` : ''}`
      : `<button class="btn line" data-act="review">Ôn tiếp</button><button class="btn blue" data-act="home">Về trang chủ</button>`}
    </div></div></div>`;
}

/* ---------------- Góc bố mẹ ---------------- */
function statsHtml() {
  const all = Object.values(WORDS).length, l = learnedIds().length;
  const stg = TOPICS.reduce((n, t) => n + t.stages.filter((s, i) => passed(t.id, i)).length, 0), tot = TOPICS.reduce((n, t) => n + t.stages.length, 0);
  const hard = learnedIds().filter(id => (P.w[id].bad || 0) > 0).sort((x, y) => ((P.w[y].bad || 0) - (P.w[y].ok || 0)) - ((P.w[x].bad || 0) - (P.w[x].ok || 0))).slice(0, 6);
  return `<div class="voice"><div><b>Tiến độ của bé:</b> đã học ${l}/${all} từ · qua ${stg}/${tot} chặng · ${totalStars()} sao · ${streakDays()} ngày liên tục</div>
    ${hard.length ? `<div><b>Từ bé hay nhầm:</b> ${hard.map(id => `<button class="chip" data-act="say" data-zh="${WORDS[id].zh}"><span class="zh">${WORDS[id].zh}</span> ${WORDS[id].vi}</button>`).join(' ')}</div>` : '<div class="mut">Chưa có từ nào bé hay nhầm.</div>'}
    <div class="bk"><button class="btn line" data-act="backup">Lưu bản sao tiến độ</button><button class="btn line" data-act="restore">Khôi phục từ file</button><input type="file" id="imp" accept=".json,application/json" hidden></div></div>`;
}
function renderModal() {
  const box = $('modal');
  if (!M) { box.innerHTML = ''; return; }
  const sw = (k, label) => `<label class="sw"><input type="checkbox" id="s-${k}" data-set="${k}" ${P.set[k] ? 'checked' : ''}> ${label}</label>`;
  const zh = SP.zh ? `${SP.zh.name} (${SP.zh.lang})` : SP.tts ? 'Giọng đọc của Claude' : '<b style="color:#B3261E">Chưa tìm thấy giọng tiếng Trung trên máy này</b>';
  box.innerHTML = `<div class="overlay" data-act="closeset"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="sett" data-act="noop">
    <h2 id="sett">Góc bố mẹ</h2>
    ${sw('py', 'Hiện pinyin')}${sw('en', 'Hiện tiếng Anh')}${sw('vi', 'Hướng dẫn bằng giọng tiếng Việt trong bài kiểm tra')}${sw('slow', 'Luôn đọc chậm')}<label class="sw" style="flex-wrap:wrap">Giọng đọc: <select data-set="vm" id="s-vm"><option value="auto"${SP.vm() === 'auto' ? ' selected' : ''}>Tự động (khuyên dùng)</option><option value="rec"${SP.vm() === 'rec' ? ' selected' : ''}>Luôn dùng giọng thu sẵn</option><option value="dev"${SP.vm() === 'dev' ? ' selected' : ''}>Ưu tiên giọng của máy</option></select></label>${sw('unlock', 'Mở khóa tất cả chặng và bài kiểm tra')}
    ${statsHtml()}
    <div class="voice"><div><b>Giọng thu sẵn:</b> ${AU.zh.length + ' câu tiếng Trung, ' + AU.vi.length + ' câu tiếng Việt'} (${SP.rec() ? 'ưu tiên dùng' : 'dự phòng khi máy không đọc được'})</div><div><b>Máy này:</b> ${IOS ? 'iPad/iPhone' : 'máy tính hoặc Android'} · chế độ ${SP.vm() === 'auto' ? 'tự động' : SP.vm() === 'rec' ? 'luôn dùng giọng thu sẵn' : 'ưu tiên giọng của máy'}</div><div><b>Giọng tiếng Trung của máy:</b> ${zh}</div><div><b>Số giọng máy có:</b> ${SP.ok ? SP.count()[0] + ' (tiếng Trung: ' + SP.count()[1] + ')' : 'máy không hỗ trợ đọc'}</div><div><b>Lần phát gần nhất:</b> <span id="vstat">${SP.statText()}</span></div><div><b>Giọng tiếng Việt của máy:</b> ${SP.vi ? SP.vi.name : SP.tts ? 'Giọng đọc của Claude' : 'không có (bỏ qua lời hướng dẫn)'}</div>
      <button class="btn line" data-act="testvoice" style="align-self:flex-start">${ICON.speaker} Thử giọng</button>
      ${SP.zh ? '' : '<p class="mut">Cách cài giọng tiếng Trung: iPad/iPhone vào Cài đặt › Trợ năng › Nội dung được đọc › Giọng nói › Tiếng Trung. Android cài “Dịch vụ lời nói của Google” rồi tải giọng tiếng Trung. Windows vào Cài đặt › Thời gian và ngôn ngữ › Giọng nói › Thêm giọng › Tiếng Trung (Giản thể).</p>'}</div>
    <p class="mut">${Cloud.ref ? 'Tiến độ học được lưu tự động vào tài khoản Claude của bạn, mở trên máy khác vẫn còn.' : 'Tiến độ học được lưu tự động trong trình duyệt trên máy này.'} Đã học ${learnedIds().length} từ, ${totalStars()} sao.</p>
    <div class="danger">${M.reset ? '<span style="font-weight:800">Xóa toàn bộ tiến độ học?</span><button class="btn red" data-act="reset2">Xóa</button><button class="btn line" data-act="reset0">Thôi</button>'
      : '<button class="btn line" data-act="reset1">Xóa tiến độ học</button>'}</div>
    <p class="credit">Hình minh họa: Twemoji © Twitter và cộng tác viên (CC-BY 4.0). Âm thanh thu sẵn: Google Cloud Text-to-Speech; ngoài ra dùng giọng có sẵn trên máy.</p>
    <button class="btn blue" data-act="closeset">Xong</button>
  </div></div>`;
}

function toast(msg) {
  const el = $('toast'); el.innerHTML = `<div class="toast">${msg}</div>`;
  clearTimeout(toast.t); toast.t = setTimeout(() => { el.innerHTML = ''; }, 3200);
}
function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cols = ['#FFB627', '#1E6BD6', '#1F9D55', '#FF6B8A', '#7A3DC8'];
  let h = '';
  for (let i = 0; i < 70; i++) h += `<i style="left:${Math.random() * 100}%;background:${cols[i % 5]};animation-delay:${(Math.random() * 0.7).toFixed(2)}s;animation-duration:${(2 + Math.random() * 1.6).toFixed(2)}s"></i>`;
  $('fx').innerHTML = h; setTimeout(() => { $('fx').innerHTML = ''; }, 4500);
}

/* ---------------- Sự kiện ---------------- */
function openWord(id) {
  const w = WORDS[id], st = topicById(w.topic).stages[w.stage];
  const others = shuffle(st.filter(x => x.id !== id && (x.t || 'n') === 'n')).slice(0, 2);
  R = { s: 'word', t: w.topic, i: w.stage, w: id, b: null, opts: shuffle([w, ...others]).map(x => x.id) };
  markLearned(id); render(); window.scrollTo(0, 0);
  say(w.zh);
}
async function playAll(el) {
  const st = topicById(R.t).stages[R.i];
  const id = ++talkId; SP.stop(); await sleep(60);
  el.classList.add('speaking');
  for (const w of st) {
    if (id !== talkId || R.s !== 'topic') break;
    const card = app.querySelector(`[data-w="${w.id}"]`); if (card) card.classList.add('speaking');
    await SP.zhSay(w.zh); if (card) card.classList.remove('speaking');
    await sleep(350);
  }
  el.classList.remove('speaking');
}
const A = {
  home: () => go({ s: 'home' }),
  topic: d => go({ s: 'topic', t: d.t || R.t, i: d.i != null ? +d.i : curStage(d.t || R.t) }),
  stage: d => { R.i = +d.i; render(); },
  word: d => openWord(d.w),
  wnav: d => {
    const w = WORDS[R.w], st = topicById(w.topic).stages[w.stage], j = st.indexOf(w) + (+d.d);
    if (j < 0) return; if (j >= st.length) return go({ s: 'topic', t: w.topic, i: w.stage });
    openWord(st[j].id);
  },
  say: (d, el) => say(d.zh, el, !!d.slow),
  playall: (d, el) => playAll(el),
  build: d => { R.b = d.w; render(); const w = WORDS[R.w], g = gen(w, topicById(w.topic)); say(toks(g.b.f, w).map(k => k.zh).join('') + WORDS[d.w].zh); },
  quiz: d => startQuiz(d.t || R.t, d.i != null ? +d.i : R.i),
  qsay: (d, el) => { const q = Q.qs[Q.k]; say(q.type === 'S' ? sentOf(q) : WORDS[q.w].zh, el); },
  mpic: d => matchPic(d.w),
  mzh: d => matchZh(d.w),
  stok: d => pickTok(+d.i),
  pick: d => pick(d.w),
  qnext: () => nextQ(),
  quitquiz: () => { const q = Q; Q = null; talkId++; SP.stop(); q && q.mode === 'stage' ? go({ s: 'topic', t: q.t, i: q.i }) : go({ s: 'home' }); },
  again: () => startQuiz(Q.t, Q.i),
  review: () => startReview(),
  hello: (d, el) => say('你好！', el),
  settings: () => { M = { reset: 0 }; renderModal(); const f = document.querySelector('#modal input'); if (f) f.focus(); },
  closeset: () => { M = null; renderModal(); },
  noop: () => {},
  testvoice: async () => { SP.testDev = true; SP.devFails = 0; await seq([['zh', '你好！我是熊猫。'], ['vi', 'Xin chào! Mình là gấu trúc.']]); SP.testDev = false; },
  backup: () => {
    try {
      const blob = new Blob([JSON.stringify(P)], { type: 'application/json' }), u = URL.createObjectURL(blob), l = document.createElement('a');
      l.href = u; l.download = 'be-hoc-tieng-trung-tien-do-' + today() + '.json'; document.body.appendChild(l); l.click(); l.remove();
      setTimeout(() => URL.revokeObjectURL(u), 4000); toast('Đã lưu file tiến độ. Giữ file này để khôi phục khi cần.');
    } catch (e) { toast('Máy này chưa lưu được file. Thử bằng trình duyệt khác nhé.'); }
  },
  restore: () => { const f = $('imp'); if (f) f.click(); },
  reset1: () => { M.reset = 1; renderModal(); },
  reset0: () => { M.reset = 0; renderModal(); },
  reset2: () => { const set = P.set; P = fresh(); P.set = set; save(); M = null; renderModal(); go({ s: 'home' }); toast('Đã xóa tiến độ học.'); }
};
['touchend', 'click'].forEach(ev => document.addEventListener(ev, () => SP.unlock(), true));
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el || el.disabled) return;
  if (SP.ok && !SP.zh) SP.load();
  const f = A[el.dataset.act]; if (f) f(el.dataset, el);
});
document.addEventListener('change', e => {
  if (e.target.id === 'imp') {
    const f = e.target.files && e.target.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const o = JSON.parse(r.result);
        if (!o || o.v !== 1 || typeof o.w !== 'object' || typeof o.st !== 'object') throw 0;
        P = normalize(o); save(); M = null; renderModal(); go({ s: 'home' }); toast('Đã khôi phục tiến độ học.');
      } catch (er) { toast('File này không phải bản sao tiến độ của game.'); }
    };
    r.readAsText(f); e.target.value = ''; return;
  }
  const k = e.target.dataset && e.target.dataset.set; if (!k) return;
  P.set[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.value; if (k === 'vm') SP.devFails = 0; save(); render(); if (k === 'vm') renderModal();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && M) { M = null; renderModal(); }
  else if (R.s === 'word' && !M && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) A.wnav({ d: e.key === 'ArrowRight' ? 1 : -1 });
});

/* ---------------- Khởi động ---------------- */
function validRoute(r) {
  if (!r || !r.s) return false;
  if (r.s === 'home') return true;
  if (r.s === 'topic') return !!topicById(r.t) && topicById(r.t).stages[r.i] != null;
  if (r.s === 'word') return !!WORDS[r.w] && Array.isArray(r.opts);
  return false;
}
function start(d) {
  if (d && validRoute(d.r)) R = d.r;
  render();
  Cloud.init();
  (async () => { try { const c = window.claude; if (c && c.use) { const t = await c.use('tts'); if (t) { SP.tts = t; renderModal(); } } } catch (e) {} })();
}
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => ({ r: R.s === 'quiz' || R.s === 'result' ? (Q && Q.mode === 'stage' ? { s: 'topic', t: Q.t, i: Q.i } : { s: 'home' }) : R }));
if (hot && hot.ready) hot.ready(start); else start((hot && hot.data) || {});
}
