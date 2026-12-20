// Phase 7 – operations around the sales core: org chart, construction milestones, handover, customer service, procurement, budgets, assets,
// cash & payables, accounting, investment cases, targets, dashboards, delegations, API clients. Historical steps use the simulated clock.
import { as, state, save, tryDo, log, day, month, demoPdf, approveAll, at, realTime, pick, int, person } from './lib.mjs';

const list = (r) => r?.items ?? r ?? [];
const P = () => state.projects;
const once = async (key, fn) => { state.ops ??= {}; if (state.ops[key]) return state.ops[key]; const r = await fn(); if (r) { state.ops[key] = r?.id ?? true; save(); } return r; };
const rv = async (s, path) => (await s.get(path)).rowVersion;

async function orgChart() {
  const hr = await as('pho.tgd');
  const deps = [['BGD', 'Ban Tổng giám đốc', null, 'giamdoc'], ['KD', 'Khối Kinh doanh', 'BGD', 'tp.kinhdoanh'], ['TCKT', 'Phòng Tài chính – Kế toán', 'BGD', 'cfo'],
    ['PC', 'Phòng Pháp chế', 'BGD', 'phapche'], ['DA', 'Ban Quản lý dự án', 'BGD', 'duan'], ['CSKH', 'Phòng Chăm sóc khách hàng', 'BGD', 'cskh'],
    ['MKT', 'Phòng Marketing', 'KD', 'marketing'], ['MS', 'Phòng Mua sắm – Hành chính', 'TCKT', 'muasam']];
  state.deps ??= {};
  const existing = list(await hr.get('/api/v1/hr/departments'));
  for (const [i, [code, name, parent, head]] of deps.entries()) {
    const ex = existing.find((d) => d.departmentCode === code);
    if (ex) { state.deps[code] = ex.id; continue; }
    const d = await tryDo(`dep ${code}`, () => hr.post('/api/v1/hr/departments', { legalEntityId: state.le.dev, parentDepartmentId: parent ? state.deps[parent] : null, departmentCode: code,
      departmentName: name, headUserId: state.users[head], sortOrder: i + 1, isActive: true }));
    if (d) state.deps[code] = d.id;
  }
  const pos = [['TGD', 'Tổng giám đốc'], ['PTGD', 'Phó Tổng giám đốc'], ['GDTC', 'Giám đốc tài chính'], ['TP', 'Trưởng phòng'], ['CV_KD', 'Chuyên viên kinh doanh'],
    ['KT', 'Kế toán viên'], ['CV_PC', 'Chuyên viên pháp chế'], ['CV_TH', 'Chuyên viên thu hồi công nợ'], ['CV_CSKH', 'Chuyên viên CSKH'], ['CV_MKT', 'Chuyên viên marketing'],
    ['CV_MS', 'Chuyên viên mua sắm'], ['CV_BG', 'Chuyên viên bàn giao'], ['GDDA', 'Giám đốc dự án']];
  state.pos ??= {};
  const exPos = list(await hr.get('/api/v1/hr/positions'));
  for (const [code, name] of pos) {
    const ex = exPos.find((p) => p.positionCode === code);
    if (ex) { state.pos[code] = ex.id; continue; }
    const p = await tryDo(`pos ${code}`, () => hr.post('/api/v1/hr/positions', { positionCode: code, positionName: name, isActive: true }));
    if (p) state.pos[code] = p.id;
  }
  const emp = { giamdoc: ['BGD', 'TGD', null], 'pho.tgd': ['BGD', 'PTGD', 'giamdoc'], cfo: ['TCKT', 'GDTC', 'giamdoc'], 'tp.kinhdoanh': ['KD', 'TP', 'pho.tgd'],
    'kd.an': ['KD', 'CV_KD', 'tp.kinhdoanh'], 'kd.binh': ['KD', 'CV_KD', 'tp.kinhdoanh'], 'kd.chi': ['KD', 'CV_KD', 'tp.kinhdoanh'], 'kd.dung': ['KD', 'CV_KD', 'tp.kinhdoanh'],
    'kd.giang': ['KD', 'CV_KD', 'tp.kinhdoanh'], 'kd.hieu': ['KD', 'CV_KD', 'tp.kinhdoanh'], ketoan: ['TCKT', 'KT', 'cfo'], ketoan2: ['TCKT', 'KT', 'cfo'],
    phapche: ['PC', 'CV_PC', 'pho.tgd'], thuhoi: ['TCKT', 'CV_TH', 'cfo'], cskh: ['CSKH', 'CV_CSKH', 'pho.tgd'], marketing: ['MKT', 'CV_MKT', 'tp.kinhdoanh'],
    muasam: ['MS', 'CV_MS', 'cfo'], banggiao: ['DA', 'CV_BG', 'duan'], duan: ['DA', 'GDDA', 'pho.tgd'] };
  const exEmp = list(await hr.get('/api/v1/hr/employees?pageSize=200'));
  let k = 0;
  for (const [u, [dep, p, mgr]] of Object.entries(emp)) {
    k++;
    if (exEmp.some((e) => e.userId === state.users[u])) continue;
    await tryDo(`employee ${u}`, () => hr.post('/api/v1/hr/employees', { userId: state.users[u], employeeCode: `NV${String(k).padStart(4, '0')}`, departmentId: state.deps[dep],
      positionId: state.pos[p], managerUserId: mgr ? state.users[mgr] : null, startDate: day(-400 + k * 9), status: 'ACTIVE' }));
  }
  save();
}

async function milestones() {
  const pm = await as('duan');
  const ex = list(await pm.get('/api/v1/ops/milestones?pageSize=200'));
  const plan = [['SDG', 'HS', 'MB-01', 'Hoàn thiện hạ tầng kỹ thuật phân khu Hồng Sơn', -200, true], ['SDG', 'NL', 'MB-02', 'Hoàn thành phần thô nhà liền kề Ngọc Lan', -120, true],
    ['SDG', 'DT', 'MB-03', 'Cất nóc biệt thự Đồi Thông', 40, false], ['SRR', 'S1', 'MB-01', 'Hoàn thành móng tháp S1', -230, true], ['SRR', 'S1', 'MB-02', 'Cất nóc tháp S1', -60, true],
    ['SRR', 'S2', 'MB-03', 'Hoàn thành tầng 10 tháp S2', -20, true], ['SRR', 'S2', 'MB-04', 'Cất nóc tháp S2', 75, false], ['SRR', 'PD', 'MB-05', 'Hoàn thiện mặt ngoài khối đế shophouse', 30, false],
    ['HLV', 'DHB', 'MB-01', 'Hoàn thành phần thô biệt thự Đồi Hải Bình', -90, true], ['HLV', 'BDT', 'MB-02', 'Hoàn thiện cảnh quan Bãi Dài', 60, false],
    ['BXC', 'B1', 'MB-01', 'Hoàn thiện hạ tầng lô B1 – đủ điều kiện bàn giao', -150, true], ['BXC', 'B2', 'MB-02', 'Hoàn thiện hạ tầng lô B2', -35, true],
    ['NTS', 'T1', 'MB-01', 'Hoàn thành tầng hầm tháp T1', -45, true], ['NTS', 'T1', 'MB-02', 'Hoàn thành tầng 15 tháp T1', 90, false], ['APE', 'D1', 'MB-01', 'Khởi công hạ tầng An Phú Eco', 20, false]];
  for (const [p, sub, code, name, d, reached] of plan) {
    if (ex.some((m) => m.projectId === P()[p] && m.milestoneCode === code)) continue;
    if (reached) await at(day(d - 30), 9);
    const m = await tryDo(`milestone ${p}/${code}`, () => pm.post('/api/v1/ops/milestones', { projectId: P()[p], subdivisionId: state.subs[`${p}/${sub}`], milestoneCode: code, milestoneName: name,
      plannedDate: day(d), note: 'Theo tiến độ hợp đồng EPC' }));
    if (!m || !reached) continue;
    await at(day(d + int(-3, 5)), 14);
    const doc = await pm.upload({ title: `Biên bản nghiệm thu ${p} ${code}`, category: 'LEGAL', confidentiality: 'INTERNAL' }, `nt-${p}-${code}.pdf`, demoPdf(`Bien ban nghiem thu ${p} ${code}`));
    const r = await tryDo('report milestone', async () => pm.post(`/api/v1/ops/milestones/${m.id}/report`, { rowVersion: await rv(pm, `/api/v1/ops/milestones/${m.id}`), reachedDate: day(d + int(-3, 3)), evidenceDocumentId: doc.id, note: 'Đã nghiệm thu với tư vấn giám sát' }));
    if (r && code !== 'MB-03') { const c = await as('pho.tgd'); await tryDo('confirm milestone', async () => c.post(`/api/v1/ops/milestones/${m.id}/confirm`, { rowVersion: await rv(c, `/api/v1/ops/milestones/${m.id}`) })); }
  }
  await realTime();
}

