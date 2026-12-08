# Draws the app icon: night-sky square, orange track arc, gold star flag, dumbbell node.
import sys
from PIL import Image, ImageDraw
def icon(size):
    S = 4 * size
    im = Image.new("RGB", (S, S), "#ECEEF2")
    d = ImageDraw.Draw(im)
    u = S / 100
    for x, y, r in [(18, 16, .9), (80, 12, .7), (66, 30, .6), (12, 44, .6)]:
        d.ellipse([(x - r) * u, (y - r) * u, (x + r) * u, (y + r) * u], fill="#4558BA")
    # hill path
    d.ellipse([-30 * u, 62 * u, 130 * u, 160 * u], fill="#4558BA")
    # dashed path dots climbing to flag
    for i, (x, y) in enumerate([(22, 82), (34, 76), (46, 71), (58, 67)]):
        d.ellipse([(x - 3.2) * u, (y - 3.2) * u, (x + 3.2) * u, (y + 3.2) * u], fill="#CEE085")
    # flag pole + flag
    d.rounded_rectangle([68 * u, 28 * u, 72 * u, 70 * u], radius=2 * u, fill="#161B3D")
    d.polygon([(72 * u, 29 * u), (92 * u, 37 * u), (72 * u, 46 * u)], fill="#CEE085")
    # GO node
    d.ellipse([24 * u, 30 * u, 56 * u, 62 * u], fill="#161B3D", outline="#161B3D", width=int(2.6 * u))
    # dumbbell inside the node (헬스퀘스트)
    d.rounded_rectangle([31 * u, 44.6 * u, 49 * u, 47.4 * u], radius=1 * u, fill="#ffffff")
    for x0 in (29.5, 46.5):
        d.rounded_rectangle([x0 * u, 38.5 * u, (x0 + 4) * u, 53.5 * u], radius=1.5 * u, fill="#CEE085")
    for x0 in (27, 51):
        d.rounded_rectangle([x0 * u, 41.5 * u, (x0 + 2.4) * u, 50.5 * u], radius=1 * u, fill="#CEE085")
    return im.resize((size, size), Image.LANCZOS)
out = sys.argv[1]
for name, s in [("icon-192.png", 192), ("icon-512.png", 512), ("apple-touch-icon.png", 180)]:
    icon(s).save(f"{out}/{name}")
