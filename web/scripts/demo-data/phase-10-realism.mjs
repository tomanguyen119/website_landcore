#!/usr/bin/env node
/**
 * Phase 10 – realism pass for the marketing screenshots (LandBase DEMO tenant only). Everything here goes through the real LandBase API with the
 * demo users and the business rules (four-eyes: receipts confirmed by a 2nd person, leads worked by their assigned sales rep). Order:
 *
 *   1. LB_SALES_REALISM=1 node scripts/demo-data/seed-landbase-demo.mjs sales    – July–October ramp (20 signed deals + 5 lapsed holds) on the
 *                                                                                  simulated clock, so Nov vs Oct reads +20–40 %, not +239 %
 *   2. node scripts/demo-data/phase-10-realism.mjs                               – this file: CRM realism (below)
 *   3. sqlcmd -i backdate-landbase-demo.sql, then sqlcmd -i phase-10-realism.sql   – technical timestamps onto the business dates
 *      (phase-10-realism.sql also re-times lead activity / first-contact times relative to "now"; re-run it right before a capture so the
 *       open leads' follow-up deadlines are in the future)
 *
 * This file (idempotent; ids remembered in LB_STATE under `realism`):
 *   - the portal customer's (KH00000001, kh.demo) April deposit that was left unpaid: receipt on its business date, confirmed by the CFO
 *   - leads: the never-contacted backlog is worked (contacted / qualified / lost / unqualified / converted), web/hotline second entries are
 *     marked duplicate or contacted, and 14 fresh December leads in every stage, varied sources and owners, with activities and next steps
 *   - rich customers (36, 8, 1): new interest → lead → qualified → converted to the existing customer with an opportunity (one closed lost),
 *     customer activities and an upcoming task, a passport as second identity, a second phone.
 *
 * Round 2 (LB_REALISM_ROUND=2 node scripts/demo-data/seed-landbase-demo.mjs realism – also idempotent), sections 7–10 below:
 *   - handover plan KHBG000001: project rule, technical acceptance of the plots, 6 of 9 plots handed over (eligibility → appointment → notice
 *     → inspection → signed minutes → completion), the handover installment + maintenance fee collected; 1 notified, 1 not eligible, 1 pending
 *   - December sale contracts in every stage (draft, legal review, pending approval, approved, signed)
 *   - Sao Việt Realty agency deals: holds, deposits, signed contracts
 *   - lead 126: notes and upcoming next steps
 * then: sqlcmd -i backdate-landbase-demo.sql, -i phase-10-realism.sql, -i phase-10-realism-names.sql, -i phase-10-realism-r2.sql (in that order).
 */
import { as, state, save, tryDo, log, person, at, demoPdf, approveAll } from './lib.mjs';

const H = 3600e3;
const iso = (ms) => new Date(ms).toISOString();
const now = () => Date.now();
const list = (r) => r?.items ?? r ?? [];

const leadGet = async (s, id) => s.get(`/api/v1/crm/leads/${id}`);
async function act(s, leadOrCustomer, type, subject, content, { done = true, outcome = null, inHours = -1 } = {}) {
  return tryDo(`activity ${subject}`, () => s.post('/api/v1/crm/activities', { ...leadOrCustomer, activityType: type, subject, content,
    dueAt: iso(now() + inHours * H), done, outcomeCode: done ? outcome : null }));
}
async function assign(id, user) {
  const tp = await as('tp.kinhdoanh');
  const cur = await leadGet(tp, id);
  if (cur.assignedUserId === state.users[user]) return cur;
  return tryDo(`assign ${id}`, () => tp.post(`/api/v1/crm/leads/${id}/assign`, { assignedUserId: state.users[user], rowVersion: cur.rowVersion }));
}
const firstCall = (s, id, outcome = 'QUAN_TAM', text = 'Giới thiệu dự án, gửi brochure và bảng giá tham khảo qua Zalo.') =>
  act(s, { leadId: id }, 'CALL', 'Liên hệ lần đầu', text, { outcome });
async function status(s, id, body) { const cur = await leadGet(s, id); return tryDo(`status ${id}`, () => s.post(`/api/v1/crm/leads/${id}/status`, { ...body, rowVersion: cur.rowVersion })); }
async function lost(s, id, code, note) { const cur = await leadGet(s, id); return tryDo(`lost ${id}`, () => s.post(`/api/v1/crm/leads/${id}/close-lost`, { lostReasonCode: code, note, rowVersion: cur.rowVersion })); }
async function qualify(s, id, reason) { return status(s, id, { status: 'QUALIFIED', reason }); }

// ---------------------------------------------------------------- 1. portal customer: the April deposit is paid (receipt on its date, 2nd person confirms)
async function portalDeposit() {
  const k = await as('ketoan2');
  const deps = list(await k.get('/api/v1/sal/deposits?transactionId=13'));
  const d = deps.find((x) => x.status === 'PENDING_PAYMENT');
  if (!d) { log('portal deposit already paid'); return; }
  const r = await k.post('/api/v1/pay/receipts', { transactionId: d.transactionId, payerCustomerId: 1, receiptChannel: 'BANK_TRANSFER', receivedDate: '2026-04-09',
    amount: Number(d.amount), bankReference: 'FT26040900131846', description: 'Tiền đặt cọc BXC-B1-10' });
  await (await as('cfo')).post(`/api/v1/pay/receipts/${r.id}/confirm`, {});
  log('portal deposit paid, receipt', r.id);
}

