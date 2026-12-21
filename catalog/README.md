# LandCore Product Catalog – source and update guide

This folder holds the editable source of the LandCore product catalog. The build produces:

- **PDFs**, in `web/public/documents/`:
  - `LandCore-Product-Catalog-VI.pdf`
  - `LandCore-Product-Catalog-EN.pdf`
  - `LandCore-Product-Catalog-VI-Digital.pdf`
  - `LandCore-Product-Catalog-EN-Digital.pdf`
  The plain files are the **Print** edition (lossless screenshots). `-Digital` is the size-optimised edition for the website, e-mail and Zalo.
- **Cover images**, in `web/public/images/catalog/`: `catalog-cover-{vi,en}.webp` (1200 px), `-600.webp` and `.png`.
- **Page previews**, in `catalog/previews/{vi,en}/page-NN.webp`.
- **Contact sheets**: `review-preview/catalog-{vi,en}-pages.png`. Note that `review-preview/` is git-ignored.

The design rules are in `LANDCORE-CATALOG-DESIGN-SPEC.md`. The page-by-page copy, and which screenshot each page uses, is in `LANDCORE-CATALOG-CONTENT-VI.md` and `LANDCORE-CATALOG-CONTENT-EN.md`; both are generated. How the website serves the files is described in `LANDCORE-CATALOG-DEPLOYMENT.md`.

## Layout of this folder

| Path | What it is |
|---|---|
| `pages.mjs` | The 24-page structure shared by both languages. For each page: layout, theme (navy/light/split), screenshots with crop, icons. |
| `content.vi.json`, `content.en.json` | All copy, keyed by page id. The two languages are written separately (not machine-translated). |
| `template/catalog.css` | A4 print stylesheet: colours, type, grid, device frames, layouts. |
| `build.mjs` | Renders HTML, prints PDFs with Chromium (Playwright), post-processes them, and makes previews and covers. |
| `scripts/prepare_images.py` | Crops and resizes the real screenshots. Print gets lossless PNG; Digital gets JPEG q78 at ≤ 1400 px. |
| `scripts/postprocess_pdf.py` | Writes PDF metadata, `/Lang`, bookmarks and viewer preferences (pypdf). |
| `scripts/covers.py`, `scripts/previews.py` | Website cover images, per-page WebP previews and contact sheets. |
| `scripts/content-md.mjs` | Regenerates `LANDCORE-CATALOG-CONTENT-{VI,EN}.md`. |
| `scripts/make_static_fonts.py` | One-off: builds the static Inter, Sora and Lexend instances in `assets/fonts/` (variable fonts embed badly in PDF). |
| `assets/fonts/` | Static WOFF2 fonts (SIL OFL 1.1, licences included) and `fonts.json`. |
| `assets/landcore-icons.svg` | LandCore brand icon sprite, copied from the product design system. |
| `assets/qr-landcore-vn.svg` | QR code pointing to https://landcore.vn. |
| `out/` | Build scratch: HTML, prepared images, 100-dpi PNG pages. Git-ignored. |

## Requirements

- Node 18+ with Playwright and Chromium. A global install is fine: the build calls `require('playwright')` and **adds nothing to `web/package.json`**.
- Python 3 with Pillow and pypdf.
- poppler-utils (`pdftoppm`) for previews and covers.
- The screenshot ids come from `web/src/content/shots.ts`, and the images from `web/public/images/{modules,mobile,screenshots/tablet}`. Run `npm install` in `web/` once if you need to regenerate the fonts, since they come from `@fontsource-variable/*`.

## Build

```bash
# from the repo root
node catalog/build.mjs                       # VI + EN, Print + Digital, previews, covers
node catalog/build.mjs --lang en             # one language
node catalog/build.mjs --edition digital     # one edition (quick check while editing)
RAW_DIR=/path/to/raw-pngs node catalog/build.mjs   # use lossless captures (recommended for the Print edition)
node catalog/scripts/content-md.mjs          # refresh LANDCORE-CATALOG-CONTENT-*.md after changing copy or shots
```

