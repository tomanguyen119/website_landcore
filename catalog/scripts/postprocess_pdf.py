#!/usr/bin/env python3
"""Set PDF metadata, language, bookmarks and viewer preferences on a catalog PDF (in place).

usage: postprocess_pdf.py <file.pdf> <meta.json>
meta.json: {"title","author","subject","keywords","creator","lang","bookmarks":[{"title","page"}]}
"""
import json
import os
import sys

from pypdf import PdfReader, PdfWriter
from pypdf.generic import NameObject, TextStringObject, BooleanObject, DictionaryObject


def main():
    pdf, meta_path = sys.argv[1], sys.argv[2]
    meta = json.load(open(meta_path, encoding='utf-8'))
    reader = PdfReader(pdf)
    writer = PdfWriter(clone_from=reader)
    writer.add_metadata({
        '/Title': meta['title'], '/Author': meta['author'], '/Subject': meta['subject'],
        '/Keywords': meta['keywords'], '/Creator': meta['creator'], '/Producer': 'Chromium (Playwright) + pypdf',
    })
    root = writer._root_object
    root[NameObject('/Lang')] = TextStringObject(meta['lang'])
    vp = DictionaryObject()
    vp[NameObject('/DisplayDocTitle')] = BooleanObject(True)
    root[NameObject('/ViewerPreferences')] = vp
    # replace any outline with the catalog's own bookmarks
    if '/Outlines' in root:
        del root['/Outlines']
    for b in meta['bookmarks']:
        writer.add_outline_item(b['title'], b['page'])
    root[NameObject('/PageMode')] = NameObject('/UseOutlines')
    tmp = pdf + '.tmp'
    with open(tmp, 'wb') as f:
        writer.write(f)
    os.replace(tmp, pdf)


if __name__ == '__main__':
    main()