// ---------------------------------------------------------------- 2. the never-contacted backlog
const BACKLOG = {   // lead id → [owner, outcome]
  1: ['kd.an', 'CONVERT'], 2: ['kd.binh', 'CONTACTING'], 3: ['kd.chi', 'CONTACTING'], 4: ['kd.giang', 'QUALIFIED'], 5: ['kd.hieu', 'CONTACTING'],
  6: ['kd.an', 'LOST'], 7: ['kd.binh', 'CONTACTING'], 8: ['kd.chi', 'QUALIFIED'], 9: ['kd.dung', 'UNQUALIFIED'], 10: ['kd.giang', 'CONTACTING'],
  11: ['kd.hieu', 'LOST'], 12: ['kd.an', 'CONTACTING'], 13: ['kd.dung', 'QUALIFIED'], 14: ['kd.giang', 'CONTACTING'], 15: ['kd.hieu', 'LOST'],
  95: ['kd.dung', 'QUALIFIED'], 96: ['kd.binh', 'CONTACTING'], 97: ['kd.chi', 'UNQUALIFIED'],
};
async function backlog() {
  for (const [idS, [owner, outcome]] of Object.entries(BACKLOG)) {
    const id = Number(idS);
    const cur = await leadGet(await as('tp.kinhdoanh'), id);
    if (cur.status !== 'NEW') continue;
    await assign(id, owner);
    const s = await as(owner);
    await firstCall(s, id, outcome === 'UNQUALIFIED' ? 'KHONG_NGHE' : outcome === 'LOST' ? 'CAN_SUY_NGHI' : 'QUAN_TAM');
    if (outcome === 'CONTACTING') {
      await act(s, { leadId: id }, 'TASK', 'Gọi lại sau khi khách xem bảng giá', 'Hỏi nhu cầu vay, gửi chính sách chiết khấu thanh toán nhanh.', { done: false, inHours: 30 + (id % 5) * 20 });
    } else if (outcome === 'QUALIFIED' || outcome === 'CONVERT') {
      await act(s, { leadId: id }, 'SITE_VISIT', 'Tham quan nhà mẫu', 'Khách đi cùng gia đình, quan tâm căn góc, hỏi tiến độ thanh toán.', { outcome: 'HEN_XEM_NHA' });
      await qualify(s, id, 'Đủ tài chính, nhu cầu ở thực, đã xem nhà mẫu');
      if (outcome === 'CONVERT') {
        const l = await leadGet(s, id);
        const p = person(900 + id);
        await tryDo('convert', () => s.post(`/api/v1/crm/leads/${id}/convert`, { customer: { legalEntityId: state.le.dev, customerType: 'INDIVIDUAL', fullName: l.fullName,
          gender: p.gender === 'FEMALE' ? 'F' : 'M', dateOfBirth: p.dob, nationalityCode: 'VN', isForeigner: false, segmentCode: 'O_THUC', sourceChannel: l.sourceChannel,
          identities: [{ idType: 'CCCD', idNumber: p.idNo, issuedDate: '2021-06-15', issuedPlace: 'Cục Cảnh sát QLHC về TTXH', isPrimary: true }],
          consents: [{ purposeCode: 'SALES_CONTACT', policyVersion: '2026.1', granted: true, channel: 'PAPER' }], confirmNotDuplicate: true },
          createOpportunity: true, expectedValue: 6.4e9, expectedCloseDate: '2027-01-31', rowVersion: l.rowVersion }));
      } else {
        await act(s, { leadId: id }, 'MEETING', 'Hẹn ký phiếu giữ chỗ', 'Chuẩn bị báo giá chính thức và phương án thanh toán theo tiến độ.', { done: false, inHours: 40 + (id % 4) * 24 });
      }
    } else if (outcome === 'LOST') {
      await act(s, { leadId: id }, 'CALL', 'Gọi lại tư vấn chính sách', 'Khách so sánh với dự án lân cận, chưa quyết.', { outcome: 'CAN_SUY_NGHI' });
      await lost(s, id, id % 2 ? 'PRICE' : 'LOCATION', 'Khách chọn dự án khác phù hợp ngân sách hơn');
    } else if (outcome === 'UNQUALIFIED') {
      await status(s, id, { status: 'UNQUALIFIED', unqualifiedReasonCode: id % 2 ? 'NO_BUDGET' : 'NO_NEED', reason: 'Khách chỉ tìm hiểu, chưa có nhu cầu trong năm' });
    }
  }
}

// ---------------------------------------------------------------- 3. second entries (same phone via another channel)
async function duplicates() {
  const mkt = await as('tp.kinhdoanh');   // reviewing duplicates is the sales manager's call (crm.lead.merge)
  for (const [key, dupId] of Object.entries(state.dupLeads ?? {})) {
    const i = Number(key.slice(1));
    const orig = state.leads?.[`L${i}`]?.id;
    const cur = await leadGet(mkt, dupId);
    if (cur.status !== 'NEW' || !orig) continue;
    if ([0, 2, 4, 6, 8, 11].includes(i)) {   // reviewed by marketing: merged into the original lead
      await tryDo(`dup ${dupId}`, () => mkt.post(`/api/v1/crm/leads/${dupId}/mark-duplicate`, { duplicateOfLeadId: orig, rowVersion: cur.rowVersion }));
    } else if ([1, 3, 5, 7].includes(i)) {   // a returning enquiry the rep answers
      const owner = ['kd.an', 'kd.binh', 'kd.chi', 'kd.dung'][[1, 3, 5, 7].indexOf(i)];
      await assign(dupId, owner);
      await firstCall(await as(owner), dupId, 'QUAN_TAM', 'Khách hỏi lại qua kênh khác; xác nhận cùng khách, cập nhật nhu cầu mới.');
    }   // 10, 12, 13, 14 stay in the duplicate-review queue (status NEW, recent)
  }
}

// ---------------------------------------------------------------- 4. fresh December leads (created newest last so the list, newest id first, shows the latest)
const FRESH = [   // [source, project, campaign, owner, stage]  – index 0 is the newest
  ['FACEBOOK', 'NTS', 'MKT-NTS-FB', null, 'NEW'],
  ['GOOGLE', 'SRR', 'MKT-SRR-GG', 'kd.chi', 'NEW'],
  ['ZALO', 'SRR', 'MKT-SRR-ZL', 'kd.an', 'CONTACTING'],
  ['WEBSITE', 'HLV', 'MKT-HLV-WB', 'kd.dung', 'NEW'],
  ['HOTLINE', 'SDG', null, 'kd.binh', 'RICH'],
  ['TIKTOK', 'SRR', 'MKT-SRR-TT', 'kd.giang', 'CONTACTING'],
  ['REFERRAL', 'BXC', 'MKT-BXC-RF', 'kd.hieu', 'CONVERT'],
  ['FACEBOOK', 'NTS', 'MKT-NTS-FB', 'kd.an', 'LOST'],
  ['WALK_IN', 'SRR', null, 'kd.chi', 'RICH'],
  ['GOOGLE', 'SRR', 'MKT-SRR-GG', 'kd.dung', 'CONTACTING'],
  ['WEBSITE', 'APE', null, 'kd.giang', 'NEW'],          // the one lead whose first-contact deadline has just passed
  ['ZALO', 'SRR', 'MKT-SRR-ZL', 'kd.hieu', 'UNQUALIFIED'],
  ['HOTLINE', 'HLV', null, 'kd.an', 'RICH'],
  ['FACEBOOK', 'SDG', 'MKT-SDG-FB', 'kd.binh', 'CONTACTING'],
];
const INTEREST = { SRR: 'Căn hộ 2–3 phòng ngủ view sông', SDG: 'Nhà phố / đất nền', HLV: 'Biệt thự nghỉ dưỡng', BXC: 'Đất nền ven biển', NTS: 'Căn hộ du lịch', APE: 'Nhà phố' };
const NOTE = { FACEBOOK: 'Để lại số qua form quảng cáo', GOOGLE: 'Đăng ký nhận bảng giá trên landing page', ZALO: 'Nhắn Zalo OA hỏi giá căn 2PN', WEBSITE: 'Đăng ký tham quan nhà mẫu trên website',
  HOTLINE: 'Gọi tổng đài hỏi chính sách vay', TIKTOK: 'Bình luận video căn hộ mẫu, để lại số', REFERRAL: 'Khách cũ giới thiệu', WALK_IN: 'Đến nhà mẫu cuối tuần' };