async function tickets() {
  const cs = await as('cskh');
  const ex = list(await cs.get('/api/v1/cs/tickets?pageSize=5'));
  if (ex.length >= 5) return;
  const subj = [['PAYMENT', 'Xin xác nhận số tiền đã thanh toán đợt 2'], ['CONTRACT', 'Đề nghị bổ sung người đồng sở hữu vào hợp đồng'], ['DOCUMENT', 'Xin bản sao giấy phép xây dựng dự án'],
    ['HANDOVER', 'Hỏi lịch bàn giao nhà dự kiến'], ['WARRANTY', 'Thấm nước trần phòng tắm tầng 2'], ['COMPLAINT', 'Phản ánh tiếng ồn thi công ngoài giờ'], ['INQUIRY', 'Hỏi chính sách hỗ trợ lãi suất'],
    ['MAINTENANCE', 'Đèn chiếu sáng khu vực sân chơi bị hỏng'], ['PAYMENT', 'Đề nghị gia hạn đợt thanh toán 3 thêm 15 ngày'], ['DOCUMENT', 'Xin xác nhận tiến độ để vay ngân hàng'],
    ['INQUIRY', 'Hỏi thủ tục cấp giấy chứng nhận quyền sử dụng đất'], ['CONTRACT', 'Đề nghị sửa thông tin CCCD trong hợp đồng'], ['COMPLAINT', 'Phản ánh thái độ bảo vệ cổng chính'],
    ['HANDOVER', 'Đề nghị kiểm tra lại diện tích thông thủy'], ['WARRANTY', 'Cửa nhôm kính phòng khách đóng không kín'], ['OTHER', 'Đăng ký chỗ đậu ô tô tầng hầm']];
  const customers = Object.values(state.customers).map((c) => c.id);
  const proj = ['SDG', 'SRR', 'HLV', 'BXC'];
  for (let i = 0; i < 28; i++) {
    const [cat, s] = subj[i % subj.length];
    await at(day(-170 + i * 6), 9 + (i % 7));
    const t = await tryDo(`ticket ${i}`, () => cs.post('/api/v1/cs/tickets', { customerId: customers[(i * 5) % customers.length], legalEntityId: state.le.dev, projectId: P()[proj[i % 4]],
      category: cat, priority: ['NORMAL', 'HIGH', 'NORMAL', 'LOW', 'URGENT'][i % 5], channel: ['HOTLINE', 'ZALO', 'EMAIL', 'WALK_IN', 'PORTAL'][i % 5], subject: s,
      description: `${s}. Khách hàng đề nghị phản hồi trong tuần.`, assignedUserId: state.users.cskh }));
    if (!t) continue;
    const step = async (p, body = {}) => tryDo(`ticket ${p}`, async () => cs.post(`/api/v1/cs/tickets/${t.id}/${p}`, { rowVersion: await rv(cs, `/api/v1/cs/tickets/${t.id}`), ...body }));
    const fate = i < 22 ? 'closed' : i < 25 ? 'progress' : 'new';
    if (fate === 'new') continue;
    await step('start', { content: 'Đã tiếp nhận, đang kiểm tra hồ sơ.' });
    if (fate === 'progress') { if (i === 23) await step('wait-customer', { content: 'Chờ khách bổ sung giấy tờ.' }); continue; }
    await at(day(-170 + i * 6 + int(1, 4)), 15);
    await step('resolve', { content: 'Đã xử lý và phản hồi khách hàng.' });
    await step('close', { confirmationChannel: 'HOTLINE', customerRating: [5, 4, 5, 3, 4][i % 5], customerFeedback: 'Hài lòng với cách xử lý.' });
  }
  await realTime();
}

