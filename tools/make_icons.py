# Builds the app icons from tools/icon-source.png (a woman with a ponytail lifting a barbell on a calm blue
# background, generated with ChatGPT from the user's own description).
# - icon-192 / icon-512 / apple-touch-icon: a slightly tighter square crop so the figure reads bigger.
# - icon-maskable-512: the whole picture shrunk onto the same blue, so Android's circle crop
#   (safe zone = centre 80%) never cuts the barbell plates or shoes.
# Usage: python tools/make_icons.py <outdir>
import sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
src = Image.open(os.path.join(HERE, "icon-source.png")).convert("RGB")
W, H = src.size

# tight crop around the figure (bounds measured on the 1254px source)
box = (round(W * 102 / 1254), round(H * 130 / 1254), round(W * 1102 / 1254), round(H * 1130 / 1254))
tight = src.crop(box)

# maskable: shrink, then lay onto the edge blue with a soft seam
a = np.asarray(src, dtype=np.float32)
edge = np.concatenate([a[:8].reshape(-1, 3), a[-8:].reshape(-1, 3), a[:, :8].reshape(-1, 3), a[:, -8:].reshape(-1, 3)])
bg = tuple(int(v) for v in edge.mean(0))
k = 0.94
s = round(W * k)
mask_img = Image.new("RGB", (W, H), bg)
small = src.resize((s, s), Image.LANCZOS)
feather = Image.new("L", (s, s), 0)
pad = round(s * .04)
ImageDraw.Draw(feather).rectangle([pad, pad, s - pad, s - pad], fill=255)
feather = feather.filter(ImageFilter.GaussianBlur(pad / 2))
mask_img.paste(small, ((W - s) // 2, (H - s) // 2), feather)

out = sys.argv[1]
for name, size, im in [("icon-192.png", 192, tight), ("icon-512.png", 512, tight),
                       ("apple-touch-icon.png", 180, tight), ("icon-maskable-512.png", 512, mask_img)]:
    im.resize((size, size), Image.LANCZOS).save(f"{out}/{name}")
