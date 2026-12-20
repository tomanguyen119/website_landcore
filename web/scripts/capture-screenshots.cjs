#!/usr/bin/env node
/**
 * Captures the REAL LandBase screens (demo tenant seeded by scripts/demo-data/seed-landbase-demo.mjs) for the LandCore website.
 *
 *   LB_WEB=http://127.0.0.1:5173 LB_API=http://localhost:5132 LB_TENANT=DEMO LB_USER=giamdoc LB_USER_PASSWORD=... \
 *   LB_STATE=<seed state json> SHARP_DIR=<dir containing node_modules/sharp> \
 *   node scripts/capture-screenshots.cjs [id ...]          # no id = everything; --explore = raw PNG only (no WebP)
 *
 * Outputs (WebP, quality 82; sharp is NOT a dependency of the website – install it in a scratch dir and point SHARP_DIR there):
 *   public/images/modules/<shotFiles[id]>.webp      1600×1000 (viewport 1600×1000 @1x) + <...>-800.webp 800×500
 *   public/images/mobile/<shotFiles[id]>.webp       780×1688  (viewport 390×844 @2x) for the mobile* ids
 *   public/images/screenshots/desktop-1920/<name>.webp  1920×1080   public/images/screenshots/tablet/<name>.webp  1024×1366
 * Before each shot: network idle, no spinner / skeleton / toast / open menu, the main table or chart rendered.
 */
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');
const sharp = require(path.join(process.env.SHARP_DIR || process.cwd(), 'node_modules', 'sharp'));

const WEB = process.env.LB_WEB || 'http://127.0.0.1:5173';
const ROOT = path.resolve(__dirname, '..');
const OUT = { modules: path.join(ROOT, 'public/images/modules'), mobile: path.join(ROOT, 'public/images/mobile'), shots: path.join(ROOT, 'public/images/screenshots') };
const RAW = process.env.RAW_DIR || path.join(require('os').tmpdir(), 'landbase-capture-raw');
const state = JSON.parse(fs.readFileSync(process.env.LB_STATE, 'utf8'));
const S = state.capture || {};
S.dashExecutive ??= S.dashExec;   // ids resolved by the seed (contract, customer … with the richest data)

