// Phase 6 (runs before sales) – agency partners, distribution contracts with commission terms, inventory allocation, commission policy (guide 11).
import { as, state, save, tryDo, log, day, demoPdf, approveAll, at } from './lib.mjs';

const list = (r) => r?.items ?? r ?? [];
export const AGENCIES = [
  ['PGL', 'Công ty CP Địa ốc Phú Gia Land (mẫu)', '0319991101', 'Nguyễn Phú Gia', ['SRR', 'SDG'], 1.8],
  ['SVR', 'Công ty TNHH Bất động sản Sao Việt Realty (mẫu)', '0319991102', 'Trần Minh Việt', ['SRR', 'NTS'], 2.0],
  ['KNH', 'Công ty CP Dịch vụ Nhà đất Kim Ngân (mẫu)', '0319991103', 'Lê Kim Ngân', ['SDG', 'BXC'], 1.5],
  ['ACR', 'Công ty TNHH An Cư Realty (mẫu)', '0319991104', 'Phạm An Cư', ['HLV'], 2.5],
  ['HDG', 'Công ty CP Bất động sản Hải Đăng (mẫu)', '0319991105', 'Võ Hải Đăng', ['HLV', 'BXC'], 2.2],
  ['TPL', 'Công ty TNHH Đầu tư Trường Phát Land (mẫu)', '0319991106', 'Đỗ Trường Phát', ['SRR'], 1.7],
  ['VLC', 'Sàn giao dịch Bất động sản Vạn Lộc (mẫu)', '0319991107', 'Hoàng Vạn Lộc', ['SDG', 'APE'], 1.6],
];

