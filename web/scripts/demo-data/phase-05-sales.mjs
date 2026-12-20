// Phase 5 – sales pipeline replayed day by day over the last ~8 months (guides 08–10, 12–13):
// hold → quotation (discount approval) → deposit → receipt (2nd person confirms) → contract (checks, legal review, approval, signing, verification)
// → installment receipts, some late / unpaid (overdue) → penalty notices. Each event runs at its own business date through the simulated clock
// (lib.at → LB_FAKETIME_FILE), so every rule is applied as on that day.
import { as, state, save, tryDo, log, day, demoPdf, approveAll, at, pick, int, rnd } from './lib.mjs';
import { unitsOf } from './phase-02-projects.mjs';
import { SALES } from './phase-04-crm.mjs';

const KIND = { CH: 'SALE_APARTMENT', CDT: 'SALE_APARTMENT', NP: 'SALE_HOUSE', BT: 'SALE_HOUSE', SH: 'SALE_HOUSE', DN: 'LAND_USE_TRANSFER' };
const addDays = (d, n) => { const x = new Date(d); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
const TODAY = day(0);

// ---------------------------------------------------------------- the deal book
const SIGNED = { BXC: [-245, -238, -226, -214, -205], SDG: [-230, -200, -185, -160, -140, -110, -75, -45],
  SRR: [-215, -190, -170, -150, -125, -100, -80, -55, -30], HLV: [-175, -135, -95, -60] };
const SUBS = { BXC: ['B1', 'B2'], SDG: ['HS', 'NL', 'DT'], SRR: ['S1', 'S2'], HLV: ['DHB', 'BDT'], NTS: ['T1'] };
const AGENCY_SUB = { 'SRR/S2': 'PGL', 'SRR/S1': 'SVR', 'HLV/DHB': 'ACR', 'SDG/NL': 'KNH', 'BXC/B1': 'HDG', 'HLV/BDT': 'HDG', 'BXC/B2': 'KNH', 'NTS/T1': 'SVR' };

function book() {
  const deals = [];
  let n = 0;
  const add = (project, start, target, extra = {}) => deals.push({ key: `D${String(++n).padStart(3, '0')}`, project, start, target, ...extra });
  for (const [p, list] of Object.entries(SIGNED)) list.forEach((s, i) => add(p, s - 14, 'SIGNED', { sign: s, overdue: i % 3 === 1, late: i % 4 === 2, agency: i % 3 === 2 }));
  add('SRR', -26, 'APPROVED', { sign: -3 }); add('SDG', -24, 'LEGAL_REVIEW', { sign: 6 }); add('HLV', -20, 'DRAFT', { sign: 8 });
  [['SRR', -40], ['SDG', -33], ['BXC', -27], ['HLV', -21], ['SRR', -16], ['SDG', -12]].forEach(([p, s], i) => add(p, s, 'DEPOSITED', { agency: i === 1 || i === 4 }));
  [['SRR', -13], ['SDG', -11], ['HLV', -6], ['BXC', -5]].forEach(([p, s]) => add(p, s, 'DEPOSIT_PENDING'));
  [['SRR', -9], ['SDG', -8], ['HLV', -7], ['NTS', -6], ['SRR', -4], ['BXC', -3]].forEach(([p, s]) => add(p, s, 'QUOTED'));
  [['NTS', -19], ['SRR', -18], ['SDG', -17], ['NTS', -15], ['HLV', -14], ['SRR', -12], ['NTS', -10], ['BXC', -9], ['SDG', -8], ['SRR', -6], ['NTS', -5],
    ['HLV', -4], ['SDG', -3], ['NTS', -2], ['SRR', -1]].forEach(([p, s], i) => add(p, s, 'HOLD', { agency: i % 5 === 3 }));
  [['SDG', -120], ['SRR', -70]].forEach(([p, s]) => add(p, s, 'CANCELLED'));
  add('SRR', -10, 'PENDING_APPROVAL', { sign: 10 });   // last, so no later approval round touches it
  return deals;
}

/** Year-end push (LB_SALES_BOOST=1, run after the main book): the Riverside towers' second sales wave plus steady low-rise sales, so the last
 *  two months read as a growing business and the showcase tower shows a realistic sold / deposit / hold / open mix. Offsets are days from today. */
function boostBook() {
  const deals = [];
  let n = 0;
  const add = (project, start, target, extra = {}) => deals.push({ key: `B${String(++n).padStart(3, '0')}`, project, start, target, boost: true, ...extra });
  const SIGN = { SRR: [-49, -46, -43, -40, -37, -34, -31, -28, -24, -21, -18, -16, -14, -12, -10, -8, -6], SDG: [-44, -33, -22, -11, -7], HLV: [-39, -26, -9], BXC: [-36, -15] };
  for (const [p, list] of Object.entries(SIGN)) list.forEach((s, i) => add(p, s - 14, 'SIGNED', { sign: s, agency: i % 3 === 1 }));
  [-22, -18, -15, -12, -9, -7, -5].forEach((s, i) => add('SRR', s, 'DEPOSITED', { agency: i % 2 === 1 }));
  [-4, -3, -2].forEach((s) => add('SRR', s, 'DEPOSIT_PENDING'));
  [-5, -4, -3, -2, -1].forEach((s) => add('SRR', s, 'QUOTED'));
  [-6, -5, -4, -3, -3, -2, -2, -1, -1, -1].forEach((s, i) => add('SRR', s, 'HOLD', { agency: i % 4 === 2 }));
  return deals;
}

/** Realism pass (LB_SALES_REALISM=1, phase-10): the July–October ramp-up between the spring launch and the year-end wave, so the monthly series
 *  grows steadily (Nov vs Oct ≈ +20–30 %) instead of jumping. Signed deals across the projects plus a few October holds that lapse. */
function realismBook() {
  const deals = [];
  let n = 0;
  const add = (project, start, target, extra = {}) => deals.push({ key: `X${String(++n).padStart(3, '0')}`, project, start, target, boost: true, ...extra });
  const SIGN = [['HLV', -159], ['SDG', -149], ['SRR', -134], ['SDG', -123], ['BXC', -115], ['SRR', -107], ['SDG', -100], ['SRR', -95], ['HLV', -90], ['SRR', -86],
    ['BXC', -82], ['SRR', -79], ['SRR', -75], ['SDG', -72], ['SRR', -68], ['HLV', -65], ['SRR', -61], ['SDG', -58], ['SRR', -54], ['BXC', -51]];
  SIGN.forEach(([p, s], i) => add(p, s - 14, 'SIGNED', { sign: s, late: i % 7 === 3, agency: i % 3 === 1 }));
  [['SRR', -75], ['SDG', -66], ['SRR', -60], ['HLV', -57], ['SRR', -53]].forEach(([p, s], i) => add(p, s, 'HOLD', { agency: i === 2 }));
  return deals;
}

// ---------------------------------------------------------------- event queue on the simulated clock
const Q = [];
let seq = 0;
let lastDate = null;
const sched = (deal, date, hour, label, fn) => { if (date <= TODAY) Q.push({ deal, date, hour, seq: seq++, label, fn }); };

async function drain() {
  while (Q.length) {
    Q.sort((a, b) => a.date.localeCompare(b.date) || a.hour - b.hour || a.seq - b.seq);
    const e = Q.shift();
    if (e.deal?.dead) continue;
    if (e.date !== lastDate) { await at(e.date, e.hour, int(0, 50)); lastDate = e.date; }   // one clock move per business day
    currentDate = e.date;
    try { await e.fn(); }
    catch (err) { log(`  ✗ ${e.deal?.key ?? ''} ${e.label} @${e.date}: ${err.message}`.slice(0, 400)); if (e.deal) e.deal.dead = true; }
  }
}

// ---------------------------------------------------------------- steps
const get = async (s, path) => s.get(path);
const S = {};
async function setup() {
  S.ctrUser = await as('pho.tgd');
  // contract templates (one per sale kind, legal-entity wide) – approved by the board
  state.ctrTemplates ??= {};
  const legal = await as('phapche');
  for (const kind of ['SALE_APARTMENT', 'SALE_HOUSE', 'LAND_USE_TRANSFER']) {
    if (state.ctrTemplates[kind]) continue;
    const doc = await S.ctrUser.upload({ title: `Mẫu HĐMB ${kind}`, category: 'CONTRACT', confidentiality: 'INTERNAL' }, `mau-${kind}.pdf`, demoPdf(`Mau hop dong ${kind}`));
    const t = await tryDo(`template ${kind}`, () => S.ctrUser.post('/api/v1/ctr/templates', { legalEntityId: state.le.dev, templateCode: `MAU-${kind.replace(/_/g, '-')}`,
      templateName: { SALE_APARTMENT: 'Hợp đồng mua bán căn hộ chung cư', SALE_HOUSE: 'Hợp đồng mua bán nhà ở riêng lẻ', LAND_USE_TRANSFER: 'Hợp đồng chuyển nhượng quyền sử dụng đất' }[kind],
      contractKind: kind, projectId: null, documentId: doc.id, effectiveFrom: day(-270), effectiveTo: null }));
    if (!t) continue;
    const cur = await S.ctrUser.get(`/api/v1/ctr/templates/${t.id}`);
    await tryDo('submit template', () => S.ctrUser.post(`/api/v1/ctr/templates/${t.id}/submit`, { rowVersion: cur.rowVersion }));
    state.ctrTemplates[kind] = t.id;
  }
  log('templates approved:', await approveAll(['giamdoc', 'cfo'], 'CONTRACT_TEMPLATE', 'Mẫu đã rà soát pháp lý.'));
  // signing authority: TGĐ signs every sale contract of the developer entity
  if (!state.signingAuthority) {
    const cfo = await as('cfo');
    const doc = await cfo.upload({ title: 'Quyết định ủy quyền ký HĐMB', category: 'LEGAL', confidentiality: 'INTERNAL' }, 'uq-ky.pdf', demoPdf('Quyet dinh uy quyen ky'));
    const a = await tryDo('signing authority', () => cfo.post('/api/v1/core/signing-authorities', { legalEntityId: state.le.dev, userId: state.users.giamdoc, documentScope: 'ALL',
      maxAmount: null, projectId: null, authorizationDocNo: 'QĐ-01/2026/MAL-HĐQT', documentId: doc.id, validFrom: day(-270), validTo: null }));
    if (a) { await tryDo('approve signing authority', () => as('pho.tgd').then((s) => s.post(`/api/v1/core/signing-authorities/${a.id}/approve`, {}))); state.signingAuthority = a.id; }
  }
  save();
}

function pickUnits(deals) {
  const used = new Set(['SDG-HS-01', ...Object.values({ ...state.deals, ...state.trialDeals }).map((d) => d.unit).filter(Boolean)]);
  const pool = {};
  for (const d of deals) {
    const subs = SUBS[d.project];
    const sub = d.agency ? subs.find((s) => AGENCY_SUB[`${d.project}/${s}`]) ?? subs[0] : subs[int(0, subs.length - 1)];
    const key = `${d.project}/${sub}`;
    pool[key] ??= unitsOf(d.project, sub).filter((u) => !used.has(u.code));
    d.candidates = pool[key];
    d.sub = sub;
    d.partner = d.agency ? AGENCY_SUB[key] : null;
  }
}

async function stepHold(d) {
  const s = await as(d.seller);
  for (let tries = 0; tries < 6 && d.candidates.length; tries++) {
    const u = d.candidates.shift();
    const body = { propertyId: u.id, customerId: d.customerId, salesChannel: d.partner ? 'AGENCY' : 'DIRECT', agencyPartnerId: d.partner ? state.agencies[d.partner] : null,
      note: d.partner ? `Khách do đại lý ${d.partner} giới thiệu` : 'Khách tham quan nhà mẫu' };
    const h = await tryDo(`${d.key} hold ${u.code}`, () => s.post('/api/v1/sal/holds', body));
    if (h) { d.unit = u.code; d.unitId = u.id; d.type = u.type; d.txId = h.transactionId; d.holdId = h.id; d.stage = 'HOLD'; return true; }
  }
  throw new Error('no unit could be held');
}

async function stepQuote(d, date) {
  const s = await as(d.seller);
  const plan = state.plans[`${d.project}/${d.plan}`] ?? state.plans[`${d.project}/TC`];
  const body = { propertyId: d.unitId, paymentPlanTemplateId: plan, customerId: d.customerId, transactionId: d.txId, expectedSignDate: d.sign != null ? day(d.sign) : addDays(date, 25) };
  let q;
  try { q = await s.post('/api/v1/sal/quotations', body); }
  catch (e) {   // a schedule that lands a rounding unit over the legal cap → the progress plan with 24 % at handover
    if (e.code !== 'COL_CAP_EXCEEDED' || !state.plans[`${d.project}/TD`]) throw e;
    q = await s.post('/api/v1/sal/quotations', { ...body, paymentPlanTemplateId: state.plans[`${d.project}/TD`] });
  }
  q = await s.get(`/api/v1/sal/quotations/${q.id}`);
  if (q.status === 'DRAFT') q = await s.post(`/api/v1/sal/quotations/${q.id}/issue`, { rowVersion: q.rowVersion });
  q = await s.get(`/api/v1/sal/quotations/${q.id}`);
  if (q.status === 'PENDING_APPROVAL') {
    await approveAll(['tp.kinhdoanh', 'giamdoc'], 'QUOTATION_DISCOUNT', 'Chiết khấu trong khung chính sách mở bán.', d.boost ? q.id : null);
    q = await s.get(`/api/v1/sal/quotations/${q.id}`);
    if (q.status !== 'ISSUED') q = await s.post(`/api/v1/sal/quotations/${q.id}/issue`, { rowVersion: q.rowVersion });
    q = await s.get(`/api/v1/sal/quotations/${q.id}`);
  }
  d.quoteId = q.id; d.priceIncVat = Number(q.netPriceExVat) + Number(q.vatAmount); d.stage = 'QUOTED';
}

async function stepAccept(d) {
  const s = await as(d.seller);
  const q = await s.get(`/api/v1/sal/quotations/${d.quoteId}`);
  await s.post(`/api/v1/sal/quotations/${d.quoteId}/accept`, { rowVersion: q.rowVersion, acceptanceChannel: pick(['IN_PERSON', 'IN_PERSON', 'EMAIL', 'ZALO']) });
  d.stage = 'ACCEPTED';
}

async function stepDeposit(d, date) {
  const s = await as(d.seller);
  d.depositAmount = Math.floor((d.priceIncVat * 0.1) / 1e6) * 1e6;
  const due = d.target === 'DEPOSIT_PENDING' && d.start === -11 ? addDays(date, 2) : addDays(date, 3);
  const dep = await s.post('/api/v1/sal/deposits', { transactionId: d.txId, amount: d.depositAmount, dueDate: due, signContractBy: addDays(date, 30), note: 'Thỏa thuận đặt cọc' });
  d.depositId = dep.id; d.stage = 'DEPOSIT';
}

async function receipt(d, date, amount, text) {
  const k = await as(pick(['ketoan', 'ketoan2']));
  const r = await k.post('/api/v1/pay/receipts', { transactionId: d.txId, payerCustomerId: d.customerId, receiptChannel: pick(['BANK_TRANSFER', 'BANK_TRANSFER', 'BANK_TRANSFER', 'CASH']),
    receivedDate: date, amount, bankReference: `FT${date.replace(/-/g, '').slice(2)}${String(d.txId).padStart(4, '0')}${int(1000, 9999)}${Date.now() % 1000}`, description: text });
  (d.pendingReceipts ??= []).push(r.id);
  return r;
}
async function confirm(d) {
  const c = await as('cfo');
  while (d.pendingReceipts?.length) await c.post(`/api/v1/pay/receipts/${d.pendingReceipts.shift()}/confirm`, {});
}

async function stepContractCreate(d, date) {
  const s = S.ctrUser;
  const doc = await s.upload({ title: `Dự thảo HĐMB ${d.unit}`, category: 'CONTRACT', confidentiality: 'LEGAL_CONFIDENTIAL' }, `hdmb-${d.unit}.pdf`, demoPdf(`Du thao HDMB ${d.unit}`));
  const c = await s.post('/api/v1/ctr/contracts', { transactionId: d.txId, templateId: state.ctrTemplates[KIND[d.type]], documentId: doc.id, signerUserId: state.users.giamdoc,
    expectedSignDate: day(d.sign) < addDays(date, 1) ? addDays(date, 3) : day(d.sign), changeNote: 'Lập từ báo giá đã chấp nhận' });
  d.contractId = c.id; d.stage = 'CTR_DRAFT';
}
async function ctr(user, path, body = {}) {
  const s = typeof user === 'string' ? await as(user) : user;
  const c = await s.get(`/api/v1/ctr/contracts/${path.split('/')[0]}`);
  return s.post(`/api/v1/ctr/contracts/${path}`, { rowVersion: c.rowVersion, ...body });
}
async function stepChecks(d) { await ctr(S.ctrUser, `${d.contractId}/checks/run`, { submitForReview: true }); d.stage = 'LEGAL_REVIEW'; }
async function stepLegal(d) { await ctr('phapche', `${d.contractId}/legal-review`, { decision: 'APPROVE', note: 'Điều khoản phù hợp mẫu đã duyệt, hồ sơ pháp lý dự án đầy đủ.' }); d.stage = 'PENDING_APPROVAL'; }
async function stepApprove(d) { await approveAll(['cfo', 'giamdoc'], 'SALE_CONTRACT', 'Đồng ý ký hợp đồng.', d.boost ? d.contractId : null); d.stage = 'APPROVED'; }
async function stepSigned(d, date) {
  const s = await as('phapche');
  const doc = await s.upload({ title: `HĐMB đã ký ${d.unit}`, category: 'CONTRACT', confidentiality: 'LEGAL_CONFIDENTIAL' }, `hdmb-ky-${d.unit}.pdf`, demoPdf(`HDMB da ky ${d.unit}`));
  await ctr(s, `${d.contractId}/record-signed`, { signedDate: date, signedDocumentId: doc.id });
  d.stage = 'SIGNED';
}
async function stepVerify(d) { await ctr('pho.tgd', `${d.contractId}/verify-signed`, {}); d.stage = 'VERIFIED'; }

async function planInstallments(d) {
  const s = await as('ketoan');
  const sch = (await s.get(`/api/v1/col/schedules?transactionId=${d.txId}`)).find((x) => x.isCurrent) ;
  const items = (sch?.installments ?? []).filter((i) => Number(i.outstanding) > 0 && i.component === 'PRINCIPAL' && i.dueDate);
  const due = items.filter((i) => i.dueDate <= day(-3)).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  due.forEach((i, idx) => {
    const last = idx === due.length - 1;
    if (d.overdue && last) return;                     // the latest installment stays unpaid → overdue receivable
    const lateBy = d.late && idx === 1 ? int(12, 25) : int(-4, 2);
    const pay = addDays(i.dueDate, lateBy) > day(-1) ? day(-1) : addDays(i.dueDate, lateBy);
    const amount = Number(i.outstanding);
    sched(d, pay < addDays(day(d.sign), 1) ? addDays(day(d.sign), 1) : pay, 10, `pay ${i.id}`, async () => receipt(d, Q_DATE(), amount, `Thanh toán ${i.installmentName ?? i.name ?? 'đợt'} – ${d.unit}`));
    sched(d, pay < addDays(day(d.sign), 1) ? addDays(day(d.sign), 1) : pay, 15, `confirm pay ${i.id}`, () => confirm(d));
  });
}
let currentDate = null;
const Q_DATE = () => currentDate;

// ---------------------------------------------------------------- per deal schedule
function plan(d) {
  const t0 = day(d.start);
  const ord = ['HOLD', 'QUOTED', 'DEPOSIT_PENDING', 'DEPOSITED', 'CANCELLED', 'DRAFT', 'LEGAL_REVIEW', 'PENDING_APPROVAL', 'APPROVED', 'SIGNED'];
  const reach = (stage) => ord.indexOf(d.target) >= ord.indexOf(stage);
  const at_ = (off, hour, label, fn) => sched(d, addDays(t0, off), hour, label, () => { currentDate = addDays(t0, off); return fn(currentDate); });
  at_(0, 9, 'hold', () => stepHold(d));
  if (reach('QUOTED')) at_(1, 10, 'quote', (dt) => stepQuote(d, dt));
  if (reach('DEPOSIT_PENDING')) { at_(1, 14, 'accept', () => stepAccept(d)); at_(2, 10, 'deposit', (dt) => stepDeposit(d, dt)); }
  const reachedDeposit = reach('DEPOSITED') && !['DEPOSIT_PENDING', 'CANCELLED'].includes(d.target);   // a deal with money collected cannot be cancelled in this LandBase slice
  if (reachedDeposit) { at_(3, 11, 'deposit receipt', (dt) => receipt(d, dt, d.depositAmount, `Tiền đặt cọc ${d.unit}`)); at_(3, 16, 'confirm deposit', () => confirm(d)); }
  if (d.target === 'CANCELLED') {
    at_(30, 10, 'cancel', async () => {
      const s = await as(d.seller);
      const c = await s.post('/api/v1/sal/cancellations', { transactionId: d.txId, cancelType: 'CUSTOMER_REQUEST', reason: 'Khách đổi kế hoạch tài chính, xin thanh lý thỏa thuận đặt cọc.' });
      const cur = await s.get(`/api/v1/sal/cancellations/${c.id}`);
      await s.post(`/api/v1/sal/cancellations/${c.id}/submit`, { rowVersion: cur.rowVersion });
    });
    at_(31, 10, 'approve cancel', () => approveAll(['giamdoc', 'cfo'], 'TRANSACTION_CANCEL', 'Đồng ý thanh lý theo đề nghị của khách.'));
  }
  if (['DRAFT', 'LEGAL_REVIEW', 'PENDING_APPROVAL', 'APPROVED', 'SIGNED'].includes(d.target)) {
    const s0 = d.target === 'SIGNED' ? 8 : 6;
    at_(s0, 9, 'contract', (dt) => stepContractCreate(d, dt));
    if (reach('LEGAL_REVIEW')) at_(s0, 14, 'checks', () => stepChecks(d));
    if (reach('PENDING_APPROVAL')) at_(s0 + 1, 10, 'legal review', () => stepLegal(d));
    if (reach('APPROVED')) at_(s0 + 2, 10, 'approve', () => stepApprove(d));
    if (d.target === 'SIGNED') {
      sched(d, day(d.sign), 15, 'signed', () => { currentDate = day(d.sign); return stepSigned(d, currentDate); });
      sched(d, addDays(day(d.sign), 1), 10, 'verify', async () => { currentDate = addDays(day(d.sign), 1); await stepVerify(d); await planInstallments(d); });
    }
  }
}

export async function run() {
  const realism = !!process.env.LB_SALES_REALISM;
  await at(realism ? day(-175) : process.env.LB_SALES_BOOST ? day(-70) : day(-272), 9);
  await setup();
  state.deals ??= {};
  if (state.salesDone && !process.env.LB_SALES_RETRY && !process.env.LB_SALES_BOOST && !realism) { log('sales already seeded – delete state.salesDone/state.deals to replay on a fresh database'); return; }
  const only = process.env.LB_SALES_ONLY?.split(',');   // e.g. LB_SALES_ONLY=D001 for a trial run of one deal
  const retry = !!process.env.LB_SALES_RETRY;   // second pass: replay deals that died before a quotation, on fresh units
  const boost = !!process.env.LB_SALES_BOOST;
  if (boost && state.boostDone) { log('year-end boost already seeded'); return; }
  if (realism && state.realismDone) { log('realism ramp already seeded'); return; }
  const deals = realism ? realismBook() : boost ? boostBook() : book().filter((d) => (!only || only.includes(d.key)) && (!retry || ((!state.deals[d.key]?.unit || (state.deals[d.key].dead && !['QUOTED', 'ACCEPTED', 'DEPOSIT'].includes(state.deals[d.key].stage)))
    && !state.deals[d.key]?.retried)));
  if (retry) deals.forEach((d) => { (state.deals[d.key] ??= { target: d.target, dead: true }).retried = true; d.key += 'R'; });
  const FOREIGN = new Set(state.foreignCustomers ?? [12, 21, 41, 70]);   // foreign buyers need SAL_FOREIGN_OWNERSHIP (not in this LandBase slice)
  const customers = Object.values(state.customers).filter((c) => !FOREIGN.has(c.id));
  deals.forEach((d, i) => { const c = customers[(i * 7 + (retry ? 3 : realism ? 11 : boost ? 5 : 0)) % customers.length]; d.customerId = c.id; d.seller = c.seller ?? SALES[i % SALES.length]; d.plan = ['TC', 'VAY', 'TC', 'TC', 'VAY'][i % 5]; });
  pickUnits(deals);
  deals.forEach(plan);
  // trial deals (LB_SALES_ONLY runs) that reached a verified contract: pay their installments too
  for (const [key, t] of Object.entries(state.trialDeals ?? {}))
    if (t.stage === 'VERIFIED' && !t.paid && !only && !boost && !realism) {
      const d = { key, txId: t.txId, customerId: t.customerId, sign: Math.round((new Date(t.sign) - new Date(TODAY)) / 864e5), unit: t.unit, overdue: false, late: true };
      sched(d, addDays(t.sign, 1), 10, 'plan installments', () => planInstallments(d));
      t.paid = true;
    }
  log(`replaying ${Q.length} events for ${deals.length} deals…`);
  await drain();
  // penalty notices for overdue installments (calculated by the system, approved by a 2nd person, issued)
  if (!realism) {
  await at(day(-1), 9);
  const acc = await as('ketoan');
  for (const p of ['SDG', 'SRR', 'HLV', 'BXC']) await tryDo(`penalty run ${p}`, () => acc.post('/api/v1/col/penalties/notices/run', { projectId: state.projects[p], periodTo: day(-1) }));
  const notices = await tryDo('notices', () => acc.get('/api/v1/col/penalties/notices?pageSize=100'));
  const cfo = await as('cfo');
  for (const n of (notices?.items ?? notices ?? []).slice(0, 8)) {
    const cur = await cfo.get(`/api/v1/col/penalties/notices/${n.id}`);
    if (cur.status !== 'DRAFT') continue;
    const ok = await tryDo('approve notice', () => cfo.post(`/api/v1/col/penalties/notices/${n.id}/approve`, { rowVersion: cur.rowVersion }));
    if (ok && rnd() < 0.7) { const c2 = await acc.get(`/api/v1/col/penalties/notices/${n.id}`); await tryDo('issue notice', () => acc.post(`/api/v1/col/penalties/notices/${n.id}/issue`, { rowVersion: c2.rowVersion })); }
  }
  }
  for (const d of deals) if (d.unit || !retry) state.deals[d.key] = { unit: d.unit, txId: d.txId, customerId: d.customerId, sign: d.sign != null ? day(d.sign) : null, target: d.target, stage: d.stage, dead: !!d.dead, contractId: d.contractId };
  const byStage = {};
  for (const d of deals) byStage[`${d.target}:${d.stage}`] = (byStage[`${d.target}:${d.stage}`] ?? 0) + 1;
  log('deal outcomes', byStage);
  if (!only && !boost && !realism) state.salesDone = true;
  if (boost) state.boostDone = true;
  if (realism) state.realismDone = true;
  save();
}