A full build takes about 30 seconds. The build stops if an image fails to load. It prints `! overflow` with the page and element if any content runs past the page's content area: fix the copy or the CSS until there are no warnings.

`RAW_DIR` is a folder of `<shotId>.png` files, as written by `node web/scripts/capture-screenshots.cjs` (review mode, without `--write`). Without it, the build uses the committed WebP screenshots, which is fine for Digital and slightly softer for Print.

## Common updates

**Change wording**
1. Edit `content.vi.json` and/or `content.en.json`. The keys are the page ids from `pages.mjs`.
2. Rebuild, then run `content-md.mjs`.
3. Keep both languages saying the same thing. Copy must stay factual: no invented customers, figures, ROI, prices, SLAs or certifications.
4. Features that are not finished must carry the "Một phần / Partial" or "Đang phát triển · Roadmap / Roadmap" status: `pointStatus` on feature pages, `capabilities` on the AI page.

**Replace or add a screenshot**
1. Capture the screen with demo data only, using the website tooling, so the id lands in `web/src/content/shots.ts`.
2. Reference the id in `pages.mjs` (`hero`, `phone`, `shots[]`, `phones[]`, `menu`, `tablet`).
3. Pick a crop:
   - `'content'` removes the sidebar and top bar;
   - `'full'`;
   - `[x0, y0, x1, y1]` zooms into a region of the content area.
4. Add or adjust the caption under the same key in both content files.

Never draw a UI and present it as the product. Diagrams belong in layouts and must keep the "illustrative" label.

**Feature status changes** (for example, a roadmap item ships)
- Update the relevant `pointStatus` / `capabilities` entry and its `note` in both languages.
- Update the edition label (`common.edition`, for example "Phiên bản 03/2027" / "Edition 03/2027") and `contact.disclaimer`.

**Contact details, demo link or QR**
- Labels, founder name and demo URL are in `content.*.json → contact`. The phone number and e-mail, both text and `tel:` / `mailto:` links, are set once in the `L.contact` layout in `build.mjs`.
- To change the QR target, regenerate `assets/qr-landcore-vn.svg`, for example in a throwaway venv:
  `python -m venv /tmp/q && /tmp/q/bin/pip install segno && /tmp/q/bin/python -c "import segno; segno.make('https://landcore.vn', error='q').save('catalog/assets/qr-landcore-vn.svg', scale=1, dark='#0b1f3b', border=4)"`
  Then add `viewBox` if it is missing, and check that it decodes.

**Add or remove a page**
- Add an entry to `pages.mjs` with an existing layout, or add a layout function in `build.mjs` (object `L`) plus CSS.
- Add the copy to both content files and the TOC group in `content.*.json → toc.groups`.
- Keep the total at 20–24 pages. Page numbers, the TOC and bookmarks update automatically.

## QA checklist before publishing

1. Build with no `! overflow` warnings.
2. Open `review-preview/catalog-{vi,en}-pages.png`, then look at **every** page in `catalog/out/pages/{vi,en}/` at 100 % zoom. Check Vietnamese diacritics, clipped text, alignment and screenshot content (demo data only).
3. Check fonts: `pdffonts <pdf>` lists only embedded CID TrueType fonts (Inter, Sora, Lexend; Liberation Sans is the fallback for the "→" and "≠" glyphs).
4. Check links: the footer links to `https://landcore.vn/`; the contact page has `/vi/demo` or `/en/demo`, `tel:+84988849119` and `mailto:`.
5. Check the QR code decodes to `https://landcore.vn` from the rendered PDF page.
6. Check the PDFs with `pdfinfo`: 24 pages, A4, tagged, title and author.
7. Check sizes: Digital about 6 MB; Print about 7 MB.
