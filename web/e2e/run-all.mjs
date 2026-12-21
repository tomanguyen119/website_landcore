// End-to-end checks for the LandCore website, run against a production build (npm run build).
//
//   npx vite preview --port 4192 &     # (not 4190: browsers refuse it as an unsafe port) or: node scripts/serve.mjs --port 4192
//   (optional) the lead API on :5090 – vite preview and serve.mjs proxy /api to it; without it the lead POST is mocked
//   BASE=http://localhost:4192 [SERVE_BASE=http://localhost:4191] [ADMIN_EMAIL=… ADMIN_PASSWORD=…] node e2e/run-all.mjs
//
// Suites (ONLY=pages,links,… runs a subset): pages · links · runtime · i18n · forms · catalog · admin · analytics · responsive · a11y · server · seo
// - analytics runs only when the build was made with VITE_GTM_ID (e.g. VITE_GTM_ID=GTM-E2ETEST npm run build); otherwise skipped.
// - server runs only with SERVE_BASE (scripts/serve.mjs: headers, 404, redirects).
// Writes e2e/results/results.json + screenshots. Exit code 1 when any check fails.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
// CommonJS require so a globally installed Playwright (NODE_PATH) also works.
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const AxeBuilder = require('@axe-core/playwright').default;

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const out = path.join(root, 'e2e', 'results');
fs.mkdirSync(path.join(out, 'screens'), { recursive: true });
const BASE = (process.env.BASE || 'http://localhost:4192').replace(/\/$/, '');
const SERVE_BASE = process.env.SERVE_BASE?.replace(/\/$/, '');
const SITE = (process.env.SITE_URL || process.env.VITE_SITE_URL || 'https://www.landcore.vn').replace(/\/$/, '');
const results = [];
const record = (suite, name, ok, detail = '') => { results.push({ suite, name, ok, detail }); console.log(`${ok ? 'PASS' : 'FAIL'}  [${suite}] ${name}${detail ? ' — ' + detail : ''}`); };
const only = process.env.ONLY ? process.env.ONLY.split(',') : null;
const run = async (suite, fn) => { if (only && !only.includes(suite)) return; try { await fn(); } catch (e) { record(suite, 'suite crashed', false, e.stack?.split('\n').slice(0, 3).join(' | ')); } };

// ---------- routes from the sitemap (vi/en pairs via the hreflang alternates) ----------
const sitemap = fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8');
const entries = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(m => ({
  loc: m[1].match(/<loc>([^<]+)<\/loc>/)[1].replace(SITE, ''),
  vi: m[1].match(/hreflang="vi" href="([^"]+)"/)?.[1].replace(SITE, ''),
  en: m[1].match(/hreflang="en" href="([^"]+)"/)?.[1].replace(SITE, ''),
}));
const sitemapPaths = entries.map(e => e.loc);
const firstArticle = entries.find(e => e.loc.startsWith('/vi/resources/blog/'));
const key = {
  home: ['/vi', '/en'], platform: '/vi/platform', features: '/vi/features', feature1: '/vi/features/crm', feature2: '/en/features/land-inventory',
  solutions: '/vi/solutions', solution: '/vi/solutions/real-estate-developers', industries: '/en/industries', ai: '/vi/ai-intelligence',
  agent: '/vi/ai-intelligence/cfo-agent', pricing: '/vi/pricing', compare: '/vi/compare/landcore-vs-spreadsheets', resources: '/vi/resources',
  blog: '/en/resources/blog', article: firstArticle.vi, contact: '/vi/contact', demo: '/en/demo', about: '/vi/about',
};
const keyPages = [...key.home, ...Object.entries(key).filter(([k]) => k !== 'home').map(([, v]) => v),
  '/en/platform/security', '/vi/platform/architecture', '/vi/pricing/request-a-quote', '/en/resources/downloads', '/vi/privacy-policy', '/en/industries/commercial-real-estate', '/vi/catalog', '/en/catalog'];
const hydrated = page => page.waitForFunction(() => performance.getEntriesByName('landcore:hydrated').length > 0, null, { timeout: 15000 });

const browser = await chromium.launch();

