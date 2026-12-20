// Phase 2 – projects, structure, property types, units, land parcels, legal documents, sales gates (guides 04, 05, 06, 07).
import { as, state, save, tryDo, log, day, demoPdf, int, pick, rnd, approveAll } from './lib.mjs';

export const PROJECTS = [
  { code: 'SDG', name: 'Khu đô thị Sông Đà Garden', short: 'Sông Đà Garden', type: 'LANDED_HOUSING', province: '25', address: 'Đại lộ Hùng Vương, tỉnh Phú Thọ',
    land: 486000, gfa: 0, start: -900, handover: 240, status: 'SELLING', director: 'duan',
    desc: 'Khu đô thị sinh thái ven sông gồm đất nền, nhà phố liền kề và biệt thự đồi thông (dự án mẫu).',
    phases: [['GD1', 'Giai đoạn 1 – Hoa Sen & Ngọc Lan', -900, 120, 'ACTIVE'], ['GD2', 'Giai đoạn 2 – Đồi Thông', -300, 420, 'ACTIVE']],
    subs: [['HS', 'Phân khu Hoa Sen', 'ZONE', 'GD1', 'DN', 40], ['NL', 'Phân khu Ngọc Lan', 'ZONE', 'GD1', 'NP', 30], ['DT', 'Phân khu Đồi Thông', 'ZONE', 'GD2', 'BT', 16]] },
  { code: 'SRR', name: 'Saigon Riverside Residences', short: 'Riverside Residences', type: 'RESIDENTIAL_APARTMENT', province: '79', address: 'Đường ven sông Sài Gòn, TP. Hồ Chí Minh',
    land: 28600, gfa: 214000, start: -760, handover: 330, status: 'SELLING', director: 'duan',
    desc: 'Tổ hợp căn hộ cao tầng ven sông, khối đế thương mại shophouse (dự án mẫu).',
    phases: [['P1', 'Giai đoạn 1 – Tháp S1', -760, 200, 'ACTIVE'], ['P2', 'Giai đoạn 2 – Tháp S2', -400, 520, 'ACTIVE']],
    subs: [['S1', 'Tháp S1 – River View', 'TOWER', 'P1', 'CH', 72, 14], ['S2', 'Tháp S2 – City View', 'TOWER', 'P2', 'CH', 50, 12], ['PD', 'Khối đế thương mại', 'BLOCK', 'P1', 'SH', 8, 2]] },
  { code: 'HLV', name: 'Hạ Long Bay Villas', short: 'Bay Villas', type: 'RESORT', province: '22', address: 'Khu du lịch Bãi Cháy, tỉnh Quảng Ninh',
    land: 152000, gfa: 0, start: -620, handover: 150, status: 'SELLING', director: 'duan',
    desc: 'Quần thể biệt thự nghỉ dưỡng hướng vịnh và dãy shophouse bến du thuyền (dự án mẫu).',
    phases: [['GD1', 'Giai đoạn 1', -620, 150, 'ACTIVE']],
    subs: [['DHB', 'Đồi Hướng Biển', 'ZONE', 'GD1', 'BT', 24], ['BDT', 'Bến Du Thuyền', 'STREET', 'GD1', 'SH', 12]] },
  { code: 'BXC', name: 'Biển Xanh Coastal City', short: 'Coastal City', type: 'LAND_PLOTS', province: '48', address: 'Trục ven biển Liên Chiểu, TP. Đà Nẵng',
    land: 214000, gfa: 0, start: -1100, handover: -60, status: 'HANDING_OVER', director: 'duan',
    desc: 'Khu đất nền ven biển đã hoàn thiện hạ tầng, đang bàn giao nền (dự án mẫu).',
    phases: [['GD1', 'Giai đoạn 1', -1100, -60, 'COMPLETED']],
    subs: [['B1', 'Block B1', 'BLOCK', 'GD1', 'DN', 24], ['B2', 'Block B2', 'BLOCK', 'GD1', 'DN', 24]] },
  { code: 'NTS', name: 'Nha Trang Sunrise Tower', short: 'Sunrise Tower', type: 'MIXED_USE', province: '56', address: 'Đường ven biển Trần Phú, tỉnh Khánh Hoà',
    land: 6200, gfa: 68000, start: -420, handover: 600, status: 'UNDER_CONSTRUCTION', director: 'duan',
    desc: 'Tháp căn hộ khách sạn (condotel) hướng biển (dự án mẫu).',
    phases: [['GD1', 'Giai đoạn 1', -420, 600, 'ACTIVE']],
    subs: [['T1', 'Tháp T1 – Sunrise', 'TOWER', 'GD1', 'CDT', 40, 10]] },
  { code: 'APE', name: 'An Phú Eco Town', short: 'Eco Town', type: 'LANDED_HOUSING', province: '75', address: 'Đường tỉnh 769, tỉnh Đồng Nai',
    land: 98000, gfa: 0, start: -120, handover: 800, status: 'PRE_DEVELOPMENT', director: 'duan',
    desc: 'Khu nhà phố sinh thái giai đoạn chuẩn bị đầu tư (dự án mẫu).',
    phases: [['GD1', 'Giai đoạn 1', -120, 800, 'PLANNED']],
    subs: [['D1', 'Dãy phố D1', 'STREET', 'GD1', 'NP', 16], ['D2', 'Dãy phố D2 – Shophouse', 'STREET', 'GD1', 'SH', 10]] },
];