async function richLeadTrail(s, id, project) {
  await firstCall(s, id, 'QUAN_TAM', 'Khách quan tâm, xin bảng giá và chính sách thanh toán; hẹn gửi tài liệu qua Zalo.');
  await act(s, { leadId: id }, 'ZALO', 'Gửi brochure, bảng giá và mặt bằng', `Đã gửi bảng giá ${INTEREST[project].toLowerCase()}, mặt bằng tầng và tiến độ thanh toán.`, { outcome: 'GUI_BAO_GIA' });
  await act(s, { leadId: id }, 'SITE_VISIT', 'Tham quan nhà mẫu và dự án', 'Khách đi cùng vợ, thích căn góc hướng Đông Nam; hỏi hỗ trợ lãi suất 18 tháng.', { outcome: 'HEN_XEM_NHA' });
  await act(s, { leadId: id }, 'CALL', 'Tư vấn phương án vay ngân hàng', 'Tư vấn gói vay 70%, ân hạn gốc; khách cần trao đổi với gia đình.', { outcome: 'CAN_SUY_NGHI' });
  await qualify(s, id, 'Nhu cầu rõ, tài chính phù hợp (vay 50–70%), đã xem nhà mẫu');
  await act(s, { leadId: id }, 'MEETING', 'Hẹn ký phiếu giữ chỗ tại sàn', 'Chuẩn bị báo giá chính thức căn đã chọn và phiếu tính lịch thanh toán.', { done: false, inHours: 44 });
  await act(s, { leadId: id }, 'TASK', 'Gửi bảng tính khoản vay cho khách', 'Lấy thông tin thu nhập, gửi bảng tính khoản vay của ngân hàng đối tác.', { done: false, inHours: 20 });
}

// the last days' intake, created after the rich-customer enquiries so the newest rows of the list are a real mix of stages
const FRESH2 = [
  ['ZALO', 'SRR', 'MKT-SRR-ZL', 'kd.binh', 'CONTACTING'],
  ['FACEBOOK', 'NTS', 'MKT-NTS-FB', null, 'NEW'],
  ['GOOGLE', 'HLV', 'MKT-HLV-WB', 'kd.hieu', 'CONTACTING'],
  ['HOTLINE', 'SRR', null, 'kd.giang', 'NEW'],
  ['TIKTOK', 'SRR', 'MKT-SRR-TT', 'kd.an', 'QUALIFIED'],
  ['WEBSITE', 'SDG', null, 'kd.chi', 'CONTACTING'],
  ['REFERRAL', 'BXC', 'MKT-BXC-RF', 'kd.dung', 'NEW'],
  ['FACEBOOK', 'SRR', null, 'kd.binh', 'LOST'],
  ['ZALO', 'NTS', null, 'kd.giang', 'CONTACTING'],
  ['GOOGLE', 'SRR', 'MKT-SRR-GG', 'kd.hieu', 'QUALIFIED'],
];
async function freshLeads(rows = FRESH, key = 'fresh', base = 700) {
  state.realism ??= {};
  state.realism[key] ??= {};
  const mkt = await as('marketing');
  for (let k = rows.length - 1; k >= 0; k--) {
    if (state.realism[key][k]) continue;
    const [source, prj, camp, owner, stage] = rows[k];
    const p = person(base + k);
    const l = await tryDo(`fresh lead ${k}`, () => mkt.post('/api/v1/crm/leads', { legalEntityId: state.le.dev, projectId: state.projects[prj], fullName: p.fullName, phone: p.phone,
      email: k % 3 ? p.email : null, sourceChannel: source, campaignId: camp ? state.campaigns[camp] : null,
      interest: { productType: INTEREST[prj], budgetBillion: 3 + (k * 7) % 18 }, utm: camp ? { source: source.toLowerCase(), campaign: camp.toLowerCase() } : null,
      note: NOTE[source], allowDuplicate: true }));
    if (!l) continue;
    state.realism[key][k] = l.id; save();
    if (!owner) continue;
    await assign(l.id, owner);
    const s = await as(owner);
    if (stage === 'NEW') continue;
    if (stage === 'RICH') { await richLeadTrail(s, l.id, prj); (state.realism.richLeads ??= []).push(l.id); save(); continue; }
    await firstCall(s, l.id, stage === 'UNQUALIFIED' ? 'KHONG_NGHE' : 'QUAN_TAM');
    if (stage === 'QUALIFIED') {
      await act(s, { leadId: l.id }, 'SITE_VISIT', 'Tham quan nhà mẫu', 'Khách xem căn 2PN tầng trung, hỏi tiến độ bàn giao.', { outcome: 'HEN_XEM_NHA' });
      await qualify(s, l.id, 'Nhu cầu ở thực, đã xem nhà mẫu');
      await act(s, { leadId: l.id }, 'MEETING', 'Hẹn chọn căn và nhận báo giá', 'Gửi trước bảng giá 3 căn khách chọn.', { done: false, inHours: 50 + k * 5 });
    }
    if (stage === 'CONTACTING')
      await act(s, { leadId: l.id }, 'TASK', 'Gọi lại, mời tham quan nhà mẫu cuối tuần', 'Khách hẹn xem nhà mẫu thứ Bảy; nhắc trước 1 ngày.', { done: false, inHours: 26 + k * 6 });
    if (stage === 'LOST') {
      await act(s, { leadId: l.id }, 'CALL', 'Gọi lại sau khi gửi bảng giá', 'Khách thấy giá cao hơn dự án lân cận.', { outcome: 'CAN_SUY_NGHI' });
      await lost(s, l.id, 'PRICE', 'Khách chọn dự án khác giá mềm hơn');
    }
    if (stage === 'UNQUALIFIED') await status(s, l.id, { status: 'UNQUALIFIED', unqualifiedReasonCode: 'NO_BUDGET', reason: 'Ngân sách dưới 2 tỷ, chưa phù hợp sản phẩm' });
    if (stage === 'CONVERT') {
      await act(s, { leadId: l.id }, 'SITE_VISIT', 'Tham quan dự án', 'Khách xem lô góc, đồng ý đặt chỗ.', { outcome: 'HEN_XEM_NHA' });
      await qualify(s, l.id, 'Khách giới thiệu, tài chính sẵn sàng');
      const cur = await leadGet(s, l.id);
      await tryDo('convert fresh', () => s.post(`/api/v1/crm/leads/${l.id}/convert`, { customer: { legalEntityId: state.le.dev, customerType: 'INDIVIDUAL', fullName: p.fullName,
        gender: p.gender === 'FEMALE' ? 'F' : 'M', dateOfBirth: p.dob, nationalityCode: 'VN', isForeigner: false, segmentCode: 'NHA_DAU_TU', sourceChannel: source,
        identities: [{ idType: 'CCCD', idNumber: p.idNo, issuedDate: '2022-03-10', issuedPlace: 'Cục Cảnh sát QLHC về TTXH', isPrimary: true }],
        consents: [{ purposeCode: 'SALES_CONTACT', policyVersion: '2026.1', granted: true, channel: 'PAPER' }], confirmNotDuplicate: true },
        createOpportunity: true, expectedValue: 4.2e9, expectedCloseDate: '2027-01-20', rowVersion: cur.rowVersion }));
    }
  }
}