async function procurement() {
  const ms = await as('muasam');
  const sup = [['NCC-HB', 'Công ty CP Xây dựng Hòa Bình Mẫu', '0319992201', 'Nguyễn Văn Thành'], ['NCC-VLX', 'Công ty TNHH Vật liệu Xanh (mẫu)', '0319992202', 'Trần Thị Lan'],
    ['NCC-TBD', 'Công ty CP Thiết bị Điện Đông Á (mẫu)', '0319992203', 'Lê Quốc Huy'], ['NCC-TK', 'Công ty TNHH Tư vấn Thiết kế Kiến Việt (mẫu)', '0319992204', 'Phạm Minh Khôi'],
    ['NCC-CX', 'Công ty CP Cảnh quan Cây Xanh Miền Nam (mẫu)', '0319992205', 'Võ Thị Hoa'], ['NCC-TM', 'Công ty TNHH Thang máy Sao Bắc (mẫu)', '0319992206', 'Đỗ Văn Bắc'],
    ['NCC-QC', 'Công ty CP Truyền thông Quảng cáo Ánh Dương (mẫu)', '0319992207', 'Hoàng Thu Trang'], ['NCC-NT', 'Công ty TNHH Nội thất Gỗ Việt (mẫu)', '0319992208', 'Bùi Đức Tài'],
    ['NCC-BV', 'Công ty TNHH Dịch vụ Bảo vệ An Tâm (mẫu)', '0319992209', 'Ngô Văn Hùng'], ['NCC-VPP', 'Công ty TNHH Văn phòng phẩm Hồng Hà Mẫu', '0319992210', 'Lý Hồng Hà']];
  state.suppliers ??= {};
  const ex = list(await ms.get('/api/v1/pur/suppliers?pageSize=100'));
  for (const [i, [code, name, tax, contact]] of sup.entries()) {
    const e = ex.find((s) => s.supplierCode === code);
    if (e) { state.suppliers[code] = e.id; continue; }
    const s = await tryDo(`supplier ${code}`, () => ms.post('/api/v1/pur/suppliers', { legalEntityId: state.le.dev, supplierCode: code, supplierName: name, taxCode: tax,
      address: `${12 + i * 7} Lê Văn Việt, TP. Thủ Đức, TP. Hồ Chí Minh`, contactName: contact, contactPhone: `0908${String(200 + i * 13).padStart(3, '0')}0${String(30 + i).padStart(2, '0')}`, email: `lienhe.${code.toLowerCase()}@example.com` }));
    if (s) state.suppliers[code] = s.id;
  }
  state.supBank ??= {};
  const cfo = await as('cfo');
  for (const [i, [code, name]] of sup.entries()) {
    if (state.supBank[code] || !state.suppliers[code]) continue;
    const ch = await tryDo(`bank ${code}`, async () => (await as('pho.tgd')).post(`/api/v1/pur/suppliers/${state.suppliers[code]}/bank-changes`, { bankName: ['Vietcombank', 'BIDV', 'Techcombank', 'ACB', 'VPBank'][i % 5],
      bankAccountNo: `${9700 + i}${String(10000000 + i * 7919).slice(0, 8)}`, bankAccountName: name.toUpperCase(), reason: 'Khai báo tài khoản nhận thanh toán theo hợp đồng' }));
    if (ch && await tryDo('approve bank', () => cfo.post(`/api/v1/pur/supplier-bank-changes/${ch.id}/approve`, {}))) state.supBank[code] = ch.id;
  }
  save();
  // budgets per project (approved), then purchase requests → orders → goods receipts
  const bud = await as('pho.tgd');
  const lines = { SDG: [['XD-HT', 'Hạ tầng kỹ thuật', 185e9], ['XD-NHA', 'Xây dựng nhà liền kề, biệt thự', 420e9], ['TK', 'Tư vấn thiết kế, giám sát', 18e9], ['MKT', 'Marketing & bán hàng', 22e9], ['QL', 'Chi phí quản lý dự án', 15e9]],
    SRR: [['XD-KC', 'Kết cấu & hoàn thiện tháp S1, S2', 960e9], ['TB-TM', 'Thang máy, M&E', 145e9], ['TK', 'Tư vấn thiết kế, giám sát', 35e9], ['MKT', 'Marketing & bán hàng', 48e9], ['QL', 'Chi phí quản lý dự án', 30e9]],
    HLV: [['XD-NHA', 'Xây dựng biệt thự', 380e9], ['CX', 'Cảnh quan, hồ cảnh', 42e9], ['MKT', 'Marketing & bán hàng', 25e9]],
    BXC: [['XD-HT', 'Hạ tầng kỹ thuật lô B1, B2', 240e9], ['MKT', 'Marketing & bán hàng', 20e9], ['QL', 'Chi phí quản lý dự án', 12e9]],
    NTS: [['XD-KC', 'Kết cấu tháp T1', 520e9], ['TB-TM', 'Thang máy, M&E', 80e9], ['MKT', 'Marketing & bán hàng', 30e9]], APE: [['XD-HT', 'Hạ tầng kỹ thuật giai đoạn 1', 150e9], ['TK', 'Lập quy hoạch, thiết kế', 9e9]] };
  state.budgets ??= {};
  await at(day(-265), 10);
  for (const [p, ls] of Object.entries(lines)) {
    if (state.budgets[p]) continue;
    const b = await tryDo(`budget ${p}`, () => bud.post('/api/v1/bud/budgets', { projectId: P()[p], title: `Ngân sách đầu tư ${p} 2026`, note: 'Theo tổng mức đầu tư đã duyệt',
      lines: ls.map(([costCode, description, amount]) => ({ costCode, description, amount })) }));
    if (!b) continue;
    if (p !== 'APE') await tryDo('submit budget', async () => bud.post(`/api/v1/bud/budgets/${b.id}/submit`, { rowVersion: await rv(bud, `/api/v1/bud/budgets/${b.id}`) }));
    state.budgets[p] = b.id;
  }
  log('budgets approved:', await approveAll(['cfo', 'giamdoc'], 'BUDGET', 'Phù hợp tổng mức đầu tư.'));
  save();
  const prs = [['SRR', 'Thang máy tháp S2 (6 thang)', 'TB-TM', [['Thang máy tải khách 1.000 kg', 'bộ', 6, 2.1e9]], 'NCC-TM', -240],
    ['SDG', 'Vật liệu hoàn thiện nhà mẫu', 'XD-NHA', [['Gạch ốp lát 60×60', 'm2', 1800, 320000], ['Sơn ngoại thất', 'thùng', 240, 1.65e6]], 'NCC-VLX', -220],
    ['SRR', 'Thiết bị điện tầng hầm', 'TB-TM', [['Tủ điện tổng', 'tủ', 4, 380e6], ['Cáp điện CXV 240', 'm', 1200, 920000]], 'NCC-TBD', -200],
    ['HLV', 'Cây xanh, thảm cỏ khu biệt thự', 'CX', [['Cây sao đen H6m', 'cây', 120, 4.5e6], ['Cỏ lá gừng', 'm2', 6000, 65000]], 'NCC-CX', -180],
    ['SDG', 'Biển quảng cáo dự án', 'MKT', [['Biển pano 12×6m', 'cái', 4, 85e6], ['In ấn brochure', 'bộ', 5000, 38000]], 'NCC-QC', -160],
    ['SRR', 'Nội thất căn hộ mẫu S1', 'XD-KC', [['Bộ nội thất phòng khách', 'bộ', 3, 145e6], ['Bếp và tủ bếp', 'bộ', 3, 120e6]], 'NCC-NT', -140],
    ['BXC', 'Dịch vụ bảo vệ công trường', 'QL', [['Bảo vệ 24/7 (tháng)', 'tháng', 12, 96e6]], 'NCC-BV', -120],
    ['NTS', 'Tư vấn giám sát tháp T1', 'TB-TM', [['Gói tư vấn giám sát', 'gói', 1, 2.4e9]], 'NCC-TK', -100],
    ['HLV', 'Sự kiện mở bán đợt 2', 'MKT', [['Tổ chức sự kiện', 'gói', 1, 650e6], ['Quà tặng khách hàng', 'phần', 300, 450000]], 'NCC-QC', -80],
    ['SDG', 'Văn phòng phẩm sàn bán hàng', 'MKT', [['Văn phòng phẩm (quý)', 'gói', 2, 18e6]], 'NCC-VPP', -60],
    ['SRR', 'Hệ thống camera an ninh', 'TB-TM', [['Camera IP 4MP', 'cái', 64, 3.2e6], ['Đầu ghi 64 kênh', 'bộ', 2, 42e6]], 'NCC-TBD', -40],
    ['BXC', 'Cây xanh vỉa hè lô B2', 'XD-HT', [['Cây bằng lăng H4m', 'cây', 80, 2.8e6]], 'NCC-CX', -25],
    ['NTS', 'Brochure & video dự án', 'MKT', [['Sản xuất video 3D', 'gói', 1, 280e6]], 'NCC-QC', -12],
    ['SDG', 'Bảo trì máy phát điện', 'QL', [['Bảo trì định kỳ', 'lần', 2, 25e6]], 'NCC-TBD', -5]];
  state.prs ??= {};
  for (const [i, [p, title, cc, items, supCode, d]] of prs.entries()) {
    if (state.prs[i]) continue;
    await at(day(d), 9);
    const ln = items.map(([description, unit, quantity, unitPrice]) => ({ description, unit, quantity, unitPrice, costCode: cc }));
    const pr = await tryDo(`PR ${title}`, () => ms.post('/api/v1/pur/requests', { projectId: P()[p], title, purpose: `Phục vụ thi công / kinh doanh dự án ${p}`, neededBy: day(d + 30), lines: ln }));
    if (!pr) continue;
    state.prs[i] = pr.id;
    if (i === prs.length - 1) continue;   // one draft
    await tryDo('submit PR', async () => ms.post(`/api/v1/pur/requests/${pr.id}/submit`, { rowVersion: await rv(ms, `/api/v1/pur/requests/${pr.id}`) }));
    if (i === prs.length - 2) continue;   // one waiting for approval
    await approveAll(['cfo', 'giamdoc'], 'PURCHASE_REQUEST', 'Trong ngân sách được duyệt.');
    if (i >= prs.length - 4) continue;    // approved, no order yet
    await at(day(d + 4), 10);
    const sub = ln.reduce((a, l) => a + l.quantity * l.unitPrice, 0);
    const po = await tryDo('PO', () => ms.post('/api/v1/pur/orders', { requestId: pr.id, supplierId: state.suppliers[supCode], orderDate: day(d + 4), expectedDate: day(d + 25),
      vatAmount: Math.round(sub * 0.1), terms: 'Thanh toán 30 ngày sau khi nhận hàng và hóa đơn hợp lệ', lines: ln, paymentTermDays: 30 }));
    if (!po) continue;
    const boss = await as('pho.tgd');
    await tryDo('issue PO', async () => boss.post(`/api/v1/pur/orders/${po.id}/issue`, { rowVersion: await rv(boss, `/api/v1/pur/orders/${po.id}`) }));
    if (d > -30) continue;
    await at(day(d + 20), 14);
    const full = await ms.get(`/api/v1/pur/orders/${po.id}`);
    await tryDo('goods receipt', () => ms.post(`/api/v1/pur/orders/${po.id}/receipts`, { receivedDate: day(d + 20), note: 'Nhận đủ theo đơn hàng',
      lines: (full.lines ?? []).map((l) => ({ orderLineId: l.id, quantity: l.quantity })) }));
  }
  // repair pass: orders left in draft (earlier runs) are issued, and received when the expected date has passed
  const boss = await as('pho.tgd');
  for (const o of list(await boss.get('/api/v1/pur/orders?pageSize=100'))) {
    let cur = await boss.get(`/api/v1/pur/orders/${o.id}`);
    if (cur.status === 'DRAFT') { await at(cur.orderDate, 15); await tryDo('issue PO', () => boss.post(`/api/v1/pur/orders/${o.id}/issue`, { rowVersion: cur.rowVersion })); cur = await boss.get(`/api/v1/pur/orders/${o.id}`); }
    if (cur.status === 'ISSUED' && cur.expectedDate < day(-3) && o.id % 4 !== 0) {
      await at(cur.expectedDate, 10);
      await tryDo('goods receipt', () => ms.post(`/api/v1/pur/orders/${o.id}/receipts`, { receivedDate: cur.expectedDate, note: 'Nhận đủ theo đơn hàng',
        lines: (cur.lines ?? []).map((l) => ({ orderLineId: l.id, quantity: l.quantity })) }));
    }
  }
  save();
  await realTime();
}