export async function run() {
  await at(day(-275), 9);
  const maker = await as('pho.tgd');
  const ceo = await as('giamdoc');
  state.agencies ??= {}; state.agencyContracts ??= {};
  const parts = list(await maker.get('/api/v1/agy/partners?pageSize=100'));
  for (const [i, [code, name, tax, rep]] of AGENCIES.entries()) {
    let p = parts.find((x) => x.partnerCode === code);
    if (!p) p = await maker.post('/api/v1/agy/partners', { partnerCode: code, partnerName: name, taxCode: tax, address: `${20 + i * 11} đường Nguyễn Văn Linh, TP. Hồ Chí Minh`,
      representative: rep, contactPhone: `0909${String(100 + i * 37).padStart(3, '0')}0${String(10 + i).padStart(2, '0')}`, contactEmail: `lienhe.${code.toLowerCase()}@example.com` });
    const cur = await ceo.get(`/api/v1/agy/partners/${p.id}`);
    if (cur.status === 'DRAFT' && code !== 'VLC') await tryDo(`activate ${code}`, () => ceo.post(`/api/v1/agy/partners/${p.id}/activate`, { rowVersion: cur.rowVersion }));
    state.agencies[code] = p.id;
  }
  save();
  // distribution contracts
  const ctrs = list(await maker.get('/api/v1/agy/contracts?pageSize=100'));
  for (const [code, , , , projects, pct] of AGENCIES) {
    if (code === 'VLC') continue;
    for (const prj of projects) {
      const key = `${code}/${prj}`;
      let c = ctrs.find((x) => x.partnerId === state.agencies[code] && x.projectId === state.projects[prj]);
      if (!c) {
        const doc = await tryDo('agency contract scan', () => maker.upload({ title: `HĐ phân phối ${code} – ${prj}`, category: 'CONTRACT', confidentiality: 'INTERNAL' }, `hdpp-${code}-${prj}.pdf`, demoPdf(`HD phan phoi ${code} ${prj}`)));
        c = await tryDo(`agency contract ${key}`, () => maker.post('/api/v1/agy/contracts', { partnerId: state.agencies[code], projectId: state.projects[prj], validFrom: day(-274), validTo: day(450),
          signedDocumentId: doc?.id ?? null, commissionTerms: { basis: 'NET_EX_VAT', ratePct: pct, paymentCondition: 'Chi 50% khi khách nộp đủ cọc, 50% khi ký HĐMB', contractClause: 'Điều 5 – Phí dịch vụ môi giới' },
          maxActiveHolds: 20, note: 'Hợp đồng phân phối mẫu' }));
        if (!c) continue;
        const cur = await maker.get(`/api/v1/agy/contracts/${c.id}`);
        await tryDo('submit agency contract', () => maker.post(`/api/v1/agy/contracts/${c.id}/submit`, { rowVersion: cur.rowVersion }));
      }
      state.agencyContracts[key] = c.id;
    }
  }
  save();
  log('agency contracts approved:', await approveAll(['giamdoc', 'cfo'], 'AGENCY_CONTRACT', 'Điều khoản phí môi giới phù hợp, đồng ý.'));
  // allocation of inventory (subdivision baskets)
  const alloc = { 'PGL/SRR': 'S2', 'SVR/SRR': 'S1', 'TPL/SRR': 'S2', 'PGL/SDG': 'HS', 'KNH/SDG': 'NL', 'KNH/BXC': 'B2', 'ACR/HLV': 'DHB', 'HDG/HLV': 'BDT', 'HDG/BXC': 'B1', 'SVR/NTS': 'T1' };
  for (const [key, sub] of Object.entries(alloc)) {
    const id = state.agencyContracts[key]; if (!id) continue;
    const c = await maker.get(`/api/v1/agy/contracts/${id}`);
    if ((c.allocations ?? []).length) continue;
    await tryDo(`allocate ${key}`, () => maker.post(`/api/v1/agy/contracts/${id}/allocations`, { subdivisionId: state.subs[`${key.split('/')[1]}/${sub}`], isExclusive: false, validFrom: day(-274), validTo: day(450) }));
  }
  // commission policy (tenant LE dev): 1.5–2.5 % of net price ex VAT, tiers, two stages
  const pols = list(await maker.get('/api/v1/agy/commission/policies'));
  if (!pols.some((p) => p.policyCode === 'HH-2026')) {
    const p = await tryDo('commission policy', () => maker.post('/api/v1/agy/commission/policies', { legalEntityId: state.le.dev, policyCode: 'HH-2026', policyName: 'Chính sách hoa hồng đại lý 2026',
      effectiveFrom: day(-274), effectiveTo: null, priority: 10, scope: { projectIds: ['SRR', 'SDG', 'HLV', 'BXC', 'NTS'].map((x) => state.projects[x]) },
      rules: { base: 'NET_PRICE_EX_VAT', components: [{ type: 'TIERED', measure: 'UNITS', mode: 'WHOLE', tiers: [{ from: 0, pct: 1.5 }, { from: 3, pct: 2 }, { from: 6, pct: 2.5 }] },
        { type: 'BONUS', measure: 'UNITS', threshold: 5, amount: 50000000 }], period: { countOn: 'CONTRACT_SIGNED', kind: 'QUARTER' }, caps: { perTransaction: 300000000 }, rounding: { mode: 'DOWN', unit: 1000 } },
      stages: [{ trigger: 'DEPOSIT_PAID', pct: 50 }, { trigger: 'CONTRACT_SIGNED', pct: 50 }], clawbackMode: 'REVERSE_UNEARNED', description: 'Bậc theo số căn bán trong quý; thưởng khi đạt 5 căn.' }));
    if (p) { const cur = await maker.get(`/api/v1/agy/commission/policies/${p.id}`); await tryDo('submit commission policy', () => maker.post(`/api/v1/agy/commission/policies/${p.id}/submit`, { rowVersion: cur.rowVersion })); }
  }
  log('commission policies approved:', await approveAll(['giamdoc', 'cfo'], 'AGENCY_COMMISSION_POLICY', 'Đồng ý ban hành.'));
  save();
}
