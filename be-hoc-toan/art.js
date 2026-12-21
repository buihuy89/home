/* Hình vẽ (SVG dạng chuỗi) và các icon của Bé vui học toán. */
const IC = {
  star: '<svg viewBox="0 0 40 40"><path d="M20 3l5.2 10.6 11.7 1.7-8.5 8.2 2 11.6L20 29.6 9.6 35.1l2-11.6-8.5-8.2 11.7-1.7z" fill="#ffc21a" stroke="#e08a00" stroke-width="2.5" stroke-linejoin="round"/></svg>',
  spk: '<svg viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3z" fill="#fff"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>',
  spkd: '<svg viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3z" fill="#2b1d10"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" stroke="#2b1d10" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>',
  mutd: '<svg viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3z" fill="#2b1d10"/><path d="M16 9l6 6M22 9l-6 6" stroke="#2b1d10" stroke-width="2.2" stroke-linecap="round"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M7 4.5v15l12-7.5z" fill="#fff"/></svg>',
  back: '<svg viewBox="0 0 24 24"><path d="M10 6l-6 6 6 6M4 12h11a5 5 0 0 1 0 10" stroke="#2b1d10" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 -3)"/></svg>',
  redo: '<svg viewBox="0 0 24 24"><path d="M19 12a7 7 0 1 1-2-5M19 3v5h-5" stroke="#2b1d10" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  map: '<svg viewBox="0 0 28 28"><path d="M4 7l7-3 6 3 7-3v17l-7 3-6-3-7 3z" fill="#ffcf3f" stroke="#2b1d10" stroke-width="2" stroke-linejoin="round"/><path d="M11 4v17M17 7v17" stroke="#2b1d10" stroke-width="1.8"/></svg>',
  album: '<svg viewBox="0 0 28 28"><rect x="4" y="3" width="20" height="22" rx="4" fill="#ffcf3f" stroke="#2b1d10" stroke-width="2"/><path d="M14 8l1.8 3.7 4 .6-2.9 2.8.7 4L14 17.2 10.4 19l.7-4-2.9-2.8 4-.6z" fill="#e8413c" stroke="#2b1d10" stroke-width="1.4" stroke-linejoin="round"/></svg>',
  lock: '<svg viewBox="0 0 24 24"><rect x="4.5" y="10.5" width="15" height="11" rx="3" fill="#6e5238"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" stroke="#6e5238" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="12" cy="16" r="1.8" fill="#fff"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="#fff" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};

/* ---------- trái cây, giỏ, cây ---------- */
const FR = {
  cam: { c: '#ff8a1f', d: '#d9620a', n: 'cam', shape: '<circle cx="30" cy="33" r="22"/>' },
  tao: { c: '#ef3b36', d: '#b51f1b', n: 'táo', shape: '<path d="M30 17c-7-5-23-3-23 15 0 14 11 26 23 22 12 4 23-8 23-22 0-18-16-20-23-15z"/>' }
};
function fruit(k) { const f = FR[k]; return `<svg viewBox="0 0 60 60" aria-hidden="true"><g fill="${f.c}">${f.shape}</g><path d="M42 18c9 8 10 26-4 34 11-2 16-11 16-20 0-6-5-12-12-14z" fill="${f.d}" opacity=".6"/><ellipse cx="20" cy="25" rx="6" ry="4" fill="#fff" opacity=".6"/><path d="M30 15V7" stroke="#6b3e1e" stroke-width="3.5" stroke-linecap="round"/><path d="M31 11c5-8 13-8 17-5-4 7-12 8-17 5z" fill="#3aa64a"/></svg>`; }
const TREE = `<svg viewBox="0 0 300 320" aria-hidden="true"><ellipse cx="150" cy="316" rx="80" ry="8" fill="#0002"/><path d="M128 320c7-50 7-90 0-140h44c-7 50-7 90 0 140z" fill="#9a6533"/><path d="M152 180h20c-7 50-7 90 0 140h-18c5-50 5-90-2-140z" fill="#7a4c22"/><circle cx="80" cy="140" r="64" fill="#3f9d4a"/><circle cx="220" cy="140" r="64" fill="#3f9d4a"/><circle cx="150" cy="104" r="96" fill="#4aa953"/><ellipse cx="150" cy="186" rx="118" ry="26" fill="#2f8139"/><circle cx="118" cy="70" r="46" fill="#62bd5f"/><circle cx="196" cy="62" r="34" fill="#62bd5f"/><circle cx="100" cy="56" r="16" fill="#86d47b"/></svg>`;
const BASKET_BACK = `<svg viewBox="0 0 220 130" aria-hidden="true"><ellipse cx="110" cy="32" rx="100" ry="20" fill="#7a4a22"/><ellipse cx="110" cy="34" rx="90" ry="14" fill="#5a3416"/></svg>`;
const BASKET_FRONT = `<svg class="front" viewBox="0 0 220 130" aria-hidden="true"><path d="M12 34L32 118Q110 138 188 118L208 34Q110 64 12 34z" fill="#cf8f4e"/><path d="M110 50Q160 50 208 34L188 118Q160 126 120 128z" fill="#b5773a"/><g stroke="#9b6230" stroke-width="3" fill="none" opacity=".8"><path d="M18 58Q110 84 202 58M24 82Q110 106 196 82M30 104Q110 126 190 104"/><path d="M50 46L60 124M80 52L86 128M110 54V130M140 52L134 128M170 46L160 124"/></g><path d="M10 32Q110 66 210 32" stroke="#8a5528" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M30 38Q110 62 190 38" stroke="#e8b47a" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/></svg>`;

/* ---------- chợ mini ---------- */
function cake() { return `<svg viewBox="0 0 60 60" aria-hidden="true"><ellipse cx="30" cy="57" rx="16" ry="3" fill="#0002"/><path d="M13 33h34l-5 23H18z" fill="#ff8fb1"/><path d="M30 33v23M22 33l2 23M38 33l-2 23" stroke="#e8628d" stroke-width="2.5"/><path d="M9 35c-4-10 5-16 10-14 0-10 20-13 23-3 8-1 12 9 9 17z" fill="#fff6ea"/><path d="M42 18c8-1 12 9 9 17H33c8-3 11-10 9-17z" fill="#f2dcc4"/><path d="M15 27c4 2 10 1 13-2M28 22c5 2 10 0 12-3" stroke="#ffc0d2" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M32 10c1-4 4-6 7-6" stroke="#4a7a2a" stroke-width="2" fill="none"/><circle cx="31" cy="14" r="6" fill="#e8413c"/><circle cx="29" cy="12" r="2" fill="#fff" opacity=".7"/></svg>`; }
/* Xu 1 (vàng), xu 2 (bạc), tờ 5 và 10 (giấy). */
function coin(v = 1) {
  if (v >= 5) {
    const c = v === 5 ? ['#ff8a5c', '#d9562a'] : ['#6fc3ff', '#2b86d6'];
    return `<svg viewBox="0 0 70 50" aria-hidden="true"><rect x="3" y="8" width="64" height="38" rx="7" fill="${c[1]}"/><rect x="3" y="4" width="64" height="38" rx="7" fill="${c[0]}"/><rect x="9" y="10" width="52" height="26" rx="5" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="5 4" opacity=".8"/><circle cx="35" cy="23" r="12" fill="#fff" opacity=".9"/><text x="35" y="31" text-anchor="middle" font-family="'Baloo 2',sans-serif" font-weight="800" font-size="${v > 9 ? 17 : 20}" fill="${c[1]}">${v}</text></svg>`;
  }
  const g = v === 2 ? ['#b8c4d2', '#dfe6ee', '#7c8a9a', '#5a6878'] : ['#d99a10', '#ffc93a', '#e0a015', '#a66d00'];
  return `<svg viewBox="0 0 50 50" aria-hidden="true"><circle cx="25" cy="27" r="21" fill="${g[0]}"/><circle cx="25" cy="24" r="21" fill="${g[1]}"/><circle cx="25" cy="24" r="15.5" fill="none" stroke="${v === 2 ? g[2] : g[2]}" stroke-width="3"/><text x="25" y="31.5" text-anchor="middle" font-family="'Baloo 2',sans-serif" font-weight="800" font-size="21" fill="${g[3]}">${v}</text><path d="M12 16a15 15 0 0 1 9-7" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/></svg>`;
}

/* ---------- con vật ---------- */
const AN = {
  gau: { fur: '#a8693a', lite: '#e6b98c', shirt: '#2e8bd8', ears: '<circle cx="40" cy="40" r="19" fill="#a8693a"/><circle cx="120" cy="40" r="19" fill="#a8693a"/><circle cx="40" cy="40" r="9" fill="#e6b98c"/><circle cx="120" cy="40" r="9" fill="#e6b98c"/>' },
  tho: { fur: '#f4efe9', lite: '#ffffff', shirt: '#e8413c', ears: '<ellipse cx="56" cy="26" rx="14" ry="36" fill="#f4efe9"/><ellipse cx="104" cy="26" rx="14" ry="36" fill="#f4efe9"/><ellipse cx="56" cy="28" rx="6" ry="26" fill="#ffb3c4"/><ellipse cx="104" cy="28" rx="6" ry="26" fill="#ffb3c4"/>' },
  meo: { fur: '#ffa94d', lite: '#ffe2bf', shirt: '#2fb36b', ears: '<path d="M34 62L42 16L76 42z" fill="#ffa94d"/><path d="M126 62L118 16L84 42z" fill="#ffa94d"/><path d="M42 48L46 28L62 40z" fill="#ffc6a6"/><path d="M118 48L114 28L98 40z" fill="#ffc6a6"/>' }
};
function animal(k, head) {
  const a = AN[k];
  const body = head ? '' : `<path d="M28 170c0-42 22-62 52-62s52 20 52 62z" fill="${a.shirt}"/><path d="M80 108c30 0 52 20 52 62h-26c0-34-10-54-26-62z" fill="#0002"/>`;
  const whisk = k === 'meo' ? '<path d="M50 96l-22-4M50 102l-22 4M110 96l22-4M110 102l22 4" stroke="#7a4a1a" stroke-width="2" stroke-linecap="round"/>' : '';
  return `<svg viewBox="${head ? '14 0 132 140' : '0 0 160 170'}" aria-hidden="true">${body}${a.ears}<circle cx="80" cy="82" r="50" fill="${a.fur}"/><path d="M118 52a50 50 0 0 1-50 78 50 50 0 0 0 62-40c0-14-4-28-12-38z" fill="#0001"/><ellipse cx="80" cy="100" rx="24" ry="17" fill="${a.lite}"/><circle cx="62" cy="78" r="6.5" fill="#2b1d10"/><circle cx="98" cy="78" r="6.5" fill="#2b1d10"/><circle cx="64" cy="76" r="2.2" fill="#fff"/><circle cx="100" cy="76" r="2.2" fill="#fff"/><ellipse cx="80" cy="92" rx="7" ry="5" fill="#2b1d10"/><path d="M71 102q9 8 18 0" stroke="#2b1d10" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="50" cy="96" r="7" fill="#ff7a8a" opacity=".45"/><circle cx="110" cy="96" r="7" fill="#ff7a8a" opacity=".45"/>${whisk}</svg>`;
}

/* ---------- chuỗi hình ---------- */
const COL = { r: ['đỏ', '#e8413c'], b: ['xanh dương', '#2f80ed'], y: ['vàng', '#ffc21a'], g: ['xanh lá', '#2fb36b'], o: ['cam', '#ff8a1f'], p: ['tím', '#8e44ad'] };
const SHP = { o: 'hình tròn', s: 'hình vuông', t: 'hình tam giác', st: 'hình ngôi sao', h: 'hình trái tim' };
const ANI = { meo: 'mèo', ga: 'gà con', ca: 'cá', gau: 'gấu', tho: 'thỏ' };
const SND = { trong: 'tùng', chuong: 'keng', lac: 'xoẹt' };
function pic(t, k) {
  if (t === 'num') return `<svg viewBox="0 0 60 60"><text x="30" y="45" text-anchor="middle" font-family="'Baloo 2',sans-serif" font-weight="800" font-size="${k > 9 ? 36 : 46}" fill="#7b4bd1">${k}</text></svg>`;
  if (t === 'color') return `<svg viewBox="0 0 60 60"><circle cx="30" cy="32" r="24" fill="#0002"/><circle cx="30" cy="30" r="24" fill="${COL[k][1]}"/><ellipse cx="22" cy="20" rx="7" ry="4.5" fill="#fff" opacity=".5"/></svg>`;
  if (t === 'shape') {
    const f = '#7b4bd1';
    const d = {
      o: `<circle cx="30" cy="30" r="24" fill="${f}"/>`,
      s: `<rect x="7" y="7" width="46" height="46" rx="6" fill="${f}"/>`,
      t: `<path d="M30 5L56 52H4z" fill="${f}" stroke="${f}" stroke-width="4" stroke-linejoin="round"/>`,
      st: `<path d="M30 3l7.6 15.5 17 2.5-12.3 12 2.9 17L30 42l-15.2 8 2.9-17-12.3-12 17-2.5z" fill="${f}" stroke="${f}" stroke-width="3" stroke-linejoin="round"/>`,
      h: `<path d="M30 53C8 38 4 24 10 14c6-8 16-6 20 2 4-8 14-10 20-2 6 10 2 24-20 39z" fill="${f}" stroke="${f}" stroke-width="3" stroke-linejoin="round"/>`
    };
    return `<svg viewBox="0 0 60 60">${d[k]}</svg>`;
  }
  if (t === 'animal') {
    if (k === 'meo' || k === 'gau' || k === 'tho') return animal(k, 1);
    if (k === 'ga') return `<svg viewBox="0 0 60 60"><ellipse cx="32" cy="38" rx="20" ry="17" fill="#ffd23a"/><circle cx="24" cy="22" r="13" fill="#ffd23a"/><path d="M36 36c8-4 14 0 14 6-6 2-12 0-14-6z" fill="#f2b705"/><path d="M20 10c2-5 6-5 7 0 2-4 6-3 5 2" fill="#e8413c"/><circle cx="20" cy="20" r="2.6" fill="#2b1d10"/><path d="M10 22l-7 3 7 3z" fill="#ff8a1f"/><path d="M26 55v4M36 55v4" stroke="#ff8a1f" stroke-width="3" stroke-linecap="round"/></svg>`;
    return `<svg viewBox="0 0 60 60"><path d="M44 30l14-12v24z" fill="#1d63a6"/><ellipse cx="27" cy="30" rx="22" ry="15" fill="#2f9be0"/><path d="M27 15c10 0 18 6 20 15-8-6-20-8-30-4 2-6 5-11 10-11z" fill="#1d7fc2"/><circle cx="16" cy="27" r="3.2" fill="#2b1d10"/><path d="M8 34q4 3 8 0" stroke="#2b1d10" stroke-width="2" fill="none"/><path d="M26 22v16M32 21v18" stroke="#8fd0f5" stroke-width="2" opacity=".7"/></svg>`;
  }
  if (k === 'trong') return `<svg viewBox="0 0 60 60"><path d="M8 24v20c0 6 10 10 22 10s22-4 22-10V24z" fill="#e8413c"/><path d="M8 28l10 22M20 30l8 24M40 30l-8 24M52 28l-10 22" stroke="#ffd23a" stroke-width="2.5"/><ellipse cx="30" cy="24" rx="22" ry="9" fill="#fff4e6" stroke="#b51f1b" stroke-width="2.5"/><path d="M36 4l-6 18M50 6l-14 16" stroke="#8a5528" stroke-width="3.5" stroke-linecap="round"/></svg>`;
  if (k === 'chuong') return `<svg viewBox="0 0 60 60"><path d="M30 8c-12 0-17 10-17 22v10l-5 7h44l-5-7V30c0-12-5-22-17-22z" fill="#ffc21a"/><path d="M30 8c8 2 12 10 12 22v10l5 7H30z" fill="#e0a015"/><circle cx="30" cy="51" r="5" fill="#b87a00"/><circle cx="30" cy="6" r="3.5" fill="#b87a00"/><path d="M20 24c0-5 3-9 7-10" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/></svg>`;
  return `<svg viewBox="0 0 60 60"><path d="M34 34l16 20" stroke="#8a5528" stroke-width="6" stroke-linecap="round"/><ellipse cx="25" cy="24" rx="17" ry="19" transform="rotate(-40 25 24)" fill="#2fb36b"/><path d="M14 16c6 0 12 6 14 14M10 24c6 0 12 6 14 14" stroke="#ffd23a" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="18" cy="12" r="3" fill="#fff" opacity=".6"/></svg>`;
}

/* ---------- robot ---------- */
const ARR = { u: ['lên', 0, '#2f80ed'], r: ['sang phải', 90, '#ff7a2f'], d: ['xuống', 180, '#7b4bd1'], l: ['sang trái', 270, '#2fb36b'] };
function arrow(k, col) { return `<svg viewBox="0 0 40 40"><g transform="rotate(${ARR[k][1]} 20 20)"><path d="M20 4L35 20H26V36H14V20H5z" fill="${col || '#fff'}" stroke="${col || '#fff'}" stroke-width="3" stroke-linejoin="round"/></g></svg>`; }
const ROBOT = `<svg viewBox="0 0 60 60" aria-hidden="true"><ellipse cx="30" cy="57" rx="18" ry="3" fill="#0003"/><path d="M30 8V3" stroke="#5b6b7d" stroke-width="2.5"/><circle cx="30" cy="3.5" r="3" fill="#e8413c"/><rect x="10" y="8" width="40" height="28" rx="9" fill="#e9eef5"/><path d="M40 8h1a9 9 0 0 1 9 9v10a9 9 0 0 1-9 9h-1z" fill="#c8d2df"/><rect x="15" y="13" width="30" height="18" rx="6" fill="#26364a"/><circle cx="24" cy="21" r="3" fill="#5ef0ff"/><circle cx="36" cy="21" r="3" fill="#5ef0ff"/><path d="M25 26q5 3 10 0" stroke="#5ef0ff" stroke-width="2" fill="none" stroke-linecap="round"/><rect x="16" y="37" width="28" height="14" rx="5" fill="#ff7a2f"/><circle cx="30" cy="44" r="3" fill="#ffd23a"/><circle cx="18" cy="53" r="4" fill="#3d4b5c"/><circle cx="42" cy="53" r="4" fill="#3d4b5c"/></svg>`;
const ROCK = `<svg viewBox="0 0 60 60"><ellipse cx="30" cy="52" rx="24" ry="5" fill="#0002"/><path d="M8 48c-2-12 6-26 18-30 10-4 22 2 26 14 2 8 0 14-4 16z" fill="#8c96a3"/><path d="M34 18c10 0 16 8 18 14 2 8 0 14-4 16H30c8-8 10-20 4-30z" fill="#6c7683"/><path d="M16 30c2-5 6-8 10-9" stroke="#c3cad3" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;

/* ---------- cân thăng bằng và chia kẹo ---------- */
const BLK = ['#e8413c', '#ff8a1f', '#e8b100', '#2fb36b', '#2f9be0', '#2f80ed', '#7b4bd1', '#d6479c', '#0fa3a3'];
function block(v) { const c = BLK[(v - 1) % BLK.length]; return `<svg viewBox="0 0 60 60" aria-hidden="true"><rect x="5" y="9" width="50" height="48" rx="10" fill="#0003"/><rect x="5" y="5" width="50" height="48" rx="10" fill="${c}"/><rect x="10" y="9" width="40" height="12" rx="6" fill="#fff" opacity=".28"/><text x="30" y="42" text-anchor="middle" font-family="'Baloo 2',sans-serif" font-weight="800" font-size="${v > 9 ? 28 : 34}" fill="#fff">${v}</text></svg>`; }
function candy(c = '#ff5d8f') { return `<svg viewBox="0 0 60 60" aria-hidden="true"><ellipse cx="30" cy="54" rx="17" ry="3" fill="#0002"/><path d="M13 31L1 19v24zM47 31l12-12v24z" fill="${c}"/><circle cx="30" cy="31" r="21" fill="${c}"/><path d="M20 13c7 7 7 31 0 37M34 11c9 9 9 33 0 40" stroke="#fff" stroke-width="3.2" fill="none" opacity=".6" stroke-linecap="round"/><ellipse cx="22" cy="21" rx="6" ry="3.6" fill="#fff" opacity=".6"/></svg>`; }
const ICON_SCALE = `<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M30 8v40M16 52h28" stroke="#7a4a22" stroke-width="5" stroke-linecap="round"/><path d="M8 20L52 16" stroke="#b5773a" stroke-width="5" stroke-linecap="round"/><path d="M8 20l-6 14h16zM52 16l-6 14h16z" fill="#2f9be0"/><circle cx="30" cy="18" r="4" fill="#ffc21a"/></svg>`;
const ICON_CANDY = candy('#ff5d8f');

/* ---------- nhãn dán sưu tầm ---------- */
const STK = ['🐶', '🐱', '🐭', '🐰', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🐔', '🐧', '🐦', '🦆', '🦉', '🦋', '🐢', '🐙', '🐬', '🐳', '🦒', '🐘', '🦄', '🐞', '🐝', '🦊', '🐿️'];