async function assets() {
  const ms = await as('pho.tgd');
  const items = [['TS-XE-01', 'Xe ô tô Toyota Fortuner 7 chỗ', 'VEHICLE', -390, 1.35e9], ['TS-XE-02', 'Xe ô tô Kia Carnival đưa đón khách', 'VEHICLE', -300, 1.42e9],
    ['TS-MT-01', 'Máy chủ lưu trữ hồ sơ', 'IT_EQUIPMENT', -350, 420e6], ['TS-MT-02', 'Bộ máy tính sàn giao dịch (20 máy)', 'IT_EQUIPMENT', -280, 360e6],
    ['TS-NM-01', 'Nhà mẫu lắp ghép SDG', 'BUILDING', -330, 2.8e9], ['TS-NM-02', 'Sa bàn dự án Saigon Riverside', 'OTHER', -260, 650e6],
    ['TS-VP-01', 'Nội thất văn phòng tầng 12', 'FURNITURE', -400, 980e6], ['TS-MP-01', 'Máy phát điện dự phòng 500 kVA', 'MACHINERY', -240, 1.1e9],
    ['TS-MC-01', 'Máy chiếu & màn LED sàn bán hàng', 'IT_EQUIPMENT', -200, 520e6], ['TS-XE-03', 'Xe điện đưa đón khách tham quan dự án', 'VEHICLE', -150, 480e6],
    ['TS-CAM-01', 'Hệ thống camera văn phòng', 'IT_EQUIPMENT', -120, 180e6], ['TS-DH-01', 'Hệ thống điều hòa trung tâm sàn bán hàng', 'MACHINERY', -90, 760e6]];
  const ex = list(await ms.get('/api/v1/ast/assets?pageSize=100'));
  const users = ['pho.tgd', 'tp.kinhdoanh', 'muasam', 'duan', 'marketing', 'cskh'];
  for (const [i, [code, name, cat, d, cost]] of items.entries()) {
    if (ex.some((a) => a.assetCode === code)) continue;
    await tryDo(`asset ${code}`, () => ms.post('/api/v1/ast/assets', { legalEntityId: state.le.dev, assetCode: code, assetName: name, category: cat, serialNo: `SN-${2026}${String(i + 11).padStart(4, '0')}`,
      acquisitionDate: day(d), acquisitionCost: cost, projectId: i % 3 === 0 ? P().SDG : null, location: i % 2 ? 'Sàn giao dịch Quận 7' : 'Văn phòng tầng 12, Quận 1', custodianUserId: state.users[users[i % users.length]] }));
  }
}