const TYPES = [
  ['DN', 'Đất nền', 'LAND_PLOT', false, 'LAND'], ['NP', 'Nhà phố liền kề', 'TOWNHOUSE', true, 'LAND'], ['BT', 'Biệt thự', 'VILLA', true, 'LAND'],
  ['CH', 'Căn hộ chung cư', 'APARTMENT', true, 'NET'], ['SH', 'Shophouse', 'SHOPHOUSE', true, 'LAND'], ['CDT', 'Condotel', 'CONDOTEL', false, 'NET'],
];

const DOC_TYPES = [
  ['QD_CHU_TRUONG', 'Quyết định chấp thuận chủ trương đầu tư', 'INVESTMENT', false], ['QD_GIAO_DAT', 'Quyết định giao đất / cho thuê đất', 'LAND', false],
  ['QH_1_500', 'Quy hoạch chi tiết 1/500', 'PLANNING', false], ['GPXD', 'Giấy phép xây dựng', 'CONSTRUCTION', true],
  ['DTM', 'Quyết định phê duyệt báo cáo ĐTM', 'ENVIRONMENT', false], ['PCCC', 'Văn bản thẩm duyệt thiết kế PCCC', 'FIRE', false],
  ['TB_DU_DK_BAN', 'Thông báo đủ điều kiện bán nhà ở hình thành trong tương lai', 'SALES_ELIGIBILITY', false],
  ['BAO_LANH', 'Thư bảo lãnh nghĩa vụ tài chính của chủ đầu tư', 'GUARANTEE', true], ['GCN', 'Giấy chứng nhận quyền sử dụng đất', 'CERTIFICATE', false],
];
const ISSUERS = { INVESTMENT: 'UBND tỉnh / thành phố', LAND: 'UBND tỉnh / thành phố', PLANNING: 'Sở Quy hoạch – Kiến trúc', CONSTRUCTION: 'Sở Xây dựng',
  ENVIRONMENT: 'Sở Tài nguyên và Môi trường', FIRE: 'Phòng Cảnh sát PCCC & CNCH', SALES_ELIGIBILITY: 'Sở Xây dựng', GUARANTEE: 'Ngân hàng TMCP (mẫu)', CERTIFICATE: 'Sở Tài nguyên và Môi trường' };

const list = (r) => r?.items ?? r ?? [];

