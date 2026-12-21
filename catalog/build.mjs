#!/usr/bin/env node
// LandCore Product Catalog – build script.
//
//   node catalog/build.mjs                 # both languages, Print + Digital editions, previews and covers
//   node catalog/build.mjs --lang vi       # one language
//   node catalog/build.mjs --edition digital
//   RAW_DIR=/path/to/raw-pngs node catalog/build.mjs   # Print edition from lossless captures (preferred)
//
// Requires: node 18+, Playwright (global install is fine: `require('playwright')`), python3 with Pillow and pypdf,
// poppler-utils (pdftoppm) for previews. No dependency is added to web/package.json.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { pages } from './pages.mjs';

const require = createRequire(import.meta.url);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const WEB = path.join(ROOT, 'web');
const PUB = path.join(WEB, 'public');
const OUT = path.join(HERE, 'out');
const DOCS = path.join(PUB, 'documents');
const COVERS = path.join(PUB, 'images', 'catalog');

const args = process.argv.slice(2);
const arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const LANGS = arg('--lang', 'all') === 'all' ? ['vi', 'en'] : [arg('--lang')];
const EDITIONS = arg('--edition', 'all') === 'all' ? ['print', 'digital'] : [arg('--edition')];
const RAW_DIR = process.env.RAW_DIR && fs.existsSync(process.env.RAW_DIR) ? process.env.RAW_DIR : null;

const FILE_NAMES = { print: (l) => `LandCore-Product-Catalog-${l.toUpperCase()}.pdf`, digital: (l) => `LandCore-Product-Catalog-${l.toUpperCase()}-Digital.pdf` };

