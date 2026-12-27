# Draws the app icon (concept B1): a smiling person pressing a red barbell overhead, on a sky-blue wall
# and brown wooden floor, in a hand-drawn crayon look (flat colours, slightly rough edges, faint grain).
# icon-maskable-512.png keeps the figure inside the centre 80% (backgrounds stay full-bleed) so Android's
# circle/squircle crop never cuts the barbell.  Usage: python tools/make_icons.py <outdir>
import sys, math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

S = 1536
BLUE, RED, CORAL, BROWN, BROWN2, NAVY, SKIN, BLUSH, WHITE, INK = (
    "#9BB9EE", "#EE3A1E", "#FF8C6E", "#6B4524", "#9A6535", "#33507E", "#8C5A3A", "#F2A49C", "#FFF8EE", "#1B1B1B")

def hexrgb(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))

def render(scale=1.0):
    rng = np.random.default_rng(7)
    u = S / 100 * scale
    o = S * (1 - scale) / 2
    def P(x, y): return (o + x * u, o + y * u)

    def rough(mask, amt):
        a = np.asarray(mask.filter(ImageFilter.GaussianBlur(5)), dtype=np.float32)
        n = rng.normal(0, 1, (S, S)).astype(np.float32)
        n = np.asarray(Image.fromarray((n * 40 + 128).clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.6)), dtype=np.float32) - 128
        m = ((a + n * amt * 4) > 128).astype(np.uint8) * 255
        return Image.fromarray(m).filter(ImageFilter.GaussianBlur(.8))

    def paint(draw_fn, color, amt=0.85, tex=True):
        m = Image.new("L", (S, S), 0); draw_fn(ImageDraw.Draw(m))
        m = rough(m, amt)
        c = np.zeros((S, S, 3), np.float32) + hexrgb(color)
        if tex:
            c = (c + rng.normal(0, 7, (S, S, 1)).astype(np.float32)).clip(0, 255)
        im.paste(Image.fromarray(c.astype(np.uint8)), (0, 0), m)

    def rect(x0, y0, x1, y1, r=0): return lambda d: d.rounded_rectangle([*P(x0, y0), *P(x1, y1)], radius=r * u, fill=255)
    def ell(x0, y0, x1, y1): return lambda d: d.ellipse([*P(x0, y0), *P(x1, y1)], fill=255)
    def line(pts, w):
        def f(d):
            p = [P(*q) for q in pts]; d.line(p, fill=255, width=int(w * u), joint="curve")
            for x, y in p: d.ellipse([x - w * u / 2, y - w * u / 2, x + w * u / 2, y + w * u / 2], fill=255)
        return f
    def star(cx, cy, r):
        pts = [P(cx + (r if i % 2 == 0 else r * .45) * math.cos(-math.pi / 2 + i * math.pi / 5),
                 cy + (r if i % 2 == 0 else r * .45) * math.sin(-math.pi / 2 + i * math.pi / 5)) for i in range(10)]
        return lambda d: d.polygon(pts, fill=255)

    im = Image.new("RGB", (S, S), BLUE)
    # floor (runs off the bottom edge whatever the scale)
    paint(rect(-60, 80, 160, 200), BROWN)
    for y in (86, 93):
        paint(line([(-60, y), (160, y + .8)], 1.2), BROWN2, .3, False)
    for x, y, r in [(26, 46, 2.6), (77, 50, 2.2), (22, 66, 1.8), (80, 68, 2.4)]:
        paint(star(x, y, r), INK, .2, False)
    # barbell
    paint(rect(14, 17, 86, 22.5, 2), WHITE)
    for x in (20, 80):
        paint(rect(x - 5.5, 5.5, x + 5.5, 34, 3.5), RED)
        paint(rect(x - 1.5, 9, x + 1.5, 30.5, 1), CORAL, tex=False)
    for x in (12.5, 87.5):
        paint(rect(x - 2.8, 11, x + 2.8, 28.5, 2), RED)
    # arms and hands
    paint(line([(31, 21), (34, 40), (42, 52)], 7), SKIN)
    paint(line([(69, 21), (66, 40), (58, 52)], 7), SKIN)
    paint(ell(27.5, 16, 35, 24), SKIN); paint(ell(65, 16, 72.5, 24), SKIN)
    # shirt, legs, head, hair
    paint(rect(37, 52, 63, 75, 7), NAVY)
    paint(rect(38.5, 72, 47, 90, 3.5), BROWN2)
    paint(rect(53, 72, 61.5, 90, 3.5), BROWN2)
    paint(ell(37, 30, 63, 56), SKIN)
    paint(lambda d: d.chord([*P(36.5, 28.5), *P(63.5, 52)], 180, 360, fill=255), BROWN)
    # face: blush, closed happy eyes, smile
    paint(ell(40, 46, 45.5, 50), BLUSH, .3, False)
    paint(ell(54.5, 46, 60, 50), BLUSH, .3, False)
    d = ImageDraw.Draw(im); w = max(1, int(1.1 * u))
    d.arc([*P(42, 41.5), *P(47, 45.5)], 200, 340, fill=INK, width=w)
    d.arc([*P(53, 41.5), *P(58, 45.5)], 200, 340, fill=INK, width=w)
    d.arc([*P(45.5, 45), *P(54.5, 52)], 20, 160, fill=INK, width=w)
    return im

out = sys.argv[1]
full, mask = render(1.0), render(0.8)
for name, s, im in [("icon-192.png", 192, full), ("icon-512.png", 512, full), ("apple-touch-icon.png", 180, full), ("icon-maskable-512.png", 512, mask)]:
    im.resize((s, s), Image.LANCZOS).save(f"{out}/{name}")
