#!/usr/bin/env python3
"""Write placeholder PNGs for every image in the repo, then convert them to JPEG with sips.

Local-preview only: the real photos are not checked out (sparse checkout).
Each placeholder is a dark gradient with its filename number drawn big.
Usage: python3 tools/make-placeholders.py  (run from repo root)
"""
import struct, subprocess, zlib, colorsys, os, re, tempfile

FONT = {  # 5x7 bitmap glyphs
    '0': ["01110","10001","10011","10101","11001","10001","01110"],
    '1': ["00100","01100","00100","00100","00100","00100","01110"],
    '2': ["01110","10001","00001","00010","00100","01000","11111"],
    '3': ["11110","00001","00001","01110","00001","00001","11110"],
    '4': ["00010","00110","01010","10010","11111","00010","00010"],
    '5': ["11111","10000","11110","00001","00001","10001","01110"],
    '6': ["00110","01000","10000","11110","10001","10001","01110"],
    '7': ["11111","00001","00010","00100","01000","01000","01000"],
    '8': ["01110","10001","10001","01110","10001","10001","01110"],
    '9': ["01110","10001","10001","01111","00001","00010","01100"],
    'C': ["01110","10001","10000","10000","10000","10001","01110"],
    '-': ["00000","00000","00000","11111","00000","00000","00000"],
}

def png(path, w, h, label, hue):
    scale = max(4, w // 60)
    gw, gh = len(label) * 6 * scale - scale, 7 * scale
    ox, oy = (w - gw) // 2, (h - gh) // 2
    rows = []
    for y in range(h):
        row = bytearray(b'\x00')
        t = y / h
        r, g, b = colorsys.hls_to_rgb(hue, 0.10 + 0.14 * (1 - t), 0.35)
        base = (int(r * 255), int(g * 255), int(b * 255))
        for x in range(w):
            px = base
            gx, gy = x - ox, y - oy
            if 0 <= gx < gw and 0 <= gy < gh:
                ci, cx = divmod(gx // scale, 6)
                if cx < 5 and FONT[label[ci]][gy // scale][cx] == '1':
                    px = (240, 235, 227)
            row += bytes(px)
        rows.append(bytes(row))
    raw = zlib.compress(b''.join(rows), 6)
    chunk = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d))
    with open(path, 'wb') as f:
        f.write(b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0))
                + chunk(b'IDAT', raw) + chunk(b'IEND', b''))

names = subprocess.check_output(['git', 'ls-tree', '--name-only', 'HEAD'], text=True).split()
images = [n for n in names if re.search(r'\.jpe?g$', n, re.I)]
tmp = tempfile.mkdtemp()
for name in images:
    stem = os.path.splitext(name)[0]
    m = re.match(r'(carousel-)?(\d+)$', stem)
    label = ('C' if m.group(1) else '') + m.group(2)
    n = int(m.group(2))
    portrait = m.group(1) or n >= 20  # gallery/carousel slots are tall
    w, h = (480, 600) if portrait else (640, 427)
    p = os.path.join(tmp, stem + '.png')
    png(p, w, h, label, (n * 0.137) % 1)
    subprocess.run(['sips', '-s', 'format', 'jpeg', '-s', 'formatOptions', '70', p, '--out', name],
                   check=True, capture_output=True)
    print('wrote', name, f'{w}x{h}')
