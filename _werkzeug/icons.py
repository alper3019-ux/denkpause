"""Erzeugt die App-Icons (PNG) ohne Zusatzpakete. Aufruf: python _werkzeug/icons.py"""
import math, struct, zlib, pathlib
OUT = pathlib.Path(__file__).resolve().parent.parent
BG, FG = (17, 21, 26), (124, 201, 174)
def icon(size, path, ss=3):
    c = size / 2; R = size * .30; w = size * .055; bw = size * .062; bh = size * .24; g = size * .07
    rows = []
    for y in range(size):
        row = bytearray([0])
        for x in range(size):
            hit = 0
            for sy in range(ss):
                for sx in range(ss):
                    px, py = x + (sx + .5) / ss, y + (sy + .5) / ss
                    on = abs(math.hypot(px - c, py - c) - R) <= w / 2
                    if not on and abs(py - c) <= bh / 2:
                        on = abs(px - (c - g / 2 - bw / 2)) <= bw / 2 or abs(px - (c + g / 2 + bw / 2)) <= bw / 2
                    hit += on
            a = hit / (ss * ss)
            row += bytes(round(BG[i] * (1 - a) + FG[i] * a) for i in range(3))
        rows.append(bytes(row))
    def chunk(t, d): return struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
    png = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', size, size, 8, 2, 0, 0, 0)) + chunk(b'IDAT', zlib.compress(b''.join(rows), 9)) + chunk(b'IEND', b'')
    (OUT / path).write_bytes(png)
for s in (180, 192, 512): icon(s, f'icon-{s}.png')
print('ok')