/* ------------------------------------------------------------------ shots */
const shotsTs = fs.readFileSync(path.join(WEB, 'src', 'content', 'shots.ts'), 'utf8');
const SHOT_FILES = Object.fromEntries([...shotsTs.matchAll(/^\s{2}(\w+): '([^']+)',/gm)].map((m) => [m[1], m[2]]));
const isMobile = (id) => id.startsWith('mobile') || id.startsWith('tablet/');
// Tablet extras (1024×1366): web/public/images/screenshots/tablet/<name>.webp, raw "tablet-<name>.png"
const isTablet = (id) => id.startsWith('tablet/');
const cropKey = (c) => (Array.isArray(c) ? 'z' + c.map((v) => Math.round(v * 100)).join('-') : c || 'full');
const shotKey = (s) => `${s.id.replace('/', '-')}__${cropKey(s.crop ?? (isMobile(s.id) ? 'full' : 'content'))}`;

function collectShots() {
  const list = [];
  const add = (s) => { if (s) list.push({ ...s, crop: s.crop ?? (isMobile(s.id) ? 'full' : 'content') }); };
  for (const p of pages) { add(p.hero); add(p.phone); add(p.menu); add(p.tablet); (p.shots || []).forEach(add); (p.phones || []).forEach(add); }
  const jobs = new Map();
  for (const s of list) {
    if (isTablet(s.id)) {
      const name = s.id.slice(7);
      if (!fs.existsSync(path.join(PUB, 'images', 'screenshots', 'tablet', name + '.webp'))) throw new Error('Unknown tablet shot ' + s.id);
      jobs.set(shotKey(s), { key: shotKey(s).replace('/', '-'), id: 'tablet-' + name, file: name, mobile: true, tablet: true, crop: s.crop });
      continue;
    }
    if (!SHOT_FILES[s.id]) throw new Error(`Unknown shot id "${s.id}" – it must exist in web/src/content/shots.ts`);
    jobs.set(shotKey(s), { key: shotKey(s), id: s.id, file: SHOT_FILES[s.id], mobile: isMobile(s.id), crop: s.crop });
  }
  return [...jobs.values()];
}

function prepareImages() {
  const jobs = collectShots();
  fs.mkdirSync(OUT, { recursive: true });
  const cfg = path.join(OUT, 'image-jobs.json');
  fs.writeFileSync(cfg, JSON.stringify({ rawDir: RAW_DIR, publicDir: PUB, outDir: path.join(OUT, 'img'), jobs }, null, 1));
  execFileSync('python3', [path.join(HERE, 'scripts', 'prepare_images.py'), cfg], { stdio: 'inherit' });
  return JSON.parse(fs.readFileSync(path.join(OUT, 'img', 'manifest.json'), 'utf8'));
}

/* ------------------------------------------------------------------ helpers */
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const icon = (id, cls = 'ico') => `<svg class="${cls}" aria-hidden="true"><use href="#${id}"/></svg>`;
const tile = (id) => `<span class="icon-tile">${icon(id)}</span>`;
const pad = (n) => String(n).padStart(2, '0');
const ARROW = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;

function fontCss() {
  // Static instances (see scripts/make_static_fonts.py): Chromium embeds variable fonts as Type 3, static ones as TrueType.
  const dir = path.join(HERE, 'assets', 'fonts');
  const faces = JSON.parse(fs.readFileSync(path.join(dir, 'fonts.json'), 'utf8'));
  return faces.map((f) => `@font-face{font-family:'${f.family}';font-style:normal;font-weight:${f.weight};font-display:block;src:url(${pathToFileURL(path.join(dir, f.file)).href}) format('woff2');unicode-range:${f.range};}`).join('\n');
}

/** Isometric land-grid motif (brand DNA: the 2:1 land tile). Pure vector: tiles grouped by fading opacity (no masks,
 *  which Chromium would rasterise). (cx, cy) focus and r radius are fractions of the page. */
function landGrid({ w = 210, h = 297, cell = 14, color = '#D4AF6B', opacity = 0.16, cx = 0.7, cy = 0.75, r = 0.75, levels = 7, stroke = 0.18 }) {
  const ch = cell / 2, fx = cx * w, fy = cy * h, R = r * Math.max(w, h);
  const groups = Array.from({ length: levels }, () => []);
  for (let y = -ch; y <= h + ch; y += ch / 2) {
    const odd = Math.round(y / (ch / 2)) % 2 !== 0;
    for (let x = (odd ? cell / 2 : 0) - cell; x <= w + cell; x += cell) {
      const d = Math.hypot(x - fx, y - fy) / R;
      if (d >= 1) continue;
      const lv = Math.min(levels - 1, Math.floor(d * levels));
      groups[lv].push(`M${x.toFixed(2)} ${(y - ch / 2).toFixed(2)}l${cell / 2} ${ch / 2}l${-cell / 2} ${ch / 2}l${-cell / 2} ${-ch / 2}z`);
    }
  }
  const paths = groups.map((g, i) => g.length ? `<path d="${g.join('')}" stroke-opacity="${(opacity * (1 - i / levels)).toFixed(3)}"/>` : '').join('');
  return `<svg class="bg-grid" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="${color}" stroke-width="${stroke}">${paths}</g></svg>`;
}

/** Cover art: navy field, glowing isometric land grid with parcels, roads and the teal core tile. Illustration, not UI. */
function coverArt() {
  const W = 210, H = 297, cell = 16, ch = 8;
  // Isometric tile centred at grid coordinate (i, j) – columns i, rows j (diamond lattice)
  const ox = 46, oy = 246;
  const at = (i, j) => [ox + (i - j) * cell / 2, oy + (i + j) * ch / 2];
  const tilePath = (i, j, s = 1) => { const [x, y] = at(i, j); const a = cell / 2 * s, b = ch / 2 * s; return `M${x} ${y - b}L${x + a} ${y}L${x} ${y + b}L${x - a} ${y}Z`; };
  // deterministic parcel layout
  const parcels = [];
  let seed = 7;
  const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  for (let i = -9; i <= 9; i++) for (let j = -9; j <= 9; j++) {
    if (i === 0 || j === 0 || i === 4 || j === -4) continue; // roads
    const d = Math.hypot(i, j);
    if (d > 9.5) continue;
    const v = rnd();
    if (v < 0.42) parcels.push({ i, j, o: Math.max(0.05, 0.55 - d * 0.05) * (0.5 + v) });
  }
  const tiles = parcels.map((p) => `<path d="${tilePath(p.i, p.j, 0.86)}" fill="url(#gold)" opacity="${p.o.toFixed(3)}"/>`).join('');
  const roads = [];
  for (const k of [0, 4]) { const [x1, y1] = at(k, -11), [x2, y2] = at(k, 11); roads.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`); }
  for (const k of [0, -4]) { const [x1, y1] = at(-11, k), [x2, y2] = at(11, k); roads.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`); }
  const [cx, cy] = at(2, 2);
  return `<svg class="art" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>
    <radialGradient id="glow" cx="${ox / W}" cy="${oy / H}" r="0.62"><stop offset="0" stop-color="#1D4479"/><stop offset=".55" stop-color="#0F2A50"/><stop offset="1" stop-color="#0B1F3B"/></radialGradient>
    <radialGradient id="halo" cx="${cx / W}" cy="${cy / H}" r="0.32"><stop offset="0" stop-color="#D4AF6B" stop-opacity=".30"/><stop offset="1" stop-color="#D4AF6B" stop-opacity="0"/></radialGradient>
    <radialGradient id="th" cx="${cx / W}" cy="${cy / H}" r="0.09"><stop offset="0" stop-color="#5EC8E5" stop-opacity=".55"/><stop offset="1" stop-color="#5EC8E5" stop-opacity="0"/></radialGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#EFD6A2"/><stop offset=".5" stop-color="#D4AF6B"/><stop offset="1" stop-color="#B08742"/></linearGradient>
    <linearGradient id="teal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#A6E6F6"/><stop offset=".45" stop-color="#5EC8E5"/><stop offset="1" stop-color="#1E86C8"/></linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#glow)"/>
  ${landGrid({ w: W, h: H, cell, opacity: 0.5, cx: ox / W, cy: oy / H, r: 0.5, stroke: 0.22 }).replace(/<svg[^>]*>/, '').replace('</svg>', '')}
  <rect width="${W}" height="${H}" fill="url(#halo)"/>
  <g>${tiles}</g>
  <g stroke="#5EC8E5" stroke-width="0.35" opacity=".3">${roads.join('')}</g>
  <rect width="${W}" height="${H}" fill="url(#th)"/>
  <path d="${tilePath(2, 2, 0.9)}" fill="url(#teal)"/>
  <path d="${tilePath(2, 2, 2.2)}" fill="none" stroke="#5EC8E5" stroke-width=".3" opacity=".7"/>
  <path d="${tilePath(2, 2, 3.6)}" fill="none" stroke="#D4AF6B" stroke-width=".25" opacity=".55"/>
  </svg>`;
}