// shotFiles is parsed from src/content/shots.ts (single source of truth for ids → file names)
const shotsTs = fs.readFileSync(path.join(ROOT, 'src/content/shots.ts'), 'utf8');
const shotFiles = Object.fromEntries([...shotsTs.matchAll(/^\s+(\w+): '([^']+)',/gm)].map((m) => [m[1], m[2]]));

const P = state.projects;
/** id → route (+ optional steps). `tab` clicks a tab / button by visible text; `scroll` scrolls the main area; `wait` = extra selector. */
const SHOTS = {
  home: { path: '/app' },
  dashExecutive: { path: () => `/app/dashboards/${S.dashExecutive}`, fit: 1.15 },
  dashSales: { path: () => `/app/dashboards/${S.dashSales}`, fit: 1.15 },
  dashInventory: { path: () => `/app/dashboards/${S.dashInventory}`, fit: 1.15 },
  dashCollection: { path: () => `/app/dashboards/${S.dashCollection}`, fit: 1.15 },
  dashAgency: { path: () => `/app/dashboards/${S.dashAgency}`, fit: 1.15 },
  dashMarketing: { path: () => `/app/dashboards/${S.dashMarketing}`, fit: 1.15 },
  dashCashflow: { path: () => `/app/dashboards/${S.dashCashflow}`, fit: 1.15 },
  dashboardList: { path: '/app/dashboards' },
  approvals: { path: '/app/approvals', steps: [{ text: 'Hợp đồng HD' }] },
  projects: { path: '/app/projects' },
  projectDetail: { path: `/app/projects/${P.SRR}` },
  projectStructure: { path: `/app/projects/${P.SDG}` },
  projectForm: { path: `/app/projects/${P.HLV}` },
  milestones: { path: '/app/ops/milestones', steps: [{ select: 'Saigon Riverside' }] },
  inventoryGrid: { path: '/app/inventory', steps: [{ select: 'Saigon Riverside' }, { select: 'Tháp S1' }] },   // hero: one tower coloured by sales status (S1/S2 share unit numbers, so one tower at a time)
  inventoryProject: { path: `/app/inventory/${P.SRR}`, steps: [{ select: 'Tháp S2' }] },   // one tower of the project
  properties: { path: '/app/properties', steps: [{ select: 'Saigon Riverside' }] },
  propertyDetail: { path: () => `/app/properties/${S.property}` },
  propertyStatus: { path: () => `/app/properties/${S.propertyLowRise ?? 3}`, steps: [{ scroll: 250 }] },   // a sold SDG lot: status timeline
  propertyTypes: { path: '/app/property-types' },
  parcels: { path: '/app/land/parcels' },
  parcelDetail: { path: '/app/land/parcels', steps: [{ scroll: 600 }] },
  adminUnits: { path: '/app/admin/admin-units', steps: [{ text: 'Thành phố Hà Nội' }] },
  legalDocuments: { path: '/app/legal-documents' },
  legalDocTypes: { path: '/app/legal-document-types' },
  salesGate: { path: '/app/sales-gate' },
  priceLists: { path: '/app/price-lists', steps: [{ select: 'Saigon Riverside' }, { text: 'Bảng giá Riverside Residences' }] },
  priceListVersion: { path: () => `/app/price-list-versions/${state.priceVersions?.SRR ?? 2}` },
  salesPolicies: { path: '/app/sales-policies', steps: [{ select: 'Saigon Riverside' }, { text: 'Ưu đãi đợt mở bán 3%' }] },
  promotions: { path: '/app/promotions', steps: [{ select: 'Saigon Riverside' }, { text: 'Suất & ngân sách đã dùng' }] },
  paymentPlans: { path: '/app/payment-plans', steps: [{ select: 'Saigon Riverside' }, { text: 'Thanh toán tiêu chuẩn theo tiến độ' }] },
  leads: { path: '/app/leads' },
  leadDetail: { path: () => `/app/leads/${S.lead}` },
  customers: { path: '/app/customers' },
  customerDetail: { path: () => `/app/customers/${S.customerRich ?? 74}` },
  crmDuplicates: { path: '/app/crm-duplicates' },
  holds: { path: '/app/holds', steps: [{ uncheck: 'Của tôi' }] },
  transactions: { path: '/app/transactions' },
  transactionDetail: { path: () => `/app/transactions/${S.transaction}`, steps: [{ scroll: 420 }] },
  quote: { path: () => `/app/transactions/${S.quoteTx ?? 80}` },   // quotation accepted → deposit → schedule
  campaigns: { path: '/app/campaigns' },
  campaignDetail: { path: () => `/app/campaigns/${S.campaign}` },
  agencies: { path: '/app/agency' },
  agencyContract: { path: () => `/app/agency-contracts/${S.agencyContract}` },
  commission: { path: '/app/agency-commission' },
  contracts: { path: '/app/contracts' },
  contractDetail: { path: () => `/app/contracts/${S.contract}` },
  contractTemplates: { path: '/app/contract-templates' },
  signingAuthorities: { path: '/app/signing-authorities' },
  receipts: { path: '/app/receipts' },
  receivables: { path: '/app/receivables' },
  reminders: { path: '/app/reminders' },
  latePenalties: { path: '/app/late-penalties' },
  payables: { path: '/app/fin/payables' },
  paymentRequests: { path: '/app/fin/payment-requests' },
  cash: { path: '/app/fin/cash' },
  refunds: { path: '/app/fin/refunds' },
  planActual: { path: '/app/fin/plan-actual' },
  cashFlow: { path: '/app/cash-flow' },
  journals: { path: '/app/gl/entries' },
  trialBalance: { path: '/app/gl/trial-balance' },
  autoPosting: { path: '/app/gl/auto-posting' },
  accounts: { path: '/app/gl/accounts' },
  investmentCases: { path: '/app/ivm/cases' },
  investmentAnalytics: { path: () => `/app/ivm/cases/${S.ivmCase}/analytics` },
  budgets: { path: '/app/bud/budgets' },
  purchaseRequests: { path: '/app/pur/requests' },
  suppliers: { path: '/app/pur/suppliers' },
  assets: { path: '/app/ast/assets' },
  handoverPlans: { path: '/app/handover-plans' },
  handoverDetail: { path: () => `/app/handover-plans/${S.handoverPlan}` },
  checklistTemplates: { path: '/app/checklist-templates' },
  tickets: { path: '/app/tickets' },
  documents: { path: '/app/documents' },
  workflows: { path: '/app/admin/workflows' },
  delegations: { path: '/app/delegations' },
  reportStudio: { path: '/app/report-studio' },
  targets: { path: '/app/targets' },
  aiAdmin: { path: '/app/admin/ai' },
  aiEval: { path: '/app/admin/ai/eval' },
  users: { path: '/app/admin/users' },
  roles: { path: '/app/admin/roles' },
  auditLog: { path: '/app/admin/audit-log' },
  rules: { path: '/app/admin/rules' },
  formulas: { path: '/app/admin/formulas' },
  orgChart: { path: '/app/hr/org' },
  automations: { path: '/app/admin/automation-rules' },
  apiKeys: { path: '/app/admin/api-keys' },
  security: { path: '/app/security' },
  // extras appended to shots.ts
  depreciation: { path: '/app/ast/depreciation' },
  legalEntities: { path: '/app/admin/legal-entities' },
  catalogues: { path: '/app/admin/catalogues' },
  customFields: { path: '/app/admin/custom-fields' },
  // mobile (390×844 @2x)
  mobileHome: { path: '/app', mobile: true },
  mobileInventory: { path: `/app/inventory/${P.SDG}`, mobile: true },
  mobileCustomer: { path: () => `/app/customers/${S.customer}`, mobile: true },
  mobileApprovals: { path: '/app/approvals', mobile: true },
};
/** 1920×1080 and tablet (1024×1366 @1x) marketing shots: name → shot id whose route is reused. */
const WIDE = { 'landcore-home': 'home', 'landcore-inventory-grid': 'inventoryProject', 'landcore-transactions': 'transactions', 'landcore-contract-detail': 'contractDetail',
  'landcore-receivables': 'receivables', 'landcore-customers': 'customers', 'landcore-leads': 'leads', 'landcore-executive-dashboard': 'dashExecutive',
  'landcore-agency-commission': 'commission', 'landcore-investment-analytics': 'investmentAnalytics', 'landcore-approval-inbox': 'approvals', 'landcore-projects': 'projects' };
const TABLET = { 'landcore-home': 'home', 'landcore-inventory-grid': 'inventoryProject', 'landcore-customer-detail': 'customerDetail', 'landcore-transaction-detail': 'transactionDetail',
  'landcore-receivables': 'receivables', 'landcore-approval-inbox': 'approvals' };

/** --group <name>[,<name>] selects these ids ('desktop-1920' / 'tablet' are pseudo ids for the marketing extras). */
const GROUPS = {
  dashboard: ['home', 'dashExecutive', 'dashSales', 'dashInventory', 'dashCollection', 'dashAgency', 'dashMarketing', 'dashCashflow', 'dashboardList', 'approvals'],
  projects: ['projects', 'projectDetail', 'projectStructure', 'projectForm', 'milestones'],
  inventory: ['inventoryGrid', 'inventoryProject', 'properties', 'propertyDetail', 'propertyStatus', 'propertyTypes', 'parcels', 'parcelDetail', 'adminUnits'],
  legal: ['legalDocuments', 'legalDocTypes', 'salesGate'],
  pricing: ['priceLists', 'priceListVersion', 'salesPolicies', 'promotions', 'paymentPlans'],
  crm: ['leads', 'leadDetail', 'customers', 'customerDetail', 'crmDuplicates'],
  sales: ['holds', 'transactions', 'transactionDetail', 'quote'],
  marketing: ['campaigns', 'campaignDetail'],
  agency: ['agencies', 'agencyContract', 'commission', 'agencyPortal'],
  contracts: ['contracts', 'contractDetail', 'contractTemplates', 'signingAuthorities'],
  finance: ['receipts', 'receivables', 'reminders', 'latePenalties', 'payables', 'paymentRequests', 'cash', 'refunds', 'planActual', 'cashFlow'],
  accounting: ['journals', 'trialBalance', 'autoPosting', 'accounts'],
  investment: ['investmentCases', 'investmentAnalytics', 'budgets'],
  procurement: ['purchaseRequests', 'suppliers', 'assets', 'depreciation'],
  handover: ['handoverPlans', 'handoverDetail', 'checklistTemplates', 'tickets', 'customerPortal'],
  documents: ['documents', 'workflows', 'delegations'],
  reports: ['reportStudio', 'targets'],
  ai: ['aiAssistant', 'aiAdmin', 'aiEval'],
  admin: ['users', 'roles', 'auditLog', 'rules', 'formulas', 'orgChart', 'automations', 'apiKeys', 'security', 'legalEntities', 'catalogues', 'customFields'],
  mobile: ['mobileHome', 'mobileInventory', 'mobileCustomer', 'mobileApprovals'],
  extras: ['desktop-1920', 'tablet'],
};

const HIDE_CSS = `
  [data-sonner-toaster], .toast, [role="status"][aria-live], [data-testid="dev-banner"], vite-error-overlay, #vite-error-overlay { display: none !important; }
  *, *::before, *::after { transition: none !important; animation: none !important; caret-color: transparent !important; }`;

async function login(page) {
  await page.goto(`${WEB}/auth/login`, { waitUntil: 'networkidle' });
  const inputs = page.locator('form input');
  await inputs.nth(0).fill(process.env.LB_TENANT || 'DEMO');
  await inputs.nth(1).fill(process.env.LB_USER || 'giamdoc');
  await inputs.nth(2).fill(process.env.LB_USER_PASSWORD);
  await page.locator('form button[type="submit"]').click();
  await page.waitForURL((u) => !u.pathname.startsWith('/auth'), { timeout: 30000 });
  await page.waitForLoadState('networkidle');
}

async function settle(page) {
  await page.waitForLoadState('networkidle', { timeout: 4000 }).catch(() => {});   // the notification stream keeps one request open
  await page.addStyleTag({ content: HIDE_CSS }).catch(() => {});
  for (let i = 0; i < 40; i++) {
    const busy = await page.evaluate(() => !!document.querySelector('[aria-busy="true"], .animate-spin, .animate-pulse, [data-loading="true"]')).catch(() => false);
    if (!busy) break;
    await page.waitForTimeout(250);
  }
  await page.keyboard.press('Escape').catch(() => {});
  await page.mouse.move(0, 0);
  await page.waitForTimeout(600);
}

async function open(page, spec) {
  const p = typeof spec.path === 'function' ? spec.path() : spec.path;
  if (p.includes('undefined')) throw new Error(`no id for ${p}`);
  await page.goto(WEB + p, { waitUntil: 'domcontentloaded' });
  await settle(page);
  for (const t of [].concat(spec.tab ?? [])) {
    const tab = page.getByRole('tab', { name: t, exact: false }).or(page.getByRole('button', { name: t, exact: true })).first();
    if (await tab.count()) { await tab.click(); await settle(page); break; }
  }
  if (spec.click) { const el = page.locator(spec.click).first(); if (await el.count()) { await el.click(); await settle(page); } }
  // steps: { select: 'option text' } picks the first <select> offering that option; { text } clicks visible text;
  // { css } clicks a selector; { uncheck: 'label' }; { scroll: px } scrolls the main scroll container
  for (const s of spec.steps ?? []) {
    if (s.select) {
      const sels = page.locator('select');
      for (let i = 0, n = await sels.count(); i < n; i++) {
        const v = await sels.nth(i).evaluate((el, t) => [...el.options].find((o) => o.text.includes(t))?.value ?? null, s.select);
        if (v !== null) { await sels.nth(i).selectOption(v); break; }
      }
    }
    if (s.text) await page.getByText(s.text, { exact: !!s.exact }).nth(s.nth ?? 0).click();
    if (s.css) await page.locator(s.css).nth(s.nth ?? 0).click();
    if (s.uncheck) await page.getByLabel(s.uncheck).uncheck();
    if (s.scroll) await page.evaluate((px) => {
      const els = [...document.querySelectorAll('*')].filter((e) => e.scrollHeight > e.clientHeight + 20 && /(auto|scroll)/.test(getComputedStyle(e).overflowY));
      const el = els.sort((a, b) => b.clientWidth * b.clientHeight - a.clientWidth * a.clientHeight)[0] || document.scrollingElement;
      el.scrollBy(0, px);
    }, s.scroll);
    await settle(page);
  }
  const problem = await page.evaluate(() => {
    const txt = document.body.innerText;
    if (/Không có dữ liệu|Chưa có dữ liệu|No data/i.test(txt) && !document.querySelector('tbody tr, svg.recharts-surface, canvas')) return 'empty';
    if (/Đã xảy ra lỗi|Lỗi máy chủ|INTERNAL_ERROR|Không tìm thấy trang/i.test(txt)) return 'error';
    return null;
  });
  return problem;
}

async function save(buf, file, w, h) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  await sharp(buf).resize(w, h, { fit: 'cover', position: 'top' }).webp({ quality: 82 }).toFile(file);
}