// 1. Every sitemap route (+ thank-you pages): status, one h1, title, description, canonical, hreflang, OG/Twitter, JSON-LD, brand.
await run('pages', async () => {
  const all = ['/', ...sitemapPaths, '/vi/thank-you', '/en/thank-you'];
  const problemsOf = async p => {
    const res = await fetch(BASE + p);
    const html = await res.text();
    const attr = (re) => html.match(re)?.[1] ?? '';
    const problems = [];
    if (res.status !== 200) problems.push(`status ${res.status}`);
    const h1 = (html.match(/<h1[\s>]/g) || []).length;
    if (h1 !== 1) problems.push(`${h1} h1`);
    const title = attr(/<title[^>]*>([^<]*)<\/title>/);
    if (!title || title.length > 110) problems.push(`title length ${title.length}`);
    const desc = attr(/<meta[^>]*name="description" content="([^"]*)"/);
    if (desc.length < 50 || desc.length > 320) problems.push(`description length ${desc.length}`);
    const lang = attr(/<html lang="([a-z]+)"/);
    if (lang !== (p.startsWith('/en') ? 'en' : 'vi')) problems.push(`lang=${lang}`);
    const canon = [...html.matchAll(/rel="canonical" href="([^"]+)"/g)].map(m => m[1]);
    const noindex = /name="robots" content="[^"]*noindex/.test(html);
    if (!noindex) {
      if (canon.length !== 1 || canon[0] !== SITE + (p === '/' ? '/vi' : p)) problems.push(`canonical ${canon.join(',')}`);
      for (const h of ['vi', 'en', 'x-default']) if (!new RegExp(`hreflang="${h}" href="${SITE}/`).test(html)) problems.push(`missing hreflang ${h}`);
      const og = attr(/property="og:image" content="([^"]+)"/), tw = attr(/name="twitter:image" content="([^"]+)"/);
      if (!og || !tw || !/name="twitter:card"/.test(html) || !/property="og:title"/.test(html)) problems.push('missing OG/Twitter');
      else if (!fs.existsSync(path.join(dist, og.replace(SITE, '')))) problems.push(`og:image missing on disk ${og}`);
      const ld = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
      if (!ld.length) problems.push('no JSON-LD');
      for (const t of ld) { try { const j = JSON.parse(t); if (!j['@context'] && !j['@graph']) problems.push('JSON-LD without @context'); } catch { problems.push('invalid JSON-LD'); } }
    } else if (canon.length > 1) problems.push('several canonicals');
    if (/LandBase/i.test(html)) problems.push('"LandBase" in public HTML');
    if (/<img(?![^>]*\balt=)[^>]*>/.test(html)) problems.push('img without alt');
    return problems;
  };
  const failures = [];
  for (let i = 0; i < all.length; i += 12) {
    const batch = all.slice(i, i + 12);
    const r = await Promise.all(batch.map(async p => [p, await problemsOf(p)]));
    for (const [p, pr] of r) if (pr.length) failures.push(`${p}: ${pr.join('; ')}`);
  }
  record('pages', `${all.length} routes: 200, one h1, title, description, lang, one canonical, hreflang vi/en/x-default, OG/Twitter image on disk, valid JSON-LD, no "LandBase"`,
    failures.length === 0, failures.slice(0, 15).join(' || '));
  const thanks = await (await fetch(BASE + '/vi/thank-you')).text();
  record('pages', 'thank-you pages are noindex and not in the sitemap', /noindex/.test(thanks) && !sitemapPaths.some(p => p.endsWith('/thank-you')));
  record('pages', `sitemap lists ${sitemapPaths.length} URLs, each with vi/en alternates`, sitemapPaths.length >= 500 && entries.every(e => e.vi && e.en));
});

// 2. Broken internal links / images: crawl every built HTML file for href/src/srcset and check the target file exists.
await run('links', async () => {
  const htmlFiles = [];
  (function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) { if (f !== 'admin') walk(p); } else if (f.endsWith('.html')) htmlFiles.push(p); } })(dist);
  const exists = u => {
    const clean = decodeURIComponent(u.split('#')[0].split('?')[0]);
    if (!clean || clean === '/') return fs.existsSync(path.join(dist, 'index.html'));
    if (clean.startsWith('/api/')) return true;
    const f = path.join(dist, clean);
    return (fs.existsSync(f) && fs.statSync(f).isFile()) || fs.existsSync(path.join(f, 'index.html'));
  };
  const refs = new Map();
  for (const f of htmlFiles) {
    const html = fs.readFileSync(f, 'utf8');
    const from = '/' + path.relative(dist, f).replace(/index\.html$/, '').replace(/\/$/, '');
    const urls = [
      ...[...html.matchAll(/\s(?:href|src|poster|data-hydrate)="([^"]+)"/g)].flatMap(m => m[1].split(' ')),
      ...[...html.matchAll(/\ssrcset="([^"]+)"/g)].flatMap(m => m[1].split(',').map(s => s.trim().split(/\s+/)[0])),
    ].filter(u => u.startsWith('/') && !u.startsWith('//'));
    for (const u of urls) if (!refs.has(u)) refs.set(u, from);
    for (const u of [...html.matchAll(/content="(https:\/\/www\.landcore\.vn\/[^"]+\.(?:webp|png|jpg))"/g)].map(m => m[1].replace(SITE, ''))) if (!refs.has(u)) refs.set(u, from);
  }
  const broken = [...refs].filter(([u]) => !exists(u)).map(([u, from]) => `${u} (from ${from})`);
  const pages = [...refs.keys()].filter(u => !/\.\w{2,5}(\?|#|$)/.test(u)).length;
  record('links', `${htmlFiles.length} HTML files: ${refs.size} unique internal URLs (${pages} pages, ${refs.size - pages} files) all exist`, broken.length === 0, broken.slice(0, 15).join(', '));
});

// 3. Key pages in a real browser after hydration: no console errors, one h1, images load, no mixed-language UI.
await run('runtime', async () => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  for (const p of keyPages) {
    const errors = [];
    const onConsole = m => { if (m.type() === 'error') errors.push(m.text()); };
    const onPageError = e => errors.push(e.message);
    page.on('console', onConsole); page.on('pageerror', onPageError);
    await page.goto(BASE + p, { waitUntil: 'networkidle' });
    await hydrated(page).catch(() => errors.push('did not hydrate'));
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 40)); } });
    await page.waitForLoadState('networkidle');
    const info = await page.evaluate(() => ({
      h1: document.querySelectorAll('h1').length, text: document.body.innerText,
      brokenImgs: [...document.images].filter(i => i.complete && i.naturalWidth === 0 && !i.closest('[hidden]')).map(i => i.getAttribute('src')),
    }));
    page.off('console', onConsole); page.off('pageerror', onPageError);
    const problems = [];
    if (errors.length) problems.push(`console: ${errors.join(' | ').slice(0, 300)}`);
    if (info.h1 !== 1) problems.push(`${info.h1} h1 after hydration`);
    if (info.brokenImgs.length) problems.push(`broken images ${info.brokenImgs.slice(0, 3).join(', ')}`);
    if (p.startsWith('/en') && /(Đặt lịch Demo|Giải pháp|Tính năng|Bảng giá|Liên hệ tư vấn)/.test(info.text)) problems.push('Vietnamese UI text on EN page');
    if (p.startsWith('/vi') && /\b(Book a Demo|Request a Demo|Contact sales|Pricing|Solutions)\b/.test(info.text)) problems.push('English UI text on VI page');
    record('runtime', `${p}: hydrates, no console errors, one h1, images load, one language`, problems.length === 0, problems.join('; '));
  }
  await ctx.close();
});

