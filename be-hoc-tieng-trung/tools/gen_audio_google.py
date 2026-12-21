"""Tạo file âm thanh bằng Google Cloud Text-to-Speech.

Cách dùng (chạy ở thư mục gốc dự án; cần khóa API trong mạng/secret của môi trường):
  node tools/enum.js texts.json            # lập danh sách câu
  python3 tools/gen_audio_google.py texts.json          # chỉ tạo file còn thiếu
  python3 tools/gen_audio_google.py texts.json --force  # tạo lại tất cả
Tiếng Trung: cmn-CN-Wavenet-A, từ đơn một chữ được ép pinyin bằng SSML <phoneme>.
Tiếng Việt: vi-VN-Neural2-A. Sau đó ghi lại audio-index.js.
"""
import json, base64, subprocess, os, sys
from concurrent.futures import ThreadPoolExecutor
texts_path = sys.argv[1]; force = '--force' in sys.argv
T = json.load(open(texts_path))
hexn = lambda t: '-'.join(format(ord(c), 'x') for c in t)
node = r'''global.window={};eval(require('fs').readFileSync('data.js','utf8'));
const m={};const D=window.GAME_DATA;for(const k in D.TOK)m[k]=D.TOK[k][0];
for(const t of D.TOPICS)for(const s of t.stages)for(const w of s)m[w.zh]=w.py;
console.log(JSON.stringify(m));'''
PYM = json.loads(subprocess.run(['node', '-e', node], capture_output=True, text=True).stdout)
TONE = {'ā':('a',1),'á':('a',2),'ǎ':('a',3),'à':('a',4),'ē':('e',1),'é':('e',2),'ě':('e',3),'è':('e',4),'ī':('i',1),'í':('i',2),'ǐ':('i',3),'ì':('i',4),'ō':('o',1),'ó':('o',2),'ǒ':('o',3),'ò':('o',4),'ū':('u',1),'ú':('u',2),'ǔ':('u',3),'ù':('u',4),'ǖ':('v',1),'ǘ':('v',2),'ǚ':('v',3),'ǜ':('v',4)}
def num(p):
    t = 0; o = ''
    for c in p:
        if c in TONE: b, t = TONE[c]; o += b
        else: o += c
    return o.replace('ü', 'v') + str(t) if t else None
def call(inp, voice, lang, rate):
    body = {'input': inp, 'voice': {'languageCode': lang, 'name': voice}, 'audioConfig': {'audioEncoding': 'MP3', 'speakingRate': rate}}
    for _ in range(4):
        r = subprocess.run(['curl', '-s', '-m', '40', '-X', 'POST', 'https://texttospeech.googleapis.com/v1/text:synthesize', '-H', 'Content-Type: application/json', '-d', json.dumps(body)], capture_output=True, text=True)
        try: j = json.loads(r.stdout)
        except Exception: continue
        if 'audioContent' in j: return base64.b64decode(j['audioContent'])
        if j.get('error', {}).get('code') == 400: raise Exception(r.stdout[:300])
    raise Exception('failed ' + r.stdout[:200])
def zh(t):
    p = f'audio/zh/{hexn(t)}.mp3'
    if os.path.exists(p) and not force: return
    inp = {'text': t}
    if len(t) == 1 and t in PYM:
        n = num(PYM[t])
        if n: inp = {'ssml': f'<speak><phoneme alphabet="pinyin" ph="{n}">{t}</phoneme></speak>'}
    open(p, 'wb').write(call(inp, 'cmn-CN-Wavenet-A', 'cmn-CN', 0.85))
def vi(t):
    p = f'audio/vi/{hexn(t)}.mp3'
    if os.path.exists(p) and not force: return
    open(p, 'wb').write(call({'text': t}, 'vi-VN-Neural2-A', 'vi-VN', 0.95))
os.makedirs('audio/zh', exist_ok=True); os.makedirs('audio/vi', exist_ok=True)
with ThreadPoolExecutor(6) as ex:
    list(ex.map(zh, T['zh'])); list(ex.map(vi, T['vi']))
idx = {'zh': [hexn(t) for t in T['zh']], 'vi': [hexn(t) for t in T['vi']], 'words': [hexn(t) for t in T['slow']]}
open('audio-index.js', 'w').write('/* Danh sách file âm thanh thu sẵn (tạo bởi tools/gen_audio_google.py) */\nwindow.AUDIO_INDEX = ' + json.dumps(idx) + ';\n')
print('zh', len(idx['zh']), 'vi', len(idx['vi']), 'words', len(idx['words']))
