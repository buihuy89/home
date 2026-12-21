/* In ra mọi câu game đọc (từ data.js) thành texts.json. Chạy ở thư mục nhan-vat-cua-be: node tools/texts.js texts.json */
const fs = require('fs');
global.window = global;
eval(fs.readFileSync(__dirname + '/../data.js', 'utf8'));
const t = spokenTexts();
fs.writeFileSync(process.argv[2] || 'texts.json', JSON.stringify(t, null, 1));
console.log('normal', t.normal.length, 'slow', t.slow.length);