// 4. Language switcher keeps the equivalent page (and the query string).
await run('i18n', async () => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const pairs = [['/vi', '/en'], ['/vi/features/crm', '/en/features/crm'], ['/vi/solutions/real-estate-developers', '/en/solutions/real-estate-developers'],
    ['/vi/ai-intelligence/cfo-agent', '/en/ai-intelligence/cfo-agent'], ['/vi/pricing', '/en/pricing'], [firstArticle.vi, firstArticle.en], ['/vi/about', '/en/about']];
  for (const [vi, en] of pairs) {
    await page.goto(BASE + vi, { waitUntil: 'networkidle' });
    await hydrated(page);
    await page.locator('header').getByRole('link', { name: /^English$|Chuyển sang tiếng Anh/ }).first().click();
    await page.waitForURL(BASE + en);
    await page.waitForFunction(() => document.documentElement.lang === 'en', null, { timeout: 5000 }).catch(() => {});
    const s1 = await page.evaluate(() => ({ lang: document.documentElement.lang, canon: document.querySelector('link[rel=canonical]')?.getAttribute('href'), h1: document.querySelectorAll('h1').length }));
    await page.locator('header').getByRole('link', { name: /^Tiếng Việt$|Switch to Vietnamese/ }).first().click();
    await page.waitForURL(BASE + vi);
    await page.waitForFunction(() => document.documentElement.lang === 'vi', null, { timeout: 5000 }).catch(() => {});
    const lang2 = await page.evaluate(() => document.documentElement.lang);
    record('i18n', `${vi} ⇄ ${en}`, s1.lang === 'en' && lang2 === 'vi' && s1.canon === SITE + en && s1.h1 === 1, `${s1.lang}/${lang2} canonical ${s1.canon}`);
  }
  await page.goto(BASE + '/vi/demo?module=crm', { waitUntil: 'networkidle' });
  await hydrated(page);
  await page.locator('header').getByRole('link', { name: /^English$|Chuyển sang tiếng Anh/ }).first().click();
  await page.waitForURL(/\/en\/demo\?module=crm$/);
  record('i18n', 'switcher keeps the query string (/vi/demo?module=crm → /en/demo?module=crm)', true);
  await ctx.close();
});