async function finance() {
  const fin = await as('ketoan');
  const cfo = await as('cfo');
  // chart of accounts (Thông tư 200 – trích)
  const acc = [['111', 'Tiền mặt', 'ASSET', 'DEBIT'], ['112', 'Tiền gửi ngân hàng', 'ASSET', 'DEBIT'], ['131', 'Phải thu của khách hàng', 'ASSET', 'DEBIT'],
    ['133', 'Thuế GTGT được khấu trừ', 'ASSET', 'DEBIT'], ['154', 'Chi phí SXKD dở dang', 'ASSET', 'DEBIT'], ['211', 'Tài sản cố định hữu hình', 'ASSET', 'DEBIT'],
    ['214', 'Hao mòn tài sản cố định', 'ASSET', 'CREDIT'], ['241', 'Xây dựng cơ bản dở dang', 'ASSET', 'DEBIT'], ['331', 'Phải trả cho người bán', 'LIABILITY', 'CREDIT'],
    ['3331', 'Thuế GTGT phải nộp', 'LIABILITY', 'CREDIT'], ['3387', 'Doanh thu chưa thực hiện', 'LIABILITY', 'CREDIT'], ['344', 'Nhận ký quỹ, ký cược', 'LIABILITY', 'CREDIT'],
    ['3388', 'Phải trả, phải nộp khác', 'LIABILITY', 'CREDIT'], ['411', 'Vốn đầu tư của chủ sở hữu', 'EQUITY', 'CREDIT'], ['421', 'Lợi nhuận sau thuế chưa phân phối', 'EQUITY', 'CREDIT'],
    ['511', 'Doanh thu bán hàng và cung cấp dịch vụ', 'REVENUE', 'CREDIT'], ['632', 'Giá vốn hàng bán', 'EXPENSE', 'DEBIT'], ['641', 'Chi phí bán hàng', 'EXPENSE', 'DEBIT'],
    ['642', 'Chi phí quản lý doanh nghiệp', 'EXPENSE', 'DEBIT'], ['711', 'Thu nhập khác', 'REVENUE', 'CREDIT']];
  state.gl ??= {};
  const ex = list(await fin.get(`/api/v1/gl/accounts?legalEntityId=${state.le.dev}`));
  for (const [code, name, type, bal] of acc) {
    const e = ex.find((a) => a.accountCode === code);
    if (e) { state.gl[code] = e.id; continue; }
    const a = await tryDo(`account ${code}`, () => cfo.post('/api/v1/gl/accounts', { legalEntityId: state.le.dev, accountCode: code, accountName: name, accountType: type, normalBalance: bal,
      isPosting: true, requiresProject: ['154', '241', '3387', '131'].includes(code), status: 'ACTIVE' }));
    if (a) state.gl[code] = a.id;
  }
  save();
  const rules = [['RECEIPT', null, '112', '131', 'Thu tiền khách hàng qua ngân hàng'], ['RECEIPT', 'CASH', '111', '131', 'Thu tiền mặt của khách hàng'],
    ['GOODS_RECEIPT', null, '241', '331', 'Nhận hàng / nghiệm thu khối lượng'], ['DEPRECIATION', null, '642', '214', 'Khấu hao TSCĐ'],
    ['SUPPLIER_INVOICE', null, '133', '331', 'Hóa đơn nhà cung cấp'], ['SUPPLIER_PAYMENT', null, '331', '112', 'Thanh toán nhà cung cấp'],
    ['COMMISSION_STATEMENT', null, '641', '3388', 'Hoa hồng đại lý phải trả'], ['CUSTOMER_REFUND', null, '131', '112', 'Hoàn tiền khách hàng']];
  const exr = list(await cfo.get(`/api/v1/gl/posting-rules?legalEntityId=${state.le.dev}`));
  for (const [src, variant, dr, cr, desc] of rules) {
    if (exr.some((r) => r.sourceType === src && (r.variant ?? null) === variant)) continue;
    await tryDo(`posting rule ${src}`, () => cfo.post('/api/v1/gl/posting-rules', { legalEntityId: state.le.dev, sourceType: src, variant, debitAccountId: state.gl[dr], creditAccountId: state.gl[cr], description: desc }));
  }
  // periods + automatic entries
  const periods = list(await cfo.get(`/api/v1/gl/periods?legalEntityId=${state.le.dev}`));
  for (let m = -9; m <= 0; m++) {
    const code = month(m).slice(0, 7);
    let p = periods.find((x) => x.periodCode === code);
    if (!p) p = await tryDo(`period ${code}`, () => cfo.post('/api/v1/gl/periods', { legalEntityId: state.le.dev, periodCode: code }));
    if (p && !state.ops?.[`auto-${code}`]) { const r = await tryDo(`auto entries ${code}`, () => fin.post('/api/v1/gl/auto-entries', { legalEntityId: state.le.dev, periodId: p.id })); if (r) { state.ops ??= {}; state.ops[`auto-${code}`] = true; } }
  }
  save();
  // manual journals (capital, construction cost accrual), posted by a 2nd person
  const js = [[-270, 'Góp vốn điều lệ đợt 1', [['112', 500e9, 0], ['411', 0, 500e9]]], [-200, 'Tạm ứng nhà thầu thi công hạ tầng SDG', [['241', 42e9, 0, 'SDG'], ['331', 0, 42e9, 'SDG']]],
    [-150, 'Phân bổ chi phí bán hàng quý 2', [['641', 3.2e9, 0], ['3388', 0, 3.2e9]]], [-90, 'Ghi nhận giá trị khối lượng hoàn thành tháp S1', [['241', 120e9, 0, 'SRR'], ['331', 0, 120e9, 'SRR']]],
    [-60, 'Chi phí quản lý tháng 10', [['642', 1.85e9, 0], ['112', 0, 1.85e9]]], [-30, 'Ghi nhận giá trị khối lượng hoàn thành tháp S2', [['241', 86e9, 0, 'SRR'], ['331', 0, 86e9, 'SRR']]],
    [-8, 'Trích trước chi phí lãi vay tháng 12', [['642', 2.4e9, 0], ['3388', 0, 2.4e9]]]];
  state.journals ??= {};
  for (const [i, [d, desc, ls]] of js.entries()) {
    if (state.journals[i]) continue;
    await at(day(d), 10);
    const j = await tryDo(`journal ${desc}`, () => fin.post('/api/v1/gl/entries', { legalEntityId: state.le.dev, entryDate: day(d), description: desc,
      lines: ls.map(([a, dr, cr, p]) => ({ accountId: state.gl[a], debit: dr, credit: cr, description: desc, projectId: p ? P()[p] : null })) }));
    if (!j) continue;
    state.journals[i] = j.id;
    if (i === js.length - 1) continue;
    await tryDo('submit journal', async () => fin.post(`/api/v1/gl/entries/${j.id}/submit`, { rowVersion: await rv(fin, `/api/v1/gl/entries/${j.id}`) }));
    await tryDo('post journal', async () => cfo.post(`/api/v1/gl/entries/${j.id}/post`, { rowVersion: await rv(cfo, `/api/v1/gl/entries/${j.id}`) }));
  }
  await realTime();
  // cash & bank accounts
  const cas = list(await fin.get(`/api/v1/fin/cash-accounts?legalEntityId=${state.le.dev}`));
  const books = [['TM-01', 'Quỹ tiền mặt văn phòng', 'CASH', null, null, 850e6, '111'], ['NH-VCB', 'TK thanh toán Vietcombank (mẫu)', 'BANK', 'Vietcombank', '0071000000001', 120e9, '112'],
    ['NH-BIDV', 'TK thu tiền dự án BIDV (mẫu)', 'BANK', 'BIDV', '3110000000002', 45e9, '112'], ['NH-TCB', 'TK ký quỹ Techcombank (mẫu)', 'BANK', 'Techcombank', '1903000000003', 18e9, '112']];
  state.cash ??= {};
  for (const [code, name, kind, bank, no, open, gl] of books) {
    const e = cas.find((c) => c.accountCode === code);
    if (e) { state.cash[code] = e.id; continue; }
    const c = await tryDo(`cash ${code}`, () => cfo.post('/api/v1/fin/cash-accounts', { legalEntityId: state.le.dev, accountCode: code, accountName: name, kind, bankName: bank, bankAccountNo: no,
      openingBalance: open, openingDate: day(-280), glAccountId: state.gl[gl] }));
    if (c) state.cash[code] = c.id;
  }
  save();
  // payment requests to suppliers (approved, some paid) and a customer refund
  const ms = await as('ketoan2');
  const preqs = [['NCC-TM', 'SRR', 'TB-TM', 'Tạm ứng 30% hợp đồng thang máy', 3.78e9, -200, 'PAID'], ['NCC-VLX', 'SDG', 'XD-NHA', 'Thanh toán vật liệu hoàn thiện nhà mẫu', 1.0e9, -170, 'PAID'],
    ['NCC-QC', 'SDG', 'MKT', 'Thanh toán biển quảng cáo dự án', 530e6, -130, 'PAID'], ['NCC-BV', 'BXC', 'QL', 'Phí bảo vệ quý 3', 288e6, -95, 'PAID'],
    ['NCC-TBD', 'SRR', 'TB-TM', 'Thanh toán thiết bị điện tầng hầm', 2.7e9, -60, 'PAID'], ['NCC-NT', 'SRR', 'XD-KC', 'Thanh toán nội thất căn hộ mẫu', 870e6, -35, 'APPROVED'],
    ['NCC-CX', 'HLV', 'CX', 'Thanh toán đợt 1 cây xanh', 640e6, -15, 'PENDING'], ['NCC-TK', 'NTS', 'TB-TM', 'Tạm ứng tư vấn giám sát', 720e6, -6, 'DRAFT']];
  state.preqs ??= {};
  for (const [i, [sup, p, cc, purpose, amount, d, target]] of preqs.entries()) {
    if (state.preqs[i]) continue;
    await at(day(d), 9);
    const r = await tryDo(`payment request ${purpose}`, () => ms.post('/api/v1/fin/payment-requests', { payeeType: 'SUPPLIER', supplierId: state.suppliers[sup], projectId: P()[p], costCode: cc, purpose,
      method: 'BANK_TRANSFER', amount, payeeBankAccountNo: null, dueDate: day(d + 7), allocations: [] }));
    if (!r) continue;
    state.preqs[i] = r.id;
    if (target === 'DRAFT') continue;
    await tryDo('submit PRq', async () => ms.post(`/api/v1/fin/payment-requests/${r.id}/submit`, { rowVersion: await rv(ms, `/api/v1/fin/payment-requests/${r.id}`) }));
    if (target === 'PENDING') continue;
    await approveAll(['cfo', 'giamdoc'], 'PAYMENT_REQUEST', 'Đủ chứng từ, đồng ý chi.');
    if (target !== 'PAID') continue;
    await at(day(d + 3), 14);
    await tryDo('pay', async () => cfo.post(`/api/v1/fin/payment-requests/${r.id}/pay`, { cashAccountId: state.cash['NH-VCB'], paymentDate: day(d + 3), bankReference: `UNC${String(i + 1).padStart(5, '0')}`,
      note: 'Ủy nhiệm chi', rowVersion: await rv(cfo, `/api/v1/fin/payment-requests/${r.id}`) }));
  }
  save();
  await realTime();
}

