"""Erzeugt die App-Symbole (PNG) ohne Zusatzpakete. Aufruf: python _werkzeug/icons.py
Motiv: Karteikasten von vorn, zwei Karten ragen heraus, die vordere mit rotem Reiter.
Alles liegt im mittleren Kreis mit 80 % Durchmesser, damit das Symbol auch maskiert passt."""
import struct, zlib, pathlib
OUT = pathlib.Path(__file__).resolve().parent.parent
SLATE, BOX, STRIP = (35, 48, 58), (26, 36, 44), (60, 77, 90)
PAPER, PAPER2, RED, RULE = (251, 251, 247), (214, 221, 225), (210, 60, 60), (188, 212, 234)

# Formen in Anteilen der Kantenlänge: (x0, y0, x1, y1, Eckenradius, Farbe); spätere liegen oben.
SHAPES = [
    (.25, .27, .71, .56, .015, PAPER2),   # hintere Karte
    (.29, .22, .41, .28, .012, PAPER2),   # ihr Reiter
    (.29, .33, .75, .56, .015, PAPER),    # vordere Karte
    (.31, .375, .73, .385, 0, RULE),      # Linie auf der vorderen Karte
    (.31, .415, .73, .425, 0, RULE),
    (.59, .275, .73, .345, .014, RED),    # roter Reiter der vorderen Karte
    (.59, .31, .73, .345, 0, RED),        # unten eckig, damit er an der Karte sitzt
    (.21, .48, .79, .78, .03, STRIP),     # Kastenwand vorn
    (.21, .48, .79, .505, 0, BOX),        # Kante oben
    (.42, .58, .58, .67, .01, PAPER),     # Etikett
]

def inside(px, py, s):
    x0, y0, x1, y1, r, _ = s
    if px < x0 or px > x1 or py < y0 or py > y1:
        return False
    if r <= 0:
        return True
    cx = min(max(px, x0 + r), x1 - r)
    cy = min(max(py, y0 + r), y1 - r)
    return (px - cx) ** 2 + (py - cy) ** 2 <= r * r

def color_at(px, py):
    c = SLATE
    for s in SHAPES:
        if inside(px, py, s):
            c = s[5]
    return c

def icon(size, path, ss=4):
    rows = []
    for y in range(size):
        row = bytearray([0])
        for x in range(size):
            corners = [color_at((x + dx) / size, (y + dy) / size) for dx in (0, 1) for dy in (0, 1)]
            if all(c == corners[0] for c in corners):
                row += bytes(corners[0])
                continue
            acc = [0, 0, 0]
            for sy in range(ss):
                for sx in range(ss):
                    c = color_at((x + (sx + .5) / ss) / size, (y + (sy + .5) / ss) / size)
                    for i in range(3):
                        acc[i] += c[i]
            row += bytes(round(a / (ss * ss)) for a in acc)
        rows.append(bytes(row))
    def chunk(t, d): return struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
    png = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', size, size, 8, 2, 0, 0, 0)) + chunk(b'IDAT', zlib.compress(b''.join(rows), 9)) + chunk(b'IEND', b'')
    (OUT / path).write_bytes(png)

for s in (180, 192, 512):
    icon(s, f'icon-{s}.png')
print('ok')
