// Phase 4 – CRM: catalogues, marketing campaigns with costs, 110 leads across sources / stages, 75+ customers with consents, activities (guides 08, 09, 24).
import { as, state, save, tryDo, log, day, person, pick, int, rnd } from './lib.mjs';

const list = (r) => r?.items ?? r ?? [];
export const SALES = ['kd.an', 'kd.binh', 'kd.chi', 'kd.dung', 'kd.giang', 'kd.hieu'];
const CATALOGUE = {
  CRM_CUSTOMER_SEGMENT: [['VIP', 'Khách hàng VIP'], ['NHA_DAU_TU', 'Nhà đầu tư'], ['O_THUC', 'Mua để ở'], ['DOANH_NGHIEP', 'Doanh nghiệp'], ['KIEU_BAO', 'Việt kiều / nước ngoài']],
  CRM_CUSTOMER_TAG: [['QUAN_TAM_CAO', 'Quan tâm cao', '#16A34A'], ['CAN_VAY', 'Cần vay ngân hàng', '#2563EB'], ['DA_XEM_NHA_MAU', 'Đã xem nhà mẫu', '#D4AF6B'], ['GIOI_THIEU', 'Khách giới thiệu', '#9333EA'], ['NHAY_CAM_GIA', 'Nhạy cảm về giá', '#DC2626']],
  CRM_ACTIVITY_OUTCOME: [['QUAN_TAM', 'Khách quan tâm'], ['HEN_XEM_NHA', 'Hẹn xem nhà mẫu'], ['CAN_SUY_NGHI', 'Cần thêm thời gian'], ['KHONG_NGHE', 'Không nghe máy'], ['GUI_BAO_GIA', 'Đã gửi báo giá']],
  CRM_LEAD_TAG: [['HOT', 'Nóng', '#DC2626'], ['WARM', 'Ấm', '#F59E0B'], ['COLD', 'Lạnh', '#64748B']],
};
const CAMPAIGNS = [
  ['MKT-SDG-FB', 'SDG', 'Facebook Ads – Sông Đà Garden mở bán', 'FACEBOOK', -260, -20, 850e6, 'ENDED'],
  ['MKT-SDG-EV', 'SDG', 'Sự kiện mở bán Phân khu Hoa Sen', 'EVENT', -230, -225, 1.2e9, 'ENDED'],
  ['MKT-SRR-GG', 'SRR', 'Google Search – Riverside Residences', 'GOOGLE', -240, 60, 1.1e9, 'ACTIVE'],
  ['MKT-SRR-TT', 'SRR', 'TikTok – căn hộ view sông', 'TIKTOK', -120, 45, 600e6, 'ACTIVE'],
  ['MKT-SRR-ZL', 'SRR', 'Zalo OA – chăm sóc khách quan tâm S2', 'ZALO', -90, 90, 250e6, 'ACTIVE'],
  ['MKT-HLV-EV', 'HLV', 'Roadshow Hà Nội – Hạ Long Bay Villas', 'EVENT', -180, -170, 900e6, 'ENDED'],
  ['MKT-HLV-WB', 'HLV', 'Landing page & SEO – Bay Villas', 'WEBSITE', -200, 120, 300e6, 'ACTIVE'],
  ['MKT-BXC-RF', 'BXC', 'Chương trình khách giới thiệu khách', 'REFERRAL', -270, 30, 400e6, 'ACTIVE'],
  ['MKT-NTS-FB', 'NTS', 'Facebook Ads – Sunrise Tower ra mắt', 'FACEBOOK', -60, 60, 700e6, 'ACTIVE'],
  ['MKT-APE-PR', 'APE', 'Teaser An Phú Eco Town', 'WEBSITE', -20, 100, 350e6, 'DRAFT'],
];
const VENDORS = { FACEBOOK: 'Meta Platforms (hoá đơn quảng cáo)', GOOGLE: 'Google Asia Pacific', TIKTOK: 'TikTok Pte. Ltd.', EVENT: 'Công ty Sự kiện Ánh Dương (mẫu)',
  ZALO: 'Zalo OA (VNG)', WEBSITE: 'Agency Digital Sao Mai (mẫu)', REFERRAL: 'Chi thưởng giới thiệu' };

