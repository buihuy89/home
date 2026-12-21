/* ---------- SVG line-art helpers (viewBox 800x600) ---------- */
const INK = '#2b2140';
const f = n => Math.round(n * 10) / 10;
const cl = c => (c ? ` class="${c}"` : '');
const P = (d, c) => `<path d="${d}"${cl(c)}/>`;
const E = (x, y, rx, ry, c) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}"${cl(c)}/>`;
const C = (x, y, r, c) => E(x, y, r, r, c);
const R = (x, y, w, h, r = 0, c) => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${r}"${cl(c)}/>`;
const L = (d, c = '') => P(d, ('n ' + c).trim());           // open line, no fill
const DOT = (x, y, r = 5) => C(x, y, r, 'k');
const G = (body, tf) => `<g transform="${tf}">${body}</g>`;
const mirror = body => G(body, 'translate(800 0) scale(-1 1)');
// outlined "tube" along a path (arms, trunks, tails, stems)
const tube = (d, w) =>
  `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 10}"/><path d="${d}" fill="none" stroke="#fff" stroke-width="${w}"/>`;

function star(x, y, R1, r1, n = 5, rot = -90) {
  r1 = r1 || R1 * 0.46;
  let d = '';
  for (let i = 0; i < n * 2; i++) {
    const a = ((rot + (i * 180) / n) * Math.PI) / 180;
    const r = i % 2 ? r1 : R1;
    d += (i ? 'L' : 'M') + f(x + r * Math.cos(a)) + ' ' + f(y + r * Math.sin(a));
  }
  return P(d + 'Z');
}
function spark(x, y, s) {
  const k = s * 0.2;
  return P(
    `M${x} ${y - s}Q${x + k} ${y - k} ${x + s} ${y}Q${x + k} ${y + k} ${x} ${y + s}Q${x - k} ${y + k} ${x - s} ${y}Q${x - k} ${y - k} ${x} ${y - s}Z`
  );
}
function heart(x, y, s) {
  return P(
    `M${x} ${y + s * 0.95}C${x - s * 1.7} ${y - s * 0.1} ${x - s * 0.8} ${y - s * 1.35} ${x} ${y - s * 0.5}C${x + s * 0.8} ${y - s * 1.35} ${x + s * 1.7} ${y - s * 0.1} ${x} ${y + s * 0.95}Z`
  );
}
function cloud(x, y, s = 1) {
  const a = v => f(v * s);
  return P(
    `M${f(x - 70 * s)} ${f(y + 25 * s)}a${a(30)} ${a(30)} 0 0 1 ${a(5)} ${a(-58)}a${a(40)} ${a(40)} 0 0 1 ${a(72)} ${a(-22)}a${a(32)} ${a(32)} 0 0 1 ${a(55)} ${a(22)}a${a(30)} ${a(30)} 0 0 1 ${a(8)} ${a(58)}Z`
  );
}
function flower(x, y, r = 14, petals = 5, pr) {
  pr = pr || r * 0.75;
  let s = '';
  for (let i = 0; i < petals; i++) {
    const a = (i * 2 * Math.PI) / petals - Math.PI / 2;
    s += C(x + r * Math.cos(a), y + r * Math.sin(a), pr);
  }
  return s + C(x, y, r * 0.62);
}
function sun(x, y, r = 40, rays = 10) {
  let s = '';
  for (let i = 0; i < rays; i++) {
    const a = (i * 2 * Math.PI) / rays;
    const a1 = a - 0.11, a2 = a + 0.11, a3 = a;
    const r1 = r * 1.18, r2 = r * 1.7;
    s += P(
      `M${f(x + r1 * Math.cos(a1))} ${f(y + r1 * Math.sin(a1))}L${f(x + r2 * Math.cos(a3))} ${f(y + r2 * Math.sin(a3))}L${f(x + r1 * Math.cos(a2))} ${f(y + r1 * Math.sin(a2))}Z`
    );
  }
  return s + C(x, y, r);
}
// rainbow band (annular sector) centred at cx,cy between radii r1<r2, angles in degrees (0 = right, 180 = left, top = 270)
function band(cx, cy, r1, r2, a1 = 180, a2 = 360) {
  const p = (r, a) => `${f(cx + r * Math.cos((a * Math.PI) / 180))} ${f(cy + r * Math.sin((a * Math.PI) / 180))}`;
  return P(`M${p(r2, a1)}A${r2} ${r2} 0 0 1 ${p(r2, a2)}L${p(r1, a2)}A${r1} ${r1} 0 0 0 ${p(r1, a1)}Z`);
}
function hill(y = 510, amp = 36) {
  return P(`M0 ${y}Q200 ${y - amp} 400 ${y - 6}T800 ${y - 14}V600H0Z`);
}
function grass(x, y, h = 30) {
  return L(`M${x} ${y}q-6 ${-h * 0.6} -14 ${-h}M${x} ${y}q0 ${-h * 0.7} 2 ${-h * 1.1}M${x} ${y}q6 ${-h * 0.6} 14 ${-h}`);
}
function bubble(x, y, r) {
  return C(x, y, r) + L(`M${f(x - r * 0.55)} ${f(y - r * 0.1)}A${f(r * 0.6)} ${f(r * 0.6)} 0 0 1 ${f(x - r * 0.1)} ${f(y - r * 0.55)}`, 't');
}
// leaf-shaped blob from (x1,y1) to (x2,y2) bulging by `bulge`
function leaf(x1, y1, x2, y2, bulge = 20) {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
  const nx = (-dy / len) * bulge, ny = (dx / len) * bulge;
  return P(`M${x1} ${y1}Q${f(mx + nx)} ${f(my + ny)} ${x2} ${y2}Q${f(mx - nx)} ${f(my - ny)} ${x1} ${y1}Z`);
}
function sprinkles(list) {
  return list.map(([x, y, rot]) => `<rect x="${x - 9}" y="${y - 4}" width="18" height="8" rx="4" transform="rotate(${rot} ${x} ${y})"/>`).join('');
}
// small cartoon fish facing right, centred at x,y, scale s (negative s flips)
function smallFish(x, y, s = 1, flip = false) {
  const body =
    P('M-30 0C-22 -22 18 -24 36 0C18 24 -22 22 -30 0Z') +
    P('M-26 0L-52 -18Q-44 0 -52 18Z') +
    DOT(14, -5, 3.5) + L('M2 -10Q-4 0 2 10', 't');
  return G(body, `translate(${x} ${y}) scale(${flip ? -s : s} ${s})`);
}