/* ------------------------------------------------------------------ frames */
function makeImg(edition, manifest) {
  return (s) => {
    const k = shotKey({ ...s, crop: s.crop ?? (isMobile(s.id) ? 'full' : 'content') });
    const m = manifest[k];
    if (!m) throw new Error('image not prepared: ' + k);
    const rel = `../img/${edition}/${k}.${edition === 'print' ? 'png' : 'jpg'}`;
    return `<img src="${rel}" alt="" width="${m.w}" height="${m.h}"/>`;
  };
}
const browser = (img, s, caption, badge, extra = '') =>
  `<div class="browser" ${extra}><div class="bar"><i></i><i></i><i></i><span>${esc(caption || '')}</span>${badge ? `<b>${esc(badge)}</b>` : ''}</div><div class="scr">${img(s)}</div></div>`;
const phone = (img, s, clip = false) => `<div class="phone"><div class="scr${clip ? ' clip' : ''}">${img(s)}</div></div>`;

/* ------------------------------------------------------------------ page chrome */
function chrome(c, page, n, total) {
  return `<div class="hdr"><div class="brand">${MARK}<b>LANDCORE</b><i>${esc(c.common.catalog)}</i></div><div class="sec">${esc(page.section)}</div></div>
  <div class="ftr"><div class="l"><a href="https://landcore.vn">landcore.vn</a><span>${esc(c.common.powered)}</span></div><div class="pn"><em>${pad(n)}</em>/ ${pad(total)}</div></div>`;
}
let MARK = '';

function titleBlock(t, num) {
  return `<div class="title-block"><div class="chap">${pad(num)}<small></small></div><div><div class="eyebrow">${esc(t.eyebrow)}</div><h1>${esc(t.title)}</h1><p class="lead">${esc(t.lead)}</p></div></div>`;
}

/* ------------------------------------------------------------------ layouts */
const L = {};

const shotStrip = (ctx, shots, caps, h = 40) => `<div class="strip" style="grid-template-columns: repeat(${shots.length}, 1fr)">${shots.map((s, i) => `<figure class="shotcard">${browser(ctx.img, s, '', '', `style="height:${h}mm"`)}<figcaption>${esc(caps[i])}</figcaption></figure>`).join('')}</div>`;

