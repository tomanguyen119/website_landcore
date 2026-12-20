// Phase 3 – late-penalty policy, payment methods, price lists (+ second version), sales policies / promotions, release for sale (guide 07, 13).
import { as, state, save, tryDo, log, day, approveAll } from './lib.mjs';
import { PROJECTS } from './phase-02-projects.mjs';

const list = (r) => r?.items ?? r ?? [];
const PRICE = { // VND per m² ex VAT, by project/type
  SDG: { DN: 24.5e6, NP: 46e6, BT: 38e6 }, SRR: { CH: 78e6, SH: 182e6 }, HLV: { BT: 56e6, SH: 96e6 }, BXC: { DN: 34e6 }, NTS: { CDT: 64e6 }, APE: { NP: 35e6, SH: 52e6 },
};
const RELEASE = { SDG: 1, SRR: 0.92, HLV: 1, BXC: 1, NTS: 0.75, APE: 0 };

const PLANS = [
  ['TC', 'Thanh toán tiêu chuẩn theo tiến độ', 'STANDARD', [
    [1, 'Đợt 1 – Ký HĐMB', 'ON_SIGNING', null, 'PCT_OF_PRICE_INC_VAT', 30], [2, 'Đợt 2', 'DAYS_AFTER_SIGNING', 60, 'PCT_OF_PRICE_INC_VAT', 10],
    [3, 'Đợt 3', 'DAYS_AFTER_SIGNING', 120, 'PCT_OF_PRICE_INC_VAT', 10], [4, 'Đợt 4', 'DAYS_AFTER_SIGNING', 180, 'PCT_OF_PRICE_INC_VAT', 10],
    [5, 'Đợt 5', 'DAYS_AFTER_SIGNING', 240, 'PCT_OF_PRICE_INC_VAT', 10], [6, 'Đợt 6 – Bàn giao', 'ON_HANDOVER', null, 'PCT_OF_PRICE_INC_VAT', 25],
    [7, 'Đợt cuối – Nhận GCN', 'ON_CERTIFICATE', null, 'REMAINDER', null], [8, 'Kinh phí bảo trì', 'ON_HANDOVER', null, 'MAINTENANCE_FEE', null, 'MAINTENANCE_FEE']]],
  ['TD', 'Thanh toán theo tiến độ xây dựng', 'STANDARD', [
    [1, 'Đợt 1 – Ký HĐMB', 'ON_SIGNING', null, 'PCT_OF_PRICE_INC_VAT', 30], [2, 'Đợt 2', 'DAYS_AFTER_SIGNING', 60, 'PCT_OF_PRICE_INC_VAT', 10],
    [3, 'Đợt 3', 'DAYS_AFTER_SIGNING', 120, 'PCT_OF_PRICE_INC_VAT', 10], [4, 'Đợt 4', 'DAYS_AFTER_SIGNING', 180, 'PCT_OF_PRICE_INC_VAT', 10],
    [5, 'Đợt 5', 'DAYS_AFTER_SIGNING', 240, 'PCT_OF_PRICE_INC_VAT', 10], [6, 'Đợt 6 – Bàn giao', 'ON_HANDOVER', null, 'PCT_OF_PRICE_INC_VAT', 24],
    [7, 'Đợt cuối – Nhận GCN', 'ON_CERTIFICATE', null, 'REMAINDER', null], [8, 'Kinh phí bảo trì', 'ON_HANDOVER', null, 'MAINTENANCE_FEE', null, 'MAINTENANCE_FEE']]],
  ['TTN', 'Thanh toán nhanh 70% trong 30 ngày', 'FAST', [
    [1, 'Đợt 1 – Ký HĐMB', 'ON_SIGNING', null, 'PCT_OF_PRICE_INC_VAT', 30], [2, 'Đợt 2', 'DAYS_AFTER_SIGNING', 30, 'PCT_OF_PRICE_INC_VAT', 40],
    [3, 'Đợt 3 – Bàn giao', 'ON_HANDOVER', null, 'PCT_OF_PRICE_INC_VAT', 25], [4, 'Đợt cuối – Nhận GCN', 'ON_CERTIFICATE', null, 'REMAINDER', null],
    [5, 'Kinh phí bảo trì', 'ON_HANDOVER', null, 'MAINTENANCE_FEE', null, 'MAINTENANCE_FEE']]],
  ['VAY', 'Vay ngân hàng – hỗ trợ lãi suất 18 tháng', 'BANK_LOAN', [
    [1, 'Đợt 1 – Ký HĐMB', 'ON_SIGNING', null, 'PCT_OF_PRICE_INC_VAT', 15], [2, 'Đợt 2 – Giải ngân lần 1', 'DAYS_AFTER_SIGNING', 45, 'PCT_OF_PRICE_INC_VAT', 25],
    [3, 'Đợt 3 – Giải ngân lần 2', 'DAYS_AFTER_SIGNING', 150, 'PCT_OF_PRICE_INC_VAT', 30], [4, 'Đợt 4 – Bàn giao', 'ON_HANDOVER', null, 'PCT_OF_PRICE_INC_VAT', 25],
    [5, 'Đợt cuối – Nhận GCN', 'ON_CERTIFICATE', null, 'REMAINDER', null], [6, 'Kinh phí bảo trì', 'ON_HANDOVER', null, 'MAINTENANCE_FEE', null, 'MAINTENANCE_FEE']]],
];

