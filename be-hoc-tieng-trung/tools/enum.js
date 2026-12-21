const fs=require('fs');
global.window={};eval(fs.readFileSync('data.js','utf8'));
const app=fs.readFileSync('app.js','utf8');
const a=app.indexOf('/* ---------------- Ghép từ'), b=app.indexOf('/* ---------------- Màn hình');
const head=`const D = window.GAME_DATA; const TOPICS=D.TOPICS; const WORDS={}, BYZH={};
TOPICS.forEach(t => t.stages.forEach((st, i) => st.forEach(w => { w.topic=t.id; w.stage=i; WORDS[w.id]=w; if(!BYZH[w.zh]) BYZH[w.zh]=w; })));
const topicById = id => TOPICS.find(t => t.id === id);`;
const fn=new Function('window',head+app.slice(a,b)+'\nreturn {WORDS,gen,topicById,D,toks};');
const {WORDS,gen,topicById,D,toks}=fn(window);
const zh=new Map(), slow=new Set();
const add=t=>{t=t.trim();if(t)zh.set(t,1)};
for(const w of Object.values(WORDS)){
  add(w.zh);slow.add(w.zh);
  const g=gen(w,topicById(w.topic));
  const zhOf=ks=>ks.map(k=>k.zh).join('');
  [...g.p,...g.s].forEach(x=>{add(zhOf(x.toks));x.toks.forEach(k=>add(k.zh))});
  if(g.b){const f=toks(g.b.f,w);add(zhOf(f));
    for(const o of Object.values(WORDS)) if((o.t||'n')==='n' && o.topic===w.topic){add(zhOf(f)+o.zh);}}
}
Object.keys(D.TOK).forEach(add);
Object.values(D.CLS).forEach(c=>add(c[0]));
['你好！','太棒了！','加油！','你好！我是熊猫。'].forEach(add);
const vi=new Set(['Bé nghe và chọn đúng hình nhé.','Bé nối chữ với hình nhé.','Bé ghép các thẻ thành câu nhé.','Giỏi quá!','Bé làm tốt lắm!','Xin chào! Mình là gấu trúc.']);
for(const w of Object.values(WORDS)) vi.add('Chữ nào là '+w.vi+'?');
fs.writeFileSync(process.argv[2]||'texts.json',JSON.stringify({zh:[...zh.keys()],slow:[...slow],vi:[...vi]},null,0));
console.log('zh',zh.size,'slow',slow.size,'vi',vi.size);
console.log([...zh.keys()].slice(0,12).join(' | '));