export async function run() {
  const pm = await as('duan');
  const legal = await as('phapche');
  const ceo = await as('giamdoc');
  state.projects ??= {}; state.subs ??= {}; state.phases ??= {}; state.ptypes ??= {}; state.props ??= {};

  // ---- property types (tenant catalogue)
  const pts = list(await pm.get('/api/v1/prop/property-types'));
  for (const [code, name, cat, res, basis] of TYPES) {
    const ex = pts.find((t) => t.typeCode === code);
    state.ptypes[code] = ex ? ex.id : (await pm.post('/api/v1/prop/property-types', { typeCode: code, typeName: name, category: cat, isResidential: res, defaultAreaBasis: basis, status: 'ACTIVE' })).id;
  }
  // ---- legal document types
  const dts = list(await legal.get('/api/v1/lgl/document-types'));
  state.doctypes ??= {};
  for (const [code, name, cat, exp] of DOC_TYPES) {
    const ex = dts.find((t) => t.typeCode === code);
    state.doctypes[code] = ex ? ex.id : (await legal.post('/api/v1/lgl/document-types', { typeCode: code, typeName: name, category: cat, hasExpiry: exp, status: 'ACTIVE' })).id;
  }
  save();

  const existing = list(await pm.get('/api/v1/prj/projects?pageSize=100'));
  for (const P of PROJECTS) {
    let p = existing.find((x) => x.projectCode === P.code);
    if (!p) {
      const wards = await pm.get(`/api/v1/core/admin-units/provinces/${P.province}/communes`).catch(() => null);
      const ward = list(wards).find((w) => /^Phường/.test(w.fullName ?? '') || w.unitType === 'PHUONG');
      const id = (await pm.post('/api/v1/prj/projects', { projectCode: P.code, projectName: P.name, shortName: P.short, projectType: P.type, provinceCode: P.province,
        wardCode: ward?.unitCode ?? null, address: P.address, landAreaM2: P.land, grossFloorAreaM2: P.gfa || null,
        plannedUnits: P.subs.reduce((a, s) => a + s[5], 0), projectDirectorUserId: state.users[P.director], startDate: day(P.start), expectedHandoverDate: day(P.handover), description: P.desc })).id;
      p = { id };
      log(`project ${P.code} #${id}`);
    }
    state.projects[P.code] = p.id;
    // members
    const members = await pm.get(`/api/v1/prj/projects/${p.id}/members`);
    const want = [['duan', 'PROJECT_DIRECTOR'], ['tp.kinhdoanh', 'SALES_MANAGER'], ['kd.an', 'SALES'], ['kd.binh', 'SALES'], ['kd.chi', 'SALES'], ['kd.dung', 'SALES'],
      ['kd.giang', 'SALES'], ['kd.hieu', 'SALES'], ['phapche', 'LEGAL'], ['ketoan', 'ACCOUNTANT'], ['banggiao', 'HANDOVER'], ['cskh', 'CUSTOMER_SERVICE']];
    for (const [u, role] of want)
      if (!list(members).some((m) => m.userId === state.users[u]))
        await tryDo(`member ${u}`, () => pm.post(`/api/v1/prj/projects/${p.id}/members`, { userId: state.users[u], projectRole: role, validFrom: day(P.start) }));
    // phases
    const phases = list(await pm.get(`/api/v1/prj/projects/${p.id}/phases`));
    for (const [i, [code, name, s, e, st]] of P.phases.entries()) {
      const ex = phases.find((x) => x.phaseCode === code);
      state.phases[`${P.code}/${code}`] = ex ? ex.id : (await pm.post(`/api/v1/prj/projects/${p.id}/phases`, { phaseCode: code, phaseName: name, sortOrder: i + 1, plannedStart: day(s), plannedEnd: day(e), status: st })).id;
    }
    // subdivisions
    const subs = list(await pm.get(`/api/v1/prj/projects/${p.id}/subdivisions`));
    for (const [i, [code, name, type, phase, , , floors]] of P.subs.entries()) {
      const ex = subs.find((x) => x.subdivisionCode === code);
      state.subs[`${P.code}/${code}`] = ex ? ex.id : (await pm.post(`/api/v1/prj/projects/${p.id}/subdivisions`, { subdivisionCode: code, subdivisionName: name, subdivisionType: type,
        phaseId: state.phases[`${P.code}/${phase}`], floorsAbove: floors ?? (type === 'ZONE' ? null : 4), floorsBelow: floors ? 2 : null, sortOrder: i + 1, status: 'ACTIVE' })).id;
    }
    save();
    await createUnits(pm, P);
    save();
  }
  await statusChanges(pm);
  await parcels();
  await legalDocs(legal, ceo);
  save();
}

