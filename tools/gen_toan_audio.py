#!/usr/bin/env python3
"""Tạo lời dẫn mp3 cho game Bé vui học toán bằng Google Cloud Text-to-Speech.

Chạy:  python3 tools/gen_toan_audio.py            (chỉ tạo các câu còn thiếu)
       python3 tools/gen_toan_audio.py --force    (tạo lại tất cả)
       python3 tools/gen_toan_audio.py --list     (chỉ in danh sách câu)

Kết quả: be-hoc-toan/audio/<mã>.mp3 và be-hoc-toan/audio-index.js (bảng câu -> file).
Khóa API KHÔNG nằm trong file này: đặt GOOGLE_TTS_API_KEY (hoặc để proxy tự gắn khóa).
Danh sách câu bên dưới phải khớp các câu game đọc trong be-hoc-toan/index.html;
câu nào thiếu thì game sẽ ghi cảnh báo "thiếu lời dẫn" ở console và đọc bằng giọng trình duyệt.
"""
import base64, hashlib, json, os, sys, urllib.request

VOICE = 'vi-VN-Chirp3-HD-Leda'   # cùng giọng với trang chủ
RATE = 0.95
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'be-hoc-toan')

NUM = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín', 'mười']

def sentences():
    s = []
    s += NUM[1:]                                                   # đọc số khi đếm
    # Đếm quả
    for n, kind in ((4, 'cam'), (3, 'táo'), (5, 'cam'), (2, 'táo'), (6, 'cam'), (4, 'táo')):
        s.append(f'Con bỏ {n} quả {kind} vào giỏ nhé!')
        s.append(f'Đúng rồi! {n} quả {kind}. Con đếm giỏi quá!')
    # Chợ mini: (tên, cách gọi, số lượng)
    for who, me, n in (('Bác Gấu', 'bác', 3), ('Cô Thỏ', 'cô', 2), ('Bạn Mèo', 'bạn', 4), ('Bác Gấu', 'bác', 5)):
        s.append(f'{who} mua {n} cái bánh. Con đưa bánh cho {me} nhé!')
        s.append(f'Đủ {n} cái bánh rồi!')
        s.append(f'Mỗi cái bánh 1 đồng xu. Con lấy đủ {n} đồng xu từ ví của {me} nhé!')
        s.append(f'Đủ {n} đồng xu rồi. {who} cảm ơn con!')
    # Chuỗi hình
    names = {
        'color': ['đỏ', 'xanh dương', 'vàng', 'xanh lá'],
        'shape': ['hình tròn', 'hình vuông', 'hình tam giác', 'hình ngôi sao'],
        'animal': ['mèo', 'gà con', 'cá'],
        'sound': ['tùng', 'keng', 'xoẹt'],
    }
    ask = {'color': 'Tiếp theo là màu gì?', 'shape': 'Tiếp theo là hình gì?',
           'animal': 'Tiếp theo là con gì?', 'sound': 'Tiếp theo là tiếng gì?'}
    s += [n for t in ('color', 'shape', 'animal') for n in names[t]]   # bấm vào hình thì đọc tên
    for t, nm in names.items():
        s += [f'Đúng rồi! Là {n}.' for n in nm]
    s += list(ask.values())
    # (kiểu, dãy 5 phần tử đầu) của 6 vòng không phải âm thanh
    seqs = [('color', ['đỏ', 'xanh dương', 'đỏ', 'xanh dương', 'đỏ']),
            ('color', ['vàng', 'vàng', 'xanh lá', 'vàng', 'vàng']),
            ('shape', ['hình tròn', 'hình vuông'] * 2 + ['hình tròn']),
            ('shape', ['hình tròn', 'hình tam giác', 'hình ngôi sao', 'hình tròn', 'hình tam giác']),
            ('animal', ['mèo', 'gà con', 'mèo', 'gà con', 'mèo']),
            ('animal', ['cá', 'cá', 'mèo', 'cá', 'cá'])]
    for t, seq in seqs:
        w = ', '.join(seq)
        s.append(f'{w[0].upper() + w[1:]}… {ask[t]}')
    s += ['Con nhìn lại từ đầu nhé, thử hình đang sáng xem!', 'Con nghe lại từ đầu, rồi thử hình đang sáng nhé!',
          'Chưa đúng rồi, con nhìn lại nhé!', 'Chưa đúng rồi, con nghe lại nhé!']
    # Robot
    s += ['lên', 'sang phải', 'xuống', 'sang trái',
          'Robot muốn ăn táo! Con xếp mũi tên rồi bấm nút Chạy nhé.',
          'Con xếp mũi tên để robot tới chỗ quả táo nhé!',
          'Có đá chắn đường! Con tìm đường khác cho robot nhé.',
          'Con bấm mũi tên trước, rồi mới bấm Chạy nhé!',
          'Chưa tới quả táo. Con thêm mũi tên nhé!',
          'Ối, đụng rồi! Con sửa lại mũi tên nhé.']
    s += [f'Robot ăn được táo rồi! Con dùng {n} mũi tên.' for n in range(1, 11)]
    seen, out = set(), []
    for x in s:
        if x not in seen:
            seen.add(x); out.append(x)
    return out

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