L.cover = (p, t, c, ctx) => `
  ${coverArt()}
  <img class="logo" src="${ctx.logoDark}" alt="LandCore – Real Estate Operating System"/>
  <div class="kicker">${esc(t.kicker)}<span>${esc(c.common.edition)}</span></div>
  <div class="headline">
    <div class="overline">Real Estate Operating System</div>
    <h1>${esc(t.title)}</h1>
    <div class="tagline">${esc(t.tagline)}</div>
    <p class="pos">${esc(t.positioning)}</p>
    ${t.positioningEn ? `<p class="pos-en">${esc(t.positioningEn)}</p>` : ''}
    <div class="pills">${t.pills.map((x) => `<span>${esc(x)}</span>`).join('')}</div>
  </div>
  <div class="devices">
    <div class="dv-desk">${browser(ctx.img, p.hero, '', '', 'style="height:100%"')}</div>
    <div class="dv-phone">${phone(ctx.img, p.phone)}</div>
  </div>
  <div class="shotnote">${esc(t.shotNote)}</div>
  <div class="cfoot"><span><b>landcore.vn</b></span><span>${esc(c.common.powered)}</span></div>`;

L.intro = (p, t, c, ctx) => `
  ${titleBlock(t, ctx.chap)}
  <div class="cols">
    <div class="colmain">
      <div class="quote">${esc(t.quote)}</div>
      <div class="facts">${t.facts.map(([v, l]) => `<div class="fact card"><b>${esc(v)}</b><span>${esc(l)}</span></div>`).join('')}</div>
      <p class="factsnote">${esc(t.factsNote)}</p>
      <div class="shotstrip">
        <div class="sdesk">${browser(ctx.img, p.hero, '', '', 'style="height:100%"')}</div>
        <div class="sphone">${phone(ctx.img, p.phone)}</div>
      </div>
      <p class="cap">${esc(c.common.realShot)}</p>
    </div>
    <div class="audience">${landGrid({ opacity: 0.22, cx: 1, cy: 1, r: 0.9 })}<h2>${esc(t.audienceTitle)}</h2>
      ${t.audience.map(([h, d], i) => `<div class="aud">${tile(p.audienceIcons[i])}<div><h3>${esc(h)}</h3><p>${esc(d)}</p></div></div>`).join('')}
    </div>
  </div>`;

L.toc = (p, t, c, ctx) => {
  const grp = ([g, ids]) => `<div class="grp"><h2>${esc(g)}</h2>${ids.map((id) => {
    const idx = pages.findIndex((x) => x.id === id);
    return `<div class="it"><span class="n">${pad(ctx.chapters[id])}</span><span class="t">${esc(ctx.content[id].section)}</span><span class="p">${pad(idx + 1)}</span></div>`;
  }).join('')}</div>`;
  const [g0, g1, g2, g3] = t.groups;
  const lg = t.legend;
  return `
  <div class="eyebrow">${esc(t.eyebrow)}</div><h1>${esc(t.title)}</h1>
  <div class="groups"><div class="gcol">${grp(g0)}${grp(g1)}</div><div class="gcol">${grp(g2)}${grp(g3)}
    <div class="legend"><h2>${esc(t.legendTitle)}</h2>
      ${['live', 'partial', 'roadmap'].map((k) => `<div class="lg"><span class="badge ${k}">${esc(c.common.status[k])}</span><p>${esc(lg[k])}</p></div>`).join('')}
      <div class="lg"><span class="mini-browser"><i></i><i></i><i></i></span><p>${esc(lg.shot)}</p></div>
      <div class="lg"><span class="illus"></span><p>${esc(lg.illus)}</p></div>
    </div></div></div>`;
};

L.challenges = (p, t, c, ctx) => `
  ${titleBlock(t, ctx.chap)}
  <div class="chal">
    <div class="hd"><span></span><span>${esc(t.problemLabel)}</span><span></span><span>${esc(t.answerLabel)}</span></div>
    ${t.items.map(([h, d, a], i) => `<div class="r card">${tile(p.icons[i])}<div><h3>${esc(h)}</h3><p>${esc(d)}</p></div><div class="arrow">${ARROW}</div><div class="ans">${esc(a)}</div></div>`).join('')}
  </div>`;