// ------------------------------------------------------------------------------------------------ units
const DIRS = ['N', 'S', 'E', 'W', 'NE', 'NW', 'SE', 'SW'];
async function createUnits(pm, P) {
  const have = [];
  for (let page = 1; ; page++) { const r = list(await pm.get(`/api/v1/prop/properties?projectId=${state.projects[P.code]}&pageSize=100&page=${page}`)); have.push(...r); if (r.length < 100) break; }
  const haveCodes = new Set(have.map((x) => x.propertyCode));
  for (const x of have) state.props[x.propertyCode] ??= { id: x.id, project: P.code };
  for (const [sub, , , phase, type, count, floors] of P.subs) {
    const units = [];
    if (type === 'CH' || type === 'CDT') {
      const perFloor = Math.ceil(count / floors);
      for (let f = 3; units.length < count; f++)
        for (let u = 1; u <= perFloor && units.length < count; u++) {
          const big = u === 1 || u === perFloor; const br = big ? 3 : u % 2 ? 2 : 1;
          const net = type === 'CDT' ? 38 + u * 6.5 : br === 3 ? 96 + u * 1.5 : br === 2 ? 68 + u * 1.2 : 49 + u;
          units.push({ code: `${P.code}-${sub}-${String(f).padStart(2, '0')}${String(u).padStart(2, '0')}`, floorNo: String(f), unitNo: `${String(f).padStart(2, '0')}${String(u).padStart(2, '0')}`,
            bedrooms: br, bathrooms: br > 1 ? 2 : 1, netAreaM2: +net.toFixed(1), grossAreaM2: +(net * 1.09).toFixed(1), direction: DIRS[(u + f) % 8],
            viewDescription: type === 'CDT' ? 'Hướng biển Nha Trang' : u <= perFloor / 2 ? 'View sông Sài Gòn' : 'View thành phố' });
        }
    } else {
      for (let i = 1; i <= count; i++) {
        const land = type === 'DN' ? 90 + (i % 7) * 12 : type === 'NP' ? 84 + (i % 4) * 9 : type === 'BT' ? 240 + (i % 5) * 45 : 110 + (i % 3) * 15;
        const floorsN = type === 'NP' ? 4 : type === 'BT' ? 3 : type === 'SH' ? 5 : null;
        units.push({ code: `${P.code}-${sub}-${String(i).padStart(2, '0')}`, unitNo: String(i).padStart(2, '0'), landAreaM2: land,
          constructionAreaM2: floorsN ? Math.round(land * 0.7) : null, floorAreaM2: floorsN ? Math.round(land * 0.7 * floorsN) : null,
          bedrooms: type === 'BT' ? 5 : type === 'NP' ? 4 : null, bathrooms: type === 'BT' ? 5 : type === 'NP' ? 4 : null,
          direction: DIRS[i % 8], viewDescription: type === 'BT' ? 'Hướng vịnh / đồi thông' : type === 'SH' ? 'Mặt tiền đại lộ' : i % 3 ? 'Mặt đường nội khu 13 m' : 'Căn góc, hai mặt tiền' });
      }
    }
    for (const u of units) {
      if (haveCodes.has(u.code)) continue;
      const r = await tryDo(`unit ${u.code}`, () => pm.post('/api/v1/prop/properties', { projectId: state.projects[P.code], phaseId: state.phases[`${P.code}/${phase}`],
        subdivisionId: state.subs[`${P.code}/${sub}`], propertyCode: u.code, propertyTypeId: state.ptypes[type], floorNo: u.floorNo ?? null, unitNo: u.unitNo,
        direction: u.direction, viewDescription: u.viewDescription, bedrooms: u.bedrooms ?? null, bathrooms: u.bathrooms ?? null, netAreaM2: u.netAreaM2 ?? null,
        grossAreaM2: u.grossAreaM2 ?? null, landAreaM2: u.landAreaM2 ?? null, constructionAreaM2: u.constructionAreaM2 ?? null, floorAreaM2: u.floorAreaM2 ?? null,
        landUseTerm: type === 'CDT' || P.code === 'HLV' ? 'FIXED_TERM' : 'LONG_TERM', landUseExpiry: type === 'CDT' || P.code === 'HLV' ? '2074-12-31' : null,
        foreignBuyerEligible: type === 'CH' || type === 'CDT' }));
      if (r) state.props[u.code] = { id: r.id, project: P.code, sub, type };
    }
    log(`  ${P.code}/${sub}: ${units.length} units`);
  }
}

