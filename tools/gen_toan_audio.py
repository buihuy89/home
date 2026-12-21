#!/usr/bin/env python3
"""Tạo lời dẫn mp3 cho game Bé vui học toán bằng Google Cloud Text-to-Speech.

Chạy:  python3 tools/gen_toan_audio.py            (chỉ tạo các câu còn thiếu)
       python3 tools/gen_toan_audio.py --force    (tạo lại tất cả)
       python3 tools/gen_toan_audio.py --list     (chỉ in danh sách câu)

Kết quả: be-hoc-toan/audio/<mã>.mp3 và be-hoc-toan/audio-index.js (bảng câu -> file).
Khóa API KHÔNG nằm trong file này: đặt GOOGLE_TTS_API_KEY (hoặc để proxy tự gắn khóa).
Danh sách câu nằm ở be-hoc-toan/lines.js (game cũng đọc câu từ đó), cần có node.
Câu nào thiếu mp3 thì game ghi cảnh báo "thiếu lời dẫn" ở console và đọc bằng giọng trình duyệt.
"""
import base64, hashlib, json, os, subprocess, sys, urllib.request

VOICE = 'vi-VN-Chirp3-HD-Leda'   # cùng giọng với trang chủ
RATE = 0.95
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'be-hoc-toan')

def sentences():
    """Danh sách câu lấy từ be-hoc-toan/lines.js (cùng nguồn với game) qua node."""
    js = os.path.join(ROOT, 'lines.js')
    out = subprocess.run(['node', '-e', 'console.log(JSON.stringify(require(process.argv[1]).all()))', js],
                         check=True, capture_output=True, text=True).stdout
    return json.loads(out)

def synth(text):
    body = json.dumps({'input': {'text': text}, 'voice': {'languageCode': 'vi-VN', 'name': VOICE},
                       'audioConfig': {'audioEncoding': 'MP3', 'speakingRate': RATE}}).encode()
    headers = {'Content-Type': 'application/json'}
    if os.environ.get('GOOGLE_TTS_API_KEY'):
        headers['X-Goog-Api-Key'] = os.environ['GOOGLE_TTS_API_KEY']
    req = urllib.request.Request('https://texttospeech.googleapis.com/v1/text:synthesize', body, headers)
    with urllib.request.urlopen(req, timeout=60) as r:
        return base64.b64decode(json.load(r)['audioContent'])

def main():
    lines = sentences()
    if '--list' in sys.argv:
        print('\n'.join(lines)); print(len(lines), 'câu'); return
    force = '--force' in sys.argv
    out = os.path.join(ROOT, 'audio'); os.makedirs(out, exist_ok=True)
    index, total = {}, 0
    for t in lines:
        # mã file gồm cả giọng + tốc độ + câu: đổi giọng thì tự tạo lại
        name = hashlib.sha1(f'{VOICE}|{RATE}|{t}'.encode()).hexdigest()[:10] + '.mp3'
        index[t] = name
        p = os.path.join(out, name)
        if force or not os.path.exists(p):
            with open(p, 'wb') as f:
                f.write(synth(t))
            print('đã tạo', name, t)
        total += os.path.getsize(p)
    for f in os.listdir(out):                 # xoá file của câu không còn dùng
        if f.endswith('.mp3') and f not in index.values():
            os.remove(os.path.join(out, f)); print('đã xoá', f)
    with open(os.path.join(ROOT, 'audio-index.js'), 'w', encoding='utf-8') as f:
        f.write('/* Tạo bởi tools/gen_toan_audio.py – đừng sửa tay. Bảng: câu -> file mp3 trong audio/. */\n'
                'window.TOAN_AUDIO=' + json.dumps(index, ensure_ascii=False, indent=0) + ';\n')
    print(len(index), 'câu,', total, 'byte, giọng', VOICE)

if __name__ == '__main__':
    main()