const parcelsOf = (p) => Object.entries(state.parcels).filter(([c]) => c.startsWith(`TD-${p}-`) && c !== 'TD-DT-02').map(([, id]) => id).slice(0, 2);
const feasibility = (s, p) => tryDo('feasibility doc', () => s.upload({ title: `Báo cáo nghiên cứu khả thi ${p}`, category: 'LEGAL', confidentiality: 'INTERNAL' }, `bckt-${p}.pdf`, demoPdf(`Bao cao kha thi ${p}`)));
async function investment() {
  const inv = await as('pho.tgd');
  // repair pass for cases created without parcels / feasibility report: complete them, then submit the first three
  for (const [i, id] of Object.entries(state.ivm ?? {})) {
    const c = await inv.get(`/api/v1/ivm/cases/${id}`);
    if (c.status !== 'DRAFT' || Number(i) > 2) continue;
    const code = Object.entries(P()).find(([, v]) => v === c.projectId)?.[0];
    if (!(c.parcelIds ?? c.parcels ?? []).length) await tryDo('complete case', async () => inv.put(`/api/v1/ivm/cases/${id}`, { legalEntityId: c.legalEntityId, title: c.title, projectId: c.projectId,
      totalInvestment: c.totalInvestment, expectedRevenue: c.expectedRevenue, expectedProfit: c.expectedProfit, irrPct: c.irrPct, paybackMonths: c.paybackMonths, assumptions: c.assumptions,
      parcelIds: parcelsOf(code), feasibilityDocumentId: (await feasibility(inv, code))?.id, rowVersion: c.rowVersion }));
    await tryDo('submit case', async () => inv.post(`/api/v1/ivm/cases/${id}/submit`, { rowVersion: await rv(inv, `/api/v1/ivm/cases/${id}`) }));
  }
  await approveAll(['giamdoc', 'cfo'], 'INVESTMENT_CASE', 'Hiệu quả đầu tư đạt yêu cầu.');
  const cases = [['Phương án đầu tư Khu đô thị Sông Đà Garden – giai đoạn 2', 'SDG', 1.25e12, 1.78e12, 18.6, 54, 86, ['TD-SDG-01', 'TD-SDG-02']],
    ['Phương án mở rộng Saigon Riverside – tháp S3', 'SRR', 2.1e12, 2.95e12, 16.2, 60, 160, []], ['Phương án đầu tư Hạ Long Bay Villas – phân khu ven biển', 'HLV', 0.86e12, 1.24e12, 21.4, 48, 36, []],
    ['Phương án phát triển An Phú Eco Town', 'APE', 0.64e12, 0.88e12, 14.8, 66, 26, []], ['Phương án nhận chuyển nhượng quỹ đất Nha Trang 2', 'NTS', 1.4e12, 1.92e12, 15.5, 58, 120, []]];
  state.ivm ??= {};
  for (const [i, [title, p, invest, rev, irr, payback, units]] of cases.entries()) {
    if (state.ivm[i]) continue;
    await at(day(-250 + i * 40), 10);
    const c = await tryDo(`case ${p}`, async () => inv.post('/api/v1/ivm/cases', { legalEntityId: state.le.dev, title, projectId: P()[p], totalInvestment: invest, expectedRevenue: rev,
      expectedProfit: rev - invest, irrPct: irr, paybackMonths: payback, assumptions: 'Giá bán bình quân theo khảo sát thị trường quý gần nhất; tốc độ bán 6–8 căn/tháng; lãi vay 10,5%/năm.',
      parcelIds: parcelsOf(p), feasibilityDocumentId: (await feasibility(inv, p))?.id ?? null }));
    if (!c) continue;
    state.ivm[i] = c.id;
    // quarterly cash flow over 5 years, three scenarios
    const lines = [];
    const Qn = 20;
    for (const [sc, f] of [['BASE', 1], ['OPTIMISTIC', 1.12], ['PESSIMISTIC', 0.86]]) {
      for (let q = 0; q < Qn; q++) {
        const land = q === 0 ? invest * 0.32 : 0;
        const build = q >= 1 && q <= 12 ? (invest * 0.55) / 12 : 0;
        const soft = (invest * 0.13) / Qn;
        const sales = q >= 3 ? (rev * f * Math.sin((Math.PI * (q - 2)) / (Qn - 1)) * 1.55) / Qn : 0;
        if (land) lines.push({ scenario: sc, periodNo: q, direction: 'OUTFLOW', categoryCode: 'DAT', description: 'Tiền sử dụng đất', amount: Math.round(land) });
        if (build) lines.push({ scenario: sc, periodNo: q, direction: 'OUTFLOW', categoryCode: 'XAY_DUNG', description: 'Chi phí xây dựng', amount: Math.round(build * (sc === 'PESSIMISTIC' ? 1.08 : 1)) });
        lines.push({ scenario: sc, periodNo: q, direction: 'OUTFLOW', categoryCode: 'QL_BH', description: 'Quản lý, bán hàng', amount: Math.round(soft) });
        if (sales > 0) lines.push({ scenario: sc, periodNo: q, direction: 'INFLOW', categoryCode: 'BAN_HANG', description: 'Tiền thu bán hàng', amount: Math.round(sales) });
      }
    }
    const cf = await tryDo('cashflow', async () => inv.put(`/api/v1/ivm/cases/${c.id}/cashflow`, { periodUnit: 'QUARTER', startDate: day(-240 + i * 40), discountRatePct: 12, financeRatePct: 10.5,
      reinvestRatePct: 6, unitsTotal: units, lines, rowVersion: (await inv.get(`/api/v1/ivm/cases/${c.id}/cashflow`)).rowVersion ?? (await inv.get(`/api/v1/ivm/cases/${c.id}`)).rowVersion }));
    await tryDo('compute', () => inv.post(`/api/v1/ivm/cases/${c.id}/analytics/compute`, { priceSteps: [-10, -5, 0, 5, 10], speedSteps: [-20, -10, 0, 10, 20] }));
    if (i < 3 && cf !== undefined) {
      await tryDo('submit case', async () => inv.post(`/api/v1/ivm/cases/${c.id}/submit`, { rowVersion: await rv(inv, `/api/v1/ivm/cases/${c.id}`) }));
      if (i < 2) await approveAll(['giamdoc', 'cfo'], 'INVESTMENT_CASE', 'Hiệu quả đầu tư đạt yêu cầu.');
    }
  }
  save();
  await realTime();
}

