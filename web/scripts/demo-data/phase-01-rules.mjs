// Phase 1 – business rules (guide 00 step 4): drafted by the CFO, approved by the CEO (BUSINESS_RULE workflow, four-eyes).
// Values are DEMO values for a fictional company, entered with a reference note – not advice.
import { as, state, save, tryDo, log, day } from './lib.mjs';

const REF = 'Dữ liệu mẫu – giá trị minh hoạ cho môi trường trình diễn, không phải tư vấn pháp lý / thuế.';
export const RULES = {
  TAX_VAT: { ratePct: 10, landDeductionMethod: 'PER_LINE_INPUT', invoiceTiming: 'Theo tiến độ thu tiền' },
  PRICE_ROUNDING: { currency: 'VND', decimals: 0, mode: 'AWAY_FROM_ZERO', level: 'LINE' },
  MAINTENANCE_FUND: { pctOfPriceExVat: 2, collectedAtInstallment: 'ON_HANDOVER' },
  COL_PAYMENT_CAPS: { firstPaymentMaxPct: 30, beforeHandoverMaxPct: 70, beforeCertificateMaxPct: 95, depositCountsInFirst: true, maintenanceFeeExcluded: true,
    basis: 'TOTAL', depositMaxPct: 10, foreignInvestedBeforeHandoverMaxPct: 50, legalReference: 'Luật Kinh doanh bất động sản 2023 (minh hoạ)' },
  SAL_GATE_REQUIREMENTS: {
    HOLD: [{ code: 'QD_GIAO_DAT', name: 'Quyết định giao đất / cho thuê đất' }, { code: 'QH_1_500', name: 'Quy hoạch chi tiết 1/500 được phê duyệt' }],
    DEPOSIT: [{ code: 'GPXD', name: 'Giấy phép xây dựng' }],
    CONTRACT: [{ code: 'TB_DU_DK_BAN', name: 'Thông báo đủ điều kiện bán nhà ở hình thành trong tương lai' }],
  },
  SAL_HOLD_POLICY: { durationHours: 720, maxActivePerSale: 50, maxActivePerAgency: 200, allowMoney: false, queueEnabled: false, extensionHours: 72, maxExtensions: 2 },
  SAL_QUOTATION_POLICY: { validityHours: 2160 },
  SAL_DISCOUNT_APPROVAL: { tiers: [{ maxPct: 2, approverRole: 'NONE' }, { maxPct: 5, approverRole: 'SALES_MANAGER' }, { maxPct: 10, approverRole: 'GENERAL_DIRECTOR' }] },
  SAL_DEPOSIT_POLICY: { basis: 'PRICE_INC_VAT', maxPctOfPrice: 10, daysToPay: 3, daysToSignContract: 30, requireVerifiedIdentity: false,
    forfeitRule: 'Khách hàng không ký hợp đồng trong thời hạn thì mất cọc theo thoả thuận đặt cọc (minh hoạ).' },
  SAL_DEPOSIT_OFFSET: { offsetInto: 'PRINCIPAL_IN_SEQUENCE', note: REF },
  PROP_PROMOTION_STACKING: { maxTotalDiscountPct: 12, onExceed: 'REQUIRE_APPROVAL', exceedApproverRole: 'GENERAL_DIRECTOR' },
  PROP_PAYMENT_METHOD_SETTINGS: { requirePenaltyPolicy: false },
  PROP_PRICE_FORMULA_SETTINGS: { allowAboveListPrice: false, countInDiscountApprovalLimit: true, countInTotalDiscountCap: true },
  CTR_PAYMENT_METHOD_CHANGE_SETTINGS: { maxBackdateDays: 30 },
  CRM_CONSENT_PURPOSES: { policyVersion: '2026.1', purposes: [
    { code: 'SALES_CONTACT', name: 'Tư vấn và chăm sóc khách hàng mua bất động sản', requiredFor: ['CUSTOMER_CREATE', 'LEAD_CONVERT', 'TRANSACTION_CREATE'], active: true, legalBasis: 'Nghị định 13/2023/NĐ-CP (minh hoạ)' },
    { code: 'PAYMENT_NOTICE', name: 'Thông báo đến hạn thanh toán', requiredFor: ['PAYMENT_REMINDER'], active: true },
    { code: 'SERVICE_AUTOMATION', name: 'Tin nhắn dịch vụ tự động', requiredFor: ['AUTOMATION_SERVICE', 'HANDOVER_REMINDER'], active: true },
    { code: 'MARKETING', name: 'Gửi thông tin dự án, ưu đãi', requiredFor: ['AUTOMATION_MARKETING', 'BIRTHDAY_GREETING'], active: true }] },
  CRM_LEAD_ASSIGNMENT: { firstContactSlaMinutes: 120 },
  COL_ALLOCATION_ORDER: { order: 'DUE_DATE_THEN_SEQ', components: ['PRINCIPAL', 'CERTIFICATE_FEE', 'OTHER'], allowPrepayment: true, note: REF },
  COL_LATE_PENALTY_SETTINGS: { basis: 'INSTALLMENT_INC_VAT', allowDepositComponent: false, allowMaintenanceFeeComponent: false, rounding: 'DOWN', note: REF },
  HDO_FINANCIAL_CONDITIONS: { basis: 'CONTRACT_SCHEDULE', requireDueInstallmentsPaid: true, asOf: 'CHECK_DATE', requiredComponents: ['PRINCIPAL'], toleranceAmount: 1000000, note: REF },
  CS_TICKET_SLA: { byPriority: { LOW: { firstResponseHours: 48, resolutionHours: 240 }, NORMAL: { firstResponseHours: 24, resolutionHours: 120 },
    HIGH: { firstResponseHours: 8, resolutionHours: 48 }, URGENT: { firstResponseHours: 2, resolutionHours: 24 } } },
  AGY_COMMISSION_SETTINGS: { volumeCountBy: 'POLICY_CODE', note: REF },
  AGY_COMMISSION_ACCOUNTING_SETTINGS: { swapDeferredBalance: 'TRANSFER_TO_NEW_UNIT', unallocatedBonus: 'ALLOCATE_BY_NET_PRICE', note: REF },
  COMMISSION_VAT_EXPECTED_RATE: { ratePct: 10, toleranceVnd: 1000, note: REF },
  COMMISSION_PIT_WITHHOLD_RATE: { ratePct: 10, note: REF },
  COMMISSION_PIT_WITHHOLD_THRESHOLD: { amountVnd: 2000000, inclusive: true, note: REF },
  PAYMENT_NON_CASH_THRESHOLD: { amountVnd: 5000000, inclusive: true, note: REF },
  COMMISSION_COST_RECOGNITION: { method: 'DEFER_TO_REVENUE', recognitionEvent: 'HANDOVER_COMPLETED', note: REF },
};

