#!/usr/bin/env node
/**
 * Captures the REAL LandBase screens (demo tenant DEMO, LandBase main 0c77519 – combined UI) for the LandCore website.
 * NO CSS / JS injection that changes how the app looks: only navigation, filters, tabs, scroll and clicks like a user.
 *
 *   LB_WEB=http://127.0.0.1:5174 LB_USER_PASSWORD=... SHARP_DIR=<dir with node_modules/sharp> \
 *   node scripts/capture-screenshots.cjs [--write] [ids...|desk|mob|wide|tablet]   (no --write = PNG review only in RAW_DIR)
 *
 * Users: giamdoc (back office), dl.saoviet (agency portal), kh.demo (customer portal) – same password.
 * Captures run sequentially in ONE browser, one context per user/viewport (concurrent logins invalidate each other).
 * Refresh lead timestamps first: scripts/demo-data/phase-10-realism.sql (timestamps only, idempotent).
 * Outputs (WebP q82): public/images/modules/<file>.webp 1600×1000 + -800.webp 800×500; public/images/mobile/<file>.webp
 * 780×1688 (390×844 @2x); public/images/screenshots/desktop-1920 (1920×1080) and tablet (1024×1366).
 */
const path = require('path');
const fs = require('fs');
const { chromium } = require(process.env.PLAYWRIGHT_DIR ? path.join(process.env.PLAYWRIGHT_DIR, 'playwright') : 'playwright');
const sharp = require(path.join(process.env.SHARP_DIR || process.cwd(), 'node_modules', 'sharp'));
const WEB = process.env.LB_WEB || 'http://127.0.0.1:5174';
const ROOT = path.resolve(__dirname, '..');
const OUT = { modules: path.join(ROOT, 'public/images/modules'), mobile: path.join(ROOT, 'public/images/mobile'), shots: path.join(ROOT, 'public/images/screenshots') };
const RAW = process.env.RAW_DIR || path.join(require('os').tmpdir(), 'landbase-capture-raw');
const PW = process.env.LB_USER_PASSWORD || (process.env.LB_PASSWORD_FILE ? fs.readFileSync(process.env.LB_PASSWORD_FILE, 'utf8').trim() : '');
if (!PW) { console.error('set LB_USER_PASSWORD or LB_PASSWORD_FILE'); process.exit(1); }
const shotsTs = fs.readFileSync(path.join(ROOT, 'src/content/shots.ts'), 'utf8');
const shotFiles = Object.fromEntries([...shotsTs.matchAll(/^\s+(\w+): '([^']+)',/gm)].map((m) => [m[1], m[2]]));

// ---------------------------------------------------------------- user-like helpers
async function settle(page, ms = 700) {
  await page.waitForLoadState('networkidle', { timeout: 2500 }).catch(() => {});
  for (let i = 0; i < 60; i++) {
    const busy = await page.evaluate(() => !!document.querySelector('[aria-busy="true"], .animate-spin, .animate-pulse, [data-loading="true"]')).catch(() => false);
    if (!busy) break;
    await page.waitForTimeout(250);
  }
  await page.waitForTimeout(ms);   // let entrance transitions finish (nothing is disabled)
}
const selectOpt = async (page, text, nth = 0) => {   // first <select> offering an option containing text
  const sels = page.locator('select');
  let hit = 0;
  for (let i = 0, n = await sels.count(); i < n; i++) {
    const v = await sels.nth(i).evaluate((el, t) => [...el.options].find((o) => o.text.includes(t))?.value ?? null, text);
    if (v !== null) { if (hit++ < nth) continue; await sels.nth(i).selectOption(v); await settle(page); return true; }
  }
  console.log('  ! no select option', text); return false;
};
const byLabel = async (page, label) => { const a = page.locator(`select[aria-label="${label}"]`); return (await a.count()) ? a.first() : page.getByLabel(label, { exact: true }).first(); };   // aria-label or <label>
const selectAria = async (page, label, value) => { await (await byLabel(page, label)).selectOption(value); await settle(page); };
const clickText = async (page, text, { role, exact = false, nth = 0 } = {}) => {
  const roles = role ? [role] : ['tab', 'button', 'link', 'radio'];
  for (const r of roles) { const el = page.getByRole(r, { name: text, exact }).nth(nth); if (await el.count()) { await el.click(); await settle(page); return true; } }
  const t = page.getByText(text, { exact }).nth(nth); if (await t.count()) { await t.click(); await settle(page); return true; }
  console.log('  ! no click target', text); return false;
};
const scrollTo = async (page, text, offset = 16) => {
  const el = page.getByText(text, { exact: false }).first();
  if (!(await el.count())) { console.log('  ! no scroll target', text); return; }
  await el.evaluate((e, off) => { e.scrollIntoView({ block: 'start' }); const m = document.querySelector('main'); if (m && m.scrollTop) m.scrollTop -= off; else window.scrollBy(0, -off); }, offset);
  await page.waitForTimeout(600);
};
const scrollBy = async (page, px) => {
  await page.evaluate((px) => {
    const els = [...document.querySelectorAll('*')].filter((e) => e.scrollHeight > e.clientHeight + 20 && /(auto|scroll)/.test(getComputedStyle(e).overflowY));
    const el = els.sort((a, b) => b.clientWidth * b.clientHeight - a.clientWidth * a.clientHeight)[0] || document.scrollingElement;
    el.scrollBy(0, px); window.scrollBy(0, px);
  }, px);
  await page.waitForTimeout(600);
};
const uncheck = async (page, label) => { const c = page.getByRole('checkbox', { name: label, exact: true }); if (await c.count() && await c.first().isChecked()) { await c.first().uncheck(); await settle(page); } };
const check = async (page, label) => { const c = page.getByRole('checkbox', { name: label, exact: true }); if (await c.count() && !(await c.first().isChecked())) { await c.first().check(); await settle(page); } };
async function openSaved(page, name, chart) {
  await page.locator('button').filter({ hasText: name }).first().click();
  await settle(page);
  await page.waitForSelector('[data-testid="studio-chart"], table', { timeout: 20000 }).catch(() => {});
  if (chart) { await page.getByRole('radio', { name: chart }).first().click().catch(() => {}); await settle(page); }
  await page.waitForTimeout(1200);
}
let lastAuth = null;
async function stepUp(page) {
  if (!lastAuth) return;
  const r = await page.request.post(`${WEB}/api/v1/security/step-up`, { headers: { Authorization: lastAuth, 'Content-Type': 'application/json', 'X-LandBase-Client': 'web', 'Idempotency-Key': require('crypto').randomUUID() }, data: { password: PW } });
  if (!r.ok()) console.log('  step-up', r.status());
}

// ---------------------------------------------------------------- shots
const E = process.env;
const studio = (name, chart) => async (p) => openSaved(p, name, chart);
const D = {
  home: { path: '/app' },
  dashExecutive: { path: '/app/dashboards/17', fit: 1.15 },
  dashSales: { path: '/app/dashboards/18', fit: 1.15 },
  dashInventory: { path: '/app/dashboards/19', fit: 1.15 },
  dashCollection: { path: '/app/dashboards/23', fit: 1.15 },
  dashAgency: { path: '/app/dashboards/24', fit: 1.15 },
  dashMarketing: { path: '/app/dashboards/25', fit: 1.15 },
  dashCashflow: { path: '/app/dashboards/22', fit: 1.15 },
  dashboardList: { path: '/app/dashboards' },
  approvals: { path: '/app/approvals', act: async (p) => { if (E.APPR !== '0') await clickText(p, E.APPR || 'Hợp đồng HD'); } },
  businessProcesses: { path: '/app/processes/department.sales' },
  projects: { path: '/app/projects' },
  projectDetail: { path: '/app/projects/2' },
  projectStructure: { path: `/app/projects/${E.PS_ID || 1}`, act: async (p) => { if (E.PS_SCROLL) await scrollTo(p, E.PS_SCROLL); } },
  projectForm: { path: '/app/projects/3', act: async (p) => { await clickText(p, E.PF_BTN || 'Sửa dự án', { role: 'button' }); } },
  milestones: { path: '/app/ops/milestones', act: async (p) => { await selectOpt(p, 'Saigon Riverside'); } },
  inventoryGrid: { path: '/app/inventory', act: async (p) => { await selectOpt(p, 'Saigon Riverside'); await selectOpt(p, 'Tháp S1'); if (E.COLOR) await clickText(p, E.COLOR); } },
  inventoryProject: { path: '/app/inventory/2', act: async (p) => { await selectOpt(p, E.TOWER || 'Tháp S2'); } },
  properties: { path: '/app/properties', act: async (p) => { await selectOpt(p, 'Saigon Riverside'); if (E.PROP_Q !== '') { await p.locator('input[aria-label="Mã căn"], input[placeholder="Mã căn"]').first().fill(E.PROP_Q || 'S2'); await settle(p, 1200); } } },
  propertyDetail: { path: '/app/properties/88' },
  propertyStatus: { path: `/app/properties/${E.PST_ID || 3}`, act: async (p) => { await scrollTo(p, 'Lịch sử trạng thái', 24); } },
  propertyTypes: { path: '/app/property-types' },
  parcels: { path: '/app/land/parcels' },
  adminUnits: { path: '/app/admin/admin-units', act: async (p) => { await clickText(p, 'Thành phố Hà Nội'); } },
  legalDocuments: { path: '/app/legal-documents', act: async (p) => selectAria(p, 'Chọn dự án', '2') },
  legalDocTypes: { path: '/app/legal-document-types' },
  legalRisk: { path: '/app/legal-risk' },
  salesGate: { path: '/app/sales-gate', act: async (p) => { await selectAria(p, 'Chọn dự án', '2'); const s = await byLabel(p, 'Chọn phân khu / tòa'); const v = await s.evaluate((el) => el.options[1]?.value); if (v != null) { await s.selectOption(v); await settle(p); } } },
  priceLists: { path: '/app/price-lists', act: async (p) => { await selectOpt(p, 'Saigon Riverside'); await clickText(p, 'Bảng giá Riverside Residences'); } },
  priceListVersion: { path: '/app/price-list-versions/2', fit: Number(E.PLV_FIT || 1.25) },
  salesPolicies: { path: '/app/sales-policies', act: async (p) => { await selectOpt(p, 'Saigon Riverside'); await clickText(p, 'Ưu đãi đợt mở bán 3%'); } },
  promotions: { path: '/app/promotions', act: async (p) => { await selectOpt(p, 'Saigon Riverside'); await clickText(p, 'Suất & ngân sách đã dùng'); } },
  paymentPlans: { path: '/app/payment-plans', act: async (p) => { await selectOpt(p, 'Saigon Riverside'); await clickText(p, 'Thanh toán tiêu chuẩn theo tiến độ'); } },
  leads: { path: '/app/leads' },
  leadDetail: { path: '/app/leads/126' },
  customers: { path: '/app/customers' },
  customerDetail: { path: '/app/customers/36' },
  crmDuplicates: { path: '/app/crm-duplicates' },
  holds: { path: '/app/holds', act: async (p) => uncheck(p, 'Của tôi') },
  transactions: { path: '/app/transactions' },
  transactionDetail: { path: `/app/transactions/${E.TX || 18}`, act: async (p) => { if (E.TX_SCROLL) await scrollBy(p, Number(E.TX_SCROLL)); } },
  quote: { path: `/app/transactions/${E.QTX || 80}`, act: async (p) => { if (E.Q_SCROLL) await scrollTo(p, E.Q_SCROLL); } },
  campaigns: { path: '/app/campaigns' },
  campaignDetail: { path: '/app/campaigns/3' },
  agencies: { path: '/app/agency' },
  agencyContract: { path: '/app/agency-contracts/1' },
  commission: { path: '/app/agency-commission', act: async (p) => { await clickText(p, 'Dòng hoa hồng', { role: 'tab' }); await selectAria(p, 'Loại', 'STAGE').catch(() => {}); } },
  agencyPortal: { path: '/agency', user: 'dl.saoviet' },
  agencyDeals: { path: '/agency/deals', user: 'dl.saoviet' },
  contracts: { path: '/app/contracts' },
  contractDetail: { path: '/app/contracts/88' },
  contractReview: { path: '/app/contracts/91' },
  contractTemplates: { path: '/app/contract-templates' },
  signingAuthorities: { path: '/app/signing-authorities' },
  receipts: { path: '/app/receipts', act: async (p) => selectAria(p, 'Trạng thái', 'CONFIRMED').catch(() => {}) },
  receivables: { path: '/app/receivables', act: async (p) => { if (E.RCV !== '0') await p.locator('select').filter({ hasText: 'Chưa đến hạn' }).first().selectOption({ label: E.RCV || 'Chưa đến hạn' }); await settle(p); } },
  reminders: { path: '/app/reminders' },
  latePenalties: { path: '/app/late-penalties' },
  payables: { path: '/app/fin/payables', fit: 1.2 },
  cash: { path: '/app/fin/cash', act: async (p) => {
    await p.getByText('NH-VCB', { exact: true }).first().click(); await settle(p);
    const st = p.getByText(/^SK\d{4}-\d+$/).first(); if (await st.count()) { await st.click(); await settle(p); }
  } },
  refunds: { path: '/app/fin/refunds' },
  planActual: { path: '/app/fin/plan-actual', act: async (p) => {
    const m = p.locator('main input[type=month]'); await m.nth(0).fill('2026-04'); await settle(p); await m.nth(1).fill('2026-12'); await settle(p);
  } },
  cashFlow: { path: '/app/cash-flow' },
  journals: { path: '/app/gl/entries' },
  trialBalance: { path: '/app/gl/trial-balance', act: async (p) => { await p.locator('main input[type=date]').first().fill('2026-01-01'); await settle(p); } },
  autoPosting: { path: '/app/gl/auto-posting' },
  accounts: { path: '/app/gl/accounts' },
  investmentCases: { path: '/app/ivm/cases', fit: 1.2 },
  investmentAnalytics: { path: '/app/ivm/cases/1/analytics', act: async (p) => { if (E.IVM_SCROLL !== '0') await scrollTo(p, E.IVM_SCROLL || 'Kết quả tính'); } },
  investmentCompare: { path: '/app/ivm/cases', fit: 1.2, act: async (p) => {
    const boxes = p.locator('main tbody input[type=checkbox]'); const n = await boxes.count();
    for (let i = 0; i < n; i++) await boxes.nth(i).check();
    await settle(p); if (E.CMP_SCROLL) await scrollTo(p, 'So sánh phương án');
  } },
  budgets: { path: '/app/bud/budgets', act: async (p) => selectAria(p, 'Dự án', '1').catch(() => {}) },
  purchaseRequests: { path: '/app/pur/requests' },
  suppliers: { path: '/app/pur/suppliers' },
  assets: { path: '/app/ast/assets' },
  depreciation: { path: '/app/ast/depreciation' },
  handoverPlans: { path: '/app/handover-plans' },
  handoverDetail: { path: '/app/handover-plans/1' },
  handoverItem: { path: '/app/handover-items/3' },
  checklistTemplates: { path: '/app/checklist-templates', act: async (p) => { await p.getByRole('button', { name: 'Xem', exact: true }).first().click(); await settle(p); } },
  tickets: { path: '/app/tickets' },
  customerPortal: { path: '/portal', user: 'kh.demo' },
  documents: { path: '/app/documents' },
  workflows: { path: '/app/admin/workflows' },
  delegations: { path: '/app/delegations', act: async (p) => { await check(p, 'Xem của mọi người'); if (E.DLG_SCROLL) await scrollTo(p, 'Danh sách ủy quyền'); else await p.evaluate(() => window.scrollTo(0, 0)); } },
  reportStudio: { path: '/app/report-studio', act: studio('Giá trị hợp đồng theo dự án', 'Cột') },
  reportStudioLine: { path: '/app/report-studio', act: studio('Tiền về theo tháng (T4–T11/2026)', 'Đường'), file: 'reports/landcore-report-studio-line' },
  reportStudioPie: { path: '/app/report-studio', act: studio('Cơ cấu bảng hàng theo trạng thái bán', 'Tròn'), file: 'reports/landcore-report-studio-pie' },
  reportStudioStack: { path: '/app/report-studio', act: studio('Sự kiện bán hàng theo tháng', 'Cột'), file: 'reports/landcore-report-studio-sales-events' },
  targets: { path: '/app/targets', act: async (p) => {
    const metric = 'Giao dịch đặt cọc';
    await p.locator('select').filter({ has: p.locator('option', { hasText: metric }) }).last().selectOption({ label: metric }).catch(() => {});
    const dates = p.locator('input[type="date"]'); const n = await dates.count();
    if (n >= 2) { await dates.nth(n - 2).fill('2026-04-01'); await dates.nth(n - 1).fill('2026-11-30'); }
    await p.evaluate(() => document.activeElement?.blur()); await settle(p, 1200);
  } },
  aiAdmin: { path: '/app/admin/ai', act: async (p) => { await clickText(p, 'Tác tử & prompt', { role: 'tab' }); if (E.AGENT !== '0') await p.getByText(E.AGENT || 'Trợ lý điều hành').first().click().catch(() => {}); await settle(p); } },
  users: { path: '/app/admin/users' },
  roles: { path: '/app/admin/roles' },
  auditLog: { path: '/app/admin/audit-log', act: async (p) => { if (E.AUD_ACT !== '0') { await (await byLabel(p, 'Thao tác')).selectOption({ label: E.AUD_ACT || 'Duyệt' }); const f = p.getByRole('button', { name: 'Lọc', exact: true }); if (await f.count()) await f.first().click(); await settle(p, 1200); } } },
  rules: { path: '/app/admin/rules', act: async (p) => { await clickText(p, 'Thiết lập tính lãi / phạt chậm thanh toán'); } },
  formulas: { path: '/app/admin/formulas' },
  orgChart: { path: '/app/hr/org' },
  automations: { path: '/app/admin/automation-rules' },
  apiKeys: { path: '/app/admin/api-keys', stepUp: true },
  security: { path: '/app/security' },
  legalEntities: { path: '/app/admin/legal-entities' },
  catalogues: { path: '/app/admin/catalogues' },
  customFields: { path: '/app/admin/custom-fields' },
};
const M = {
  mobileHome: { path: '/app' },
  mobileDashboard: { path: '/app/dashboards/17' },
  mobileDashSales: { path: '/app/dashboards/18' },
  mobileDashboardChart: { path: '/app/dashboards/17', act: async (p) => { if (E.CHART_PX) await scrollBy(p, Number(E.CHART_PX)); else await scrollTo(p, E.CHART_AT || 'Giá trị hợp đồng theo dự án', Number(E.CHART_OFF || 80)); } },
  mobileInventory: { path: '/app/inventory/2', act: async (p) => { if (E.MINV) await selectOpt(p, E.MINV); } },
  mobileProjects: { path: '/app/projects' },
  mobileProperties: { path: '/app/properties', act: async (p) => { await selectOpt(p, 'Saigon Riverside'); } },
  mobileProperty: { path: '/app/properties/88' },
  mobileLeads: { path: '/app/leads' },
  mobileLead: { path: '/app/leads/126' },
  mobileCustomer: { path: '/app/customers/36' },
  mobileHolds: { path: '/app/holds', act: async (p) => uncheck(p, 'Của tôi') },
  mobileTransactions: { path: '/app/transactions' },
  mobileTransaction: { path: '/app/transactions/74' },
  mobileContracts: { path: '/app/contracts' },
  mobileContract: { path: '/app/contracts/88' },
  mobileReceivables: { path: '/app/receivables', act: async (p) => { await p.locator('select').filter({ hasText: 'Chưa đến hạn' }).first().selectOption({ label: 'Chưa đến hạn' }); await settle(p); } },
  mobileReceipts: { path: '/app/receipts', act: async (p) => { await selectOpt(p, 'Đã xác nhận'); } },
  mobileApprovals: { path: '/app/approvals', act: async (p) => { if (E.MAPPR) await clickText(p, E.MAPPR); } },
  mobileHandoverPlans: { path: '/app/handover-plans' },
  mobileHandover: { path: '/app/handover-plans/1' },
  mobileTickets: { path: '/app/tickets' },
  mobileReportStudio: { path: '/app/report-studio', act: async (p) => { await openSaved(p, 'Tiền về theo tháng (T4–T11/2026)', 'Đường'); await p.locator('[data-testid="studio-chart"]').first().evaluate((e) => { const r = e.getBoundingClientRect(); window.scrollBy(0, r.top - Number('300')); }).catch(() => {}); await p.waitForTimeout(600); } },
  mobileCustomerPortal: { path: '/portal', user: 'kh.demo' },
  mobileAgencyPortal: { path: '/agency', user: 'dl.saoviet' },
  mobileAgencyDeals: { path: '/agency/deals', user: 'dl.saoviet' },
};
const WIDE = {
  'landcore-home': 'home', 'landcore-executive-dashboard': 'dashExecutive', 'landcore-sales-dashboard': 'dashSales', 'landcore-collection-dashboard': 'dashCollection',
  'landcore-cashflow-dashboard': 'dashCashflow', 'landcore-inventory-grid': 'inventoryGrid', 'landcore-transactions': 'transactions', 'landcore-transaction-detail': 'transactionDetail',
  'landcore-contract-detail': 'contractDetail', 'landcore-receivables': 'receivables', 'landcore-customers': 'customers', 'landcore-customer-detail': 'customerDetail', 'landcore-leads': 'leads',
  'landcore-agency-commission': 'commission', 'landcore-investment-analytics': 'investmentAnalytics', 'landcore-report-studio': 'reportStudioLine',
  'landcore-handover-plan': 'handoverDetail', 'landcore-sales-gate': 'salesGate', 'landcore-approval-inbox': 'approvals', 'landcore-projects': 'projects',
};
const TABLET = {
  'landcore-home': 'home', 'landcore-executive-dashboard': 'dashExecutive', 'landcore-inventory-grid': 'inventoryGrid', 'landcore-customer-detail': 'customerDetail',
  'landcore-transaction-detail': 'transactionDetail', 'landcore-contract-detail': 'contractDetail', 'landcore-receivables': 'receivables', 'landcore-approval-inbox': 'approvals',
  'landcore-report-studio': 'reportStudioPie', 'landcore-handover-plan': 'handoverDetail',
};
const MOBFILE = (id) => shotFiles[id] || 'landcore-' + id.replace(/^mobile/, 'mobile-').replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();

// ---------------------------------------------------------------- run
async function login(page, user) {
  await page.goto(`${WEB}/auth/login`, { waitUntil: 'networkidle' });
  const inputs = page.locator('form input');
  await inputs.nth(0).fill('DEMO'); await inputs.nth(1).fill(user); await inputs.nth(2).fill(PW);
  await page.locator('form button[type="submit"]').click();
  await page.waitForURL((u) => !u.pathname.startsWith('/auth'), { timeout: 30000 });
  await page.waitForLoadState('networkidle').catch(() => {});
}
async function open(page, spec, user) {
  await page.goto(WEB + spec.path, { waitUntil: 'domcontentloaded' }); await settle(page);
  for (let r = 0; r < 3 && new URL(page.url()).pathname.startsWith('/auth'); r++) { await login(page, user); await page.goto(WEB + spec.path, { waitUntil: 'domcontentloaded' }); await settle(page); }
  if (spec.stepUp) { await stepUp(page); await page.reload({ waitUntil: 'domcontentloaded' }); await settle(page); }
  if (spec.act) { await spec.act(page); await settle(page); }
  await page.evaluate(() => document.activeElement?.blur?.()).catch(() => {});
  await page.mouse.move(0, 0); await page.waitForTimeout(500);
  return page.evaluate(() => {
    const txt = document.body.innerText;
    if (location.pathname.startsWith('/auth')) return 'LOGIN';
    if (/Đã xảy ra lỗi|Lỗi máy chủ|INTERNAL_ERROR|Không tìm thấy trang|STEP_UP/i.test(txt)) return 'error?';
    if (/Không có dữ liệu|Chưa có dữ liệu|No data/i.test(txt)) return 'empty-text?';
    return null;
  });
}
async function save(buf, file, w, h) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  await sharp(buf).resize(w, h, { fit: 'cover', position: 'top' }).webp({ quality: 82 }).toFile(file);
}
(async () => {
  const argv = process.argv.slice(2);
  const write = argv.includes('--write');
  const ids = argv.filter((a) => !a.startsWith('--'));
  const want = (id, kind) => ids.length === 0 || ids.includes(id) || ids.includes(kind);
  fs.mkdirSync(RAW, { recursive: true });
  const browser = await chromium.launch({ args: ['--lang=vi-VN'] });
  const VP = { desk: { viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1 }, mob: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
    wide: { viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 }, tablet: { viewport: { width: 1024, height: 1366 }, deviceScaleFactor: 1 } };
  const jobs = [];
  for (const [id, s] of Object.entries(D)) if (want(id, 'desk') && (ids.includes(id) || s.file || shotFiles[id])) jobs.push({ kind: 'desk', id, spec: s, file: s.file ?? shotFiles[id] ?? null, w: 1600, h: 1000 });
  for (const [id, s] of Object.entries(M)) if (want(id, 'mob') && (ids.includes(id) || shotFiles[id])) jobs.push({ kind: 'mob', id, spec: s, file: MOBFILE(id), w: 780, h: 1688 });
  for (const [n, id] of Object.entries(WIDE)) if (want('wide:' + n, 'wide')) jobs.push({ kind: 'wide', id: 'wide-' + n, spec: { ...D[id], fit: undefined }, file: n, w: 1920, h: 1080 });
  for (const [n, id] of Object.entries(TABLET)) if (want('tablet:' + n, 'tablet')) jobs.push({ kind: 'tablet', id: 'tablet-' + n, spec: { ...D[id], fit: undefined }, file: n, w: 1024, h: 1366 });
  // one context per (kind,user); jobs sorted so each user session is used in one block (sequential, one browser)
  const order = (j) => `${j.spec.user ?? 'giamdoc'}|${j.kind}`;
  jobs.sort((a, b) => order(a).localeCompare(order(b)));
  let cur = null, curKey = null;
  for (const j of jobs) {
    const user = j.spec.user ?? 'giamdoc';
    const key = order(j);
    try {
      if (key !== curKey) {
        if (cur) await cur.context().close();
        const ctx = await browser.newContext({ locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh', ...VP[j.kind] });
        cur = await ctx.newPage(); curKey = key;
        cur.on('request', (r) => { const a = r.headers().authorization; if (a && r.url().includes('/api/')) lastAuth = a; });
        await login(cur, user);
      }
      if (j.kind === 'desk') await cur.setViewportSize({ width: Math.round(1600 * (j.spec.fit ?? 1)), height: Math.round(1000 * (j.spec.fit ?? 1)) });
      const problem = await open(cur, j.spec, user);
      const buf = await cur.screenshot({ type: 'png' });
      fs.writeFileSync(path.join(RAW, `${j.id}.png`), buf);
      if (write && problem !== 'LOGIN') {
        if (!j.file) throw new Error('no file for ' + j.id);
        if (j.kind === 'desk') { await save(buf, path.join(OUT.modules, `${j.file}.webp`), 1600, 1000); await save(buf, path.join(OUT.modules, `${j.file}-800.webp`), 800, 500); }
        else if (j.kind === 'mob') await save(buf, path.join(OUT.mobile, `${j.file}.webp`), 780, 1688);
        else await save(buf, path.join(OUT.shots, j.kind === 'wide' ? 'desktop-1920' : 'tablet', `${j.file}.webp`), j.w, j.h);
      }
      console.log(j.id, problem ?? 'ok', write ? '-> ' + j.file : '');
    } catch (e) { console.log(j.id, 'FAIL', e.message.split('\n')[0]); }
  }
  await browser.close();
})();