async function statusChanges(pm) {
  // project statuses (planning → selling …) – reason required
  for (const P of PROJECTS) {
    const id = state.projects[P.code];
    const p = await pm.get(`/api/v1/prj/projects/${id}`);
    if (p.status === P.status) continue;
    const path = { SELLING: ['PRE_DEVELOPMENT', 'UNDER_CONSTRUCTION', 'SELLING'], HANDING_OVER: ['PRE_DEVELOPMENT', 'UNDER_CONSTRUCTION', 'SELLING', 'HANDING_OVER'],
      UNDER_CONSTRUCTION: ['PRE_DEVELOPMENT', 'UNDER_CONSTRUCTION'], PRE_DEVELOPMENT: ['PRE_DEVELOPMENT'] }[P.status];
    for (const st of path) {
      const cur = await pm.get(`/api/v1/prj/projects/${id}`);
      if (cur.status === st) continue;
      await tryDo(`project ${P.code} → ${st}`, () => pm.post(`/api/v1/prj/projects/${id}/status`, { status: st, reason: 'Cập nhật theo tiến độ dự án', rowVersion: cur.rowVersion }));
    }
  }
}

// ------------------------------------------------------------------------------------------------ land parcels
async function parcels() {
  const pm = await as('duan'); const ceo = await as('giamdoc');
  state.parcels ??= {};
  const have = list(await pm.get('/api/v1/land/parcels'));
  const rows = [
    ['SDG', 'TD-SDG-01', 'Khu đất A – Hoa Sen', '25', 'Tờ 12', '145', 182500, 'ODT', 'Lâu dài'], ['SDG', 'TD-SDG-02', 'Khu đất B – Ngọc Lan', '25', 'Tờ 12', '146', 121300, 'ODT', 'Lâu dài'],
    ['SDG', 'TD-SDG-03', 'Khu đất C – Đồi Thông', '25', 'Tờ 14', '33', 168200, 'ODT', 'Lâu dài'], ['SRR', 'TD-SRR-01', 'Lô đất tháp S1–S2', '79', 'Tờ 7', '210', 28600, 'ODT', 'Lâu dài'],
    ['HLV', 'TD-HLV-01', 'Khu biệt thự Đồi Hướng Biển', '22', 'Tờ 3', '58', 104000, 'TMD', '50 năm'], ['HLV', 'TD-HLV-02', 'Khu bến du thuyền', '22', 'Tờ 3', '61', 48000, 'TMD', '50 năm'],
    ['BXC', 'TD-BXC-01', 'Block B1', '48', 'Tờ 21', '402', 102500, 'ODT', 'Lâu dài'], ['BXC', 'TD-BXC-02', 'Block B2', '48', 'Tờ 21', '403', 111500, 'ODT', 'Lâu dài'],
    ['NTS', 'TD-NTS-01', 'Lô đất tháp Sunrise', '56', 'Tờ 5', '88', 6200, 'TMD', '50 năm'], ['APE', 'TD-APE-01', 'Khu đất dãy phố D1', '75', 'Tờ 30', '12', 52000, 'ODT', 'Lâu dài'],
    ['APE', 'TD-APE-02', 'Khu đất dãy phố D2', '75', 'Tờ 30', '13', 46000, 'ODT', 'Lâu dài'], [null, 'TD-DT-01', 'Quỹ đất dự trữ ven hồ', '01', 'Tờ 45', '7', 75500, 'NTS', '—'],
    [null, 'TD-DT-02', 'Quỹ đất nghiên cứu khu công nghiệp sạch', '24', 'Tờ 9', '120', 320000, 'SKC', '50 năm'], [null, 'TD-DT-03', 'Quỹ đất resort ven biển', '68', 'Tờ 2', '15', 98000, 'TMD', '50 năm'],
  ];
  for (const [i, [prj, code, name, prov, sheet, no, area, purpose, term]] of rows.entries()) {
    let ex = have.find((x) => x.parcelCode === code);
    if (!ex) {
      const doc = await tryDo('parcel cert', () => pm.upload({ title: `GCN ${code}`, category: 'LEGAL', confidentiality: 'INTERNAL' }, `gcn-${code}.pdf`, demoPdf(`GCN ${code}`)));
      ex = await tryDo(`parcel ${code}`, () => pm.post('/api/v1/land/parcels', { legalEntityId: state.le.dev, parcelCode: code, parcelName: name, projectId: prj ? state.projects[prj] : null,
        provinceCode: prov, address: `Thửa ${no}, ${sheet}`, mapSheetNo: sheet, parcelNo: no, areaM2: area, landUsePurpose: purpose, useTerm: term,
        certificateNo: `CS${String(30000 + i * 731).padStart(6, '0')}`, certificateDocumentId: doc?.id ?? null, note: 'Dữ liệu mẫu' }));
      if (!ex) continue;
    }
    state.parcels[code] = ex.id;
    if (i < 10) {
      const cur = await ceo.get(`/api/v1/land/parcels/${ex.id}`);
      if (cur.legalStatus === 'UNVERIFIED') await tryDo(`verify ${code}`, () => ceo.post(`/api/v1/land/parcels/${ex.id}/verify`, { rowVersion: cur.rowVersion }));
    } else if (i === 12) {
      const cur = await ceo.get(`/api/v1/land/parcels/${ex.id}`);
      if (cur.legalStatus === 'UNVERIFIED') await tryDo(`dispute ${code}`, () => ceo.post(`/api/v1/land/parcels/${ex.id}/dispute`, { rowVersion: cur.rowVersion, reason: 'Đang giải quyết chồng lấn ranh giới với thửa liền kề' }));
    }
  }
}

