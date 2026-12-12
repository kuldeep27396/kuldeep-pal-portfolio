# Cut public/og.png from about 410 KB to about 110 KB by keeping 256 colours.
# The card is flat type on a cream background with one photo, so a palette loses nothing visible
# and the letter edges stay crisp, which a JPEG would not.
#
# Optional: needs Pillow (python3 -m pip install Pillow). Run after scripts/og-render.mjs:
#   python3 -I scripts/og-shrink.py public/og.png
import os
import sys
from PIL import Image

path = sys.argv[1] if len(sys.argv) > 1 else "public/og.png"
before = os.path.getsize(path)
image = Image.open(path).convert("RGB")
image.quantize(colors=256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.FLOYDSTEINBERG).save(
    path, format="PNG", optimize=True
)
print(f"{path}: {before // 1024} KB -> {os.path.getsize(path) // 1024} KB")