// 5. Lead forms: validation, preselection from CTAs, submit → thank-you, callback, gated resource.
const apiUp = await fetch(BASE + '/api/health').then(r => r.ok).catch(() => false);
const leadCodes = [];
await run('forms', async () => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  if (!apiUp) {
    let n = 0;
    await page.route('**/api/leads', r => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, data: { code: `LD-2026-${String(++n).padStart(6, '0')}` } }) }));
  }
  record('forms', `lead API ${apiUp ? 'reachable – real submissions' : 'not reachable – POST /api/leads mocked'}`, true);
  const marker = 'E2E Kiểm thử ' + Date.now();

  // Contact (VI): empty submit, invalid email/phone, then a valid submission with UTM attribution.
  await page.goto(BASE + '/vi/contact?utm_source=e2e&utm_medium=test&utm_campaign=website-qa', { waitUntil: 'networkidle' });
  await hydrated(page);
  const submit = page.locator('[data-testid=lead-form] button[type=submit]');
  await submit.click();
  const alert = await page.getByRole('alert').first().innerText();
  const invalid = await page.locator('[aria-invalid=true]').count();
  const focused = await page.evaluate(() => document.activeElement?.id);
  record('forms', 'contact: empty submit shows a summary + field errors and focuses the first invalid field', alert.length > 0 && invalid >= 6 && focused === 'f-fullName', `${invalid} invalid, focus ${focused}`);
  await page.fill('#f-email', 'khong-hop-le');
  await page.fill('#f-phone', '12');
  await submit.click();
  record('forms', 'contact: invalid e-mail / phone rejected client-side', (await page.locator('#err-email').innerText()).length > 0 && (await page.locator('#err-phone').innerText()).length > 0);
  await page.fill('#f-fullName', marker);
  await page.fill('#f-companyName', 'Công ty Demo E2E');
  await page.selectOption('#f-jobTitle', { index: 1 });
  await page.fill('#f-phone', '0901 234 567');
  await page.fill('#f-email', 'e2e@example.test');
  await page.selectOption('#f-industry', 'DEVELOPER');
  await page.selectOption('#f-companySize', { index: 2 });
  await page.fill('#f-requirements', 'Kiểm thử tự động – vui lòng bỏ qua.');
  await page.locator('#f-consent').check();
  await page.waitForTimeout(2100); // anti-bot minimum fill time
  await submit.click();
  await page.waitForURL(BASE + '/vi/thank-you', { timeout: 15000 });
  const code = await page.getByTestId('lead-code').innerText();
  leadCodes.push(code);
  record('forms', 'contact (VI) submitted → /vi/thank-you shows the lead code', /^LD-\d{4}-\d{6}$/.test(code), code);
  await page.screenshot({ path: path.join(out, 'screens', 'thank-you.png') });

  // Demo (EN) from a feature page CTA: module preselected, modules required.
  await page.goto(BASE + '/en/features/crm', { waitUntil: 'networkidle' });
  await hydrated(page);
  await page.locator('main a[href="/en/demo?module=crm"]').first().click();
  await page.waitForURL(/\/en\/demo\?module=crm$/);
  await hydrated(page);
  await page.waitForTimeout(200);
  const pre = await page.locator('input[name=modules][value=CRM]').isChecked();
  record('forms', 'feature CTA (?module=crm) preselects the CRM module on the demo form', pre);
  await page.locator('input[name=modules][value=CRM]').uncheck({ force: true });
  await page.locator('[data-testid=lead-form] button[type=submit]').click();
  record('forms', 'demo: at least one module is required', (await page.locator('#err-modules').count()) === 1);
  await page.locator('input[name=modules][value=SALES]').check({ force: true });
  await page.fill('#f-fullName', marker + ' EN');
  await page.fill('#f-companyName', 'Demo Co E2E');
  await page.fill('#f-phone', '+84 901 234 568');
  await page.fill('#f-email', 'e2e-en@example.test');
  await page.selectOption('#f-industry', 'AGENCY');
  await page.selectOption('#f-companySize', { index: 1 });
  await page.locator('#f-consent').check();
  await page.waitForTimeout(2100);
  await page.locator('[data-testid=lead-form] button[type=submit]').click();
  await page.waitForURL(BASE + '/en/thank-you', { timeout: 15000 });
  const code2 = await page.getByTestId('lead-code').innerText();
  leadCodes.push(code2);
  record('forms', 'demo (EN) submitted → /en/thank-you with the demo message', /^LD-/.test(code2) && (await page.locator('h1').innerText()).length > 5, code2);

  // Solution CTA → segment preselects the industry; pricing card → quote form with the package.
  await page.goto(BASE + '/vi/solutions/real-estate-developers', { waitUntil: 'networkidle' });
  await hydrated(page);
  await page.locator('main a[href="/vi/contact?segment=developers"]').first().click();
  await page.waitForURL(/segment=developers/);
  await hydrated(page);
  await page.waitForTimeout(200);
  record('forms', 'solution CTA (?segment=developers) preselects the industry', (await page.locator('#f-industry').inputValue()) === 'DEVELOPER');

  await page.goto(BASE + '/vi/pricing', { waitUntil: 'networkidle' });
  await hydrated(page);
  const cards = await page.locator('[data-testid^=package-]').count();
  const mainText = await page.locator('main').innerText();
  const price = mainText.match(/\d[\d.,]*\s*(đ\b|₫|VNĐ|VND|USD|triệu đồng|tỷ đồng)|\$\s?\d/i);
  record('forms', `pricing: ${cards} package cards, no fixed price shown`, cards === 5 && !price, price?.[0] ?? '');
  await page.locator('a[href="/vi/pricing/request-a-quote?plan=enterprise"]').first().click();
  await page.waitForURL(/plan=enterprise/);
  await hydrated(page);
  await page.waitForTimeout(200);
  record('forms', 'pricing card → quote form preselects "Enterprise"', (await page.locator('#f-package').inputValue()) === 'ENTERPRISE', await page.locator('#f-package').inputValue());
  await page.locator('[data-testid=lead-form] button[type=submit]').click();
  record('forms', 'quote: deployment mode and modules are required', (await page.locator('#err-deploymentMode').count()) === 1 && (await page.locator('#err-modules').count()) === 1);

  // Pricing quiz → recommendation → quote form.
  await page.goto(BASE + '/en/pricing', { waitUntil: 'networkidle' });
  await hydrated(page);
  const qs = await page.locator('[data-testid=pricing-quiz] input[type=radio]').evaluateAll(els => [...new Set(els.map(e => e.name))]);
  for (const n of qs) await page.locator(`input[name="${n}"]`).first().check();
  const rec = await page.getByTestId('quiz-package').innerText().catch(() => '');
  record('forms', `pricing quiz (${qs.length} questions) suggests a package`, qs.length >= 4 && rec.length > 2, rec);

  // Callback form on the pricing page.
  await page.goto(BASE + '/vi/pricing', { waitUntil: 'networkidle' });
  await hydrated(page);
  const cb = page.getByTestId('callback-pricing');
  await cb.locator('button[type=submit]').click();
  const cbErr = await cb.locator('[aria-invalid=true]').count();
  await cb.locator('input[name=fullName]').fill(marker + ' CB');
  await cb.locator('input[name=phone]').fill('0901234569');
  await cb.locator('input[type=checkbox]').check();
  await page.waitForTimeout(2100);
  await cb.locator('button[type=submit]').click();
  const done = page.getByTestId('callback-done-pricing');
  await done.waitFor({ timeout: 10000 });
  record('forms', 'callback: empty submit flagged; name + phone submitted → code shown inline', cbErr >= 2 && /LD-/.test(await done.innerText()), `${cbErr} errors`);

  // Gated resource: download link only after the form; the PDF exists.
  await page.goto(BASE + '/vi/resources/downloads', { waitUntil: 'networkidle' });
  await hydrated(page);
  const rf = page.getByTestId('resource-form-kpi-framework');
  const before = await page.getByTestId('resource-download-kpi-framework').count();
  await rf.locator('button[type=submit]').click();
  const rfErr = await rf.locator('[aria-invalid=true]').count();
  await rf.locator('input[name=fullName]').fill(marker + ' RS');
  await rf.locator('input[name=email]').fill('e2e-rs@example.test');
  await rf.locator('input[name=companyName]').fill('Công ty Demo E2E');
  await rf.locator('input[type=checkbox]').check();
  await page.waitForTimeout(2100);
  await rf.locator('button[type=submit]').click();
  const dl = page.getByTestId('resource-download-kpi-framework');
  await dl.waitFor({ timeout: 10000 });
  const href = await dl.getAttribute('href');
  const pdf = await page.request.get(BASE + href);
  record('forms', 'resource: link hidden until the form is sent; PDF served after submit', before === 0 && rfErr >= 3 && pdf.status() === 200 && (await pdf.body()).subarray(0, 4).toString() === '%PDF', `${href} ${pdf.status()}`);
  await ctx.close();
});