L.valuechain = (p, t, c, ctx) => `
  ${titleBlock(t, ctx.chap)}
  <div class="phases">${t.phases.map(([a, b]) => `<div class="ph"><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join('')}</div>
  <div class="steps">${t.steps.map(([h, d], i) => `<div class="st"><div class="k">${pad(i + 1)}</div>${tile(p.icons[i])}<h3>${esc(h)}</h3><p>${esc(d)}</p></div>`).join('')}</div>
  <div class="foundation"><h2>${esc(t.foundationTitle)}</h2><div class="fd">${t.foundation.map((x) => `<span>${esc(x)}</span>`).join('')}</div></div>
  <div class="illus" style="margin-top:3mm">${esc(c.common.illustrative)}</div>
  <div class="vcshots">${p.shots.map((s, i) => `<figure class="shotcard">${browser(ctx.img, s, '', '', 'style="height:100%"')}<figcaption>${esc(t.shots[i])}</figcaption></figure>`).join('')}</div>`;

L.modules = (p, t, c, ctx) => `
  ${titleBlock(t, ctx.chap)}
  <div class="modwrap">
    <div class="mods">
      ${t.pillars.map(([k, h, sub, items], i) => `<div class="pillar card ${k === 'AI' ? 'ai' : ''}"><div class="ph">${tile(p.pillarIcons[i])}<div><div class="k">${esc(k)}</div><h2>${esc(h)}</h2></div></div><p class="sub">${esc(sub)}</p><ul>${items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}
    </div>
    <figure class="menu">${browser(ctx.img, p.menu, '', '', 'style="height:100%"')}<figcaption>${esc(t.menu)}</figcaption></figure>
  </div>
  <div class="shared">${ctx.content.valuechain.foundation.slice(0, 4).map((x) => `<span>${esc(x)}</span>`).join('')}</div>
  <div class="illus" style="margin-top:3mm">${esc(c.common.illustrative)}</div>`;

L.feature = (p, t, c, ctx) => {
  const hasPhone = !!p.phone;
  const nShots = (p.shots || []).length;
  const nPts = t.points.length;
  return `
  ${titleBlock(t, ctx.chap)}
  <div class="hero">${browser(ctx.img, p.hero, t.hero, c.common.realShot)}${hasPhone ? `<div class="phonewrap">${phone(ctx.img, p.phone)}<p class="pcap">${esc(t.phone)}</p></div>` : ''}</div>
  <div class="row-shots" style="grid-template-columns: repeat(${nShots}, 1fr)">${(p.shots || []).map((s, i) => `<figure class="shotcard">${browser(ctx.img, s, '', '')}<figcaption>${esc(t.shots[i])}</figcaption></figure>`).join('')}</div>
  <div class="points" style="grid-template-columns: repeat(${nPts}, 1fr)">${t.points.map(([h, d], i) => `<div class="point">${tile(p.icons[i])}<div><h3>${esc(h)}</h3><p>${esc(d)}</p>${t.pointStatus && t.pointStatus[i] ? `<span class="badge ${t.pointStatus[i]}">${esc(c.common.status[t.pointStatus[i]])}</span>` : ''}</div></div>`).join('')}</div>
  ${t.note ? `<p class="note">${esc(t.note)}</p>` : ''}`;
};

L.ai = (p, t, c, ctx) => `
  ${titleBlock(t, ctx.chap)}
  <div class="hero">${browser(ctx.img, p.hero, t.hero, c.common.realShot, 'style="height:100%"')}</div>
  <div class="mid">
    <div><h2>${esc(t.flowTitle)}</h2><div class="flow">${t.flow.map((x, i) => `<div><b>${pad(i + 1)}</b>${esc(x)}</div>`).join('')}</div></div>
    <div><h2>${esc(t.levelsTitle)}</h2><div class="levels">${t.levels.map(([a, b]) => `<div><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join('')}</div></div>
  </div>
  <div class="statusbox"><h2>${esc(t.statusTitle)}</h2>
    <div class="caps">${t.capabilities.map(([s, h, d]) => `<div class="capx ${s}"><h3>${esc(h)}</h3><span class="badge ${s}">${esc(c.common.status[s])}</span><p>${esc(d)}</p></div>`).join('')}</div>
  </div>
  <p class="note" style="margin-top:3mm">${esc(t.note)}</p>`;

L.mobile = (p, t, c, ctx) => `
  ${titleBlock(t, ctx.chap)}
  <div class="phones">${p.phones.map((s, i) => `<figure>${phone(ctx.img, s)}<figcaption>${esc(t.phones[i])}</figcaption></figure>`).join('')}</div>
  <div class="lower">
    <figure><div class="tablet"><div class="scr">${ctx.img(p.tablet)}</div></div><figcaption class="cap">${esc(t.tablet)}</figcaption></figure>
    <div><h2 class="h2">${esc(t.portalsTitle)}</h2>
      <div class="portals">${t.portals.map(([h, d], i) => `<div class="portal card">${tile(['lc-customers', 'lc-agency', 'lc-supplier'][i])}<div><h3>${esc(h)}</h3><p>${esc(d)}</p></div></div>`).join('')}</div>
      <p class="note" style="margin-top:4mm">${esc(t.note)}</p>
      <p class="cap" style="margin-top:3mm">${esc(c.common.realShot)}</p>
    </div>
  </div>`;

L.architecture = (p, t, c, ctx) => `
  ${titleBlock(t, ctx.chap)}
  <div class="diagram">
    <div class="dh"><h2>${esc(t.diagramTitle)}</h2><span class="illus">${esc(c.common.illustrative)}</span></div>
    <div class="stages">${t.blocks.map(([h, d, tech], i) => `${i ? `<div class="ar">${ARROW}</div>` : ''}<div class="stg"><div class="n">${pad(i + 1)}</div><h3>${esc(h)}</h3><p>${esc(d)}</p><div class="tech">${esc(tech)}</div></div>`).join('')}</div>
    <div class="shield">${t.shield.map((x) => `<span>${esc(x)}</span>`).join('')}</div>
    <div class="conn">${t.connects.map((x) => `<span>${esc(x)}</span>`).join('')}</div>
  </div>
  <h2 class="h2">${esc(t.layersTitle)}</h2>
  <div class="layers">${t.layers.map(([h, d], i) => `<div class="ly">${tile(p.layerIcons[i])}<div><h3>${esc(h)}</h3><p>${esc(d)}</p></div></div>`).join('')}</div>
  <h2 class="h2">${esc(t.shotsTitle)}</h2>
  ${shotStrip(ctx, p.shots, t.shots, 34)}
  <p class="note" style="margin-top:3.5mm">${esc(t.note)}</p>`;

L.deployment = (p, t, c, ctx) => `
  ${titleBlock(t, ctx.chap)}
  <h2 class="h2">${esc(t.modelsTitle)}</h2>
  <div class="models">${t.models.map(([h, d], i) => `<div class="model card">${tile(p.modelIcons[i])}<h3>${esc(h)}</h3><p>${esc(d)}</p></div>`).join('')}</div>
  <h2 class="h2">${esc(t.journeyTitle)}</h2>
  <div class="journey">${t.journey.map(([h, d], i) => `<div class="js"><div class="dot">${pad(i + 1)}</div><h3>${esc(h)}</h3><p>${esc(d)}</p></div>`).join('')}</div>
  <h2 class="h2">${esc(t.shotsTitle)}</h2>
  ${shotStrip(ctx, p.shots, t.shots, 33)}
  <h2 class="h2">${esc(t.stackTitle)}</h2>
  <div class="stack">${t.stack.map(([a, b]) => `<div><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join('')}</div>
  <p class="note" style="margin-top:3.5mm">${esc(t.note)}</p>`;

L.why = (p, t, c, ctx) => `
  <div class="band-inner">${titleBlock(t, ctx.chap)}
    <div class="reasons">${t.reasons.map(([h, d], i) => `<div class="rs">${tile(p.reasonIcons[i])}<h3>${esc(h)}</h3><p>${esc(d)}</p></div>`).join('')}</div>
  </div>
  <div class="sol"><h2>${esc(t.solutionsTitle)}</h2>
    <div class="sols">${t.solutions.map(([h, d], i) => `<div class="sl card">${tile(ctx.intro.audienceIcons[i])}<div><h3>${esc(h)}</h3><p>${esc(d)}</p></div></div>`).join('')}</div>
    <div class="pioneer card"><h3>${esc(t.pioneerTitle)}</h3><p>${esc(t.pioneer)}</p></div>
  </div>`;

L.contact = (p, t, c, ctx) => `
  <img class="logo" src="${ctx.logoDark}" alt="LandCore"/>
  <div class="eyebrow" style="margin-top:12mm">${esc(t.eyebrow)}</div>
  <h1>${esc(t.title)}</h1>
  <p class="lead">${esc(t.lead)}</p>
  <div class="cwrap">
    <div>
      <div class="steps">${t.steps.map((x, i) => `<div><b>${pad(i + 1)}</b>${esc(x)}</div>`).join('')}</div>
      <a class="cta" href="${esc(t.demoUrl)}">${esc(t.demoLabel)} <small>${esc(t.demoText)} ›</small></a>
    </div>
    <div class="cdev"><div class="cd-desk">${browser(ctx.img, p.hero, '', '', 'style="height:100%"')}</div><div class="cd-phone">${phone(ctx.img, p.phone)}</div><span>${esc(t.shotNote)}</span></div>
  </div>
  <div class="box">
    <div><h2>${esc(t.contactTitle)}</h2>
      <div class="rows">
        <div><span>${esc(t.founderLabel)}</span><b>${esc(t.founder)}</b></div>
        <div><span>${esc(t.phoneLabel)}</span><a href="tel:+84988849119">0988 849 119</a></div>
        <div><span>${esc(t.emailLabel)}</span><a href="mailto:danh.nguyen@hronline.vn">danh.nguyen@hronline.vn</a></div>
        <div><span>${esc(t.webLabel)}</span><a href="https://landcore.vn">landcore.vn</a></div>
      </div>
      <p class="pw" style="margin-top:6mm">${esc(c.common.powered)}</p>
    </div>
    <a class="qr" href="https://landcore.vn">${ctx.qr}<span>${esc(t.qrLabel)}</span></a>
  </div>
  <p class="disc">${esc(t.disclaimer)}</p>`;

/* ------------------------------------------------------------------ document */
function renderHtml(lang, edition, manifest) {
  const c = JSON.parse(fs.readFileSync(path.join(HERE, `content.${lang}.json`), 'utf8'));
  const css = fs.readFileSync(path.join(HERE, 'template', 'catalog.css'), 'utf8');
  const sprite = fs.readFileSync(path.join(HERE, 'assets', 'landcore-icons.svg'), 'utf8').replace('<svg ', '<svg class="sprite" ');
  MARK = fs.readFileSync(path.join(PUB, 'images', 'brand', 'landcore-mark.svg'), 'utf8').replace('<svg ', '<svg aria-hidden="true" ').replace(/id="([gt])"/g, 'id="mk$1"').replace(/url\(#([gt])\)/g, 'url(#mk$1)');
  const qr = fs.readFileSync(path.join(HERE, 'assets', 'qr-landcore-vn.svg'), 'utf8');
  const display = lang === 'vi' ? `'LC Lexend', 'LC Inter', sans-serif` : `'LC Sora', 'LC Inter', sans-serif`;
  const total = pages.length;
  const chapters = {};
  let ch = 0;
  for (const p of pages) if (!['cover', 'toc', 'contact'].includes(p.id)) chapters[p.id] = ++ch;
  chapters.contact = ++ch;
  const ctx = {
    img: makeImg(edition, manifest), content: c, chapters, qr, intro: pages.find((x) => x.id === 'intro'),
    logoDark: pathToFileURL(path.join(PUB, 'images', 'brand', 'landcore-logo-on-dark.png')).href,
  };
  const body = pages.map((p, i) => {
    const t = c[p.id];
    if (!t) throw new Error(`content.${lang}.json has no "${p.id}"`);
    const n = i + 1;
    const inner = L[p.layout](p, t, c, { ...ctx, chap: chapters[p.id] });
    const isCover = p.layout === 'cover';
    const grid = isCover ? '' : p.theme === 'navy' ? landGrid({ id: 'g' + n, opacity: 0.2, cx: 0.92, cy: 0.08, r: 0.6 })
      : p.theme === 'split' ? `<div class="band">${landGrid({ id: 'g' + n, opacity: 0.22, cx: 0.95, cy: 0.1, r: 0.7, h: 160 })}</div>`
      : landGrid({ id: 'g' + n, color: '#0B1F3B', opacity: 0.07, cx: 0.95, cy: 0.04, r: 0.55 });
    const cls = `page ${p.theme === 'split' ? 'split why' : p.theme} ${p.layout === 'feature' ? 'feature' + (p.phone ? ' has-phone' : '') : ''} ${p.layout === 'ai' ? 'aipage' : ''} ${p.layout === 'mobile' ? 'mobilepage' : ''} ${p.layout === 'architecture' ? 'arch' : ''} ${p.layout === 'deployment' ? 'dep' : ''} ${p.layout === 'valuechain' ? 'vc' : ''} ${p.layout}`;
    return `<section class="${cls}" id="p-${p.id}" data-page="${n}">${grid}${isCover ? inner : `${chrome(c, t, n, total)}<div class="body">${inner}</div>`}</section>`;
  }).join('\n');
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><title>${esc(c.meta.title)}</title>
<style>${fontCss()}\n:root{--display:${display}}\n${css}</style></head><body>${sprite}${body}</body></html>`;
}

/* ------------------------------------------------------------------ main */
async function main() {
  const manifest = prepareImages();
  const { chromium } = require('playwright');
  const browserApp = await chromium.launch();
  const ctxB = await browserApp.newContext();
  const pageB = await ctxB.newPage();
  fs.mkdirSync(path.join(OUT, 'html'), { recursive: true });
  fs.mkdirSync(DOCS, { recursive: true });
  const built = [];
  for (const lang of LANGS) for (const edition of EDITIONS) {
    const html = renderHtml(lang, edition, manifest);
    const htmlPath = path.join(OUT, 'html', `catalog-${lang}-${edition}.html`);
    fs.writeFileSync(htmlPath, html);
    await pageB.goto(pathToFileURL(htmlPath).href, { waitUntil: 'load' });
    await pageB.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode().catch(() => null))); });
    const broken = await pageB.evaluate(() => [...document.images].filter((i) => !i.naturalWidth).map((i) => i.src));
    if (broken.length) throw new Error('broken images: ' + broken.join(', '));
    const overflow = await pageB.evaluate(() => [...document.querySelectorAll('.body')].map((b) => {
      const r = b.getBoundingClientRect(); const bad = [...b.querySelectorAll('*')].filter((e) => e.getBoundingClientRect().bottom > r.bottom + 1 && !e.closest('.phone') && getComputedStyle(e).position !== 'absolute');
      return bad.length ? `${b.parentElement.id}: ${bad.slice(0, 3).map((e) => e.className || e.tagName).join(', ')}` : null;
    }).filter(Boolean));
    if (overflow.length) console.warn('  ! overflow:', overflow.join(' | '));
    const pdfPath = path.join(DOCS, FILE_NAMES[edition](lang));
    await pageB.pdf({ path: pdfPath, width: '210mm', height: '297mm', printBackground: true, preferCSSPageSize: true, tagged: true, outline: false });
    const c = JSON.parse(fs.readFileSync(path.join(HERE, `content.${lang}.json`), 'utf8'));
    const bookmarks = pages.map((p, i) => ({ title: `${pad(i + 1)}  ${p.id === 'cover' ? c.cover.title : c[p.id].section}`, page: i }));
    const meta = { title: c.meta.title + (edition === 'digital' ? ' (Digital)' : ' (Print)'), author: 'LandCore', subject: c.meta.subject, keywords: c.meta.keywords,
      creator: 'LandCore catalog build (catalog/build.mjs, Chromium)', lang: lang === 'vi' ? 'vi-VN' : 'en-US', bookmarks };
    const metaPath = path.join(OUT, `meta-${lang}-${edition}.json`);
    fs.writeFileSync(metaPath, JSON.stringify(meta));
    execFileSync('python3', [path.join(HERE, 'scripts', 'postprocess_pdf.py'), pdfPath, metaPath], { stdio: 'inherit' });
    const size = fs.statSync(pdfPath).size;
    built.push({ lang, edition, pdfPath, size });
    console.log(`✓ ${path.relative(ROOT, pdfPath)}  ${(size / 1048576).toFixed(2)} MB`);
  }
  await browserApp.close();

  // Previews (from the Digital edition when built, else Print): per-page PNGs and website cover images.
  for (const lang of LANGS) {
    const src = built.find((b) => b.lang === lang && b.edition === 'digital') || built.find((b) => b.lang === lang);
    if (!src) continue;
    const dir = path.join(OUT, 'pages', lang);
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
    execFileSync('pdftoppm', ['-r', '100', '-png', src.pdfPath, path.join(dir, 'page')]);
    execFileSync('python3', [path.join(HERE, 'scripts', 'previews.py'), dir, path.join(HERE, 'previews', lang),
      path.join(ROOT, 'review-preview', `catalog-${lang}-pages.png`)], { stdio: 'inherit' });
    fs.mkdirSync(COVERS, { recursive: true });
    execFileSync('pdftoppm', ['-r', '200', '-png', '-f', '1', '-l', '1', '-singlefile', src.pdfPath, path.join(OUT, `cover-${lang}`)]);
    execFileSync('python3', [path.join(HERE, 'scripts', 'covers.py'), path.join(OUT, `cover-${lang}.png`), path.join(COVERS, `catalog-cover-${lang}`)], { stdio: 'inherit' });
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
