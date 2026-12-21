#!/usr/bin/env python3
"""Write website cover images from a rendered page-1 PNG.

usage: covers.py <page1.png> <out-prefix>
  -> <out-prefix>.webp (1200 px wide), <out-prefix>-600.webp (600 px wide), <out-prefix>.png (1200 px, fallback / OG use)
"""
import sys

from PIL import Image


def main():
    src, prefix = sys.argv[1], sys.argv[2]
    im = Image.open(src).convert('RGB')
    for w, suffix in ((1200, ''), (600, '-600')):
        r = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
        r.save(f'{prefix}{suffix}.webp', quality=86, method=6)
        if suffix == '':
            r.save(f'{prefix}.png', optimize=True)
    print('covers:', prefix)


if __name__ == '__main__':
    main()