const POLICIES = [
  ['CK_TTN', 'Chiết khấu thanh toán nhanh 8%', 'PAYMENT_METHOD', 10, true, 'PAYMENT', { v: 1, all: [{ fact: 'plan.type', op: 'eq', value: 'FAST' }] },
    { v: 1, effect: 'PRICE_REDUCTION', type: 'PCT_OF_BASE', base: 'LIST_PRICE_EX_VAT', pct: 8 }, 8],
  ['CK_MO_BAN', 'Ưu đãi đợt mở bán 3%', 'DISCOUNT', 20, true, 'OPENING', { v: 1, all: [{ fact: 'date.quote', op: 'between', value: [day(-300), day(120)] }] },
    { v: 1, effect: 'PRICE_REDUCTION', type: 'PCT_OF_BASE', base: 'LIST_PRICE_EX_VAT', pct: 3 }, 3],
  ['QT_NOI_THAT', 'Tặng gói nội thất biệt thự 250 triệu', 'GIFT', 30, true, 'GIFT', { v: 1, all: [{ fact: 'property.typeCategory', op: 'eq', value: 'VILLA' }] },
    { v: 1, effect: 'NON_PRICE_BENEFIT', type: 'FIXED_AMOUNT', amount: 250000000, benefit: { kind: 'GIFT', description: 'Gói nội thất hoàn thiện cao cấp' } }, null],
  ['HT_LAI_SUAT', 'Hỗ trợ lãi suất 0% trong 18 tháng', 'INTEREST_SUPPORT', 40, true, 'LOAN', { v: 1, all: [{ fact: 'plan.type', op: 'eq', value: 'BANK_LOAN' }] },
    { v: 1, effect: 'NON_PRICE_BENEFIT', type: 'FIXED_AMOUNT', amount: 120000000, benefit: { kind: 'INTEREST_SUPPORT', description: 'Chủ đầu tư hỗ trợ lãi vay 18 tháng', months: 18, maxRatePct: 10 } }, null],
  ['CK_KHACH_CU', 'Tri ân khách hàng thân thiết 1,5%', 'LOYALTY', 50, true, 'LOYAL', { v: 1, all: [{ fact: 'customer.isExistingBuyer', op: 'eq', value: true }] },
    { v: 1, effect: 'PRICE_REDUCTION', type: 'PCT_OF_BASE', base: 'LIST_PRICE_EX_VAT', pct: 1.5 }, 1.5],
  ['CK_CAN_GOC', 'Phụ trội căn góc – không áp dụng chiết khấu mở bán', 'OTHER', 60, false, null, { v: 1, all: [{ fact: 'property.direction', op: 'in', value: ['SE', 'S'] }] },
    { v: 1, effect: 'PRICE_REDUCTION', type: 'PCT_OF_BASE', base: 'LIST_PRICE_EX_VAT', pct: 1 }, 1],
];