async function targetsAndDashboards() {
  const tp = await as('pho.tgd');
  if (!state.ops?.targets) {
    const lines = [];
    for (let m = -8; m <= 3; m++) {
      const per = month(m).slice(0, 7);
      for (const [p, v, u] of [['SDG', 95e9, 3], ['SRR', 140e9, 4], ['HLV', 70e9, 2], ['BXC', 45e9, 2]]) {
        lines.push({ metricCode: 'SAL_CONTRACT_VALUE', projectId: P()[p], period: per, targetValue: v });
        lines.push({ metricCode: 'SAL_UNITS_SOLD', projectId: P()[p], period: per, targetValue: u });
      }
      lines.push({ metricCode: 'COL_CASH_IN', period: per, targetValue: 120e9 });
      lines.push({ metricCode: 'CRM_LEADS_NEW', period: per, targetValue: 18 });
      lines.push({ metricCode: 'SAL_DEPOSITS', period: per, targetValue: 9 });
    }
    const t = await tryDo('target plan', () => tp.post('/api/v1/rpt/targets/plans', { legalEntityId: state.le.dev, planCode: 'KH-2026', title: 'Kế hoạch kinh doanh năm 2026', periodType: 'MONTH', note: 'Chỉ tiêu theo dự án và toàn công ty', lines }));
    if (t) {
      await tryDo('submit targets', async () => tp.post(`/api/v1/rpt/targets/plans/${t.id}/submit`, { rowVersion: await rv(tp, `/api/v1/rpt/targets/plans/${t.id}`) }));
      await approveAll(['giamdoc', 'cfo'], 'TARGET_PLAN', 'Thông qua kế hoạch.');
      state.ops.targets = t.id; save();
    }
  }
  const tpls = await tryDo('dash templates', () => tp.get('/api/v1/rpt/dashboards/templates'));
  const have = list(await tp.get('/api/v1/rpt/dashboards')).map((d) => d.name);
  for (const t of tpls ?? []) {
    for (const u of ['pho.tgd', 'giamdoc', 'cfo', 'tp.kinhdoanh']) {
      const s = await as(u);
      const mine = list(await s.get('/api/v1/rpt/dashboards')).map((d) => d.name);
      if (mine.includes(t.name) || (u === 'pho.tgd' && have.includes(t.name))) continue;
      await tryDo(`dashboard ${t.code} ${u}`, () => s.post('/api/v1/rpt/dashboards/from-template', { templateCode: t.code, name: t.name }));
    }
  }
}

async function admin() {
  const a = await as('giamdoc');
  const keys = list(await tryDo('api clients', () => a.get('/api/v1/core/api-clients')));
  for (const [name, le] of [['Website landcore.vn – form đăng ký (mẫu)', [state.le.dev]], ['Tích hợp phần mềm kế toán (mẫu)', [state.le.dev]], ['Cổng Zalo OA (mẫu)', [state.le.dev, state.le.dist]]])
    if (!keys.some((k) => k.clientName === name)) await tryDo(`api client ${name}`, () => a.post('/api/v1/core/api-clients', { clientName: name, legalEntityIds: le, expiresAt: new Date(Date.now() + 300 * 864e5).toISOString() }));
  const dl = await as('giamdoc');
  if (!state.ops.delegations) {
    state.ops.delegations = true;
    await tryDo('delegation 1', () => dl.post('/api/v1/wf/delegations', { fromUserId: state.users.giamdoc, toUserId: state.users['pho.tgd'], documentType: 'SALE_CONTRACT', startDate: day(3), endDate: day(14), reason: 'Công tác nước ngoài' }));
    const c = await as('cfo');
    await tryDo('delegation 2', () => c.post('/api/v1/wf/delegations', { fromUserId: state.users.cfo, toUserId: state.users.giamdoc, documentType: 'PAYMENT_REQUEST', startDate: day(1), endDate: day(6), reason: 'Nghỉ phép năm' }));
    await tryDo('delegation 3', () => c.post('/api/v1/wf/delegations', { fromUserId: state.users.cfo, toUserId: state.users['pho.tgd'], documentType: null, startDate: day(20), endDate: day(27), reason: 'Đào tạo dài ngày' }));
  }
}

