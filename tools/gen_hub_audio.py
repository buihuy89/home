#!/usr/bin/env python3
"""Tạo lời dẫn mp3 cho trang chủ bằng Google Cloud Text-to-Speech.

Chạy:  python3 tools/gen_hub_audio.py            (tạo các file còn thiếu)
       python3 tools/gen_hub_audio.py --force    (tạo lại tất cả)

Khóa API KHÔNG nằm trong file này: đặt biến môi trường GOOGLE_TTS_API_KEY
(hoặc để môi trường/proxy tự gắn khóa vào host texttospeech.googleapis.com).
Thêm game mới: thêm một dòng vào LINES rồi chạy lại.
"""
import base64, json, os, sys, urllib.request

VOICE = 'vi-VN-Chirp3-HD-Leda'   # giọng nữ Chirp3-HD; dự phòng: vi-VN-Neural2-A
RATE = 0.95
LINES = {
    'be-hoc-toan': 'Mình cùng học toán nhé!',
    'be-to-mau': 'Mình cùng tô màu nhé!',
    'be-hoc-tieng-trung': 'Mình cùng học tiếng Trung nhé!',
    'be-tap-viet': 'Mình cùng tập viết nhé!',
    'nhan-vat-cua-be': 'Mình cùng đi mê cung nhé!',
}
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio')

def synth(text, voice):
    body = json.dumps({
        'input': {'text': text},
        'voice': {'languageCode': 'vi-VN', 'name': voice},
        'audioConfig': {'audioEncoding': 'MP3', 'speakingRate': RATE},
    }).encode()
    headers = {'Content-Type': 'application/json'}
    key = os.environ.get('GOOGLE_TTS_API_KEY')
    if key:
        headers['X-Goog-Api-Key'] = key
    req = urllib.request.Request('https://texttospeech.googleapis.com/v1/text:synthesize', body, headers)
    with urllib.request.urlopen(req, timeout=60) as r:
        return base64.b64decode(json.load(r)['audioContent'])

def main():
    force = '--force' in sys.argv
    os.makedirs(OUT, exist_ok=True)
    for name, text in LINES.items():
        path = os.path.join(OUT, name + '.mp3')
        if os.path.exists(path) and not force:
            print('bỏ qua (đã có):', path); continue
        data = synth(text, VOICE)
        with open(path, 'wb') as f:
            f.write(data)
        print('đã tạo', path, len(data), 'byte')
    print('Giọng:', VOICE)

if __name__ == '__main__':
    main()