export async function run() {
  const maker = await as('pho.tgd');
  const acc = await as('ketoan');
  state.plans ??= {}; state.priceLists ??= {}; state.policies ??= {}; state.penaltyPolicy ??= null;

  // ---- late penalty policy (legal entity wide) – KE_TOAN drafts, BOD approves (LATE_PENALTY_POLICY)
  const pols = list(await acc.get('/api/v1/col/penalties/policies'));
  if (!pols.length) {
    const r = await tryDo('penalty policy', () => acc.post('/api/v1/col/penalties/policies', { legalEntityId: state.le.dev, projectId: null, policyName: 'Lãi chậm thanh toán theo HĐMB (mẫu)',
      rateType: 'PCT_PER_YEAR_ACT365', ratePct: 12, graceDays: 7, graceSource: 'POLICY', startRule: 'AFTER_GRACE', capBasis: 'PCT_OF_OVERDUE', capPct: 20,
      components: ['PRINCIPAL'], clauseReference: 'Điều 8 HĐMB mẫu', legalReference: 'BLDS 2015 Điều 357, 468 (minh hoạ)', effectiveFrom: day(-300), note: 'Dữ liệu mẫu' }));
    if (r) { await tryDo('submit penalty', () => acc.post(`/api/v1/col/penalties/policies/${r.id}/submit`)); state.penaltyPolicy = r.id; }
  } else state.penaltyPolicy = pols[0].id;
  await approveAll(['cfo', 'giamdoc'], 'LATE_PENALTY_POLICY', 'Mức lãi trong trần pháp luật, đồng ý.');

  for (const P of PROJECTS) {
    const pid = state.projects[P.code];
    // ---- payment methods
    const tpls = list(await maker.get(`/api/v1/prop/payment-plan-templates?projectId=${pid}`));
    for (const [code, name, type, lines] of PLANS) {
      if (P.code === 'APE' && code !== 'TC') continue;
      let t = tpls.find((x) => x.planCode === `${code}-${P.code}`);
      if (!t) {
        t = await tryDo(`plan ${code}`, () => maker.post('/api/v1/prop/payment-plan-templates', { projectId: pid, planCode: `${code}-${P.code}`, planName: name, planType: type,
          effectiveFrom: day(-290), description: `${name} – áp dụng cho ${P.name}`, penaltyPolicyId: state.penaltyPolicy,
          lines: lines.map(([seq, n, trig, days, basis, pct, comp]) => ({ seqNo: seq, lineName: n, triggerType: trig, daysOffset: days, basisType: basis, pct, component: comp ?? 'PRINCIPAL', graceDays: 5 })) }));
        if (!t) continue;
        const cur = await maker.get(`/api/v1/prop/payment-plan-templates/${t.id}`);
        await tryDo('submit plan', () => maker.post(`/api/v1/prop/payment-plan-templates/${t.id}/submit`, { rowVersion: cur.rowVersion }));
      }
      state.plans[`${P.code}/${code}`] = t.id;
    }
    // ---- sales policies
    if (P.code !== 'APE') {
      const sp = list(await maker.get(`/api/v1/prop/sales-policies?projectId=${pid}`));
      for (const [code, name, type, prio, stack, group, cond, calc, maxPct] of POLICIES) {
        if (code === 'QT_NOI_THAT' && !['SDG', 'HLV'].includes(P.code)) continue;
        let x = sp.find((y) => y.policyCode === code);
        if (!x) {
          x = await tryDo(`policy ${code}`, () => maker.post('/api/v1/prop/sales-policies', { projectId: pid, policyCode: code, policyName: name, policyType: type,
            effectiveFrom: day(-290), effectiveTo: code === 'CK_MO_BAN' ? day(120) : null, priority: prio, stackable: stack, stackGroup: group, condition: cond, calculation: calc,
            maxValuePct: maxPct, description: `${name} (${P.short})` }));
          if (!x) continue;
          const cur = await maker.get(`/api/v1/prop/sales-policies/${x.id}`);
          if (code !== 'CK_CAN_GOC') await tryDo('submit policy', () => maker.post(`/api/v1/prop/sales-policies/${x.id}/submit`, { rowVersion: cur.rowVersion }));
        }
        state.policies[`${P.code}/${code}`] = x.id;
      }
    }
    save();
  }
  await approveAll(['giamdoc', 'cfo'], ['PAYMENT_PLAN_TEMPLATE', 'SALES_POLICY'], 'Đã rà soát với pháp chế và tài chính.');

  // ---- price lists
  for (const P of PROJECTS) {
    const pid = state.projects[P.code];
    const pls = list(await maker.get(`/api/v1/prop/price-lists?projectId=${pid}`));
    let pl = pls.find((x) => x.priceListCode === `BG-${P.code}`);
    if (!pl) pl = await maker.post('/api/v1/prop/price-lists', { projectId: pid, priceListCode: `BG-${P.code}`, priceListName: `Bảng giá ${P.short} – đợt 1`, subdivisionId: null, status: 'ACTIVE' });
    state.priceLists[P.code] = pl.id;
    const full = await maker.get(`/api/v1/prop/price-lists/${pl.id}`);
    if (!(full.versions ?? []).length) {
      const v = await maker.post(`/api/v1/prop/price-lists/${pl.id}/versions`, { effectiveFrom: new Date(day(-285)).toISOString(), pricingNote: 'Giá mở bán đợt 1 theo định giá của hội đồng giá (mẫu).' });
      const lines = Object.entries(state.props).filter(([, u]) => u.project === P.code).map(([code, u]) => priceLine(P.code, code, u));
      for (let i = 0; i < lines.length; i += 50)
        await tryDo('price lines', () => maker.post(`/api/v1/prop/price-list-versions/${v.id}/lines`, { lines: lines.slice(i, i + 50) }));
      if (P.code !== 'APE') {
        const cur = await maker.get(`/api/v1/prop/price-list-versions/${v.id}`);
        await tryDo('submit price', () => maker.post(`/api/v1/prop/price-list-versions/${v.id}/submit`, { rowVersion: cur.rowVersion }));
      }
      state.priceVersions ??= {}; state.priceVersions[P.code] = v.id;
    }
    save();
  }
  log('price lists approved:', await approveAll(['giamdoc', 'cfo'], 'PRICE_LIST', 'Giá phù hợp định giá, đồng ý ban hành.'));

  // ---- release for sale
  if (!state.released) for (const P of PROJECTS) {
    if (!RELEASE[P.code]) continue;
    const units = Object.entries(state.props).filter(([, u]) => u.project === P.code);
    const n = Math.round(units.length * RELEASE[P.code]);
    const ids = units.slice(0, n).map(([, u]) => u.id);
    for (let i = 0; i < ids.length; i += 100)
      await tryDo(`release ${P.code}`, () => maker.post('/api/v1/prop/properties/release', { propertyIds: ids.slice(i, i + 100), reason: `Mở bán đợt 1 ${P.short}` }));
  }
  state.released = true;
  save();
}

function priceLine(project, code, u) {
  const base = PRICE[project][u.type ?? (code.includes('-PD-') || code.includes('-BDT-') || code.includes('-D2-') ? 'SH' : null)] ?? Object.values(PRICE[project])[0];
  const n = Number(code.slice(-2)) || 1;
  const floor = Number(code.match(/-(\d{2})\d{2}$/)?.[1] ?? 0);
  const factor = 1 + (floor ? floor * 0.006 : 0) + (n % 5 === 0 ? 0.04 : 0) - (n % 7 === 0 ? 0.02 : 0);
  const unit = Math.round((base * factor) / 100000) * 100000;
  return { propertyId: u.id, unitPriceExVat: unit, landValueDeductible: null, note: n % 5 === 0 ? 'Căn góc / vị trí đẹp' : null };
}