// 5b. Product catalog (/vi/catalog, /en/catalog): two editions, view online in a new tab, download attribute, PDFs served,
//     nothing downloaded on page load, and the catalog CTA on home, footer, platform, solutions, pricing and contact.
await run('catalog', async () => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  const page = await ctx.newPage();
  for (const l of ['vi', 'en']) {
    const downloads = [];
    page.on('download', d => downloads.push(d.suggestedFilename()));
    await page.goto(`${BASE}/${l}/catalog`, { waitUntil: 'networkidle' });
    await hydrated(page);
    await page.waitForTimeout(500);
    const pageDownloads = downloads.length;
    const problems = [];
    for (const ed of ['vi', 'en']) {
      const card = page.getByTestId(`catalog-${ed}`);
      const view = card.getByTestId(`catalog-${ed}-view`);
      const dl = card.getByTestId(`catalog-${ed}-download`);
      const pr = card.getByTestId(`catalog-${ed}-download-print`);
      const [vHref, vTarget, dHref, dName, pHref, pName, pages] = [await view.getAttribute('href'), await view.getAttribute('target'), await dl.getAttribute('href'),
        await dl.getAttribute('download'), await pr.getAttribute('href'), await pr.getAttribute('download'), await card.getByTestId(`catalog-${ed}-pages`).innerText()];
      const up = ed.toUpperCase();
      if (!vHref?.startsWith(`/documents/LandCore-Product-Catalog-${up}-Digital.pdf`) || vTarget !== '_blank') problems.push(`${ed} view ${vHref} ${vTarget}`);
      if (!dHref?.startsWith(`/documents/LandCore-Product-Catalog-${up}-Digital.pdf`) || dName !== `LandCore-Product-Catalog-${up}-Digital.pdf`) problems.push(`${ed} download ${dHref} ${dName}`);
      if (!pHref?.startsWith(`/documents/LandCore-Product-Catalog-${up}.pdf`) || pName !== `LandCore-Product-Catalog-${up}.pdf`) problems.push(`${ed} print ${pHref} ${pName}`);
      if (!/\d+/.test(pages)) problems.push(`${ed} no page count`);
      for (const h of [vHref, pHref]) {
        const r = await page.request.get(BASE + h);
        if (r.status() !== 200 || !/^application\/pdf/.test(r.headers()['content-type'] || '') || (await r.body()).subarray(0, 4).toString() !== '%PDF') problems.push(`${h}: ${r.status()} ${r.headers()['content-type']}`);
      }
    }
    const first = await page.locator('article[data-testid^="catalog-"]').first().getAttribute('data-testid');
    if (first !== `catalog-${l}`) problems.push(`first card ${first}`);
    // The download button really downloads (download attribute), with the expected file name.
    const [d] = await Promise.all([page.waitForEvent('download', { timeout: 10000 }), page.getByTestId(`catalog-${l}-download`).click()]);
    if (d.suggestedFilename() !== `LandCore-Product-Catalog-${l.toUpperCase()}-Digital.pdf`) problems.push(`downloaded ${d.suggestedFilename()}`);
    record('catalog', `/${l}/catalog: 2 editions (own language first), view online in a new tab, Digital + Print downloads with file names, PDFs served as application/pdf, nothing downloaded on load`,
      problems.length === 0 && pageDownloads === 0, [...problems, pageDownloads ? `${pageDownloads} download(s) on load` : ''].filter(Boolean).join('; '));
    page.removeAllListeners('download');
  }
  const ctas = [['/vi', 'home_hero'], ['/en/platform', 'platform_hero'], ['/vi/solutions', 'solutions_hero'], ['/en/pricing', 'pricing_hero'], ['/vi/contact', 'contact_aside'], ['/en/about', 'footer']];
  const missing = [];
  for (const [p, placement] of ctas) {
    const html = await (await fetch(BASE + p)).text();
    const l = p.startsWith('/en') ? 'en' : 'vi';
    const a = html.match(new RegExp(`<a[^>]*data-testid="catalog-cta-${placement}"[^>]*>`))?.[0] ?? '';
    if (!a.includes(`href="/${l}/catalog"`)) missing.push(`${p} ${placement}`);
  }
  record('catalog', `catalog CTA links to /{lang}/catalog on ${ctas.map(c => c[1]).join(', ')}`, missing.length === 0, missing.join(', '));
  await ctx.close();
});