// ------------------------------------------------------------------------------------------------ legal documents and sales gates
async function legalDocs(legal, ceo) {
  state.ldocs ??= {};
  const plan = { SDG: 'CONTRACT', SRR: 'CONTRACT', HLV: 'CONTRACT', BXC: 'CONTRACT', NTS: 'HOLD', APE: null };
  for (const P of PROJECTS) {
    const pid = state.projects[P.code];
    const docs = list(await legal.get(`/api/v1/lgl/legal-documents?projectId=${pid}&pageSize=100`).catch(() => []));
    const types = plan[P.code] === null ? ['QD_CHU_TRUONG', 'QD_GIAO_DAT'] : plan[P.code] === 'HOLD' ? ['QD_CHU_TRUONG', 'QD_GIAO_DAT', 'QH_1_500', 'DTM', 'GPXD']
      : ['QD_CHU_TRUONG', 'QD_GIAO_DAT', 'QH_1_500', 'DTM', 'PCCC', 'GPXD', 'TB_DU_DK_BAN', 'BAO_LANH'];
    for (const [i, t] of types.entries()) {
      const no = `${String(100 + i * 37 + P.code.charCodeAt(0)).padStart(4, '0')}/${t === 'GPXD' ? 'GPXD' : t === 'BAO_LANH' ? 'BL-NH' : 'QĐ-UBND'}`;
      let d = docs.find((x) => x.documentNo === no);
      if (!d) {
        const file = await tryDo('scan', () => legal.upload({ title: `${t} ${P.code}`, category: 'LEGAL', confidentiality: 'INTERNAL' }, `${t}-${P.code}.pdf`, demoPdf(`${t} ${P.code} ${no}`)));
        const cat = DOC_TYPES.find((x) => x[0] === t);
        const issued = day(P.start - 200 + i * 60);
        d = await tryDo(`ldoc ${P.code}/${t}`, () => legal.post('/api/v1/lgl/legal-documents', { projectId: pid, subdivisionId: null, typeId: state.doctypes[t], documentNo: no,
          issuedBy: ISSUERS[cat[2]], issuedDate: issued, effectiveFrom: issued, expiryDate: cat[3] ? day(t === 'BAO_LANH' && P.code === 'HLV' ? 40 : 700) : null,
          summary: `${cat[1]} – ${P.name}`, documentId: file?.id ?? null }));
        if (!d) continue;
      }
      state.ldocs[`${P.code}/${t}`] = d.id;
      const cur = await ceo.get(`/api/v1/lgl/legal-documents/${d.id}`);
      if (cur.status === 'DRAFT' && !(P.code === 'APE' && t === 'QD_GIAO_DAT'))
        await tryDo(`verify ldoc ${P.code}/${t}`, () => ceo.post(`/api/v1/lgl/legal-documents/${d.id}/verify`, { rowVersion: cur.rowVersion, reason: 'Đã đối chiếu bản gốc' }));
    }
    // sales gates
    if (!plan[P.code]) continue;
    for (const s of P.subs) await openGate(legal, ceo, P, s[0], plan[P.code]);
  }
  log('approved sales gates:', await approveAll(['giamdoc', 'pho.tgd'], 'SALES_GATE', 'Hồ sơ đủ điều kiện, đồng ý mở cổng.'));
}

