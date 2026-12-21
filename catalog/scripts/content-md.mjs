#!/usr/bin/env node
// Writes LANDCORE-CATALOG-CONTENT-VI.md and LANDCORE-CATALOG-CONTENT-EN.md (repo root) from
// catalog/pages.mjs + catalog/content.{vi,en}.json, so the page-by-page copy deck never drifts from the PDF.
// usage: node catalog/scripts/content-md.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pages } from '../pages.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const CAT = path.resolve(HERE, '..');
const ROOT = path.resolve(CAT, '..');
const shotsTs = fs.readFileSync(path.join(ROOT, 'web/src/content/shots.ts'), 'utf8');
const SHOTS = Object.fromEntries([...shotsTs.matchAll(/^\s{2}(\w+): '([^']+)',/gm)].map((m) => [m[1], m[2]]));

const L = {
  vi: {
    file: 'LANDCORE-CATALOG-CONTENT-VI.md',
    h1: 'LandCore – Nội dung Catalog giới thiệu sản phẩm (Tiếng Việt)',
    intro: (n) => `Bản nội dung từng trang của **LandCore-Product-Catalog-VI.pdf** (${n} trang, A4 dọc). Tệp này được sinh tự động từ \`catalog/pages.mjs\` và \`catalog/content.vi.json\` bằng \`node catalog/scripts/content-md.mjs\` – muốn sửa chữ, hãy sửa \`content.vi.json\` rồi build lại (xem \`catalog/README.md\`).\n\nQuy ước: mọi ảnh giao diện là **ảnh chụp hệ thống thật với dữ liệu demo** (tên người, công ty, dự án, số tiền đều giả lập). Sơ đồ / infographic được ghi rõ "Sơ đồ minh họa – không phải ảnh chụp giao diện". Trạng thái tính năng: **Đã có** / **Một phần** / **Đang phát triển · Roadmap**.`,
    page: 'Trang', layout: 'Bố cục', theme: 'Nền', shots: 'Ảnh hệ thống sử dụng', text: 'Nội dung', none: 'Không dùng ảnh chụp – trang thiết kế / sơ đồ minh họa.',
    role: { hero: 'ảnh chính', phone: 'điện thoại', shot: 'ảnh nhỏ', menu: 'menu ứng dụng', tablet: 'máy tính bảng', phones: 'điện thoại' },
  },
  en: {
    file: 'LANDCORE-CATALOG-CONTENT-EN.md',
    h1: 'LandCore – Product Catalog content (English)',
    intro: (n) => `Page-by-page copy of **LandCore-Product-Catalog-EN.pdf** (${n} pages, A4 portrait). Generated from \`catalog/pages.mjs\` and \`catalog/content.en.json\` by \`node catalog/scripts/content-md.mjs\` – to change wording, edit \`content.en.json\` and rebuild (see \`catalog/README.md\`).\n\nConventions: every UI image is a **real product screenshot with demo data** (people, companies, projects and amounts are fictitious; the product UI is Vietnamese, which the captions state). Diagrams and infographics are labelled "Illustrative diagram – not a product screenshot". Feature status: **Available** / **Partial** / **Roadmap**.`,
    page: 'Page', layout: 'Layout', theme: 'Theme', shots: 'Product screenshots used', text: 'Copy', none: 'No screenshot – designed page / illustrative diagram.',
    role: { hero: 'main', phone: 'phone', shot: 'small', menu: 'app menu', tablet: 'tablet', phones: 'phone' },
  },
};

const SKIP = new Set(['hero', 'phone', 'shots', 'menu', 'tablet', 'phones', 'shotNote', 'pointStatus']);
const fmt = (v) => (Array.isArray(v) ? v.map(fmt).join(' — ') : typeof v === 'object' && v ? Object.entries(v).map(([k, x]) => `${k}: ${fmt(x)}`).join('; ') : String(v));
const crop = (c) => (!c ? 'full' : Array.isArray(c) ? `zoom [${c.join(', ')}]` : c);
const file = (id) => (SHOTS[id] ? `\`${SHOTS[id]}\`` : `\`${id}\``);

for (const lang of ['vi', 'en']) {
  const t = L[lang];
  const c = JSON.parse(fs.readFileSync(path.join(CAT, `content.${lang}.json`), 'utf8'));
  const out = [`# ${t.h1}`, '', t.intro(pages.length), ''];
  pages.forEach((p, i) => {
    const pc = c[p.id] || {};
    out.push(`## ${t.page} ${String(i + 1).padStart(2, '0')} – ${pc.section || pc.title || p.id}`, '');
    out.push(`*id \`${p.id}\` · ${t.layout}: ${p.layout} · ${t.theme}: ${p.theme}*`, '');
    const shots = [];
    if (p.hero) shots.push([t.role.hero, p.hero, typeof pc.hero === 'string' ? pc.hero : pc.shotNote]);
    if (p.menu) shots.push([t.role.menu, p.menu, pc.menu]);
    if (p.phone) shots.push([t.role.phone, p.phone, pc.phone]);
    (p.shots || []).forEach((s, k) => shots.push([t.role.shot, s, (pc.shots || [])[k]]));
    (p.phones || []).forEach((s, k) => shots.push([t.role.phones, s, (pc.phones || [])[k]]));
    if (p.tablet) shots.push([t.role.tablet, p.tablet, pc.tablet]);
    out.push(`**${t.shots}:**`, '');
    if (!shots.length) out.push(`- ${t.none}`);
    shots.forEach(([role, s, cap]) => out.push(`- ${role}: ${file(s.id)} (${crop(s.crop)})${cap ? ` – “${fmt(cap)}”` : ''}`));
    out.push('', `**${t.text}:**`, '');
    for (const [k, v] of Object.entries(pc)) {
      if (SKIP.has(k) || v === '') continue;
      if (Array.isArray(v)) {
        out.push(`- *${k}:*`);
        v.forEach((x, j) => {
          const st = k === 'points' && pc.pointStatus && pc.pointStatus[j] ? ` [${c.common.status[pc.pointStatus[j]] || pc.pointStatus[j]}]` : '';
          out.push(`  - ${fmt(x)}${st}`);
        });
      } else out.push(`- *${k}:* ${fmt(v)}`);
    }
    out.push('');
  });
  out.push('---', '', `*Common strings:* ${fmt(c.common)}`, '');
  fs.writeFileSync(path.join(ROOT, t.file), out.join('\n'));
  console.log('wrote', t.file);
}
