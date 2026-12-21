#!/usr/bin/env python3
"""Instantiate static weights from the @fontsource-variable WOFF2 files (Inter, Sora, Lexend – SIL OFL 1.1).

Chromium embeds variable fonts in PDFs as Type 3 glyph procedures; static instances embed as proper
CID TrueType fonts (selectable, searchable, smaller). Run once after a font update (needs fonttools + brotli):
  python3 -m venv /tmp/fv && /tmp/fv/bin/pip install fonttools brotli
  /tmp/fv/bin/python catalog/scripts/make_static_fonts.py
Writes catalog/assets/fonts/<family>-<subset>-<weight>.woff2 and fonts.json (unicode ranges).
"""
import json, os, re
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
SRC = os.path.join(ROOT, 'web', 'node_modules', '@fontsource-variable')
OUT = os.path.join(ROOT, 'catalog', 'assets', 'fonts')
PLAN = {
    'inter': {'css': 'wght.css', 'family': 'LC Inter', 'subsets': ['latin', 'latin-ext', 'vietnamese'], 'weights': [400, 500, 600, 700]},
    'sora': {'css': 'index.css', 'family': 'LC Sora', 'subsets': ['latin', 'latin-ext'], 'weights': [300, 500, 600, 700]},
    'lexend': {'css': 'index.css', 'family': 'LC Lexend', 'subsets': ['latin', 'latin-ext', 'vietnamese'], 'weights': [500, 600]},
}
os.makedirs(OUT, exist_ok=True)
faces = []
for fam, cfg in PLAN.items():
    css = open(os.path.join(SRC, fam, cfg['css']), encoding='utf-8').read()
    ranges = {}
    for block in re.findall(r'@font-face\s*{([^}]*)}', css):
        m = re.search(r'files/[a-z]+-([a-z-]+)-wght-normal\.woff2', block)
        u = re.search(r'unicode-range:\s*([^;]+);', block)
        if m and u:
            ranges[m.group(1)] = u.group(1).strip()
    for sub in cfg['subsets']:
        src = os.path.join(SRC, fam, 'files', f'{fam}-{sub}-wght-normal.woff2')
        for w in cfg['weights']:
            f = TTFont(src)
            inst = instantiateVariableFont(f, {'wght': w}, updateFontNames=False)
            inst.flavor = 'woff2'
            name = f'{fam}-{sub}-{w}.woff2'
            inst.save(os.path.join(OUT, name))
            faces.append({'family': cfg['family'], 'weight': w, 'file': name, 'range': ranges[sub]})
json.dump(faces, open(os.path.join(OUT, 'fonts.json'), 'w'), indent=1)
print(len(faces), 'faces')