// 6. Admin (needs the API + seeded admin): leads stored with attribution, noindex, auth required.
await run('admin', async () => {
  if (!apiUp) { record('admin', 'skipped – lead API not reachable', true); return; }
  const anon = await fetch(BASE + '/api/admin/leads');
  record('admin', 'lead list without login → 401', anon.status === 401, String(anon.status));
  const csrf = await fetch(BASE + '/api/admin/leads/1', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: '{"status":"WON"}' });
  record('admin', 'admin mutation without CSRF header refused', csrf.status === 401 || csrf.status === 403, String(csrf.status));
  const formPost = await fetch(BASE + '/api/leads', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'fullName=x' });
  record('admin', 'API refuses form-encoded (CSRF-style) lead posts', formPost.status >= 400, String(formPost.status));
  if (!process.env.ADMIN_EMAIL) { record('admin', 'admin UI checks skipped (ADMIN_EMAIL/ADMIN_PASSWORD not set)', true); return; }
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(BASE + '/admin/', { waitUntil: 'networkidle' });
  await page.fill('#a-email', process.env.ADMIN_EMAIL);
  await page.fill('#a-pass', process.env.ADMIN_PASSWORD);
  await page.getByRole('button', { name: 'Đăng nhập' }).click();
  await page.locator('tbody tr').first().waitFor({ timeout: 10000 });
  const tableText = await page.locator('tbody').innerText();
  record('admin', 'admin login lists the new leads', leadCodes.every(c => tableText.includes(c)), leadCodes.join(', '));
  const list = await page.request.get(BASE + `/api/admin/leads?q=${encodeURIComponent(leadCodes[0])}`);
  const id = (await list.json()).data?.items?.[0]?.id;
  const detail = await (await page.request.get(BASE + `/api/admin/leads/${id}`)).text();
  record('admin', 'lead stored with UTM, landing page and consent version', /"utmSource":"e2e"/.test(detail) && /"utmCampaign":"website-qa"/.test(detail) && /"consentVersion":"[^"]+"/.test(detail), detail.slice(0, 200));
  await ctx.close();
});

