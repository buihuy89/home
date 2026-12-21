"""Tạo file giọng đọc cho Nhân vật của bé bằng Google Cloud Text-to-Speech.

Chạy ở thư mục nhan-vat-cua-be (cần khoá API Google TTS trong Network secrets của môi trường,
header X-Goog-Api-Key, máy chủ texttospeech.googleapis.com):
  node tools/texts.js texts.json
  python3 tools/gen_audio_google.py texts.json                 # chỉ tạo file còn thiếu
  python3 tools/gen_audio_google.py texts.json --force         # tạo lại tất cả
  python3 tools/gen_audio_google.py texts.json --voice vi-VN-Neural2-A
Tên file = 12 ký tự đầu của SHA-1 của câu (cộng tên giọng). Cuối cùng ghi lại audio-index.js.
"""
import json, base64, subprocess, os, sys, hashlib, time
from concurrent.futures import ThreadPoolExecutor

args = sys.argv[1:]
texts_path = args[0]
force = '--force' in args
VOICE = args[args.index('--voice') + 1] if '--voice' in args else 'vi-VN-Chirp3-HD-Leda'
RATE = {'normal': 0.95, 'slow': 0.8}
T = json.load(open(texts_path))

def fid(t):
    return hashlib.sha1((VOICE + '|' + t).encode()).hexdigest()[:12]

def call(text, rate):
    body = {'input': {'text': text}, 'voice': {'languageCode': 'vi-VN', 'name': VOICE},
            'audioConfig': {'audioEncoding': 'MP3', 'speakingRate': rate, 'sampleRateHertz': 24000}}
    last = ''
    for n in range(8):
        r = subprocess.run(['curl', '-s', '-m', '60', '-X', 'POST', 'https://texttospeech.googleapis.com/v1/text:synthesize',
                            '-H', 'Content-Type: application/json', '-d', json.dumps(body)], capture_output=True, text=True)
        last = r.stdout[:300]
        try: j = json.loads(r.stdout)
        except Exception: continue
        if 'audioContent' in j: return base64.b64decode(j['audioContent'])
        code = j.get('error', {}).get('code')
        if code == 429: time.sleep(min(60, 5 * 2 ** n)); continue  # vượt hạn mức mỗi phút: chờ rồi thử lại
        if code in (400, 401, 403): break
    raise Exception(text + ' → ' + last)

def make(item):
    kind, t = item
    p = f'audio/vi/{fid(t)}.mp3'
    if os.path.exists(p) and os.path.getsize(p) > 0 and not force: return
    data = call(t, RATE[kind])  # chỉ ghi file khi đã nhận được âm thanh
    open(p, 'wb').write(data)

os.makedirs('audio/vi', exist_ok=True)
items = [('normal', t) for t in T['normal']] + [('slow', t) for t in T['slow']]
with ThreadPoolExecutor(2) as ex: list(ex.map(make, items))
idx = {t: fid(t) for _, t in items if os.path.exists(f'audio/vi/{fid(t)}.mp3') and os.path.getsize(f'audio/vi/{fid(t)}.mp3') > 0}
keep = set(idx.values())
for f in os.listdir('audio/vi'):
    if f.endswith('.mp3') and f[:-4] not in keep: os.remove(os.path.join('audio/vi', f))
with open('audio-index.js', 'w') as f:
    f.write(f'/* Danh mục âm thanh thu sẵn ({VOICE}): câu → tên file trong audio/vi/. Tạo bằng tools/gen_audio_google.py. */\n')
    f.write('window.AUDIO_IDX = ' + json.dumps(idx, ensure_ascii=False, indent=0) + ';\n')
print('voice', VOICE, 'files', len(idx), 'of', len(items))
