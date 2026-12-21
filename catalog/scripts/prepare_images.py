#!/usr/bin/env python3
"""Prepare catalog screenshots for the Print and Digital editions.

Input: a JSON job file written by build.mjs:
  {"rawDir": "...|null", "publicDir": ".../web/public", "outDir": ".../catalog/out/img",
   "jobs": [{"key": "dashExecutive__content", "id": "dashExecutive", "file": "dashboard/landcore-executive-dashboard",
             "mobile": false, "crop": "content" | "full" | [x0, y0, x1, y1]}]}

Sources (REAL screenshots only, never edited beyond cropping/resizing):
  1. RAW_DIR/<id>.png  – lossless capture from web/scripts/capture-screenshots.cjs (preferred for Print)
  2. web/public/images/modules/<file>.webp or web/public/images/mobile/<file>.webp (committed WebP)

Crops:
  full     – whole screen
  content  – drop the app sidebar (248 css px) and top bar (56 css px)
  [x0,y0,x1,y1] – fractions of the *content* area (sidebar/top bar removed), used to zoom into a region

Outputs:
  print/<key>.png    – full resolution, lossless
  digital/<key>.jpg  – max 1400 px on the long edge (mobile: 700 px wide), JPEG q78, progressive
"""
import json
import os
import sys

from PIL import Image

SIDEBAR = 248  # css px of the LandCore app sidebar at desktop width
TOPBAR = 56    # css px of the app top bar
# Screens rendered on a larger viewport and downscaled to 1600 px in the committed WebP (see LANDCORE-SCREENSHOT-INVENTORY.md)
NATIVE_WIDTH = {
    'dashExecutive': 1840, 'dashSales': 1840, 'dashInventory': 1840, 'dashCollection': 1840, 'dashAgency': 1840,
    'dashMarketing': 1840, 'dashCashflow': 1840, 'priceListVersion': 2000, 'payables': 1920, 'investmentCases': 1920,
    'investmentCompare': 1920,
}
DIGITAL_LONG = 1400
DIGITAL_MOBILE_W = 700
DIGITAL_Q = 78


def load(job, raw_dir, public_dir):
    if raw_dir:
        p = os.path.join(raw_dir, job['id'] + '.png')
        if os.path.exists(p):
            im = Image.open(p).convert('RGB')
            return im, 1.0, p  # raw PNG is at native css px (desktop) or @2x (mobile)
    if job.get('tablet'):
        p = os.path.join(public_dir, 'images', 'screenshots', 'tablet', job['file'] + '.webp')
    else:
        sub = 'mobile' if job['mobile'] else 'modules'
        p = os.path.join(public_dir, 'images', sub, job['file'] + '.webp')
    im = Image.open(p).convert('RGB')
    scale = 1.0 if job['mobile'] else im.width / NATIVE_WIDTH.get(job['id'], im.width)
    return im, scale, p


def crop(im, scale, spec, mobile):
    if spec == 'full' or mobile and spec == 'content':
        base = (0, 0, im.width, im.height)
    else:
        base = (round(SIDEBAR * scale), round(TOPBAR * scale), im.width, im.height)
    if isinstance(spec, list):
        if mobile:
            base = (0, 0, im.width, im.height)
        bx0, by0, bx1, by1 = base
        w, h = bx1 - bx0, by1 - by0
        x0, y0, x1, y1 = spec
        box = (bx0 + round(x0 * w), by0 + round(y0 * h), bx0 + round(x1 * w), by0 + round(y1 * h))
    else:
        box = base
    return im.crop(box)


def main():
    cfg = json.load(open(sys.argv[1], encoding='utf-8'))
    out = cfg['outDir']
    os.makedirs(os.path.join(out, 'print'), exist_ok=True)
    os.makedirs(os.path.join(out, 'digital'), exist_ok=True)
    manifest = {}
    for job in cfg['jobs']:
        im, scale, src = load(job, cfg.get('rawDir'), cfg['publicDir'])
        c = crop(im, scale, job['crop'], job['mobile'])
        p_print = os.path.join(out, 'print', job['key'] + '.png')
        c.save(p_print, optimize=True)
        d = c.copy()
        if job.get('tablet'):
            if d.width > 900:
                d = d.resize((900, round(d.height * 900 / d.width)), Image.LANCZOS)
        elif job['mobile']:
            if d.width > DIGITAL_MOBILE_W:
                d = d.resize((DIGITAL_MOBILE_W, round(d.height * DIGITAL_MOBILE_W / d.width)), Image.LANCZOS)
        else:
            long_edge = max(d.size)
            if long_edge > DIGITAL_LONG:
                f = DIGITAL_LONG / long_edge
                d = d.resize((round(d.width * f), round(d.height * f)), Image.LANCZOS)
        p_dig = os.path.join(out, 'digital', job['key'] + '.jpg')
        d.save(p_dig, quality=DIGITAL_Q, optimize=True, progressive=True)
        manifest[job['key']] = {'w': c.width, 'h': c.height, 'src': src}
    json.dump(manifest, open(os.path.join(out, 'manifest.json'), 'w', encoding='utf-8'), indent=1)
    print(f'prepared {len(manifest)} images')


if __name__ == '__main__':
    main()