async function handover() {
  const bg = await as('banggiao');
  if (state.ops?.handover) return;
  const firstRun = !state.ops?.checklists;
  // checklist template for pre-handover / customer inspection
  const items = [['NGOAI', 'MAT_TIEN', 'Mặt tiền, sơn ngoại thất', 'Không nứt, bong tróc'], ['NGOAI', 'CONG', 'Cổng, hàng rào', 'Đóng mở êm, không gỉ sét'],
    ['TRONG', 'TUONG', 'Tường, trần', 'Phẳng, không thấm'], ['TRONG', 'SAN', 'Sàn, ốp lát', 'Không bộp, mạch đều'], ['TRONG', 'CUA', 'Cửa đi, cửa sổ', 'Kín khít, khóa hoạt động'],
    ['ME', 'DIEN', 'Hệ thống điện', 'Đủ nguồn, aptomat hoạt động'], ['ME', 'NUOC', 'Cấp thoát nước', 'Không rò rỉ, thoát nhanh'], ['ME', 'DONG_HO', 'Chỉ số đồng hồ điện nước', 'Ghi nhận khi bàn giao']];
  if (firstRun) for (const [code, name, purpose] of [['CL-BG-NHA', 'Danh mục kiểm tra bàn giao nhà liền kề', 'SITE_INSPECTION'], ['CL-NB-NHA', 'Danh mục nghiệm thu nội bộ trước bàn giao', 'PRE_HANDOVER_INTERNAL']]) {
    const t = await tryDo(`checklist ${code}`, () => bg.post('/api/v1/hdo/checklist-templates', { templateCode: code, templateName: name, purpose, projectId: null,
      items: items.map(([area, ic, iname, crit], k) => ({ seqNo: k + 1, areaCode: area, itemCode: ic, itemName: iname, criteria: crit, resultType: 'PASS_FAIL', photoRequired: 'ON_FAIL', isMandatory: true })) }));
    if (t) await tryDo('activate checklist', async () => bg.post(`/api/v1/hdo/checklist-templates/${t.id}/activate`, { rowVersion: await rv(bg, `/api/v1/hdo/checklist-templates/${t.id}`) }));
  }
  state.ops.checklists = true;
  if (firstRun) for (const [code, name, sev, sla] of [['THAM', 'Thấm, dột', 'MAJOR', 7], ['NUT', 'Nứt tường, trần', 'MAJOR', 10], ['SON', 'Sơn, bả hoàn thiện', 'MINOR', 5], ['CUA', 'Cửa, khóa', 'MINOR', 3], ['DIEN', 'Điện', 'CRITICAL', 2]])
    await tryDo(`defect cat ${code}`, () => bg.post('/api/v1/hdo/defect-categories', { categoryCode: code, categoryName: name, defaultSeverity: sev, slaDays: sla, isActive: true }));
  // handover plans: BXC (land plots, signed early), SDG, SRR (draft). A plan is approved before units are added to it.
  const s = await as('ketoan');
  const existing = list(await bg.get('/api/v1/hdo/plans?pageSize=50'));
  for (const [p, name, start] of [['BXC', 'Kế hoạch bàn giao đất nền Biển Xanh đợt 1', -20], ['SDG', 'Kế hoạch bàn giao nhà liền kề Ngọc Lan đợt 1', 15], ['SRR', 'Kế hoạch bàn giao căn hộ tháp S1', 120]]) {
    let plan = existing.find((x) => x.projectId === P()[p]);
    if (!plan) {
      await at(day(start - 30), 9);
      plan = await tryDo(`handover plan ${p}`, () => bg.post('/api/v1/hdo/plans', { projectId: P()[p], planName: name, plannedStart: day(start), plannedEnd: day(start + 60), ownerUserId: state.users.banggiao, note: 'Theo tiến độ hợp đồng mua bán' }));
      if (!plan) continue;
    }
    if (p === 'SRR') continue;
    const cur = await bg.get(`/api/v1/hdo/plans/${plan.id}`);
    if (cur.status === 'DRAFT') {
      await at(day(start - 28), 10);
      await tryDo('submit plan', () => bg.post(`/api/v1/hdo/plans/${plan.id}/submit`, { rowVersion: cur.rowVersion }));
      await approveAll(['pho.tgd', 'giamdoc'], 'HANDOVER_PLAN', 'Đồng ý kế hoạch bàn giao.');
    }
    await realTime();
    if (!(cur.items ?? []).length) {
      const txs = list(await s.get(`/api/v1/sal/transactions?projectId=${P()[p]}&pageSize=100`)).filter((t) => t.status === 'CONTRACT_SIGNED');
      let n = 0;
      for (const t of txs) if (await tryDo(`add item ${t.id}`, () => bg.post(`/api/v1/hdo/plans/${plan.id}/items`, { transactionId: t.id, plannedDate: day(Math.max(start, 2) + 3 + n * 4) }))) n++;
    }
    if (p === 'BXC') {
      const full = await bg.get(`/api/v1/hdo/plans/${plan.id}`);
      for (const [k, it] of (full.items ?? []).entries()) {
        const id = it.id;
        if (k < 4) await tryDo('invite', async () => bg.post(`/api/v1/hdo/items/${id}/invite`, { rowVersion: await rv(bg, `/api/v1/hdo/items/${id}`) }));
        if (k < 3) await tryDo('schedule', async () => bg.post(`/api/v1/hdo/items/${id}/schedule`, { rowVersion: await rv(bg, `/api/v1/hdo/items/${id}`), appointmentAt: `${day(4 + k * 2)}T02:00:00Z`, location: 'Văn phòng ban quản lý dự án Biển Xanh' }));
      }
    }
  }
  await realTime();
  state.ops.handover = true; save();
}

async function commissions() {
  const s = await as('pho.tgd');
  if (state.ops?.commissionStatements) return;
  await tryDo('recalculate', () => s.post('/api/v1/agy/commission/recalculate', { legalEntityId: state.le.dev }));
  for (const code of ['PGL', 'SVR', 'KNH', 'ACR', 'HDG', 'TPL']) {   // payee tax profile: the partners are companies (VAT invoice, no PIT withholding)
    const tp = await tryDo('tax profile', () => s.get(`/api/v1/agy/partners/${state.agencies[code]}/tax-profile`));
    if (!tp?.payeeType) await tryDo(`tax profile ${code}`, () => s.put(`/api/v1/agy/partners/${state.agencies[code]}/tax-profile`, { payeeType: 'DOANH_NGHIEP', acknowledgeLegalWarning: true, rowVersion: tp?.rowVersion ?? null }));
  }
  for (const st of list(await s.get('/api/v1/agy/commission/statements?status=DRAFT&pageSize=50')))
    await tryDo('submit statement', async () => s.post(`/api/v1/agy/commission/statements/${st.id}/submit`, { rowVersion: await rv(s, `/api/v1/agy/commission/statements/${st.id}`) }));
  for (const code of ['PGL', 'SVR', 'KNH', 'ACR', 'HDG', 'TPL']) {
    if (list(await s.get(`/api/v1/agy/commission/statements?partnerId=${state.agencies[code]}`)).length) continue;
    const st = await tryDo(`statement ${code}`, () => s.post('/api/v1/agy/commission/statements', { legalEntityId: state.le.dev, partnerId: state.agencies[code], periodFrom: day(-270), periodTo: day(0) }));
    if (!st) continue;
    await tryDo('submit statement', async () => s.post(`/api/v1/agy/commission/statements/${st.id}/submit`, { rowVersion: await rv(s, `/api/v1/agy/commission/statements/${st.id}`) }));
  }
  await approveAll(['giamdoc', 'cfo'], 'AGENCY_COMMISSION_STATEMENT', 'Đối chiếu khớp, đồng ý chi.');
  state.ops.commissionStatements = list(await s.get('/api/v1/agy/commission/statements')).length > 0; save();
}

export async function run() {
  state.ops ??= {};
  for (const [name, fn] of Object.entries({ orgChart, milestones, tickets, procurement, assets, finance, investment, targetsAndDashboards, admin, handover, commissions })) {
    if (process.env.LB_OPS_ONLY && !process.env.LB_OPS_ONLY.split(',').includes(name)) continue;
    log(`-- ${name}`);
    try { await fn(); } catch (e) { log(`  ✗ ${name}: ${e.message}`.slice(0, 400)); }
    await realTime();
  }
}