export async function run() {
  const admin = await as('admin', null);
  for (const [type, items] of Object.entries(CATALOGUE)) {
    const have = list(await admin.get(`/api/v1/core/catalogues/${type}/items?includeInactive=true`));
    for (const [i, [code, label, color]] of items.entries())
      if (!have.some((x) => x.code === code)) await tryDo(`cat ${type}/${code}`, () => admin.post(`/api/v1/core/catalogues/${type}/items`, { code, label, sortOrder: (i + 1) * 10, colorHex: color ?? null }));
  }

  // ---- campaigns
  const mkt = await as('marketing');
  state.campaigns ??= {};
  const have = list(await mkt.get('/api/v1/mkt/campaigns?pageSize=100'));
  for (const [code, prj, name, channel, s, e, budget, status] of CAMPAIGNS) {
    let c = have.find((x) => x.campaignCode === code);
    if (!c) {
      c = await tryDo(`campaign ${code}`, () => mkt.post('/api/v1/mkt/campaigns', { legalEntityId: state.le.dev, projectId: state.projects[prj], campaignCode: code, campaignName: name, channel,
        utmCampaign: code.toLowerCase(), startDate: day(s), endDate: day(Math.max(e, 5)), plannedBudget: budget, ownerUserId: state.users.marketing, note: 'Chiến dịch mẫu' }));
      if (!c) continue;
    }
    let cur = await mkt.get(`/api/v1/mkt/campaigns/${c.id}`);
    if (status !== 'DRAFT' && cur.status === 'DRAFT') {
      if (cur.endDate < day(0)) cur = await mkt.put(`/api/v1/mkt/campaigns/${c.id}`, { legalEntityId: state.le.dev, projectId: state.projects[prj], campaignCode: code, campaignName: name, channel,
        utmCampaign: code.toLowerCase(), startDate: day(s), endDate: day(5), plannedBudget: budget, ownerUserId: state.users.marketing, note: 'Chiến dịch mẫu', rowVersion: cur.rowVersion });
      cur = await tryDo('activate', () => mkt.post(`/api/v1/mkt/campaigns/${c.id}/activate`, { rowVersion: cur.rowVersion })) ?? cur;
      const months = Math.max(1, Math.round((Math.min(e, 0) - s) / 30));
      for (let m = 0; m < months; m++) {
        const d = s + m * 30 + 5; if (d > -1) break;
        await tryDo('cost', () => mkt.post(`/api/v1/mkt/campaigns/${c.id}/costs`, { costDate: day(d), amount: Math.round((budget / Math.max(months, 1)) * (0.75 + rnd() * 0.3) / 1e5) * 1e5,
          description: `Chi phí ${channel === 'EVENT' ? 'tổ chức sự kiện' : 'quảng cáo'} tháng ${new Date(day(d)).getUTCMonth() + 1}`, vendorName: VENDORS[channel] }));
      }
    }
    if (status === 'ENDED' && cur.status === 'ACTIVE') {
      const c2 = await mkt.get(`/api/v1/mkt/campaigns/${c.id}`);
      await tryDo('end', () => mkt.post(`/api/v1/mkt/campaigns/${c.id}/end`, { rowVersion: c2.rowVersion, reason: 'Kết thúc theo kế hoạch' }));
    }
    state.campaigns[code] = c.id;
  }
  save();

  // ---- customers created directly by sales staff (walk-in, referrals) – 48
  state.customers ??= {};
  for (let i = 0; i < 48; i++) await ensureCustomer(i, SALES[i % 6]);
  // ---- leads – 110
  await leads();
  await duplicates();
  save();
  log(`customers: ${Object.keys(state.customers).length}, leads: ${Object.keys(state.leads).length}`);
}

