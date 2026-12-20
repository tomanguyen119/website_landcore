// Renders a 1200×630 Open Graph card per article and locale: public/images/og/<article-key>-<locale>.jpg
// LandCore brand: Deep Navy #0B1F3B, Refined Gold #D4AF6B, Tech Teal #5EC8E5, Sora (headings) / Inter, parcel-grid motif.
// Left: wordmark, topic, title; right: the article's REAL cover screenshot (content/shots.ts) when it has been captured,
// otherwise only the parcel-grid motif (never a drawn "screenshot").
// Usage: npm run articles:og [-- <article-key>] [--force]   (needs Playwright Chromium). Skips existing images unless --force.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'public/images/og');
const force = process.argv.includes('--force');
const only = process.argv.slice(2).find(a => !a.startsWith('--'));
fs.mkdirSync(outDir, { recursive: true });

const shotsSrc = fs.readFileSync(path.join(root, 'src/content/shots.ts'), 'utf8');
const shotFiles = Object.fromEntries([...shotsSrc.matchAll(/(\w+): '([\w/-]*landcore-[\w-]+)'/g)].map(m => [m[1], m[2]]));
const shotPathOf = id => {
  const f = shotFiles[id];
  if (!f) return undefined;
  const cands = id.startsWith('mobile') ? [`public/images/mobile/${f}.webp`] : [`public/images/modules/${f}-800.webp`, `public/images/modules/${f}.webp`];
  return cands.map(c => path.join(root, c)).find(p => fs.existsSync(p));
};
const dataUri = (file, mime) => `data:${mime};base64,${fs.readFileSync(file).toString('base64')}`;

/** Inline fonts as data URIs (file:// is blocked in setContent pages). Same rule as the site (src/index.css):
 *  Sora for English headings, Lexend for Vietnamese headings (Sora has no Vietnamese letters), Inter for text.
 *  Falls back to Manrope when the design-system font files are missing. */
function fontCss() {
  const css = [];
  const local = path.join(root, 'src/assets/fonts');
  const files = fs.existsSync(local) ? fs.readdirSync(local) : [];
  const face = (fam, file) => `@font-face{font-family:'${fam}';font-weight:100 900;src:url(data:font/woff2;base64,${fs.readFileSync(path.join(local, file)).toString('base64')}) format('woff2');}`;
  const pick = (fam, re) => { const fs_ = files.filter(f => re.test(f)); fs_.forEach(f => css.push(face(fam, f))); return fs_.length > 0; };
  const hasEn = pick('OG Display en', /^sora.*\.woff2$/i);
  const hasVi = pick('OG Display vi', /^lexend.*\.woff2$/i);
  const inter = files.find(f => /^inter.*\.woff2$/i.test(f));
  if (inter) css.push(face('OG Text', inter));
  for (const [pkg, fams] of [['@fontsource-variable/inter/index.css', inter ? [] : ['OG Text']], ['@fontsource-variable/manrope/index.css', [...(hasEn ? [] : ['OG Display en']), ...(hasVi ? [] : ['OG Display vi'])]]]) {
    if (!fams.length) continue;
    let p;
    try { p = require.resolve(pkg); } catch { continue; }
    const s = fs.readFileSync(p, 'utf8').split('/*').filter(b => /latin|vietnamese/.test(b)).map(b => '/*' + b).join('')
      .replace(/url\(\.\/files\/([^)]+)\)/g, (_, n) => `url(data:font/woff2;base64,${fs.readFileSync(path.join(path.dirname(p), 'files', n)).toString('base64')})`);
    for (const fam of fams) css.push(s.replace(/font-family: '[^']+'/g, `font-family: '${fam}'`));
  }
  return css.join('\n');
}
const fonts = fontCss();
const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