// ---------------------------------------------------------------- 5. rich customers: new interest converted onto the existing customer, activities, 2nd identity / phone
const RICH = [   // customer id, owner, [source, project, expected value, close date, outcome]
  [36, 'kd.dung', [['REFERRAL', 'SRR', 6.8e9, '2027-02-15', 'OPEN'], ['ZALO', 'NTS', 3.9e9, '2027-01-10', 'LOST']]],
  [8, 'kd.binh', [['HOTLINE', 'HLV', 17.5e9, '2027-03-10', 'OPEN'], ['WEBSITE', 'NTS', 8.2e9, '2027-01-15', 'LOST']]],
  [1, 'kd.an', [['ZALO', 'SRR', 5.9e9, '2027-02-28', 'OPEN']]],
];
async function richCustomers() {
  state.realism ??= {};
  state.realism.richCustomers ??= {};
  const mkt = await as('marketing');
  for (const [cid, owner, opps] of RICH) {
    const done = (state.realism.richCustomers[cid] ??= { leads: [] });
    const s = await as(owner);
    const c = await s.get(`/api/v1/crm/customers/${cid}`);
    for (const [j, [source, prj, value, close, outcome]] of opps.entries()) {
      if (done.leads[j]) continue;
      const p = person(820 + cid * 3 + j);
      const l = await tryDo(`rich lead ${cid}/${j}`, () => mkt.post('/api/v1/crm/leads', { legalEntityId: state.le.dev, projectId: state.projects[prj], fullName: c.fullName, phone: p.phone,
        email: null, sourceChannel: source, interest: { productType: INTEREST[prj], budgetBillion: Math.round(value / 1e9) }, note: 'Khách hiện hữu quan tâm thêm sản phẩm', allowDuplicate: true }));
      if (!l) continue;
      done.leads[j] = l.id; save();
      await assign(l.id, owner);
      await firstCall(s, l.id, 'QUAN_TAM', 'Khách hiện hữu hỏi thêm sản phẩm mới; gửi bảng giá và chính sách khách hàng thân thiết.');
      await act(s, { leadId: l.id }, 'SITE_VISIT', 'Xem căn mẫu', 'Khách xem căn mẫu cùng chuyên viên, quan tâm chính sách chiết khấu khách cũ.', { outcome: 'HEN_XEM_NHA' });
      await qualify(s, l.id, 'Khách hiện hữu, tài chính tốt');
      const cur = await leadGet(s, l.id);
      const r = await tryDo('convert to existing', () => s.post(`/api/v1/crm/leads/${l.id}/convert`, { customerId: cid, createOpportunity: true, expectedValue: value, expectedCloseDate: close, rowVersion: cur.rowVersion }));
      const oppId = r?.opportunityId ?? r?.opportunity?.id;
      if (oppId && outcome === 'LOST') {
        const o = list(await s.get(`/api/v1/crm/opportunities?customerId=${cid}`)).find((x) => x.id === oppId);
        await tryDo('close lost', () => s.post(`/api/v1/crm/opportunities/${oppId}/close-lost`, { lostReasonCode: 'PRICE', note: 'Khách ưu tiên hoàn tất thanh toán căn đang mua trước', rowVersion: o?.rowVersion }));
      }
      save();
    }
    if (!done.extras) {
      await act(s, { customerId: cid }, 'CALL', 'Nhắc lịch thanh toán đợt tới', 'Gửi thông báo đợt thanh toán, xác nhận tài khoản nhận tiền.', { outcome: 'QUAN_TAM' });
      await act(s, { customerId: cid }, 'MEETING', 'Gặp khách tại văn phòng', 'Trao đổi tiến độ xây dựng, kế hoạch bàn giao và chính sách khách hàng thân thiết.', { outcome: 'QUAN_TAM' });
      await act(s, { customerId: cid }, 'TASK', 'Gửi thư mời sự kiện tri ân khách hàng', 'Mời khách và gia đình dự sự kiện cuối năm tại dự án.', { done: false, inHours: 72 });
      if (c.customerType !== 'ORGANIZATION')
        await tryDo('passport', () => s.post(`/api/v1/crm/customers/${cid}/identities`, { idType: 'PASSPORT', idNumber: `C${String(4100000 + cid * 7919).slice(-7)}`, issuedDate: '2023-08-14',
          issuedPlace: 'Cục Quản lý xuất nhập cảnh', expiryDate: '2033-08-14', isPrimary: false }));
      await tryDo('2nd phone', () => s.post(`/api/v1/crm/customers/${cid}/contact-points`, { channel: 'PHONE', value: person(950 + cid).phone, isPrimary: false }));
      done.extras = true; save();
    }
  }
}

// ---------------------------------------------------------------- 6. the showcase lead of the capture set (seed-state capture.lead = 39): an owner and a fuller trail
async function showcaseLead() {
  const id = state.capture?.lead ?? 39;
  state.realism ??= {};
  if (state.realism.showcase) return;
  await assign(id, 'kd.dung');
  const s = await as('kd.dung');
  await act(s, { leadId: id }, 'ZALO', 'Gửi bảng giá và mặt bằng căn 2PN', 'Gửi bảng giá tháng 12, mặt bằng tầng 12–18 và chính sách hỗ trợ lãi suất.', { outcome: 'GUI_BAO_GIA' });
  await act(s, { leadId: id }, 'CALL', 'Tư vấn phương án vay ngân hàng', 'Khách vay 60%, cần ân hạn gốc 18 tháng; đã gửi bảng tính khoản vay.', { outcome: 'QUAN_TAM' });
  await act(s, { leadId: id }, 'TASK', 'Chuẩn bị báo giá chính thức căn S1-1508', 'Kiểm tra căn còn trống, xin duyệt chiết khấu thanh toán nhanh nếu khách chọn.', { done: false, inHours: 22 });
  state.realism.showcase = id; save();
}


// ================================================================ ROUND 2
// ---------------------------------------------------------------- 7. handover plan KHBG000001 (Biển Xanh đất nền đợt 1) makes real progress
// Rule: a project-level HDO_FINANCIAL_CONDITIONS version (due installments paid at the check date; the handover installment and maintenance fee
// are collected at the handover) is drafted by the CFO and approved by the CEO. The B1 plots pass technical acceptance (infrastructure), then
// six plots go through eligibility (prepared by banggiao, confirmed by pho.tgd) → appointment → notice → on-site check → signed minutes
// (recorded by pho.tgd, signed for the developer by the CEO, whose signing authority covers every document) → completion by the CEO, each on its own business date.
// One plot is notified for an appointment next week, one is not eligible (overdue installment), one still waits for its check.
const HDO_DONE = [   // item id, handover date, notice channel
  [3, '2026-12-04', 'ZALO'], [2, '2026-12-05', 'EMAIL'], [7, '2026-12-09', 'PORTAL'], [5, '2026-12-11', 'PORTAL'], [8, '2026-12-15', 'PORTAL'], [6, '2026-12-17', 'SMS']];