export function customerBody(i, extra = {}) {
  const p = person(i);
  const org = i % 23 === 7;
  const foreign = i % 29 === 11;
  return {
    legalEntityId: state.le.dev, customerType: org ? 'ORGANIZATION' : 'INDIVIDUAL',
    fullName: org ? `Công ty TNHH Đầu tư ${['Phúc Thịnh', 'Hưng Long', 'An Khang', 'Bảo Tín'][i % 4]} (mẫu)` : foreign ? `${['David', 'Anna', 'Kenji', 'Min-jun'][i % 4]} ${p.fullName.split(' ').pop()} Tran` : p.fullName,
    dateOfBirth: org ? null : p.dob, gender: org ? null : p.gender === 'FEMALE' ? 'F' : 'M', nationalityCode: foreign ? pick(['US', 'AU', 'JP', 'KR']) : 'VN', isForeigner: foreign,
    taxCode: org ? `03${String(10000000 + i * 7177).slice(-8)}` : null,
    segmentCode: org ? 'DOANH_NGHIEP' : foreign ? 'KIEU_BAO' : pick(['VIP', 'NHA_DAU_TU', 'O_THUC', 'O_THUC', 'NHA_DAU_TU']),
    sourceChannel: pick(['WALK_IN', 'REFERRAL', 'HOTLINE', 'EVENT', 'FACEBOOK', 'WEBSITE', 'ZALO']),
    identities: [{ idType: org ? 'BUSINESS_REG' : foreign ? 'PASSPORT' : 'CCCD', idNumber: org ? `03${String(10000000 + i * 7177).slice(-8)}` : foreign ? `P${String(1000000 + i * 913).slice(-7)}` : p.idNo,
      issuedDate: day(-2000 + i * 13), issuedPlace: org ? 'Sở KH&ĐT (mẫu)' : foreign ? 'Cơ quan cấp hộ chiếu (mẫu)' : 'Cục Cảnh sát QLHC về TTXH', isPrimary: true }],
    contactPoints: [{ channel: 'PHONE', value: p.phone, isPrimary: true }, { channel: 'EMAIL', value: p.email, isPrimary: true },
      { channel: 'ADDRESS', value: `${10 + (i * 7) % 180} đường ${['Nguyễn Huệ', 'Lê Lợi', 'Trần Hưng Đạo', 'Hai Bà Trưng', 'Lý Thường Kiệt', 'Phan Chu Trinh'][i % 6]}, ${['TP. Hồ Chí Minh', 'Hà Nội', 'Đà Nẵng', 'Hải Phòng', 'Quảng Ninh', 'Khánh Hoà'][i % 6]}`, addressType: 'CONTACT', isPrimary: true }],
    consents: [{ purposeCode: 'SALES_CONTACT', policyVersion: '2026.1', granted: true, channel: pick(['WEB_FORM', 'PAPER', 'CALL_RECORDED']) },
      { purposeCode: 'PAYMENT_NOTICE', policyVersion: '2026.1', granted: true, channel: 'PAPER' },
      { purposeCode: 'SERVICE_AUTOMATION', policyVersion: '2026.1', granted: true, channel: 'PAPER' },
      ...(i % 3 ? [{ purposeCode: 'MARKETING', policyVersion: '2026.1', granted: true, channel: 'WEB_FORM' }] : [])],
    confirmNotDuplicate: true, ...extra,
  };
}

async function ensureCustomer(i, seller) {
  if (state.customers[i]) return state.customers[i];
  const s = await as(seller);
  const r = await tryDo(`customer ${i}`, () => s.post('/api/v1/crm/customers', customerBody(i)));
  if (r) {
    state.customers[i] = { id: r.id, seller };
    const tags = ['QUAN_TAM_CAO', 'CAN_VAY', 'DA_XEM_NHA_MAU', 'GIOI_THIEU', 'NHAY_CAM_GIA'];
    for (const t of [tags[i % 5], ...(i % 3 === 0 ? [tags[(i + 2) % 5]] : [])]) await tryDo('tag', () => s.post(`/api/v1/crm/customers/${r.id}/tags`, { tagCode: t }));
    await tryDo('activity', () => s.post('/api/v1/crm/activities', { customerId: r.id, activityType: pick(['CALL', 'MEETING', 'SITE_VISIT']), subject: pick(['Tư vấn chính sách bán hàng', 'Dẫn khách xem nhà mẫu', 'Gửi báo giá và lịch thanh toán', 'Trao đổi phương án vay ngân hàng']),
      content: 'Khách quan tâm, hẹn trao đổi thêm.', dueAt: new Date(Date.now() - int(1, 40) * 86400000).toISOString(), done: true, outcomeCode: pick(['QUAN_TAM', 'HEN_XEM_NHA', 'GUI_BAO_GIA']) }));
    if (i % 4 === 0) await tryDo('activity2', () => s.post('/api/v1/crm/activities', { customerId: r.id, activityType: 'TASK', subject: 'Gọi lại nhắc lịch ký hợp đồng',
      dueAt: new Date(Date.now() + int(1, 10) * 86400000).toISOString(), done: false }));
  }
  save();
  return state.customers[i];
}