/** Parcel-grid motif: a plot map whose filled cells depend on the article key (stable per article). */
function parcels(key, cols = 9, rows = 7) {
  let h = 0;
  for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const cells = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    h = (h * 1103515245 + 12345) >>> 0;
    const r = (h >>> 16) % 100;
    const fill = r < 9 ? '#D4AF6B' : r < 17 ? '#5EC8E5' : r < 30 ? 'rgba(255,255,255,.10)' : 'rgba(255,255,255,.035)';
    cells.push(`<rect x="${x * 46}" y="${y * 46}" width="40" height="40" rx="5" fill="${fill}" />`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${cols * 46}" height="${rows * 46}" viewBox="0 0 ${cols * 46} ${rows * 46}">${cells.join('')}</svg>`;
}
const mark = `<svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true"><rect x="2" y="2" width="16" height="16" rx="3" fill="#D4AF6B"/><rect x="22" y="2" width="16" height="16" rx="3" fill="none" stroke="#5EC8E5" stroke-width="2.5"/><rect x="2" y="22" width="16" height="16" rx="3" fill="none" stroke="#5EC8E5" stroke-width="2.5"/><rect x="22" y="22" width="16" height="16" rx="3" fill="#fff"/></svg>`;

const dir = path.join(root, 'src/content/articles');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort();
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
let made = 0, skipped = 0, noShot = 0;
try {
  for (const f of files) {
    const a = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    if (only && a.key !== only) continue;
    const shot = shotPathOf(a.cover);
    if (!shot) noShot++;
    const mobile = a.cover.startsWith('mobile');
    for (const locale of ['vi', 'en']) {
      const out = path.join(outDir, `${a.key}-${locale}.jpg`);
      if (!force && fs.existsSync(out)) { skipped++; continue; }
      const t = a[locale];
      const len = t.title.length;
      const size = len > 80 ? 40 : len > 62 ? 45 : 50;
      const right = shot
        ? `<img class="shot${mobile ? ' mobile' : ''}" src="${dataUri(shot, 'image/webp')}" alt="">`
        : `<div class="motif big">${parcels(a.key, 10, 9)}</div>`;
      await page.setContent(`<!doctype html><html lang="${locale}"><head><meta charset="utf-8"><style>${fonts}
        * { margin: 0; box-sizing: border-box; }
        body { width: 1200px; height: 630px; overflow: hidden; background: #0B1F3B; font-family: 'OG Text', sans-serif; color: #fff; position: relative; }
        .glow { position: absolute; right: -120px; top: -180px; width: 640px; height: 640px; border-radius: 50%; background: radial-gradient(circle, rgba(94,200,229,.22), transparent 65%); }
        .glow2 { position: absolute; left: -200px; bottom: -260px; width: 620px; height: 620px; border-radius: 50%; background: radial-gradient(circle, rgba(212,175,107,.20), transparent 65%); }
        .motif { position: absolute; left: 470px; top: 330px; opacity: .55; transform: rotate(-8deg); }
        .motif.big { left: 700px; top: 70px; opacity: .9; transform: rotate(-6deg); }
        .left { position: absolute; left: 64px; top: 54px; bottom: 54px; width: 610px; display: flex; flex-direction: column; }
        .brand { display: flex; align-items: center; gap: 12px; font-family: 'OG Display en', sans-serif; font-weight: 700; font-size: 30px; letter-spacing: -.01em; }
        .brand small { display: block; font-family: 'OG Text', sans-serif; font-weight: 500; font-size: 13px; letter-spacing: .16em; text-transform: uppercase; color: #5EC8E5; margin-top: 2px; }
        .cat { margin-top: auto; display: inline-flex; align-self: flex-start; color: #0B1F3B; background: #D4AF6B; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; font-size: 16px; padding: 7px 14px; border-radius: 999px; }
        h1 { font-family: 'OG Display ${locale}', sans-serif; font-weight: 700; font-size: ${size}px; line-height: 1.14; letter-spacing: -.015em; margin-top: 18px; display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical; overflow: hidden; }
        .site { margin-top: 24px; font-size: 18px; color: rgba(255,255,255,.72); }
        .site b { color: #D4AF6B; font-weight: 600; }
        .shot { position: absolute; left: 724px; top: 84px; width: 720px; border-radius: 14px; box-shadow: 0 30px 70px rgba(0,0,0,.5); border: 6px solid rgba(255,255,255,.10); }
        .shot.mobile { left: 800px; top: 60px; width: 300px; border-radius: 28px; border-width: 8px; border-color: #13294B; }
        .bar { position: absolute; left: 0; right: 0; bottom: 0; height: 10px; background: linear-gradient(90deg, #D4AF6B, #5EC8E5); }
      </style></head><body><div class="glow"></div><div class="glow2"></div>
        ${shot ? `<div class="motif">${parcels(a.key)}</div>` : ''}${right}
        <div class="left">
          <div class="brand">${mark}<span>LandCore<small>The Real Estate Operating System</small></span></div>
          <p class="cat">${esc(t.category)}</p><h1>${esc(t.title)}</h1>
          <p class="site"><b>landcore.vn</b> · ${locale === 'vi' ? 'Tài nguyên' : 'Resources'} · Powered by xFlow AI</p>
        </div>
        <div class="bar"></div></body></html>`, { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: out, type: 'jpeg', quality: 82 });
      made++;
    }
  }
} finally { await browser.close(); }
console.log(`OG images: ${made} rendered, ${skipped} already present → public/images/og/${noShot ? ` (${noShot} article(s) without a captured cover screenshot: motif only – re-run with --force after screenshots exist)` : ''}`);