const LEVEL_ORDER = ['CLOSED', 'HOLD', 'DEPOSIT', 'CONTRACT'];
const REQ_DOC = { QD_GIAO_DAT: 'QD_GIAO_DAT', QH_1_500: 'QH_1_500', GPXD: 'GPXD', TB_DU_DK_BAN: 'TB_DU_DK_BAN' };
async function openGate(legal, ceo, P, sub, target) {
  const sid = state.subs[`${P.code}/${sub}`];
  let g = await legal.get(`/api/v1/lgl/subdivisions/${sid}/sales-gate`);
  if (LEVEL_ORDER.indexOf(g.currentLevel) >= LEVEL_ORDER.indexOf(target)) return;
  await tryDo('sync gate', () => legal.post(`/api/v1/lgl/subdivisions/${sid}/sales-gate/sync`));
  g = await legal.get(`/api/v1/lgl/subdivisions/${sid}/sales-gate`);
  for (const c of g.checks) {
    if (LEVEL_ORDER.indexOf(c.gateLevel) > LEVEL_ORDER.indexOf(target)) continue;
    const docId = state.ldocs[`${P.code}/${REQ_DOC[c.requirementCode]}`];
    if (c.status === 'PENDING' && docId)
      await tryDo(`prepare ${c.requirementCode}`, () => legal.post(`/api/v1/lgl/sales-gate-checks/${c.id}/prepare`, { status: 'SATISFIED', legalDocumentId: docId, note: 'Bản gốc lưu tại phòng pháp chế', rowVersion: c.rowVersion }));
  }
  g = await legal.get(`/api/v1/lgl/subdivisions/${sid}/sales-gate`);
  for (const c of g.checks)
    if (c.status === 'SATISFIED' && !c.confirmedBy)
      await tryDo(`confirm ${c.requirementCode}`, () => ceo.post(`/api/v1/lgl/sales-gate-checks/${c.id}/confirm`, { rowVersion: c.rowVersion }));
  if (!g.pendingDecision)
    await tryDo(`gate decision ${P.code}/${sub}`, () => legal.post('/api/v1/lgl/sales-gate-decisions', { subdivisionId: sid, toLevel: target, reason: `Hồ sơ pháp lý đầy đủ – mở cổng ${target} cho ${sub}` }));
}

export const unitsOf = (project, sub) => Object.entries(state.props).filter(([, v]) => v.project === project && (!sub || v.sub === sub)).map(([code, v]) => ({ code, ...v }));
void int; void pick; void rnd;