const LEAD_PROJECTS = ['SRR', 'SRR', 'SRR', 'SDG', 'SDG', 'HLV', 'BXC', 'NTS', 'NTS', 'APE'];
async function leads() {
  state.leads ??= {};
  const mkt = await as('marketing');
  const tp = await as('tp.kinhdoanh');
  const campaignsBy = {};
  for (const [code, prj, , ch, , , , status] of CAMPAIGNS) if (status !== 'DRAFT') (campaignsBy[prj] ??= []).push([code, ch]);
  for (let i = 0; i < 110; i++) {
    const key = `L${i}`;
    if (state.leads[key]) continue;
    const prj = LEAD_PROJECTS[i % LEAD_PROJECTS.length];
    const camp = campaignsBy[prj]?.[i % (campaignsBy[prj]?.length || 1)];
    const p = person(500 + i);
    const source = camp && i % 4 ? camp[1] : pick(['HOTLINE', 'WALK_IN', 'REFERRAL', 'WEBSITE', 'ZALO']);
    const l = await tryDo(`lead ${i}`, () => mkt.post('/api/v1/crm/leads', { legalEntityId: state.le.dev, projectId: state.projects[prj], fullName: p.fullName, phone: p.phone, email: i % 3 ? p.email : null,
      sourceChannel: source, campaignId: camp && i % 4 ? state.campaigns[camp[0]] : null,
      interest: { productType: { SRR: 'Căn hộ 2–3 phòng ngủ', SDG: 'Đất nền / nhà phố', HLV: 'Biệt thự nghỉ dưỡng', BXC: 'Đất nền ven biển', NTS: 'Condotel', APE: 'Nhà phố' }[prj], budgetBillion: int(3, 25) },
      utm: camp ? { source: source.toLowerCase(), campaign: camp[0].toLowerCase() } : null, note: pick(['Khách để lại thông tin trên landing page', 'Gọi tổng đài hỏi giá', 'Khách đến nhà mẫu cuối tuần', 'Được khách cũ giới thiệu', null]), allowDuplicate: true }));
    if (!l) continue;
    state.leads[key] = { id: l.id, project: prj, stage: 'NEW' };
    const seller = SALES[i % 6];
    const stage = i < 18 ? 'NEW' : i < 42 ? 'CONTACTING' : i < 60 ? 'QUALIFIED' : i < 92 ? 'CONVERTED' : i < 104 ? 'LOST' : 'UNQUALIFIED';
    let cur = await tp.get(`/api/v1/crm/leads/${l.id}`);
    if (i % 9 !== 0) cur = await tryDo('assign', () => tp.post(`/api/v1/crm/leads/${l.id}/assign`, { assignedUserId: state.users[seller], rowVersion: cur.rowVersion })) ?? cur;
    if (stage === 'NEW') { save(); continue; }
    const s = await as(seller);
    await tryDo('first contact', () => s.post('/api/v1/crm/activities', { leadId: l.id, activityType: pick(['CALL', 'ZALO', 'CALL']), subject: 'Liên hệ lần đầu',
      content: 'Giới thiệu dự án, gửi brochure và bảng giá tham khảo.', dueAt: new Date(Date.now() - int(2, 100) * 3600000).toISOString(), done: true, outcomeCode: pick(['QUAN_TAM', 'CAN_SUY_NGHI', 'HEN_XEM_NHA']) }));
    state.leads[key].stage = 'CONTACTING';
    if (stage === 'CONTACTING') { save(); continue; }
    cur = await s.get(`/api/v1/crm/leads/${l.id}`);
    if (stage === 'LOST') { await tryDo('lost', () => s.post(`/api/v1/crm/leads/${l.id}/close-lost`, { lostReasonCode: pick(['PRICE', 'LOCATION']), note: 'Khách chọn dự án khác', rowVersion: cur.rowVersion })); state.leads[key].stage = 'LOST'; save(); continue; }
    if (stage === 'UNQUALIFIED') { await tryDo('unq', () => s.post(`/api/v1/crm/leads/${l.id}/status`, { status: 'UNQUALIFIED', unqualifiedReasonCode: pick(['NO_BUDGET', 'NO_NEED', 'WRONG_NUMBER']), rowVersion: cur.rowVersion })); state.leads[key].stage = 'UNQUALIFIED'; save(); continue; }
    await tryDo('site visit', () => s.post('/api/v1/crm/activities', { leadId: l.id, activityType: 'SITE_VISIT', subject: 'Tham quan nhà mẫu / dự án', content: 'Khách đi cùng gia đình, quan tâm căn góc.',
      dueAt: new Date(Date.now() - int(1, 30) * 3600000).toISOString(), done: true, outcomeCode: 'QUAN_TAM' }));
    cur = await s.get(`/api/v1/crm/leads/${l.id}`);
    cur = await tryDo('qualify', () => s.post(`/api/v1/crm/leads/${l.id}/status`, { status: 'QUALIFIED', reason: 'Đủ tài chính, nhu cầu rõ', rowVersion: cur.rowVersion })) ?? cur;
    state.leads[key].stage = 'QUALIFIED';
    if (stage === 'CONVERTED') {
      cur = await s.get(`/api/v1/crm/leads/${l.id}`);
      const ci = 100 + i;
      const r = await tryDo('convert', () => s.post(`/api/v1/crm/leads/${l.id}/convert`, { customer: customerBody(ci, { fullName: p.fullName, contactPoints: undefined, sourceChannel: source }), createOpportunity: true,
        expectedValue: int(3, 20) * 1e9, expectedCloseDate: day(int(10, 90)), rowVersion: cur.rowVersion }));
      if (r) { state.leads[key].stage = 'CONVERTED'; state.customers[ci] = { id: r.customerId ?? r.customer?.id ?? r.id, seller, fromLead: l.id, opportunityId: r.opportunityId ?? null, project: prj }; }
    } else if (i % 2) {
      await tryDo('task', () => s.post('/api/v1/crm/activities', { leadId: l.id, activityType: 'MEETING', subject: 'Hẹn gặp ký phiếu giữ chỗ', dueAt: new Date(Date.now() + int(1, 7) * 86400000).toISOString(), done: false }));
    }
    save();
  }
}

/** A second web-form / hotline entry for some still-open leads (same phone, spelling varies) – created with allowDuplicate, which is how
 *  LandBase records the pair in crm.DuplicateCandidate for the "Nghi trùng" review screen. */
export async function duplicates() {
  state.dupLeads ??= {};
  const mkt = await as('marketing');
  const VARIANT = (n) => n.replace('Thị ', '').replace(/^(\S+) (\S+) (\S+)$/, '$1 $3');
  for (const i of [0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14]) {
    const key = `D${i}`;
    if (state.dupLeads[key] || !state.leads?.[`L${i}`]) continue;
    const prj = LEAD_PROJECTS[i % LEAD_PROJECTS.length];
    const p = person(500 + i);
    const l = await tryDo(`dup lead ${i}`, () => mkt.post('/api/v1/crm/leads', { legalEntityId: state.le.dev, projectId: state.projects[prj], fullName: i % 3 ? VARIANT(p.fullName) : p.fullName,
      phone: p.phone, email: null, sourceChannel: pick(['HOTLINE', 'WEBSITE', 'ZALO', 'FACEBOOK']), note: 'Khách để lại số lần hai qua kênh khác', allowDuplicate: true }));
    if (l) { state.dupLeads[key] = l.id; save(); }
  }
}