const vn = (d, h, m) => new Date(`${d}T${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:00+07:00`).toISOString();   // simulated instant
const addDays = (d, n) => { const x = new Date(`${d}T00:00:00Z`); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
const MANUAL = [
  { requirementCode: 'CUSTOMER_INFO', result: 'PASS', note: 'Đã đối chiếu CCCD bản gốc của khách hàng đứng tên HĐMB.' },
  { requirementCode: 'TECH_INTERNAL_QC', result: 'PASS', note: 'Biên bản kiểm tra nội bộ: mốc ranh giới, cao độ nền, đấu nối điện nước đạt.' },
  { requirementCode: 'DOC_HANDOVER_PACKAGE', result: 'PASS', note: 'Bộ hồ sơ: trích lục thửa đất, bản vẽ hiện trạng, hướng dẫn xây dựng, quy chế khu đô thị.' }];

async function handoverRule() {
  const cfo = await as('cfo');
  const vs = list(await cfo.get('/api/v1/core/rules/versions?ruleCode=HDO_FINANCIAL_CONDITIONS&scopeProjectId=4'));
  if (vs.some((v) => v.status === 'APPROVED')) return;
  await at('2026-11-16', 10, 5);
  const r = await cfo.post('/api/v1/core/rules/versions', { ruleCode: 'HDO_FINANCIAL_CONDITIONS', scopeLegalEntityId: 2, scopeProjectId: 4,
    value: { basis: 'CONTRACT_SCHEDULE', requireDueInstallmentsPaid: true, asOf: 'CHECK_DATE', toleranceAmount: 1000000,
      note: 'Thu đủ các đợt đến hạn tại ngày kiểm tra; đợt bàn giao và phí bảo trì thu tại buổi nhận bàn giao.' },
    effectiveFrom: '2026-11-16', legalReference: 'Điều 6 HĐMB – thanh toán và bàn giao nền', changeNote: 'Điều kiện bàn giao nền Biển Xanh đợt 1' });
  await cfo.post(`/api/v1/core/rules/versions/${r.id}/submit`);
  await at('2026-11-17', 9, 40);
  await (await as('giamdoc')).post(`/api/v1/core/rules/versions/${r.id}/approve`, { comment: 'Đồng ý, áp dụng cho kế hoạch bàn giao đợt 1.' });
}

async function handoverProgress() {
  state.realism.handover ??= {};
  await handoverRule();
  const bg = await as('banggiao'); const pt = await as('pho.tgd'); const ceo = await as('giamdoc'); const cs = await as('cskh');
  const item = (id) => bg.get(`/api/v1/hdo/items/${id}`);
  const plan = await bg.get('/api/v1/hdo/plans/1');
  const items = list(await bg.get('/api/v1/hdo/items?planId=1&pageSize=50'));
  // technical acceptance of the plots' infrastructure (all nine plots of the plan). Land plots skip foundation / structure: finishing (roads,
  // power, water) → internal inspection → awaiting acceptance → accepted. The first checks of BXC-B1-15 (26–27/11) still found it pending.
  const STAGES = [['FINISHING', '2026-09-14', 'Thi công hoàn thiện hạ tầng kỹ thuật khu B1: đường nội bộ, điện, cấp thoát nước.'],
    ['INTERNAL_INSPECTION', '2026-11-09', 'Kiểm tra nội bộ hạ tầng khu B1 trước nghiệm thu.'],
    ['AWAITING_ACCEPTANCE', '2026-11-18', 'Đã gửi hồ sơ đề nghị nghiệm thu hạ tầng khu B1.'],
    ['TECHNICALLY_ACCEPTED', '2026-11-27', 'Nghiệm thu hoàn thành hạ tầng kỹ thuật khu B1 (biên bản nghiệm thu với đơn vị thi công và tư vấn giám sát).']];
  for (const [to, date, reason] of STAGES) {
    await at(date, 16, 10);
    for (const it of items) {
      const u = await pt.get(`/api/v1/prop/properties/${it.propertyId}`);
      const order = ['NOT_STARTED', 'FINISHING', 'INTERNAL_INSPECTION', 'AWAITING_ACCEPTANCE', 'TECHNICALLY_ACCEPTED', 'HANDOVER_READY'];
      if (order.indexOf(u.statuses?.construction) >= order.indexOf(to)) continue;
      await tryDo(`${to} ${it.propertyCode}`, () => pt.post(`/api/v1/prop/properties/${it.propertyId}/status-changes`, { dimension: 'CONSTRUCTION', toStatus: to, reason, rowVersion: u.rowVersion }));
    }
  }
  const check = async (id, day) => {   // day = date of the check
    await at(day, 9, 20);
    const a = await bg.post(`/api/v1/hdo/items/${id}/eligibility-checks`, { manual: MANUAL });
    await at(day, 14, 35);
    return pt.post(`/api/v1/hdo/eligibility-checks/${a.latestEligibilityCheckId}/confirm`, {});
  };
  const book = async (id, date, channel, hour = 9) => {
    await at(addDays(date, -5), 10, 15);
    await bg.post(`/api/v1/hdo/items/${id}/schedule`, { rowVersion: (await item(id)).rowVersion, appointmentAt: `${addDays(date, 0)}T${String(hour - 7).padStart(2, '0')}:30:00Z`,
      location: 'Văn phòng Ban quản lý dự án Biển Xanh – nhà điều hành khu B' });
    await notify(id, date, channel);
  };
  const notify = async (id, date, channel) => {
    await at(addDays(date, -5), 15, 40);
    const it = await item(id);
    const doc = await cs.upload({ title: `Thông báo bàn giao ${it.propertyCode}`, category: 'HANDOVER', confidentiality: 'INTERNAL' }, `tbbg-${it.propertyCode}.pdf`,
      demoPdf(`Thong bao ban giao ${it.propertyCode}`));
    await cs.post(`/api/v1/hdo/items/${id}/notify`, { rowVersion: it.rowVersion, channel, sentAt: vn(addDays(date, -5), 15, 38), noticeDocumentId: doc.id });
  };
  for (const [id, date, channel] of HDO_DONE) {
    let it = await item(id);
    if (it.status === 'HANDED_OVER') { await handoverPayment(id, date); continue; }
    if (it.status === 'NOT_ELIGIBLE') it = await check(id, '2026-11-28');   // re-check once the infrastructure is accepted
    if (it.status === 'PENDING_ELIGIBILITY') it = await check(id, addDays(date, -7));
    if (it.status === 'ELIGIBLE') await book(id, date, channel);
    else if (it.status === 'SCHEDULED') await notify(id, date, channel);
    await at(date, 9, 35);
    if ((await item(id)).status === 'NOTIFIED') await bg.post(`/api/v1/hdo/items/${id}/start-inspection`, { rowVersion: (await item(id)).rowVersion });
    await at(date, 10, 50);
    if ((await item(id)).status === 'INSPECTING') await bg.post(`/api/v1/hdo/items/${id}/finish-inspection`, { rowVersion: (await item(id)).rowVersion,
      note: 'Đã cùng khách xác định mốc ranh giới, kích thước thửa và cao độ nền khớp bản vẽ; điểm đấu nối điện nước đã có.' });
    it = await item(id);
    if (!it.minutes?.some((m) => m.status === 'SIGNED')) {
      await at(date, 11, 20);
      const u = await pt.get(`/api/v1/prop/properties/${it.propertyId}`);
      const doc = await pt.upload({ title: `Biên bản bàn giao ${it.propertyCode}`, category: 'HANDOVER', confidentiality: 'INTERNAL' },
        `bbbg-${it.propertyCode}.pdf`, demoPdf(`Bien ban ban giao ${it.propertyCode}`));
      await pt.post(`/api/v1/hdo/items/${id}/minutes`, { rowVersion: it.rowVersion, handoverDate: date, handoverAreaM2: Number(u.landAreaM2 ?? u.netAreaM2 ?? 100),
        keysCount: 0, accessCardsCount: 0, customerOpinion: 'Đồng ý nhận bàn giao nền, không có ý kiến khác.', developerOpinion: 'Bàn giao đúng hiện trạng theo HĐMB.',
        developerSignerUserId: state.users.giamdoc, signedDocumentId: doc.id });
    }
    await at(date, 15, 30);
    if ((await item(id)).status === 'MINUTES_DRAFTING') await ceo.post(`/api/v1/hdo/items/${id}/complete`, { rowVersion: (await item(id)).rowVersion });
    await handoverPayment(id, date);
    log('handed over', id, date);
  }
  // still in progress: one notified for next week, one not eligible (overdue installment), one waiting for its check
  let nine = await item(9);
  if (nine.status === 'PENDING_ELIGIBILITY') { nine = await check(9, '2026-12-14'); }
  if (nine.status === 'ELIGIBLE') {
    await at('2026-12-16', 10, 15);
    await bg.post('/api/v1/hdo/items/9/schedule', { rowVersion: nine.rowVersion, appointmentAt: '2026-12-23T02:30:00Z', location: 'Văn phòng Ban quản lý dự án Biển Xanh – nhà điều hành khu B' });
    await at('2026-12-16', 15, 40);
    const doc = await cs.upload({ title: 'Thông báo bàn giao BXC-B1-04', category: 'HANDOVER', confidentiality: 'INTERNAL' }, 'tbbg-BXC-B1-04.pdf', demoPdf('Thong bao ban giao BXC-B1-04'));
    await cs.post('/api/v1/hdo/items/9/notify', { rowVersion: (await item(9)).rowVersion, channel: 'PORTAL', sentAt: vn('2026-12-16', 15, 38), noticeDocumentId: doc.id });
  }
  if ((await item(4)).status === 'PENDING_ELIGIBILITY') {
    await at('2026-12-10', 9, 20);
    const a = await bg.post('/api/v1/hdo/items/4/eligibility-checks', { manual: MANUAL });
    await at('2026-12-10', 14, 35);
    await pt.post(`/api/v1/hdo/eligibility-checks/${a.latestEligibilityCheckId}/confirm`, {});
  }
  state.realism.handover = { planId: plan.id, planNo: plan.planNo ?? plan.planCode, done: HDO_DONE.map((x) => x[0]), notified: 9, notEligible: 4, pending: 1 };
  save();
}

// The handover installment and the maintenance fee fall due on the handover date (collection module); the customer pays them at the handover.
async function handoverPayment(itemId, date) {
  const it = await (await as('banggiao')).get(`/api/v1/hdo/items/${itemId}`);
  const k = await as('ketoan2');
  const open = async () => (list(await k.get(`/api/v1/col/schedules?transactionId=${it.transactionId}`)).find((x) => x.isCurrent && x.status === 'ACTIVE')?.installments ?? [])
    .filter((i) => i.triggerType === 'ON_HANDOVER' && Number(i.outstanding) > 0);
  let rec = list(await k.get(`/api/v1/pay/receipts?transactionId=${it.transactionId}&pageSize=100`)).find((r) => r.receivedDate === date);
  if (!rec) {
    const due = await open();
    const amount = due.reduce((a, i) => a + Number(i.outstanding), 0);
    if (!amount) { log('no handover installment found for', itemId); return; }
    await at(date, 16, 10);
    rec = await k.post('/api/v1/pay/receipts', { transactionId: it.transactionId, payerCustomerId: it.customerId, receiptChannel: 'BANK_TRANSFER', receivedDate: date,
      amount, bankReference: `FT${date.replaceAll('-', '').slice(2)}${String(it.transactionId).padStart(4, '0')}77`, description: `Thanh toán đợt bàn giao và phí bảo trì ${it.propertyCode}` });
    await at(date, 17, 5);
    await (await as('cfo')).post(`/api/v1/pay/receipts/${rec.id}/confirm`, {});
  }
  // the automatic allocation covers the principal only; the accountant allocates the rest to the maintenance fee (kept for the owners' fund)
  const fee = (await open()).filter((i) => i.component === 'MAINTENANCE_FEE');
  if (fee.length) {
    await at(date, 17, 20);
    // money the rule put on a later principal installment as prepayment is moved to the fee the customer actually paid
    const handoverIds = new Set((list(await k.get(`/api/v1/col/schedules?transactionId=${it.transactionId}`)).find((x) => x.isCurrent)?.installments ?? [])
      .filter((i) => i.triggerType === 'ON_HANDOVER').map((i) => i.id));
    const full = await k.get(`/api/v1/pay/receipts/${rec.id}`);
    for (const a of full.allocations.filter((x) => x.method === 'RULE' && !x.reversed && !x.reversalOfId && !handoverIds.has(x.installmentId)))
      await tryDo(`reverse prepayment ${a.id}`, async () => (await as('pho.tgd')).post(`/api/v1/pay/allocations/${a.id}/reverse`, { reason: 'Khoản thu là phí bảo trì nộp tại buổi bàn giao, không phải trả trước đợt sau.' }));
    await tryDo(`allocate fee ${it.propertyCode}`, () => k.post(`/api/v1/pay/receipts/${rec.id}/allocations`, { lines: fee.map((i) => ({ installmentId: i.id, amount: Number(i.outstanding) })),
      note: 'Phân bổ phí bảo trì 2% thu tại buổi bàn giao.' }));
  }
}

// ---------------------------------------------------------------- 8. December contracts in every stage (contracts list, newest first)
// Recent deposits go into the sale-contract flow on their own business dates: drafted by pho.tgd → automatic checks → legal review (phapche)
// → approval (cfo, CEO) → signed scan recorded (phapche) → verified (pho.tgd); the signing installment is then paid and confirmed by a 2nd person.
const TPL = { APARTMENT: 1, TOWNHOUSE: 2, VILLA: 2, SHOPHOUSE: 2, LAND_PLOT: 3 };
const CONTRACTS = [   // transaction, target stage, draft date, legal review date, approval date, signed date
  [41, 'SIGNED', '2026-12-01', '2026-12-02', '2026-12-04', '2026-12-09'],
  [42, 'SIGNED', '2026-12-07', '2026-12-08', '2026-12-10', '2026-12-16'],
  [43, 'APPROVED', '2026-12-11', '2026-12-14', '2026-12-17', null],
  [110, 'PENDING_APPROVAL', '2026-12-14', '2026-12-17', null, null],
  [46, 'LEGAL_REVIEW', '2026-12-16', null, null, null],
  [113, 'DRAFT', '2026-12-18', null, null, null]];
const CONTRACTS_LATE = [   // after the agency deals (section 9), so the newest rows of the list are the ones still in progress
  [166, 'LEGAL_REVIEW', '2026-12-17', null, null, null],
  [114, 'DRAFT', '2026-12-19', null, null, null]];
async function contractsMix() {
  for (const row of CONTRACTS) await contractFlow(...row);
  log('contracts', JSON.stringify(state.realism.contracts));
}
async function contractFlow(txId, target, dDraft, dLegal, dApprove, dSigned) {
  state.realism.contracts ??= {};
  const pt = await as('pho.tgd');
  {
    const tx = await pt.get(`/api/v1/sal/transactions/${txId}`);
    const unit = tx.propertyCode ?? tx.property?.propertyCode ?? `GD${txId}`;
    let id = state.realism.contracts[txId] ?? tx.contractId;
    const get = () => pt.get(`/api/v1/ctr/contracts/${id}`);
    const ctr = async (user, path, body = {}) => { const s = await as(user); const c = await s.get(`/api/v1/ctr/contracts/${id}`); return s.post(`/api/v1/ctr/contracts/${id}/${path}`, { rowVersion: c.rowVersion, ...body }); };
    if (!id) {
      await at(dDraft, 9, 40);
      const cat = (await pt.get(`/api/v1/prop/properties/${tx.propertyId}`)).category ?? 'APARTMENT';
      const doc = await pt.upload({ title: `Dự thảo HĐMB ${unit}`, category: 'CONTRACT', confidentiality: 'LEGAL_CONFIDENTIAL' }, `hdmb-${unit}.pdf`, demoPdf(`Du thao HDMB ${unit}`));
      const c = await pt.post('/api/v1/ctr/contracts', { transactionId: txId, templateId: TPL[cat] ?? 1, documentId: doc.id, signerUserId: state.users.giamdoc,
        expectedSignDate: dSigned ?? '2026-12-28', changeNote: 'Lập từ báo giá đã chấp nhận và thỏa thuận đặt cọc' });
      id = c.id; state.realism.contracts[txId] = id; save();
    }
    let c = await get();
    if (target === 'DRAFT') return;
    if (c.status === 'DRAFT') { await at(dDraft, 14, 15); await ctr('pho.tgd', 'checks/run', { submitForReview: true }); c = await get(); }
    if (target === 'LEGAL_REVIEW' || !dLegal) return;
    if (c.status === 'LEGAL_REVIEW') { await at(dLegal, 10, 30); await ctr('phapche', 'legal-review', { decision: 'APPROVE', note: 'Điều khoản phù hợp mẫu HĐMB đã duyệt; hồ sơ pháp lý dự án và thông tin khách hàng đầy đủ.' }); c = await get(); }
    if (target === 'PENDING_APPROVAL' || !dApprove) return;
    if (c.status === 'PENDING_APPROVAL') { await at(dApprove, 9, 15); await approveAll(['cfo'], 'SALE_CONTRACT', 'Đồng ý, giá và tiến độ thanh toán đúng chính sách.', id);
      await at(dApprove, 15, 20); await approveAll(['giamdoc'], 'SALE_CONTRACT', 'Đồng ý ký hợp đồng.', id); c = await get(); }
    if (target === 'APPROVED' || !dSigned) return;
    if (c.status === 'APPROVED') {
      await at(dSigned, 10, 0);
      const ph = await as('phapche');
      const doc = await ph.upload({ title: `HĐMB đã ký ${unit}`, category: 'CONTRACT', confidentiality: 'LEGAL_CONFIDENTIAL' }, `hdmb-ky-${unit}.pdf`, demoPdf(`HDMB da ky ${unit}`));
      await ctr('phapche', 'record-signed', { signedDate: dSigned, signedDocumentId: doc.id });
      await at(dSigned, 16, 5); await ctr('pho.tgd', 'verify-signed', {});
    }
    // the signing installment is paid two days later (bank transfer), recorded by an accountant and confirmed by the CFO
    const k = await as('ketoan');
    const pay = addDays(dSigned, 2);
    if (!list(await k.get(`/api/v1/pay/receipts?transactionId=${txId}&pageSize=100`)).some((r) => r.receivedDate === pay)) {
      const sch = list(await k.get(`/api/v1/col/schedules?transactionId=${txId}`)).find((x) => x.isCurrent && x.status === 'ACTIVE');
      const due = (sch?.installments ?? []).filter((i) => i.triggerType === 'ON_SIGNING' && Number(i.outstanding) > 0);
      const amount = due.reduce((a, i) => a + Number(i.outstanding), 0);
      if (amount) {
        await at(pay, 10, 40);
        const r = await k.post('/api/v1/pay/receipts', { transactionId: txId, payerCustomerId: tx.primaryCustomerId, receiptChannel: 'BANK_TRANSFER', receivedDate: pay, amount,
          bankReference: `FT${pay.replaceAll('-', '').slice(2)}${String(txId).padStart(4, '0')}31`, description: `Thanh toán đợt 1 – ký HĐMB ${unit}` });
        await at(pay, 15, 10); await (await as('cfo')).post(`/api/v1/pay/receipts/${r.id}/confirm`, {});
      }
    }
  }
}

// ---------------------------------------------------------------- 9. Sao Việt Realty (dl.saoviet) sells its Ngọc Trai tower allocation in December
// Agency deals (sales channel AGENCY, partner SVR) run by the in-house reps who work with the agency: hold → quotation → accepted → deposit
// agreement → deposit received (accountant) and confirmed (CFO) → sale contract through legal review and approval → signed.
const AGENCY_DEALS = [   // unit, customer, seller, hold date, target, [contract dates]. The Ngọc Trai tower (NTS) sales gate only allows holds (no
  // deposit before the project's legal conditions for sale are met), so its deals stay holds; deposits and contracts are on Sông Hồng S1.
  ['SRR-S1-1201', 82, 'kd.giang', '2026-12-01', 'SIGNED', ['2026-12-05', '2026-12-07', '2026-12-08', '2026-12-11']],
  ['SRR-S1-1202', 81, 'kd.hieu', '2026-12-02', 'SIGNED', ['2026-12-07', '2026-12-09', '2026-12-10', '2026-12-14']],
  ['SRR-S1-1203', 73, 'kd.giang', '2026-12-04', 'SIGNED', ['2026-12-09', '2026-12-11', '2026-12-14', '2026-12-17']],
  ['SRR-S1-1204', 67, 'kd.hieu', '2026-12-09', 'DEPOSITED'],
  ['SRR-S1-1205', 51, 'kd.giang', '2026-12-12', 'DEPOSITED'],
  ['SRR-S1-1301', 61, 'kd.hieu', '2026-12-14', 'HOLD'],   // no payment plan fits the collection caps at this price yet – stays a hold
  ['SRR-S1-1206', 44, 'kd.hieu', '2026-12-15', 'DEPOSITED'],
  ['NTS-T1-0403', 82, 'kd.giang', '2026-12-01', 'HOLD'],
  ['NTS-T1-0601', 15, 'kd.giang', '2026-12-17', 'HOLD'],
  ['NTS-T1-0602', 36, 'kd.hieu', '2026-12-18', 'HOLD'],
  ['NTS-T1-0603', 8, 'kd.giang', '2026-12-19', 'HOLD']];
async function agencyDeals() {
  state.realism.agency ??= {};
  for (const [code, customerId, seller, d0, target, cd] of AGENCY_DEALS) {
    const s = await as(seller);
    let txId = state.realism.agency[code];
    if (!txId) {
      const prj = code.split('-')[0];
      const u = list(await s.get(`/api/v1/prop/properties?projectId=${state.projects?.[prj] ?? { SRR: 2, NTS: 5 }[prj]}&search=${code}&pageSize=5`)).find((x) => x.propertyCode === code);
      if (!u || u.statuses?.sales !== 'AVAILABLE' && u.salesStatus !== 'AVAILABLE') { log('agency unit not available', code); continue; }
      await at(d0, 10, 20);
      const h = await s.post('/api/v1/sal/holds', { propertyId: u.id, customerId, salesChannel: 'AGENCY', agencyPartnerId: state.agencies.SVR,
        note: 'Khách do đại lý Sao Việt Realty giới thiệu, đã xem căn hộ mẫu tại sàn.' });
      txId = h.transactionId; state.realism.agency[code] = txId; save();
    }
    let tx = await s.get(`/api/v1/sal/transactions/${txId}`);
    if (target === 'HOLD') continue;
    if (tx.status === 'HOLD') {
      await at(d0, 15, 30);
      let q = null;
      for (const plan of ['VAY', 'TC', 'TTN', 'TD']) {   // the first plan of the project whose schedule stays within the legal collection caps
        q = await s.post('/api/v1/sal/quotations', { propertyId: tx.propertyId, paymentPlanTemplateId: state.plans[`${code.split('-')[0]}/${plan}`], customerId, transactionId: txId,
          expectedSignDate: addDays(d0, 14) }).catch((e) => { if (e.code !== 'COL_CAP_EXCEEDED') throw e; return null; });
        if (q) break;
      }
      if (!q) throw new Error(`no payment plan within the caps for ${code}`);
      q = await s.get(`/api/v1/sal/quotations/${q.id}`);
      if (q.status === 'DRAFT') q = await s.post(`/api/v1/sal/quotations/${q.id}/issue`, { rowVersion: q.rowVersion });
      q = await s.get(`/api/v1/sal/quotations/${q.id}`);
      if (q.status === 'PENDING_APPROVAL') {
        await at(d0, 17, 10);
        await approveAll(['tp.kinhdoanh', 'giamdoc'], 'QUOTATION_DISCOUNT', 'Chiết khấu trong khung chính sách đại lý.', q.id);
        q = await s.get(`/api/v1/sal/quotations/${q.id}`);
        if (q.status !== 'ISSUED') q = await s.post(`/api/v1/sal/quotations/${q.id}/issue`, { rowVersion: q.rowVersion });
        q = await s.get(`/api/v1/sal/quotations/${q.id}`);
      }
      await at(addDays(d0, 1), 10, 5);
      await s.post(`/api/v1/sal/quotations/${q.id}/accept`, { rowVersion: q.rowVersion, acceptanceChannel: 'IN_PERSON' });
      const price = Number(q.netPriceExVat) + Number(q.vatAmount);
      await at(addDays(d0, 1), 14, 40);
      await s.post('/api/v1/sal/deposits', { transactionId: txId, amount: Math.floor((price * 0.1) / 1e6) * 1e6, dueDate: addDays(d0, 4), signContractBy: addDays(d0, 30),
        note: 'Thỏa thuận đặt cọc – khách của đại lý Sao Việt Realty' });
      tx = await s.get(`/api/v1/sal/transactions/${txId}`);
    }
    if (['BOOKED', 'DEPOSIT_PENDING', 'QUOTED'].includes(tx.status) || tx.status !== 'DEPOSITED' && tx.status !== 'CONTRACT_DRAFTING' && tx.status !== 'CONTRACT_SIGNED') {
      const k = await as('ketoan2');
      const dep = list(await k.get(`/api/v1/sal/deposits?transactionId=${txId}`)).find((x) => x.status === 'PENDING_PAYMENT');
      if (dep) {
        const pay = addDays(d0, 2);
        await at(pay, 11, 15);
        const r = await k.post('/api/v1/pay/receipts', { transactionId: txId, payerCustomerId: customerId, receiptChannel: 'BANK_TRANSFER', receivedDate: pay, amount: Number(dep.amount),
          bankReference: `FT${pay.replaceAll('-', '').slice(2)}${String(txId).padStart(4, '0')}52`, description: `Tiền đặt cọc ${code}` });
        await at(pay, 16, 20);
        await (await as('cfo')).post(`/api/v1/pay/receipts/${r.id}/confirm`, {});
      }
    }
    if (target === 'SIGNED') await contractFlow(txId, 'SIGNED', ...cd);
  }
  log('agency deals', JSON.stringify(state.realism.agency));
}

// ---------------------------------------------------------------- 10. the showcase lead 126 (qualified, kd.an): notes from the visit and the next steps
async function lead126() {
  const s = await as('kd.an');
  const l = await leadGet(s, 126);
  if (l.activities.some((a) => a.subject === 'Ghi chú nhu cầu sau buổi xem dự án')) return;
  await act(s, { leadId: 126 }, 'NOTE', 'Ghi chú nhu cầu sau buổi xem dự án',
    'Gia đình ba thế hệ, cần biệt thự 4 phòng ngủ có sân vườn, hướng vịnh. Ngân sách 22–25 tỷ, vay 50% qua Vietcombank (đã có hồ sơ thu nhập). Thích dãy DHB gần bến du thuyền, quan tâm tiến độ bàn giao quý III/2027.');
  await act(s, { leadId: 126 }, 'EMAIL', 'Gửi chính sách bán hàng tháng 12', 'Gửi chính sách chiết khấu thanh toán nhanh, hỗ trợ lãi suất 0% 18 tháng và dự thảo HĐMB biệt thự để khách xem trước.', { outcome: 'GUI_BAO_GIA' });
  await act(s, { leadId: 126 }, 'CALL', 'Gọi xác nhận lịch hẹn ký phiếu giữ chỗ', 'Nhắc khách mang CCCD; xác nhận người đồng sở hữu (vợ) cùng đến.', { done: false, inHours: 26 });
  await act(s, { leadId: 126 }, 'TASK', 'Xin duyệt chiết khấu 1,5% thanh toán nhanh', 'Trình trưởng phòng kinh doanh trước buổi hẹn; đính kèm bảng tính dòng tiền của khách.', { done: false, inHours: 40 });
  await act(s, { leadId: 126 }, 'TASK', 'Chuẩn bị hồ sơ vay cùng ngân hàng', 'Danh mục: CCCD hai vợ chồng, đăng ký kết hôn, sao kê lương 6 tháng; hẹn chuyên viên Vietcombank.', { done: false, inHours: 90 });
  await act(s, { leadId: 126 }, 'SITE_VISIT', 'Đưa khách xem biệt thự mẫu dãy DHB', 'Xem căn DHB-07 và DHB-09 lúc 9h sáng Chủ nhật để so sánh view vịnh và lối ra bến du thuyền.', { done: false, inHours: 160 });
  log('lead 126 enriched');
}

export async function run() {
  if (process.env.LB_REALISM_ROUND === '2') { await round2(); return; }
  await portalDeposit();
  await backlog();
  await duplicates();
  await freshLeads();
  await richCustomers();
  await freshLeads(FRESH2, 'fresh2', 740);
  await showcaseLead();
  log('realism', JSON.stringify(state.realism));
  save();
}
export async function round2() {
  state.realism ??= {};
  await handoverProgress();
  await contractsMix();
  await agencyDeals();
  for (const row of CONTRACTS_LATE) await contractFlow(...row);
  await lead126();
  save();
}
if (process.argv[1]?.endsWith('phase-10-realism.mjs')) await run();
