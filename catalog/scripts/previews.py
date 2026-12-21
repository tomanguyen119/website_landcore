#!/usr/bin/env python3
"""Write committed page previews and a contact sheet from the 100-dpi page PNGs.

usage: previews.py <pages-png-dir> <previews-out-dir> <contact-sheet.png>
  -> <previews-out-dir>/page-NN.webp (827 px wide, q80) and a 6 x 4 contact sheet PNG.
"""
import glob
import os
import sys

from PIL import Image


def main():
    src, out, sheet = sys.argv[1], sys.argv[2], sys.argv[3]
    os.makedirs(out, exist_ok=True)
    for f in glob.glob(os.path.join(out, 'page-*.webp')):
        os.remove(f)
    files = sorted(glob.glob(os.path.join(src, 'page-*.png')))
    tw, gap, cols = 300, 14, 6
    th = round(tw * 297 / 210)
    rows = (len(files) + cols - 1) // cols
    W = Image.new('RGB', (cols * tw + (cols + 1) * gap, rows * th + (rows + 1) * gap), '#C9D1DC')
    for i, f in enumerate(files):
        im = Image.open(f).convert('RGB')
        im.save(os.path.join(out, f'page-{i + 1:02d}.webp'), quality=80, method=6)
        W.paste(im.resize((tw, th), Image.LANCZOS), (gap + (i % cols) * (tw + gap), gap + (i // cols) * (th + gap)))
    os.makedirs(os.path.dirname(sheet), exist_ok=True)
    W.save(sheet, optimize=True)
    print('previews:', out, len(files), 'pages; sheet:', sheet)


if __name__ == '__main__':
    main()
