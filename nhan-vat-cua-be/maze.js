/* Nhân vật của bé – sinh mê cung (chỉ có logic, không đụng tới giao diện nên chạy được cả trong trình duyệt lẫn Node để kiểm thử).

   Mê cung là lưới c × r ô. Mỗi ô có 4 bit tường: 1 = trên, 2 = phải, 4 = dưới, 8 = trái (bit bật = có tường).
   Ngoài tường, mê cung có thể có:
   - cửa màu (doors) nằm trên đường đi chính từ chỗ xuất phát tới quà; chìa khoá cùng màu (keys) luôn nằm ở khu vực bé tới được trước cửa đó;
   - sao (stars) cần nhặt đủ trước khi lấy quà;
   - cổng xoáy (portals): nằm ở ngõ cụt; đi vào một cổng thì bay sang cổng kia (luôn cùng khu vực nên không bao giờ nhảy qua cửa, và không chặn hành lang nào).
   Mê cung hoàn hảo (không có vòng) mỗi ô chỉ có một đường tới, nên cửa luôn chặn được đường tới quà. */
(function (root) {
'use strict';
const N = 1, E = 2, S = 4, W = 8;
const DIRS = [[0, -1, N, S], [1, 0, E, W], [0, 1, S, N], [-1, 0, W, E]]; // dx, dy, bit đi, bit ngược lại

function rng(seed) { // mulberry32: kiểm thử lặp lại được
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/* Growing tree: twist cao (≈0,9) cho hành lang dài ít rẽ nhánh; twist thấp (≈0,4) cho nhiều ngã rẽ và ngõ cụt, khó hơn. */
function carve(c, r, twist, rnd) {
  const g = Array.from({ length: r }, () => Array(c).fill(15));
  const seen = Array.from({ length: r }, () => Array(c).fill(false));
  const sx = Math.floor(rnd() * c), sy = Math.floor(rnd() * r);
  const list = [[sx, sy]];
  seen[sy][sx] = true;
  while (list.length) {
    const i = rnd() < twist ? list.length - 1 : Math.floor(rnd() * list.length);
    const [x, y] = list[i];
    const nb = DIRS.filter(([dx, dy]) => { const nx = x + dx, ny = y + dy; return nx >= 0 && ny >= 0 && nx < c && ny < r && !seen[ny][nx]; });
    if (!nb.length) { list[i] = list[list.length - 1]; list.pop(); continue; }
    const [dx, dy, b, ob] = nb[Math.floor(rnd() * nb.length)];
    g[y][x] &= ~b; g[y + dy][x + dx] &= ~ob; seen[y + dy][x + dx] = true;
    list.push([x + dx, y + dy]);
  }
  return g;
}

function openLoops(g, c, r, p, rnd) { // mở thêm một phần tường: tạo vòng, dễ hơn
  if (p <= 0) return;
  for (let y = 0; y < r; y++) for (let x = 0; x < c; x++) {
    if (x < c - 1 && (g[y][x] & E) && rnd() < p) { g[y][x] &= ~E; g[y][x + 1] &= ~W; }
    if (y < r - 1 && (g[y][x] & S) && rnd() < p) { g[y][x] &= ~S; g[y + 1][x] &= ~N; }
  }
}

const wallCount = b => (b & 1) + ((b >> 1) & 1) + ((b >> 2) & 1) + ((b >> 3) & 1);
const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* BFS theo đường đi mở (bỏ qua cửa). Trả về khoảng cách và ô cha. */
function bfs(g, c, r, from) {
  const dist = new Array(c * r).fill(-1), par = new Array(c * r).fill(-1), q = [from];
  dist[from] = 0;
  for (let h = 0; h < q.length; h++) {
    const id = q[h], x = id % c, y = (id - x) / c;
    for (const [dx, dy, b] of DIRS) {
      if (g[y][x] & b) continue;
      const nx = x + dx, ny = y + dy, n = ny * c + nx;
      if (dist[n] < 0) { dist[n] = dist[id] + 1; par[n] = id; q.push(n); }
    }
  }
  return { dist, par };
}

const farthest = (dist, rnd) => {
  let best = -1, list = [];
  dist.forEach((d, i) => { if (d > best) { best = d; list = [i]; } else if (d === best) list.push(i); });
  return list[Math.floor(rnd() * list.length)];
};

/* cfg: { c, r, twist, loops, stars, doors, portals, best } – best = sinh nhiều lần, giữ mê cung có đường đi dài nhất (khó nhất). */
function make(cfg, rnd = Math.random) {
  let top = null;
  for (let i = 0; i < (cfg.best || 1); i++) { const m = makeOne(cfg, rnd); if (!top || m.shortest > top.shortest) top = m; }
  return top;
}

function makeOne(cfg, rnd) {
  const { c, r } = cfg, wantDoors = cfg.doors || 0, starsN = cfg.stars || 0, portalsN = cfg.portals || 0;
  const g = carve(c, r, cfg.twist == null ? .6 : cfg.twist, rnd);
  if (!wantDoors) openLoops(g, c, r, cfg.loops || 0, rnd); // có cửa thì phải là mê cung hoàn hảo
  const xy = id => [id % c, Math.floor(id / c)], id = (x, y) => y * c + x;

  // Xuất phát và quà ở hai đầu xa nhất của mê cung.
  const A = farthest(bfs(g, c, r, Math.floor(rnd() * c * r)).dist, rnd);
  const fromA = bfs(g, c, r, A);
  const B = farthest(fromA.dist, rnd);
  const path = []; // từ A tới B
  for (let p = B; p >= 0; p = fromA.par[p]) path.unshift(p);
  const start = xy(A), goal = xy(B);
  const taken = new Set([A, B]);
  const onPath = new Set(path);

  // Cửa: đặt đều dọc đường đi chính, mỗi cửa một màu (mê cung quá nhỏ thì bớt cửa cho vừa).
  const doorsN = Math.min(wantDoors, Math.max(0, Math.floor((path.length - 4) / 3)));
  const colors = shuffle([0, 1, 2, 3], rnd).slice(0, doorsN), doors = [], cut = [];
  if (doorsN) {
    const len = path.length - 1;
    for (let i = 0; i < doorsN; i++) {
      let k = Math.round(len * (i + 1) / (doorsN + 1)) + Math.round((rnd() - .5) * len * .08);
      k = Math.max(2, Math.min(len - 2, k));
      if (cut.length && k <= cut[cut.length - 1]) k = cut[cut.length - 1] + 1;
      cut.push(k);
    }
    cut.forEach((k, i) => {
      const [x, y] = xy(path[k]), [x2, y2] = xy(path[k + 1]);
      const d = DIRS.find(([dx, dy]) => x + dx === x2 && y + dy === y2);
      doors.push({ x, y, x2, y2, bit: d[2], id: colors[i] });
    });
  }
  const isDoor = (x, y, bit) => doors.some(d => (d.x === x && d.y === y && d.bit === bit) || (d.x2 === x && d.y2 === y && d.bit === DIRS.find(q => q[2] === d.bit)[3]));

  // lvl[ô] = số cửa phải đi qua để tới ô đó từ chỗ xuất phát.
  const lvl = new Array(c * r).fill(-1), q = [A];
  lvl[A] = 0;
  for (let h = 0; h < q.length; h++) {
    const cur = q[h], [x, y] = xy(cur);
    for (const [dx, dy, b] of DIRS) {
      if (g[y][x] & b) continue;
      const n = id(x + dx, y + dy);
      if (lvl[n] < 0) { lvl[n] = lvl[cur] + (isDoor(x, y, b) ? 1 : 0); q.push(n); }
    }
  }
  const deadEnd = i => { const [x, y] = xy(i); return wallCount(g[y][x]) === 3; };
  const pickTop = (arr, rnd2) => arr[Math.floor(rnd2() * Math.min(3, arr.length))];

  // Chìa khoá: nằm ở ngõ cụt trong khu vực ngay trước cửa của nó, xa chỗ vào khu vực đó.
  const keys = [];
  doors.forEach((d, i) => {
    const entry = i === 0 ? A : id(doors[i - 1].x2, doors[i - 1].y2), dist = bfs(g, c, r, entry).dist;
    const region = [];
    for (let k = 0; k < c * r; k++) if (lvl[k] === i && !taken.has(k)) region.push(k);
    let pool = region.filter(k => deadEnd(k) && !onPath.has(k));
    if (!pool.length) pool = region.filter(k => !onPath.has(k));
    if (!pool.length) pool = region;
    pool.sort((a, b) => dist[b] - dist[a]);
    const k = pickTop(pool, rnd);
    taken.add(k);
    const [x, y] = xy(k);
    keys.push({ x, y, id: d.id });
  });

  // Sao: rải xa nhau, ưu tiên ngõ cụt.
  const stars = [];
  if (starsN) {
    const all = [];
    for (let k = 0; k < c * r; k++) if (!taken.has(k)) all.push(k);
    shuffle(all, rnd);
    const ends = all.filter(deadEnd), rest = all.filter(k => !deadEnd(k)), pool = ends.concat(rest);
    const chosen = [];
    while (chosen.length < Math.min(starsN, pool.length)) {
      let bestK = -1, bestD = -1;
      const lim = Math.min(pool.length, ends.length >= starsN ? ends.length : pool.length);
      for (let i = 0; i < lim; i++) {
        const k = pool[i];
        if (chosen.includes(k)) continue;
        const [x, y] = xy(k);
        let md = 1e9;
        for (const o of chosen.concat([A, B])) { const [ox, oy] = xy(o); md = Math.min(md, Math.abs(ox - x) + Math.abs(oy - y)); }
        if (md > bestD) { bestD = md; bestK = k; }
      }
      if (bestK < 0) break;
      chosen.push(bestK);
    }
    chosen.forEach(k => { taken.add(k); const [x, y] = xy(k); stars.push({ x, y }); });
  }

  // Cổng xoáy: hai đầu cùng khu vực, cách xa nhau trong mê cung và trên màn hình.
  const portals = [];
  for (let p = 0; p < portalsN; p++) {
    for (let tries = 0; tries < 300; tries++) {
      const a = Math.floor(rnd() * c * r);
      if (taken.has(a) || !deadEnd(a)) continue;
      const da = bfs(g, c, r, a).dist, [ax, ay] = xy(a);
      let maxD = 0;
      for (let k = 0; k < c * r; k++) if (lvl[k] === lvl[a]) maxD = Math.max(maxD, da[k]);
      const cand = [];
      for (let k = 0; k < c * r; k++) {
        if (taken.has(k) || !deadEnd(k) || lvl[k] !== lvl[a] || da[k] < maxD * .5) continue;
        const [bx, by] = xy(k);
        if (Math.abs(bx - ax) + Math.abs(by - ay) >= (c + r) * .3) cand.push(k);
      }
      if (!cand.length) continue;
      const b = cand[Math.floor(rnd() * cand.length)], [bx, by] = xy(b);
      taken.add(a); taken.add(b);
      portals.push({ a: [ax, ay], b: [bx, by], id: p });
      break;
    }
  }
  return { c, r, g, start, goal, doors, keys, stars, portals, shortest: path.length - 1 };
}

/* Đường ngắn nhất từ `from` tới ô gần nhất thoả isTarget, theo trạng thái hiện tại: cửa chỉ đi qua được khi đã mở hoặc đang có chìa.
   opts: { keys: Set id chìa đang giữ, opened: Set id cửa đã mở, portals: có tính đường tắt qua cổng xoáy, only: Set id ô được phép đi }.
   Trả về mảng [x, y] (không gồm ô xuất phát) hoặc null. */
function path(m, from, isTarget, opts = {}) {
  const { c, r, g } = m, keys = opts.keys || new Set(), opened = opts.opened || new Set(), only = opts.only;
  const start = from[1] * c + from[0], prev = new Map([[start, -1]]), q = [start];
  const doorAt = (x, y, bit) => m.doors.find(d => (d.x === x && d.y === y && d.bit === bit) || (d.x2 === x && d.y2 === y && DIRS.find(z => z[2] === d.bit)[3] === bit));
  const link = new Map();
  if (opts.portals) m.portals.forEach(p => { link.set(p.a[1] * c + p.a[0], p.b[1] * c + p.b[0]); link.set(p.b[1] * c + p.b[0], p.a[1] * c + p.a[0]); });
  let hit = -1;
  for (let h = 0; h < q.length && hit < 0; h++) {
    const cur = q[h], x = cur % c, y = (cur - x) / c;
    if (cur !== start && isTarget(x, y)) { hit = cur; break; }
    const next = [];
    for (const [dx, dy, b] of DIRS) {
      if (g[y][x] & b) continue;
      const d = doorAt(x, y, b);
      if (d && !opened.has(d.id) && !keys.has(d.id)) continue;
      next.push((y + dy) * c + x + dx);
    }
    if (cur !== start && link.has(cur)) next.push(link.get(cur));
    for (const n of next) if (!prev.has(n) && (!only || only.has(n))) { prev.set(n, cur); q.push(n); }
  }
  if (hit < 0) return null;
  const out = [];
  for (let p = hit; p !== start; p = prev.get(p)) out.unshift([p % c, Math.floor(p / c)]);
  return out;
}

/* Kiểm tra độc lập một mê cung: giải được, mọi sao/chìa khoá tới được, chìa luôn có trước cửa. Trả về chuỗi lỗi hoặc null. */
function check(m) {
  const { c, r, g } = m;
  for (let y = 0; y < r; y++) for (let x = 0; x < c; x++) for (const [dx, dy, b, ob] of DIRS) {
    const nx = x + dx, ny = y + dy;
    if (nx < 0 || ny < 0 || nx >= c || ny >= r) { if (!(g[y][x] & b)) return 'tường ngoài bị hở'; continue; }
    if (!!(g[y][x] & b) !== !!(g[ny][nx] & ob)) return 'tường hai phía không khớp';
  }
  const doorAt = (x, y, bit) => m.doors.find(d => (d.x === x && d.y === y && d.bit === bit) || (d.x2 === x && d.y2 === y && DIRS.find(z => z[2] === d.bit)[3] === bit));
  // Trạng thái = (ô, chìa đang giữ, cửa đã mở) – mô phỏng đúng luật của game.
  const nd = m.doors.length, idx = new Map(m.doors.map((d, i) => [d.id, i]));
  const keyAt = new Map(m.keys.map(k => [k.y * c + k.x, k.id]));
  const links = new Map();
  m.portals.forEach(p => { links.set(p.a[1] * c + p.a[0], p.b[1] * c + p.b[0]); links.set(p.b[1] * c + p.b[0], p.a[1] * c + p.a[0]); });
  const sKey = (cell, have, open) => cell + ':' + have + ':' + open, seen = new Set(), reachCells = new Set();
  const s0 = m.start[1] * c + m.start[0];
  const q = [[s0, 0, 0, 0]];
  seen.add(sKey(s0, 0, 0));
  let goalSteps = -1;
  const pushS = (cell, have, open, d) => { const k = sKey(cell, have, open); if (!seen.has(k)) { seen.add(k); q.push([cell, have, open, d]); } };
  for (let h = 0; h < q.length; h++) {
    let [cell, have, open, d] = q[h];
    const x = cell % c, y = (cell - x) / c;
    reachCells.add(cell);
    if (keyAt.has(cell)) have |= 1 << idx.get(keyAt.get(cell));
    if (x === m.goal[0] && y === m.goal[1] && goalSteps < 0) goalSteps = d;
    if (links.has(cell)) { pushS(links.get(cell), have, open, d + 1); }
    for (const [dx, dy, b] of DIRS) {
      if (g[y][x] & b) continue;
      let have2 = have, open2 = open;
      const dr = doorAt(x, y, b);
      if (dr) { const bit = 1 << idx.get(dr.id); if (!(open & bit)) { if (!(have & bit)) continue; have2 &= ~bit; open2 |= bit; } }
      pushS((y + dy) * c + x + dx, have2, open2, d + 1);
    }
  }
  if (goalSteps < 0) return 'không tới được quà';
  for (const s of m.stars) if (!reachCells.has(s.y * c + s.x)) return 'có sao không tới được';
  for (const k of m.keys) if (!reachCells.has(k.y * c + k.x)) return 'có chìa không tới được';
  // Nhặt đủ sao và chìa rồi vẫn phải tới được quà (không kẹt vì giữ nhầm chìa).
  const all = [...m.stars.map(s => [s.x, s.y])];
  let cur = m.start, st = { keys: new Set(), opened: new Set() };
  for (let n = 0; n < 200 && (all.length || cur[0] !== m.goal[0] || cur[1] !== m.goal[1]); n++) {
    const wantKey = m.keys.find(k => !st.keys.has(k.id) && !st.opened.has(k.id));
    const goalTarget = !all.length && !wantKey;
    let p = path(m, cur, (x, y) => (goalTarget ? x === m.goal[0] && y === m.goal[1] : all.some(s => s[0] === x && s[1] === y) || m.keys.some(k => k.x === x && k.y === y && !st.keys.has(k.id) && !st.opened.has(k.id))), st);
    if (!p || !p.length) return 'kẹt khi nhặt dần';
    for (const [x, y] of p) {
      const px = cur[0], py = cur[1];
      const dr = m.doors.find(z => !st.opened.has(z.id) && ((z.x === px && z.y === py && z.x2 === x && z.y2 === y) || (z.x2 === px && z.y2 === py && z.x === x && z.y === y)));
      if (dr) { if (!st.keys.has(dr.id)) return 'đi qua cửa khi chưa có chìa'; st.opened.add(dr.id); st.keys.delete(dr.id); }
      cur = [x, y];
      const k = m.keys.find(z => z.x === x && z.y === y);
      if (k && !st.opened.has(k.id)) st.keys.add(k.id);
      const si = all.findIndex(s => s[0] === x && s[1] === y);
      if (si >= 0) all.splice(si, 1);
    }
    if (n === 199) return 'không dừng';
  }
  return null;
}

root.Maze = { N, E, S, W, DIRS, rng, make, path, check, bfs, wallCount };
if (typeof module !== 'undefined') module.exports = root.Maze;
})(typeof window !== 'undefined' ? window : globalThis);