// 7. Analytics: dataLayer events (only for a build made with VITE_GTM_ID; external scripts are blocked).
await run('analytics', async () => {
  const js = fs.readdirSync(path.join(dist, 'assets')).filter(f => f.endsWith('.js')).map(f => fs.readFileSync(path.join(dist, 'assets', f), 'utf8')).join('');
  if (!/gtm\.js\?id=/.test(js) || !/"GTM-[A-Z0-9]+"/.test(js)) { record('analytics', 'skipped – build has no VITE_GTM_ID (build with VITE_GTM_ID=GTM-E2ETEST to run)', true); return; }
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.route(/googletagmanager\.com|google-analytics\.com|facebook\.(net|com)/, r => r.abort());
  const page = await ctx.newPage();
  if (!apiUp) await page.route('**/api/leads', r => r.fulfill({ status: 200, contentType: 'application/json', body: '{"success":true,"data":{"code":"LD-2026-000001"}}' }));
  const events = () => page.evaluate(() => (window.dataLayer || []).map(e => e.event).filter(Boolean));
  await page.goto(BASE + '/vi/features/crm', { waitUntil: 'networkidle' });
  await hydrated(page);
  await page.waitForTimeout(300);
  let ev = await events();
  record('analytics', 'GTM container queued (gtm.js) + page_view + view_feature on load', ev.includes('gtm.js') && ev.includes('page_view') && ev.includes('view_feature'), ev.join(','));
  const pv = await page.evaluate(() => window.dataLayer.find(e => e.event === 'page_view'));
  record('analytics', 'page_view carries path, title, language and no personal data', pv?.page_path === '/vi/features/crm' && pv?.language === 'vi' && !!pv?.page_title, JSON.stringify(pv).slice(0, 200));
  await page.locator('header nav').getByRole('link', { name: 'Bảng giá' }).click();
  await page.waitForURL(BASE + '/vi/pricing');
  await page.waitForTimeout(500);
  ev = await events();
  record('analytics', 'header pricing click → click_pricing, then page_view + view_pricing (SPA navigation)', ev.includes('click_pricing') && ev.filter(e => e === 'page_view').length >= 2 && ev.includes('view_pricing'), ev.join(','));
  await page.locator('header').getByRole('link', { name: /^English$|Chuyển sang tiếng Anh/ }).first().click();
  await page.waitForURL(BASE + '/en/pricing');
  await page.waitForTimeout(300);
  record('analytics', 'language switch → switch_language', (await events()).includes('switch_language'));
  await page.locator('header').getByRole('link', { name: 'Request a Demo' }).first().click();
  await page.waitForURL(BASE + '/en/demo');
  await hydrated(page).catch(() => {});
  await page.waitForTimeout(300);
  record('analytics', 'header demo button → click_demo', (await events()).includes('click_demo'));
  await page.locator('input[name=modules][value=CRM]').check({ force: true });
  await page.fill('#f-fullName', 'E2E Analytics');
  await page.fill('#f-companyName', 'Demo Co E2E');
  await page.fill('#f-phone', '0901234570');
  await page.fill('#f-email', 'e2e-ga@example.test');
  await page.selectOption('#f-industry', 'AGENCY');
  await page.selectOption('#f-companySize', { index: 1 });
  await page.locator('#f-consent').check();
  await page.waitForTimeout(2100);
  await page.locator('[data-testid=lead-form] button[type=submit]').click();
  await page.waitForURL(BASE + '/en/thank-you', { timeout: 15000 });
  const sl = await page.evaluate(() => window.dataLayer.find(e => e.event === 'submit_lead'));
  record('analytics', 'lead submit → submit_lead with form_type, no name/e-mail/phone', sl?.form_type === 'DEMO' && !JSON.stringify(sl).includes('e2e-ga@') && !JSON.stringify(sl).includes('0901234570'), JSON.stringify(sl));
  await ctx.close();
});

// 8. Responsive: no horizontal overflow; mobile menu navigates; sticky mobile CTA.
await run('responsive', async () => {
  for (const [w, h] of [[360, 780], [390, 844], [768, 1024], [1024, 768], [1440, 900], [1920, 1080]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h } });
    const page = await ctx.newPage();
    const over = [];
    for (const p of keyPages) {
      await page.goto(BASE + p, { waitUntil: 'networkidle' });
      const o = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (o > 0) over.push(`${p} +${o}px`);
    }
    record('responsive', `${w}×${h}: no horizontal overflow on ${keyPages.length} pages`, over.length === 0, over.join(', '));
    if (w < 1280) {
      await page.goto(BASE + '/vi', { waitUntil: 'networkidle' });
      await hydrated(page);
      await page.screenshot({ path: path.join(out, 'screens', `home-${w}.png`) });
      await page.getByRole('button', { name: 'Mở menu' }).click();
      const visible = await page.locator('#mobile-menu').isVisible();
      await page.locator('#mobile-menu').getByRole('link', { name: 'Bảng giá' }).click();
      await page.waitForURL(BASE + '/vi/pricing');
      const bar = w < 768 ? await page.locator('a[href="/vi/demo"]:visible').count() > 0 : true;
      record('responsive', `${w}px: mobile menu opens and navigates${w < 768 ? ', sticky mobile CTA visible' : ''}`, visible && bar);
    }
    await ctx.close();
  }
});

