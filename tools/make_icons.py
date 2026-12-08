# Draws the app icon: navy tile, a big lime dumbbell (reads as "workout" even at home-screen size),
# with three small blue quest steps and a flag underneath for the "퀘스트" part.
# icon-maskable-512.png keeps everything inside the centre 80% so Android's circle/squircle crop never cuts it.
import sys
from PIL import Image, ImageDraw
NAVY, LIME, LIMED, PAPER = "#1E2342", "#CEE085", "#A7B862", "#F9FAFC"
STEPS = ["#5A6BC8", "#6F7FD3", "#8592DD"]

def icon(size, scale=1.0):
    S = 4 * size
    im = Image.new("RGB", (S, S), NAVY)
    d = ImageDraw.Draw(im)
    u = S / 100 * scale
    o = S * (1 - scale) / 2
    def R(x0, y0, x1, y1, r, fill):
        d.rounded_rectangle([o + x0 * u, o + y0 * u, o + x1 * u, o + y1 * u], radius=r * u, fill=fill)
    # big dumbbell
    R(24, 37.5, 76, 44.5, 2.5, PAPER)
    R(20, 22, 30, 60, 4, LIME); R(70, 22, 80, 60, 4, LIME)
    R(12, 29, 20.5, 53, 3, LIMED); R(79.5, 29, 88, 53, 3, LIMED)
    # quest steps + flag
    for (x0, y0), c in zip([(24, 77), (39, 71), (54, 65)], STEPS):
        R(x0, y0, x0 + 14, 84, 2, c)
    R(60, 52, 62, 65.5, 1, PAPER)
    d.polygon([(o + 62 * u, o + 52.5 * u), (o + 69 * u, o + 55.2 * u), (o + 62 * u, o + 58 * u)], fill=LIME)
    return im.resize((size, size), Image.LANCZOS)

out = sys.argv[1]
for name, s, sc in [("icon-192.png", 192, 1.0), ("icon-512.png", 512, 1.0), ("apple-touch-icon.png", 180, 1.0), ("icon-maskable-512.png", 512, .8)]:
    icon(s, sc).save(f"{out}/{name}")