(async () => {
  const argv = process.argv.slice(2);
  const opt = (k) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : argv.find((a) => a.startsWith(k + '='))?.slice(k.length + 1); };
  const args = argv.filter((a, i) => !a.startsWith('--') && !['--only', '--group'].includes(argv[i - 1]));
  const explore = argv.includes('--explore');
  const picked = [...args, ...(opt('--only')?.split(',') ?? []), ...(opt('--group')?.split(',').flatMap((g) => GROUPS[g] ?? []) ?? [])];
  const only = picked.length ? new Set(picked) : null;
  fs.mkdirSync(RAW, { recursive: true });
  const browser = await chromium.launch();
  const report = [];
  const desk = await browser.newContext({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1, locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh' });
  const page = await desk.newPage();
  await login(page);
  const storage = await desk.storageState();

  for (const [id, spec] of Object.entries(SHOTS)) {
    if (spec.mobile || (only && !only.has(id))) continue;
    if (!shotFiles[id]) { report.push([id, 'not in shots.ts']); continue; }
    try {
      // fit: render on a larger viewport (whole widget grid visible) and downscale to the target size – text stays sharp
      await page.setViewportSize({ width: Math.round(1600 * (spec.fit ?? 1)), height: Math.round(1000 * (spec.fit ?? 1)) });
      const problem = await open(page, spec);
      const buf = await page.screenshot({ type: 'png' });
      fs.writeFileSync(path.join(RAW, `${id}.png`), buf);
      if (!explore) {
        await save(buf, path.join(OUT.modules, `${shotFiles[id]}.webp`), 1600, 1000);
        await save(buf, path.join(OUT.modules, `${shotFiles[id]}-800.webp`), 800, 500);
      }
      report.push([id, problem ?? 'ok']);
    } catch (e) { report.push([id, `FAIL ${e.message.split('\n')[0]}`]); }
    console.log(report.at(-1).join('\t'));
  }

  const mob = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh', storageState: storage });
  const mpage = await mob.newPage();
  for (const [id, spec] of Object.entries(SHOTS)) {
    if (!spec.mobile || (only && !only.has(id))) continue;
    try {
      const problem = await open(mpage, spec);
      const buf = await mpage.screenshot({ type: 'png' });
      fs.writeFileSync(path.join(RAW, `${id}.png`), buf);
      if (!explore) await save(buf, path.join(OUT.mobile, `${shotFiles[id]}.webp`), 780, 1688);
      report.push([id, problem ?? 'ok']);
    } catch (e) { report.push([id, `FAIL ${e.message.split('\n')[0]}`]); }
    console.log(report.at(-1).join('\t'));
  }

  for (const [kind, map, vp, w, h] of [['desktop-1920', WIDE, { width: 1920, height: 1080 }, 1920, 1080], ['tablet', TABLET, { width: 1024, height: 1366 }, 1024, 1366]]) {
    if (only && !only.has(kind)) continue;
    const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh', storageState: storage });
    const pg = await ctx.newPage();
    for (const [name, id] of Object.entries(map)) {
      try {
        const problem = await open(pg, SHOTS[id]);
        const buf = await pg.screenshot({ type: 'png' });
        fs.writeFileSync(path.join(RAW, `${kind}-${name}.png`), buf);
        if (!explore) await save(buf, path.join(OUT.shots, kind, `${name}.webp`), w, h);
        report.push([`${kind}/${name}`, problem ?? 'ok']);
      } catch (e) { report.push([`${kind}/${name}`, `FAIL ${e.message.split('\n')[0]}`]); }
      console.log(report.at(-1).join('\t'));
    }
    await ctx.close();
  }
  await browser.close();
  fs.writeFileSync(path.join(RAW, 'report.tsv'), report.map((r) => r.join('\t')).join('\n'));
})();