// 9. Accessibility (axe-core, WCAG 2.1 A/AA) at 1440 and 390 + keyboard basics.
await run('a11y', async () => {
  // reducedMotion: the scroll-reveal fade (components/Reveal.tsx) would otherwise leave below-the-fold text at opacity 0 while axe runs.
  for (const vp of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    const ctx = await browser.newContext({ viewport: vp, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    for (const p of keyPages) {
      await page.goto(BASE + p, { waitUntil: 'networkidle' });
      await hydrated(page).catch(() => {});
      const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      const serious = r.violations.filter(v => v.impact === 'serious' || v.impact === 'critical');
      record('a11y', `${vp.width}px ${p}: no serious/critical WCAG violations`, serious.length === 0, r.violations.map(v => `${v.id}(${v.impact},${v.nodes.length})`).join(' '));
    }
    await ctx.close();
  }
  const page = await browser.newPage();
  await page.goto(BASE + '/vi', { waitUntil: 'networkidle' });
  await page.keyboard.press('Tab');
  const skip = await page.evaluate(() => document.activeElement?.getAttribute('href'));
  record('a11y', 'first Tab focuses the skip link', skip === '#main', String(skip));
  const landmarks = await page.evaluate(() => ({ header: document.querySelectorAll('header').length, main: document.querySelectorAll('main').length, footer: document.querySelectorAll('footer').length }));
  record('a11y', 'one header, main and footer landmark', landmarks.main === 1 && landmarks.header >= 1 && landmarks.footer >= 1, JSON.stringify(landmarks));
  await page.close();
});

// 10. Production-like server (scripts/serve.mjs): security headers, caching, 404, redirects.
await run('server', async () => {
  if (!SERVE_BASE) { record('server', 'skipped – SERVE_BASE not set (node scripts/serve.mjs --port 4191)', true); return; }
  const r = await fetch(SERVE_BASE + '/vi');
  const h = Object.fromEntries(r.headers);
  record('server', 'HTML: CSP (frame-ancestors none), nosniff, X-Frame-Options, Referrer-Policy, no-cache',
    /frame-ancestors 'none'/.test(h['content-security-policy'] || '') && h['x-content-type-options'] === 'nosniff' && h['x-frame-options'] === 'DENY' && !!h['referrer-policy'] && h['cache-control'] === 'no-cache');
  const asset = fs.readdirSync(path.join(dist, 'assets')).find(f => f.endsWith('.js'));
  const a = await fetch(`${SERVE_BASE}/assets/${asset}`);
  record('server', 'hashed assets are immutable for a year', a.headers.get('cache-control') === 'public, max-age=31536000, immutable');
  const r404 = await fetch(SERVE_BASE + '/vi/khong-ton-tai');
  record('server', 'unknown URL → 404 page with noindex', r404.status === 404 && (await r404.text()).includes('noindex'));
  const en404 = await fetch(SERVE_BASE + '/en/not-here');
  record('server', 'unknown /en URL → English 404 page', en404.status === 404 && (await en404.text()).includes('<html lang="en"'));
  const locs = [];
  for (const u of ['/vi/', '//evil.example/', '/%2F%2Fevil.example/']) { const x = await fetch(SERVE_BASE + u, { redirect: 'manual' }); locs.push(x.headers.get('location') || ''); }
  record('server', 'trailing-slash redirect stays on this site (no //host open redirect)', locs.every(l => !l || (l.startsWith('/') && !l.startsWith('//'))) && locs[0] === '/vi', locs.join(' '));
  const pdf = await fetch(SERVE_BASE + '/documents/LandCore-Product-Catalog-VI-Digital.pdf?v=1');
  const ph = Object.fromEntries(pdf.headers);
  record('server', 'catalog PDF: application/pdf, cached, no X-Frame-Options DENY / object-src none that could block the browser PDF viewer',
    pdf.status === 200 && ph['content-type'] === 'application/pdf' && /max-age=\d+/.test(ph['cache-control'] || '') && ph['x-frame-options'] !== 'DENY'
      && !/object-src 'none'/.test(ph['content-security-policy'] || '') && ph['x-content-type-options'] === 'nosniff' && ph['accept-ranges'] === 'bytes', JSON.stringify(ph).slice(0, 300));
  const bad = await fetch(SERVE_BASE + '/%E0%A4%A');
  record('server', 'malformed URL → 400, server stays up', bad.status === 400 && (await fetch(SERVE_BASE + '/vi')).status === 200);
});

// 11. SEO + leak checks on the build output.
await run('seo', async () => {
  const robots = fs.readFileSync(path.join(dist, 'robots.txt'), 'utf8');
  record('seo', 'robots.txt: allows the site, disallows /admin, /api/ and the thank-you pages, links the sitemap',
    /Allow: \//.test(robots) && robots.includes('Disallow: /admin') && robots.includes('Disallow: /api/') && robots.includes('Disallow: /vi/thank-you') && robots.includes('Disallow: /en/thank-you') && robots.includes(`Sitemap: ${SITE}/sitemap.xml`));
  record('seo', 'sitemap: every URL has x-default', (sitemap.match(/hreflang="x-default"/g) || []).length === sitemapPaths.length);
  const files = [];
  (function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else if (/\.(js|html|json|txt|xml|css)$/.test(f)) files.push(p); } })(dist);
  const leaks = files.filter(f => /Password=|ConnectionString|User Id=|SmtpPassword|IpHashSalt|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{35}|sk-[A-Za-z0-9]{20,}|sk-ant-|-----BEGIN [A-Z ]*PRIVATE KEY|xox[bp]-|ghp_[A-Za-z0-9]{30}/.test(fs.readFileSync(f, 'utf8')));
  record('seo', `no secrets / connection strings / API keys in ${files.length} built files`, leaks.length === 0, leaks.map(f => path.relative(dist, f)).join(', '));
  const brand = files.filter(f => !f.includes(`${path.sep}admin${path.sep}`) && /LandBase/i.test(fs.readFileSync(f, 'utf8')));
  record('seo', 'no "LandBase" brand string in the public build', brand.length === 0, brand.slice(0, 10).map(f => path.relative(dist, f)).join(', '));
  // (library code may contain "http://localhost" as a URL-parsing base, so only pages and text files are checked)
  const localhost = files.filter(f => /\.(html|xml|txt)$/.test(f) && /https?:\/\/(localhost|127\.0\.0\.1)/.test(fs.readFileSync(f, 'utf8')));
  record('seo', 'no localhost URLs in pages, sitemap or robots.txt', localhost.length === 0, localhost.slice(0, 5).map(f => path.relative(dist, f)).join(', '));
});

await browser.close();
fs.writeFileSync(path.join(out, 'results.json'), JSON.stringify({ base: BASE, at: new Date().toISOString(), browser: 'Chromium (Playwright)', apiUp, results }, null, 2));
const failed = results.filter(r => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
