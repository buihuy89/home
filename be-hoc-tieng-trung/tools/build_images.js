/* Tạo images.js: hình Twemoji (tải từ GitHub) + ô số tự vẽ. Chạy: node tools/build_images.js data.js images.js */
const fs = require('fs');
global.window = {}; eval(fs.readFileSync(process.argv[2], 'utf8'));
const codes = new Set();
for (const t of window.GAME_DATA.TOPICS) for (const s of t.stages) for (const w of s) codes.add(w.img);
const COLS = ['#E85D5D', '#F08A3C', '#E6B422', '#4CAF6A', '#2FA39A', '#3B82D6', '#6C63D9', '#A55BC9', '#D6568F', '#5B7083'];
function numTile(n) {
  const col = COLS[(n - 1) % COLS.length], big = n < 10, fs_ = big ? 40 : n < 20 ? 30 : 28;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect x="3" y="3" width="42" height="42" rx="11" fill="${col}"/><text x="24" y="${big ? 34 : 32}" text-anchor="middle" font-family="Arial Rounded MT Bold,Arial,Helvetica,sans-serif" font-weight="800" font-size="${fs_}" fill="#fff">${n}</text></svg>`;
}
(async () => {
  const out = {}, miss = [];
  for (const c of codes) {
    if (c.startsWith('num-')) { out[c] = numTile(+c.slice(4)); continue; }
    let r = await fetch(`https://raw.githubusercontent.com/jdecked/twemoji/main/assets/svg/${c}.svg`);
    if (!r.ok && c.endsWith('-fe0f')) r = await fetch(`https://raw.githubusercontent.com/jdecked/twemoji/main/assets/svg/${c.replace(/-fe0f$/, '')}.svg`);
    if (!r.ok) { miss.push(c); continue; }
    const s = (await r.text()).trim();
    if (!/^<svg[\s>]/.test(s) || /<script|on\w+=|href=/i.test(s)) { miss.push(c + '(bad)'); continue; }
    out[c] = s.replace(/\s+/g, ' ');
  }
  fs.writeFileSync(process.argv[3], '/* Hình Twemoji – © Twitter, Inc. và các cộng tác viên, giấy phép CC-BY 4.0 (https://github.com/jdecked/twemoji). Ô số do dự án tự vẽ. */\nwindow.IMG = ' + JSON.stringify(out, null, 0).replace(/","/g, '",\n"') + ';\n');
  console.log('ok', Object.keys(out).length, 'missing', miss);
})();
