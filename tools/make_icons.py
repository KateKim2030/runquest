# Draws the app icon ("퀘스트 계단"): navy tile, three blue steps, lime flag on top, dumbbell on the first step.
# icon-maskable-512.png keeps everything inside the centre 80% so Android's circle/squircle crop never cuts the flag.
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
    for (x0, y0), c in zip([(18, 66), (40, 52), (62, 38)], STEPS):
        R(x0, y0, x0 + 22, 84, 3, c)
    # flag on the top step
    R(71.5, 16, 74, 39, 1.2, PAPER)
    d.polygon([(o + 74 * u, o + 17 * u), (o + 88 * u, o + 22.5 * u), (o + 74 * u, o + 28 * u)], fill=LIME)
    # dumbbell standing on the first step
    cx, cy, w = 29, 55, 24
    h = w * .52
    R(cx - w * .30, cy - w * .035, cx + w * .30, cy + w * .035, w * .03, PAPER)
    for s in (-1, 1):
        x0 = cx + s * w * .22
        R(min(x0, x0 + s * w * .10), cy - h / 2, max(x0, x0 + s * w * .10), cy + h / 2, w * .035, LIME)
        x1 = cx + s * w * .32
        R(min(x1, x1 + s * w * .07), cy - h * .34, max(x1, x1 + s * w * .07), cy + h * .34, w * .025, LIMED)
    return im.resize((size, size), Image.LANCZOS)

out = sys.argv[1]
for name, s, sc in [("icon-192.png", 192, 1.0), ("icon-512.png", 512, 1.0), ("apple-touch-icon.png", 180, 1.0), ("icon-maskable-512.png", 512, .8)]:
    icon(s, sc).save(f"{out}/{name}")
