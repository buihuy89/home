/* ================= Bé Tô Màu – app ================= */
(function () {
  'use strict';
  const W = 1600, H = 1200;
  const $ = s => document.querySelector(s);
  const INKRGB = [43, 33, 64];

  const PALETTE = ['#ff4d4d', '#ff8a3d', '#ffd23f', '#b8e63b', '#38c76a', '#14b8a6', '#3ecbf5', '#3b82f6', '#7c5cff', '#c35cff',
    '#ff5cb8', '#ffa8c8', '#a0643c', '#6b3f2a', '#f5c9a0', '#e0a77a', '#ffffff', '#b9bfcc', '#6b7280', '#2b2140'];
  const TOOLS = [
    { id: 'brush', ico: '🖍️', lab: 'Bút' }, { id: 'rainbow', ico: '🌈', lab: 'Cầu vồng' },
    { id: 'glitter', ico: '✨', lab: 'Lấp lánh' }, { id: 'fill', ico: '🪣', lab: 'Đổ màu' },
    { id: 'stamp', ico: '⭐', lab: 'Tem' }, { id: 'erase', ico: '🧽', lab: 'Tẩy' },
  ];
  const STAMPS = ['⭐', '❤️', '🌸', '🦋', '🐱', '🌈', '☁️', '🍭', '🦄', '🐟'];
  const SIZES = [14, 32, 60];
  const STAMP_SIZES = [70, 110, 160];

  const state = { tool: 'brush', color: PALETTE[10], size: 1, lock: true, sound: true, stamp: '⭐', allowFinger: false };
  let penSeen = false, cur = null, busy = false, picId = null;

  /* ---------- canvases ---------- */
  const cv = $('#cv'), ln = $('#ln'), board = $('#board'), stage = $('#stage');
  cv.width = ln.width = W; cv.height = ln.height = H;
  const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const mkC = mk(), scC = mk(), bkC = mk();
  const cx = cv.getContext('2d'), lx = ln.getContext('2d');
  const mx = mkC.getContext('2d'), sx = scC.getContext('2d'), bx = bkC.getContext('2d', { willReadFrequently: true });
  [cx, sx].forEach(c => { c.lineCap = 'round'; c.lineJoin = 'round'; });

  /* ---------- sound ---------- */
  let ac = null;
  function audio() {
    if (!state.sound) return null;
    try { if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) { return null; }
    return ac;
  }
  function tone(f, at, dur, type, vol) {
    const a = audio(); if (!a) return;
    const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + at;
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.12, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
  }
  const sfx = {
    pick() { tone(660, 0, 0.12, 'triangle', 0.1); },
    fill() { tone(523, 0, 0.14, 'sine', 0.13); tone(784, 0.08, 0.2, 'sine', 0.13); },
    tool() { tone(440, 0, 0.1, 'triangle', 0.09); },
    win() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.11, 0.3, 'triangle', 0.14)); },
    oops() { tone(300, 0, 0.18, 'sine', 0.1); },
  };

  /* ---------- particles ---------- */
  const fx = $('#fx'), fxc = fx.getContext('2d');
  let parts = [], raf = 0;
  function fitFx() { const d = Math.min(2, window.devicePixelRatio || 1); fx.width = innerWidth * d; fx.height = innerHeight * d; fxc.setTransform(d, 0, 0, d, 0, 0); }
  function star5(c, x, y, r) {
    c.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; c.lineTo(x + rr * Math.cos(a), y + rr * Math.sin(a)); }
    c.closePath(); c.fill();
  }
  function burst(x, y, n) {
    const cols = [state.color, '#ffd23f', '#ff5cb8', '#3ecbf5', '#fff'];
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.283, sp = 2 + Math.random() * 5;
      parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 2, g: 0.2, t: 0, max: 36 + Math.random() * 22, s: 6 + Math.random() * 9, c: cols[i % cols.length], shape: i % 3 ? 'star' : 'dot', r: 0, vr: 0 });
    }
    run();
  }
  function confetti() {
    const cols = ['#ff4d4d', '#ffd23f', '#38c76a', '#3ecbf5', '#c35cff', '#ff5cb8', '#ff8a3d'];
    for (let i = 0; i < 160; i++) {
      parts.push({ x: Math.random() * innerWidth, y: -20 - Math.random() * innerHeight * 0.5, vx: (Math.random() - 0.5) * 3, vy: 2 + Math.random() * 4, g: 0.05, t: 0, max: 140 + Math.random() * 60, s: 8 + Math.random() * 8, c: cols[i % cols.length], shape: i % 4 ? 'rect' : 'star', r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3 });
    }
    run();
  }
  function run() { if (!raf) raf = requestAnimationFrame(loop); }
  function loop() {
    raf = 0; fxc.clearRect(0, 0, innerWidth, innerHeight);
    parts = parts.filter(p => p.t < p.max);
    for (const p of parts) {
      p.t++; p.vy += p.g; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      fxc.globalAlpha = Math.max(0, Math.min(1, (p.max - p.t) / 14)); fxc.fillStyle = p.c;
      if (p.shape === 'star') star5(fxc, p.x, p.y, p.s);
      else if (p.shape === 'dot') { fxc.beginPath(); fxc.arc(p.x, p.y, p.s * 0.45, 0, 6.283); fxc.fill(); }
      else { fxc.save(); fxc.translate(p.x, p.y); fxc.rotate(p.r); fxc.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); fxc.restore(); }
    }
    fxc.globalAlpha = 1;
    if (parts.length) raf = requestAnimationFrame(loop);
  }

  /* ---------- artwork -> line canvas + region map ---------- */
  let labels = null, bx0, by0, bx1, by1, mkId = -1, mkRect = null, stackBuf = null;
  function makeSvg(body) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600"><style>.k{fill:' + INK + '}.n{fill:none}.t{stroke-width:3.5}.b{stroke-width:7}</style><rect width="800" height="600" fill="#fff"/><g fill="#fff" stroke="' + INK + '" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">' + body + '</g></svg>';
  }
  const svgCache = {};
  const svgOf = art => svgCache[art.id] || (svgCache[art.id] = makeSvg(art.svg()));
  const svgUri = art => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgOf(art));

  async function buildLine(art) {
    const img = new Image();
    const url = URL.createObjectURL(new Blob([svgOf(art)], { type: 'image/svg+xml' }));
    await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = url; });
    const t = document.createElement('canvas'); t.width = W; t.height = H;
    const tx = t.getContext('2d'); tx.fillStyle = '#fff'; tx.fillRect(0, 0, W, H); tx.drawImage(img, 0, 0, W, H);
    URL.revokeObjectURL(url);
    const id = tx.getImageData(0, 0, W, H), d = id.data, N = W * H;
    labels = new Int32Array(N);
    for (let i = 0, j = 0; i < N; i++, j += 4) {
      const m = Math.min(d[j], d[j + 1], d[j + 2]);
      let a = Math.min(255, (255 - m) * 1.15); if (a < 10) a = 0;
      d[j] = INKRGB[0]; d[j + 1] = INKRGB[1]; d[j + 2] = INKRGB[2]; d[j + 3] = a;
      labels[i] = a >= 110 ? 0 : -1;
    }
    lx.putImageData(id, 0, 0);
    // connected regions (4-neighbour)
    if (!stackBuf) stackBuf = new Int32Array(N);
    bx0 = [0]; by0 = [0]; bx1 = [0]; by1 = [0];
    let nreg = 0;
    for (let s = 0; s < N; s++) {
      if (labels[s] !== -1) continue;
      const rid = ++nreg; let sp = 0; stackBuf[sp++] = s; labels[s] = rid;
      let x0 = W, y0 = H, x1 = 0, y1 = 0;
      while (sp) {
        const p = stackBuf[--sp], x = p % W, y = (p - x) / W;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (x > 0 && labels[p - 1] === -1) { labels[p - 1] = rid; stackBuf[sp++] = p - 1; }
        if (x < W - 1 && labels[p + 1] === -1) { labels[p + 1] = rid; stackBuf[sp++] = p + 1; }
        if (y > 0 && labels[p - W] === -1) { labels[p - W] = rid; stackBuf[sp++] = p - W; }
        if (y < H - 1 && labels[p + W] === -1) { labels[p + W] = rid; stackBuf[sp++] = p + W; }
      }
      bx0.push(x0); by0.push(y0); bx1.push(x1); by1.push(y1);
    }
    mkId = -1; mkRect = null;
  }

  function findRegion(x, y) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 0 && iy >= 0 && ix < W && iy < H) { const l = labels[iy * W + ix]; if (l > 0) return l; }
    let best = 0, bd = 1e9; const R = 20;
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
      const px = ix + dx, py = iy + dy; if (px < 0 || py < 0 || px >= W || py >= H) continue;
      const l = labels[py * W + px]; if (l > 0) { const dd = dx * dx + dy * dy; if (dd < bd) { bd = dd; best = l; } }
    }
    return best;
  }

  function ensureMask(id, grow2) {
    if (mkId === id + (grow2 ? 0.5 : 0)) return;
    const x0 = Math.max(0, bx0[id] - 3), y0 = Math.max(0, by0[id] - 3), x1 = Math.min(W - 1, bx1[id] + 3), y1 = Math.min(H - 1, by1[id] + 3);
    const w = x1 - x0 + 1, h = y1 - y0 + 1, m = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) { const row = (y0 + y) * W + x0, mr = y * w; for (let x = 0; x < w; x++) if (labels[row + x] === id) m[mr + x] = 255; }
    for (let pass = 0; pass < (grow2 ? 2 : 0); pass++) { // grow 2px into the ink line so no white gap is left under it
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x;
        if (m[i] || labels[(y0 + y) * W + x0 + x] !== 0) continue;
        if ((x > 0 && m[i - 1] === 255) || (x < w - 1 && m[i + 1] === 255) || (y > 0 && m[i - w] === 255) || (y < h - 1 && m[i + w] === 255)) m[i] = 254;
      }
      for (let i = 0; i < m.length; i++) if (m[i] === 254) m[i] = 255;
    }
    const im = mx.createImageData(w, h), d = im.data;
    for (let i = 0; i < m.length; i++) d[i * 4 + 3] = m[i];
    mx.clearRect(0, 0, W, H); mx.putImageData(im, x0, y0);
    mkId = id + (grow2 ? 0.5 : 0); mkRect = { x: x0, y: y0, w, h };
  }

  function clampRect(r) {
    const x0 = Math.max(0, Math.floor(r.x)), y0 = Math.max(0, Math.floor(r.y));
    const x1 = Math.min(W, Math.ceil(r.x + r.w)), y1 = Math.min(H, Math.ceil(r.y + r.h));
    return x1 > x0 && y1 > y0 ? { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } : null;
  }
  // draw with fn into scratch, keep only pixels inside the current region mask, then put onto the colour layer
  function maskedDraw(rect, fn) {
    const r = clampRect(rect); if (!r) return;
    sx.save(); sx.beginPath(); sx.rect(r.x, r.y, r.w, r.h); sx.clip();
    sx.clearRect(r.x, r.y, r.w, r.h); fn(sx);
    sx.globalCompositeOperation = 'destination-in'; sx.drawImage(mkC, r.x, r.y, r.w, r.h, r.x, r.y, r.w, r.h);
    sx.restore();
    cx.drawImage(scC, r.x, r.y, r.w, r.h, r.x, r.y, r.w, r.h);
  }

  /* ---------- undo / save ---------- */
  let undo = [], undoBytes = 0, touched = false, saveTimer = 0;
  function commit(rect) {
    const r = clampRect(rect); if (!r) return;
    const before = bx.getImageData(r.x, r.y, r.w, r.h);
    undo.push({ r, before, bytes: r.w * r.h * 4 }); undoBytes += r.w * r.h * 4;
    while ((undo.length > 40 || undoBytes > 110e6) && undo.length > 1) { undoBytes -= undo.shift().bytes; }
    bx.clearRect(r.x, r.y, r.w, r.h); bx.drawImage(cv, r.x, r.y, r.w, r.h, r.x, r.y, r.w, r.h);
    touched = true; syncUndo(); saveSoon();
  }
  function doUndo() {
    const e = undo.pop(); if (!e) return; undoBytes -= e.bytes;
    cx.putImageData(e.before, e.r.x, e.r.y); bx.putImageData(e.before, e.r.x, e.r.y);
    sfx.oops(); syncUndo(); saveSoon();
  }
  function syncUndo() { $('#undoBtn').disabled = !undo.length; }
  const KEY = id => 'bbm1:art:' + id, TKEY = id => 'bbm1:thumb:' + id, DKEY = id => 'bbm1:done:' + id;
  function saveSoon() { clearTimeout(saveTimer); saveTimer = setTimeout(saveNow, 700); }
  function saveNow() {
    clearTimeout(saveTimer); if (!picId) return;
    try {
      if (!touched) { localStorage.removeItem(KEY(picId)); localStorage.removeItem(TKEY(picId)); return; }
      const t = document.createElement('canvas'); t.width = 400; t.height = 300; const tc = t.getContext('2d');
      tc.fillStyle = '#fff'; tc.fillRect(0, 0, 400, 300); tc.drawImage(cv, 0, 0, 400, 300); tc.drawImage(ln, 0, 0, 400, 300);
      localStorage.setItem(TKEY(picId), t.toDataURL('image/jpeg', 0.8));
      localStorage.setItem(KEY(picId), cv.toDataURL('image/png'));
    } catch (e) { /* storage unavailable or full: fine */ }
  }
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }

  /* ---------- drawing ---------- */
  let brect = null;
  /* ---------- zoom ---------- */
  const ZMAX = 4, view = { z: 1, x: 0, y: 0, hand: false };
  function applyView() {
    view.z = Math.max(1, Math.min(ZMAX, view.z));
    const mxp = Math.max(0, (board.offsetWidth * view.z - stage.clientWidth) / 2), myp = Math.max(0, (board.offsetHeight * view.z - stage.clientHeight) / 2);
    view.x = Math.max(-mxp, Math.min(mxp, view.x)); view.y = Math.max(-myp, Math.min(myp, view.y));
    const zoomed = view.z > 1.001;
    if (!zoomed) view.hand = false;
    board.style.transform = zoomed ? 'translate(' + view.x + 'px,' + view.y + 'px) scale(' + view.z + ')' : '';
    stage.classList.toggle('zoomed', zoomed); stage.classList.toggle('hand', view.hand);
    $('#zinBtn').disabled = view.z >= ZMAX - 0.001; $('#zoutBtn').disabled = !zoomed;
    $('#handBtn').hidden = $('#fitBtn').hidden = !zoomed;
    $('#handBtn').classList.toggle('on', view.hand);
    brect = null;
  }
  // position of a pointer relative to the middle of the stage
  function sp(e) { const r = stage.getBoundingClientRect(); return { x: e.clientX - r.left - r.width / 2, y: e.clientY - r.top - r.height / 2 }; }
  // zoom to z so that the picture point that was under "from" ends up under "to"
  function zoomTo(z, from, to, base) {
    const b = base || view; z = Math.max(1, Math.min(ZMAX, z));
    const x = to.x - (from.x - b.x) / b.z * z, y = to.y - (from.y - b.y) / b.z * z;
    view.z = z; view.x = x; view.y = y; applyView();
  }
  function zoomStep(f) { let z = view.z * f; if (z < 1.05) z = 1; const o = { x: 0, y: 0 }; zoomTo(z, o, o); sfx.tool(); }
  function resetView() { view.z = 1; view.x = view.y = 0; view.hand = false; applyView(); }

  function pt(e) { const r = brect || (brect = board.getBoundingClientRect()); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; }
  function widthFor(e) {
    const base = SIZES[state.size] * (state.tool === 'erase' ? 1.5 : 1) / view.z; // zoomed in = finer line on the picture
    if (e.pointerType === 'pen') { const p = e.pressure > 0 ? e.pressure : 0.5; return base * (0.45 + 1.0 * p); }
    return base;
  }
  function glit(c, x, y, r) {
    const cols = ['#ffffff', '#fff3a6', '#ffe066', '#ffc2ec', '#bfefff'];
    c.fillStyle = cols[(Math.random() * cols.length) | 0]; c.beginPath();
    for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + i * Math.PI / 4, rr = i % 2 ? r * 0.28 : r; c.lineTo(x + rr * Math.cos(a), y + rr * Math.sin(a)); }
    c.closePath(); c.fill();
  }
  function colorNow() { return state.tool === 'rainbow' ? 'hsl(' + ((cur.dist * 0.5) % 360) + ',95%,58%)' : state.color; }
  function paintCurve(c, m0, p, m1, w, col, tool) {
    c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(m0.x, m0.y); c.quadraticCurveTo(p.x, p.y, m1.x, m1.y); c.stroke();
    if (tool === 'glitter') {
      const len = Math.hypot(m1.x - m0.x, m1.y - m0.y), n = Math.floor(len / (w * 0.9) + Math.random());
      for (let i = 0; i < n; i++) { const t = Math.random(); glit(c, m0.x + (m1.x - m0.x) * t + (Math.random() - 0.5) * w * 1.7, m0.y + (m1.y - m0.y) * t + (Math.random() - 0.5) * w * 1.7, 5 + w * 0.22 + Math.random() * 7); }
    }
  }
  function paintDot(c, p, w, col, tool) {
    c.fillStyle = col; c.beginPath(); c.arc(p.x, p.y, w / 2, 0, 6.283); c.fill();
    if (tool === 'glitter') for (let i = 0; i < 3; i++) glit(c, p.x + (Math.random() - 0.5) * w * 1.6, p.y + (Math.random() - 0.5) * w * 1.6, 6 + Math.random() * 8);
  }
  function grow(r) { if (!cur.dirty) cur.dirty = { x0: r.x, y0: r.y, x1: r.x + r.w, y1: r.y + r.h }; else { const d = cur.dirty; d.x0 = Math.min(d.x0, r.x); d.y0 = Math.min(d.y0, r.y); d.x1 = Math.max(d.x1, r.x + r.w); d.y1 = Math.max(d.y1, r.y + r.h); } }
  function drawWith(rect, fn) {
    grow(rect);
    if (cur.lock) maskedDraw(rect, fn);
    else if (state.tool === 'erase') { cx.save(); cx.globalCompositeOperation = 'destination-out'; fn(cx); cx.restore(); }
    else fn(cx);
  }
  function dot(p, w) {
    const col = colorNow(), tool = state.tool, pad = w + 24;
    drawWith({ x: p.x - pad, y: p.y - pad, w: pad * 2, h: pad * 2 }, c => paintDot(c, p, w, col, tool));
  }
  function drawSegs(list) {
    const tool = state.tool; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const s of list) {
      const pad = s.w + 24;
      x0 = Math.min(x0, s.m0.x, s.p.x, s.m1.x) - pad; y0 = Math.min(y0, s.m0.y, s.p.y, s.m1.y) - pad;
      x1 = Math.max(x1, s.m0.x, s.p.x, s.m1.x) + pad; y1 = Math.max(y1, s.m0.y, s.p.y, s.m1.y) + pad;
    }
    drawWith({ x: x0, y: y0, w: x1 - x0, h: y1 - y0 }, c => { for (const s of list) paintCurve(c, s.m0, s.p, s.m1, s.w, s.col, tool); });
  }
  function stampAt(p) {
    const s = STAMP_SIZES[state.size] / view.z, rot = (Math.random() - 0.5) * 0.5;
    cx.save(); cx.translate(p.x, p.y); cx.rotate(rot); cx.font = s + 'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
    cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(state.stamp, 0, 0); cx.restore();
    grow({ x: p.x - s, y: p.y - s, w: s * 2, h: s * 2 });
    tone(700 + Math.random() * 400, 0, 0.1, 'triangle', 0.08);
  }
  function doFill(p, e) {
    const id = findRegion(p.x, p.y); if (!id) return;
    ensureMask(id, true); const r = mkRect;
    cx.save(); cx.globalCompositeOperation = 'destination-out'; cx.drawImage(mkC, r.x, r.y, r.w, r.h, r.x, r.y, r.w, r.h); cx.restore();
    maskedDraw(r, c => { c.fillStyle = state.color; c.fillRect(r.x, r.y, r.w, r.h); });
    commit(r); burst(e.clientX, e.clientY, 16); sfx.fill();
  }

  /* ---------- pointers: one draws, two fingers zoom + move ---------- */
  const touches = new Map();
  let pinch = null, pan = null;
  function startPinch() {
    const [a, b] = [...touches.keys()];
    const p = touches.get(a), q = touches.get(b);
    pinch = { a, b, d: Math.max(20, Math.hypot(p.x - q.x, p.y - q.y)), m: { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }, base: { z: view.z, x: view.x, y: view.y }, moved: false };
    pan = null;
  }
  function movePinch() {
    const p = touches.get(pinch.a), q = touches.get(pinch.b); if (!p || !q) return;
    const d = Math.hypot(p.x - q.x, p.y - q.y), m = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 };
    if (!pinch.moved && Math.abs(d - pinch.d) < 12 && Math.hypot(m.x - pinch.m.x, m.y - pinch.m.y) < 12) return; // resting hand
    pinch.moved = true;
    zoomTo(pinch.base.z * d / pinch.d, pinch.m, m, pinch.base);
  }
  // throw away a stroke that turned out to be the first finger of a pinch
  function cancelStroke() {
    const s = cur; cur = null;
    if (!s || !s.dirty) return;
    const r = clampRect({ x: s.dirty.x0, y: s.dirty.y0, w: s.dirty.x1 - s.dirty.x0, h: s.dirty.y1 - s.dirty.y0 });
    if (!r) return;
    cx.clearRect(r.x, r.y, r.w, r.h); cx.drawImage(bkC, r.x, r.y, r.w, r.h, r.x, r.y, r.w, r.h);
  }

  stage.addEventListener('contextmenu', e => e.preventDefault());
  stage.addEventListener('pointerdown', e => {
    if (busy || e.target.closest('#zoom')) return;
    if (e.pointerType === 'pen') {
      if (!penSeen) { penSeen = true; $('#fingerBtn').hidden = false; }
      pinch = null; // the pen wins over whatever the resting hand was doing
      if (pan && pan.id !== e.pointerId) pan = null;
    }
    if (e.pointerType === 'touch') {
      if (cur && cur.pen) return; // palm resting while the pen draws
      touches.set(e.pointerId, sp(e));
      if (touches.size >= 2) {
        e.preventDefault();
        if (cur && !cur.done && cur.dist > 60) return; // already drawing: ignore the extra finger
        cancelStroke();
        if (!pinch) startPinch();
        return;
      }
    }
    if (cur) return;
    e.preventDefault();
    try { stage.setPointerCapture(e.pointerId); } catch (_) { }
    if (view.hand) { pan = { id: e.pointerId, from: sp(e), base: { z: view.z, x: view.x, y: view.y } }; return; }
    if (!board.contains(e.target)) return;
    if (e.pointerType === 'touch' && penSeen && !state.allowFinger) return; // palm rejection
    audio(); brect = board.getBoundingClientRect();
    const p = pt(e);
    cur = { id: e.pointerId, pen: e.pointerType === 'pen', p, m: p, w: widthFor(e), dist: 0, lock: false, dirty: null, lastStamp: p, tap: null };
    if (state.tool === 'fill' || state.tool === 'stamp') {
      // a finger may turn into a pinch, so fill / stamp when it lifts; pen and mouse act at once
      if (e.pointerType === 'touch') cur.tap = { p, clientX: e.clientX, clientY: e.clientY };
      else if (state.tool === 'fill') { doFill(p, e); cur.done = true; }
      else stampAt(p);
      return;
    }
    if (state.lock && state.tool !== 'erase') {
      const id = findRegion(p.x, p.y);
      if (id) { ensureMask(id); cur.lock = true; }
    }
    dot(p, cur.w);
  });
  stage.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch' && touches.has(e.pointerId)) touches.set(e.pointerId, sp(e));
    if (pinch) { if (e.pointerId === pinch.a || e.pointerId === pinch.b) movePinch(); return; }
    if (pan) { if (e.pointerId === pan.id) zoomTo(pan.base.z, pan.from, sp(e), pan.base); return; }
    if (!cur || cur.done || e.pointerId !== cur.id) return;
    const evs = (e.getCoalescedEvents && e.getCoalescedEvents()) || [];
    const list = [];
    for (const ev of (evs.length ? evs : [e])) {
      const p = pt(ev);
      if (state.tool === 'fill') continue;
      if (state.tool === 'stamp') {
        if (Math.hypot(p.x - cur.lastStamp.x, p.y - cur.lastStamp.y) > STAMP_SIZES[state.size] * 0.9 / view.z) {
          if (cur.tap) { stampAt(cur.tap.p); cur.tap = null; }
          cur.dist += Math.hypot(p.x - cur.lastStamp.x, p.y - cur.lastStamp.y);
          stampAt(p); cur.lastStamp = p;
        }
        continue;
      }
      cur.w = cur.w * 0.6 + widthFor(ev) * 0.4;
      const m1 = { x: (cur.p.x + p.x) / 2, y: (cur.p.y + p.y) / 2 };
      cur.dist += Math.hypot(p.x - cur.p.x, p.y - cur.p.y);
      list.push({ m0: cur.m, p: cur.p, m1, w: cur.w, col: colorNow() });
      cur.m = m1; cur.p = p;
    }
    if (list.length) drawSegs(list);
  });
  function endStroke(e) {
    touches.delete(e.pointerId);
    if (pinch && (e.pointerId === pinch.a || e.pointerId === pinch.b)) pinch = null;
    if (pan && e.pointerId === pan.id) pan = null;
    if (!cur || e.pointerId !== cur.id) return;
    const s = cur; cur = null;
    if (s.done) return;
    if (s.tap) {
      if (e.type === 'pointercancel') return;
      if (state.tool === 'fill') { doFill(s.tap.p, s.tap); return; }
      cur = s; stampAt(s.tap.p); cur = null;
    }
    if (state.tool !== 'stamp' && s.dirty) { cur = s; drawSegs([{ m0: s.m, p: s.p, m1: s.p, w: s.w, col: colorNow() }]); cur = null; }
    if (s.dirty) commit({ x: s.dirty.x0, y: s.dirty.y0, w: s.dirty.x1 - s.dirty.x0, h: s.dirty.y1 - s.dirty.y0 });
  }
  stage.addEventListener('pointerup', endStroke);
  stage.addEventListener('pointercancel', endStroke);
  stage.addEventListener('wheel', e => {
    e.preventDefault(); if (busy || cur) return;
    const m = sp(e);
    if (e.ctrlKey) zoomTo(view.z * Math.exp(-e.deltaY * 0.01), m, m);
    else { view.x -= e.deltaX; view.y -= e.deltaY; applyView(); }
  }, { passive: false });
  document.addEventListener('gesturestart', e => e.preventDefault());

  /* ---------- UI ---------- */
  function buildUI() {
    const tools = $('#tools');
    TOOLS.forEach(t => {
      const b = document.createElement('button'); b.className = 'tool'; b.dataset.tool = t.id; b.setAttribute('aria-label', t.lab);
      b.innerHTML = t.ico + '<small>' + t.lab + '</small>';
      b.onclick = () => { state.tool = t.id; view.hand = false; applyView(); sfx.tool(); syncUI(); };
      tools.appendChild(b);
    });
    const lock = document.createElement('button'); lock.className = 'tool wide'; lock.id = 'lockBtn'; lock.setAttribute('aria-label', 'Tô trong nét');
    lock.onclick = () => { state.lock = !state.lock; sfx.tool(); syncUI(); };
    tools.appendChild(lock);
    const colors = $('#colors');
    PALETTE.forEach(c => {
      const b = document.createElement('button'); b.className = 'sw'; b.style.background = c; b.dataset.c = c; b.setAttribute('aria-label', 'màu ' + c);
      b.onclick = () => { state.color = c; view.hand = false; applyView(); if (state.tool === 'erase') state.tool = 'brush'; sfx.pick(); syncUI(); };
      colors.appendChild(b);
    });
    const sizes = $('#sizes');
    [14, 24, 36].forEach((d, i) => {
      const b = document.createElement('button'); b.className = 'sz'; b.dataset.i = i; b.setAttribute('aria-label', 'cỡ ' + (i + 1));
      b.innerHTML = '<i style="width:' + d + 'px;height:' + d + 'px"></i>';
      b.onclick = () => { state.size = i; sfx.tool(); syncUI(); };
      sizes.appendChild(b);
    });
    const st = $('#stamps');
    STAMPS.forEach(s => {
      const b = document.createElement('button'); b.className = 'st'; b.textContent = s; b.dataset.s = s;
      b.onclick = () => { state.stamp = s; sfx.pick(); syncUI(); };
      st.appendChild(b);
    });
    $('#zinBtn').onclick = () => zoomStep(1.5);
    $('#zoutBtn').onclick = () => zoomStep(1 / 1.5);
    $('#handBtn').onclick = () => { view.hand = !view.hand; sfx.tool(); applyView(); };
    $('#fitBtn').onclick = () => { sfx.tool(); resetView(); };
    $('#undoBtn').onclick = doUndo;
    $('#clearBtn').onclick = () => modal('🗑️', 'Xóa hết tranh?', 'Bé muốn tô lại từ đầu phải không?', [['Thôi', ''], ['Xóa hết', 'pri', clearAll]]);
    $('#doneBtn').onclick = finish;
    $('#homeBtn').onclick = goHome;
    { const hm = $('#home'); hm.addEventListener('scroll', () => hm.classList.toggle('scrolled', hm.scrollTop > 60), { passive: true }); }
    $('#soundBtn').onclick = () => { state.sound = !state.sound; syncUI(); if (state.sound) sfx.pick(); };
    $('#fingerBtn').onclick = () => { state.allowFinger = !state.allowFinger; syncUI(); };
  }
  function syncUI() {
    document.querySelectorAll('.tool[data-tool]').forEach(b => b.classList.toggle('on', b.dataset.tool === state.tool));
    const lk = $('#lockBtn'); lk.classList.toggle('on', state.lock); lk.innerHTML = (state.lock ? '🔒' : '🔓') + '<small>' + (state.lock ? 'Trong nét' : 'Tô tự do') + '</small>';
    document.querySelectorAll('.sw').forEach(b => b.classList.toggle('on', b.dataset.c === state.color));
    document.querySelectorAll('.sz').forEach(b => b.classList.toggle('on', +b.dataset.i === state.size));
    document.querySelectorAll('.st').forEach(b => b.classList.toggle('on', b.dataset.s === state.stamp));
    $('#stamps').hidden = state.tool !== 'stamp';
    $('#soundBtn').textContent = state.sound ? '🔊' : '🔇';
    $('#fingerBtn').textContent = state.allowFinger ? '👆 Cả ngón tay' : '✏️ Chỉ bút';
    fitBoard();
  }
  function fitBoard() {
    const aw = stage.clientWidth - 6, ah = stage.clientHeight - 10; if (aw <= 0 || ah <= 0) return;
    const w = Math.min(aw, ah * 4 / 3); board.style.width = Math.floor(w) + 'px'; board.style.height = Math.floor(w * 3 / 4) + 'px';
    applyView();
  }
  new ResizeObserver(fitBoard).observe(stage);
  addEventListener('resize', () => { fitBoard(); fitFx(); });

  function modal(ico, title, text, buttons) {
    const m = $('#modal'); m.innerHTML = '';
    const box = document.createElement('div'); box.className = 'box';
    box.innerHTML = '<div class="big">' + ico + '</div><h3>' + title + '</h3><p>' + text + '</p>';
    const row = document.createElement('div'); row.className = 'row';
    buttons.forEach(([label, cls, fn]) => { const b = document.createElement('button'); b.className = 'pb ' + cls; b.textContent = label; b.onclick = () => { m.hidden = true; if (fn) fn(); }; row.appendChild(b); });
    box.appendChild(row); m.appendChild(box); m.hidden = false;
  }
  function clearAll() {
    cx.clearRect(0, 0, W, H); commit({ x: 0, y: 0, w: W, h: H }); touched = false; saveSoon(); sfx.oops();
  }
  function finish() {
    saveNow(); try { localStorage.setItem(DKEY(picId), '1'); } catch (e) { }
    confetti(); sfx.win();
    modal('🎉', 'Giỏi quá!', 'Bé tô đẹp lắm luôn!', [['Tô tiếp', ''], ['Chọn tranh khác', 'pri', goHome]]);
  }

  /* ---------- screens ---------- */
  const COLORS = ['#ffd1ec', '#d4e4ff', '#d3f7e4', '#ffe9b8', '#e6d8ff', '#ffd9c7'];
  function buildHome() {
    const g = $('#grid'); g.innerHTML = '';
    ART.forEach((a, i) => {
      const b = document.createElement('button'); b.className = 'card'; b.style.setProperty('--c', COLORS[i % COLORS.length]);
      const saved = lsGet(TKEY(a.id)), done = lsGet(DKEY(a.id));
      b.innerHTML = '<div class="th"><img alt="" src="' + (saved || svgUri(a)) + '"></div><b>' + a.emoji + ' ' + a.name + '</b>' + (done ? '<span class="badge">⭐</span>' : '');
      b.onclick = () => { audio(); sfx.tool(); openPicture(a); };
      g.appendChild(b);
    });
    const r = document.createElement('button'); r.className = 'card'; r.style.setProperty('--c', '#ffe9b8');
    r.innerHTML = '<div class="th" style="display:grid;place-items:center;font-size:88px">🎲</div><b>Bất ngờ!</b>';
    r.onclick = () => { audio(); sfx.tool(); openPicture(ART[(Math.random() * ART.length) | 0]); };
    g.appendChild(r);
  }
  function goHome() {
    saveNow(); picId = null; $('#studio').hidden = true; $('#home').hidden = false; buildHome();
  }
  async function openPicture(art) {
    busy = true; picId = art.id; cur = null; pinch = pan = null; touches.clear(); resetView();
    $('#home').hidden = true; $('#studio').hidden = false; $('#loading').hidden = false;
    $('#title').textContent = art.emoji + ' ' + art.name;
    syncUI(); fitBoard();
    await new Promise(r => setTimeout(r, 30));
    cx.clearRect(0, 0, W, H); bx.clearRect(0, 0, W, H); undo = []; undoBytes = 0; touched = false; syncUI(); syncUndo();
    try { await buildLine(art); } catch (e) { console.error(e); }
    const saved = lsGet(KEY(art.id));
    if (saved) {
      await new Promise(res => { const im = new Image(); im.onload = () => { cx.drawImage(im, 0, 0); bx.drawImage(im, 0, 0); touched = true; res(); }; im.onerror = res; im.src = saved; });
    }
    $('#loading').hidden = true; busy = false;
  }

  buildUI(); syncUI(); fitFx(); buildHome();
  document.addEventListener('visibilitychange', () => { if (document.hidden) saveNow(); });
  window.__bbm = { openPicture, ART, state };
})();