export async function run() {
  const cfo = await as('cfo', null);
  const ceo = await as('giamdoc', null);
  for (const leKey of ['dev', 'dist']) {
    const le = state.le[leKey];
    const existing = await cfo.get(`/api/v1/core/rules/versions?scopeLegalEntityId=${le}`);
    for (const [code, value] of Object.entries(RULES)) {
      if (existing.some((v) => v.ruleCode === code && ['ACTIVE', 'APPROVED', 'PENDING_APPROVAL', 'DRAFT'].includes(v.status) && v.scopeLegalEntityId === le)) continue;
      const r = await tryDo(`rule ${code}`, () => cfo.post('/api/v1/core/rules/versions', { ruleCode: code, scopeLegalEntityId: le, value,
        legalReference: REF, effectiveFrom: day(-300), changeNote: 'Thiết lập ban đầu cho pháp nhân' }));
      if (!r) continue;
      await tryDo(`submit ${code}`, () => cfo.post(`/api/v1/core/rules/versions/${r.id}/submit`));
      await tryDo(`approve ${code}`, () => ceo.post(`/api/v1/core/rules/versions/${r.id}/approve`, { comment: 'Đã đối chiếu với kế toán trưởng / pháp chế.' }));
    }
    const gaps = await cfo.get(`/api/v1/core/rules/coverage?legalEntityId=${le}`);
    log(`LE ${leKey}: coverage gaps`, JSON.stringify(gaps).slice(0, 300));
  }
  save();
}
