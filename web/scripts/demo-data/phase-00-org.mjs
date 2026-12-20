// Phase 0 – organisation and access (guide 00 steps 1–3): legal entities, roles, demo staff, role assignments (four-eyes by admin2),
// org chart, approval workflow definitions for every document type.
import { as, state, save, PW, tryDo, log, day } from './lib.mjs';

export const STAFF = [
  // user, full name, role(s), department, position, manager
  ['giamdoc', 'Lê Minh Quân', ['BAN_DIEU_HANH'], 'BGD', 'TGD', null],
  ['pho.tgd', 'Đặng Hoàng Long', ['BAN_DIEU_HANH'], 'BGD', 'PTGD', 'giamdoc'],
  ['cfo', 'Phạm Thu Hà', ['BAN_DIEU_HANH'], 'TCKT', 'GDTC', 'giamdoc'],
  ['tp.kinhdoanh', 'Vũ Thanh Tùng', ['TP_KINH_DOANH'], 'KD', 'TP', 'pho.tgd'],
  ['kd.an', 'Nguyễn Hoài An', ['KINH_DOANH'], 'KD', 'CV_KD', 'tp.kinhdoanh'],
  ['kd.binh', 'Trần Gia Bình', ['KINH_DOANH'], 'KD', 'CV_KD', 'tp.kinhdoanh'],
  ['kd.chi', 'Lê Bảo Chi', ['KINH_DOANH'], 'KD', 'CV_KD', 'tp.kinhdoanh'],
  ['kd.dung', 'Phạm Minh Dũng', ['KINH_DOANH'], 'KD', 'CV_KD', 'tp.kinhdoanh'],
  ['kd.giang', 'Hoàng Thu Giang', ['KINH_DOANH'], 'KD', 'CV_KD', 'tp.kinhdoanh'],
  ['kd.hieu', 'Đỗ Trung Hiếu', ['KINH_DOANH'], 'KD', 'CV_KD', 'tp.kinhdoanh'],
  ['ketoan', 'Bùi Ngọc Lan', ['KE_TOAN'], 'TCKT', 'KT', 'cfo'],
  ['ketoan2', 'Dương Mỹ Linh', ['KE_TOAN'], 'TCKT', 'KT', 'cfo'],
  ['phapche', 'Ngô Đức Minh', ['PHAP_CHE'], 'PC', 'CV_PC', 'pho.tgd'],
  ['thuhoi', 'Đinh Thị Nga', ['THU_HOI_CONG_NO'], 'TCKT', 'CV_TH', 'cfo'],
  ['cskh', 'Mai Phương Thảo', ['CSKH'], 'CSKH', 'CV_CSKH', 'pho.tgd'],
  ['marketing', 'Lý Khánh Vy', ['MARKETING'], 'MKT', 'CV_MKT', 'pho.tgd'],
  ['muasam', 'Trịnh Quốc Bảo', ['MUA_SAM'], 'HCMS', 'CV_MS', 'cfo'],
  ['banggiao', 'Hồ Văn Khoa', ['BAN_GIAO'], 'DA', 'CV_BG', 'pho.tgd'],
  ['duan', 'Tạ Quang Vinh', ['QUAN_LY_DU_AN'], 'DA', 'GDDA', 'pho.tgd'],
];

const ROLES = {
  BAN_DIEU_HANH: ['Ban điều hành', 'Tổng giám đốc, Phó TGĐ, Giám đốc tài chính – duyệt chứng từ và quy tắc nghiệp vụ', () => true],
  TP_KINH_DOANH: ['Trưởng phòng kinh doanh', 'Quản lý đội bán hàng, duyệt chiết khấu báo giá, phân bổ lead',
    (p) => /^(crm|sal|mkt|rpt|ai\.assistant|doc\.document\.(view|upload|generate)|wf\.(instance\.view|delegation))/.test(p)
      || /^(prj|prop|lgl|agy|col|ctr)\..*view$/.test(p) || p === 'sal.quotation.approve' || p === 'rpt.target.manage'],
  KINH_DOANH: ['Chuyên viên kinh doanh', 'Lead, khách hàng, giữ chỗ, báo giá, đặt cọc',
    (p) => /^(crm\.(lead|customer\.(view|create|update|contact)|activity|opportunity|consent)|sal\.(transaction|hold|quotation\.(create|view|accept)|deposit|cancellation\.(create|view)|swap\.(create|view))|doc\.document\.(view|upload|generate)|ai\.assistant|rpt\.(dashboard|report\.view|target\.view)|wf\.instance\.view)/.test(p)
      || /^(prj|prop|lgl|col|ctr|mkt)\..*view$/.test(p)],
  KE_TOAN: ['Kế toán', 'Phiếu thu, công nợ, sổ cái, công nợ phải trả, quỹ',
    (p) => /^(pay\.receipt\.(create|view)|col\.|gl\.(account|journal\.(create|view)|period\.manage)|fin\.(cash|payable|payment\.(request|view)|refund\.request|statement)|pur\.invoice|ast\.|bud\.budget\.(manage|view)|rpt\.|doc\.document\.(view|upload|generate)|doc\.paymentnotice|wf\.instance\.view)/.test(p)
      && !/approve|confirm|reverse|post$|lock$/.test(p) || /^(sal|ctr|crm\.customer)\..*view$/.test(p)],
  PHAP_CHE: ['Pháp chế', 'Hồ sơ pháp lý dự án, cổng mở bán, rà soát hợp đồng',
    (p) => /^(lgl\.(?!salesgate\.(approve|confirm))|land\.parcel\.(view|manage)|ctr\.(contract\.(check|legalreview|view|create|sign\.record)|template\.(manage|view))|doc\.|wf\.instance\.view)/.test(p)
      || /^(prj|prop|sal)\..*view$/.test(p)],
  THU_HOI_CONG_NO: ['Thu hồi công nợ', 'Nhắc nợ, phạt chậm thanh toán, theo dõi lịch thanh toán',
    (p) => /^(col\.(schedule|reminder|penalty\.(view|notice\.manage))|pay\.receipt\.view|crm\.(customer\.(view|contact)|activity)|ctr\.contract\.view|sal\.transaction\.view|doc\.paymentnotice|rpt\.(dashboard|report\.view))/.test(p)],
  CSKH: ['Chăm sóc khách hàng', 'Ticket, lịch hẹn bàn giao, cổng khách hàng',
    (p) => /^(cs\.|crm\.(customer\.(view|contact)|activity)|hdo\.(appointment|defect\.(manage|view)|plan\.view)|doc\.document\.(view|upload))/.test(p) || /^(ctr|sal|col)\..*view$/.test(p)],
  MARKETING: ['Marketing', 'Chiến dịch, chi phí, nguồn lead',
    (p) => /^(mkt\.|crm\.lead\.(view|create|assign)|rpt\.(dashboard|report\.view))/.test(p) || /^prj\..*view$/.test(p)],
  MUA_SAM: ['Mua sắm', 'Nhà cung cấp, đề nghị mua sắm, đơn hàng',
    (p) => /^(pur\.(supplier\.(view|manage)|request\.(create|view)|order\.create|receipt|invoice)|bud\.budget\.view|ast\.asset\.view)/.test(p) || /^prj\..*view$/.test(p)],
  BAN_GIAO: ['Bàn giao', 'Kế hoạch bàn giao, kiểm tra điều kiện, biên bản',
    (p) => /^(hdo\.(?!plan\.approve|handover\.complete|eligibility\.confirm|minutes\.sign)|ops\.milestone\.(view|report)|cs\.ticket\.(view|create))/.test(p) || /^(prj|prop|ctr|col|sal)\..*view$/.test(p)],
  QUAN_LY_DU_AN: ['Quản lý dự án', 'Dự án, phân khu, tiến độ thi công, sản phẩm',
    (p) => /^(prj\.|prop\.(property\.(view|manage|import)|propertytype)|ops\.milestone\.(view|manage|report)|land\.parcel\.(view|manage)|lgl\.(document\.(view|manage)|salesgate\.(view|prepare))|ivm\.case\.(view|manage)|bud\.budget\.view|doc\.document)/.test(p)],
};

export async function run() {
  const admin = await as('admin', null);
  // ---- legal entities
  state.le ??= {};
  const les = await admin.get('/api/v1/core/legal-entities');
  const ensureLe = async (key, body) => {
    const found = les.find((x) => x.legalEntityCode === body.code);
    state.le[key] = found ? found.id : (await admin.post('/api/v1/core/legal-entities', body)).id;
  };
  await ensureLe('holding', { code: 'MAH', legalName: 'Công ty Cổ phần Tập đoàn Địa ốc Minh An (dữ liệu mẫu)', shortName: 'Minh An Holdings', entityType: 'HOLDING', taxCode: '0319990011', isDeveloper: false });
  await ensureLe('dev', { code: 'MAL', legalName: 'Công ty Cổ phần Phát triển Bất động sản Minh An Land (dữ liệu mẫu)', shortName: 'Minh An Land', entityType: 'PROJECT_COMPANY', taxCode: '0319990022', isDeveloper: true });
  await ensureLe('dist', { code: 'MAR', legalName: 'Công ty TNHH Dịch vụ Bất động sản Minh An Realty (dữ liệu mẫu)', shortName: 'Minh An Realty', entityType: 'DISTRIBUTION', taxCode: '0319990033', isDeveloper: false });
  save();
  const allLe = [state.le.holding, state.le.dev, state.le.dist];

  // ---- roles
  const perms = (await admin.get('/api/v1/core/permissions')).map((p) => p.permissionCode);
  const roles = await admin.get('/api/v1/core/roles');
  state.roles ??= {};
  for (const [code, [name, desc, f]] of Object.entries(ROLES)) {
    const ex = roles.find((r) => r.roleCode === code);
    const list = perms.filter((p) => f(p) && p !== 'core.adminunit.import');
    state.roles[code] = ex ? ex.id : (await admin.post('/api/v1/core/roles', { code, name, description: desc, permissions: list })).id;
    log(`role ${code}: ${list.length} permissions`);
  }
  save();

  // ---- workflow ROLE_ASSIGNMENT (approved by the second administrator)
  const defs = await admin.get('/api/v1/wf/definitions');
  if (!defs.some((d) => d.documentType === 'ROLE_ASSIGNMENT'))
    await admin.post('/api/v1/wf/definitions', { workflowCode: 'WF_ROLE_ASSIGN', workflowName: 'Duyệt gán vai trò trọng yếu', documentType: 'ROLE_ASSIGNMENT',
      priority: 100, steps: [{ stepNo: 1, stepName: 'Quản trị viên thứ hai duyệt', approvalMode: 'ANY', approverType: 'TENANT_ADMIN', slaHours: 24 }] });

  // ---- users + role assignments
  const users = await admin.get('/api/v1/core/users');
  state.users ??= {};
  for (const u of users) state.users[u.userName] = u.id;
  for (const [userName, fullName, roleCodes] of STAFF) {
    if (!state.users[userName]) {
      state.users[userName] = (await admin.post('/api/v1/core/users', { userName, email: `${userName.replace('.', '')}@example.com`, fullName,
        phone: null, initialPassword: PW.initial(), legalEntityIds: allLe, defaultLegalEntityId: state.le.dev })).id;
      log(`user ${userName}`);
    }
    const asg = await admin.get(`/api/v1/core/users/${state.users[userName]}/role-assignments`);
    for (const rc of roleCodes)
      if (!asg.some((a) => a.roleId === state.roles[rc] && a.status !== 'REVOKED'))
        await admin.post(`/api/v1/core/users/${state.users[userName]}/role-assignments`, { roleId: state.roles[rc], scope: { v: 1, all: true }, validFrom: day(-280) });
  }
  save();
  // second administrator approves pending assignments
  const admin2 = await as('admin2', null);
  for (let i = 0; i < 5; i++) {
    const tasks = await admin2.get('/api/v1/wf/tasks?box=inbox&documentType=ROLE_ASSIGNMENT&pageSize=100');
    const items = tasks.items ?? tasks;
    if (!items.length) break;
    for (const t of items) await tryDo('approve assignment', () => admin2.post(`/api/v1/wf/tasks/${t.taskId ?? t.id}/act`, { action: 'APPROVE', comment: 'Đã kiểm tra phân quyền theo chức danh.' }));
  }

  // ---- workflow definitions for every business document type
  const types = await admin.get('/api/v1/wf/document-types');
  const bod = state.roles.BAN_DIEU_HANH;
  const twoStep = { SALE_CONTRACT: 'PHAP_CHE', PRICE_LIST: null, QUOTATION_DISCOUNT: 'TP_KINH_DOANH' };
  for (const t of types) {
    if (t.code === 'ROLE_ASSIGNMENT' || defs.some((d) => d.documentType === t.code)) continue;
    const steps = [];
    if (t.code === 'QUOTATION_DISCOUNT') steps.push({ stepNo: 1, stepName: 'Trưởng phòng kinh doanh duyệt', approvalMode: 'ANY', approverType: 'ROLE', approverRoleId: state.roles.TP_KINH_DOANH, slaHours: 8 });
    else if (t.code === 'SALE_CONTRACT' || t.code === 'PRICE_LIST' || t.code === 'BUDGET' || t.code === 'INVESTMENT_CASE') {
      steps.push({ stepNo: 1, stepName: 'Giám đốc khối thẩm định', approvalMode: 'ANY', approverType: 'ROLE', approverRoleId: bod, slaHours: 24 });
    } else steps.push({ stepNo: 1, stepName: 'Ban điều hành duyệt', approvalMode: 'ANY', approverType: 'ROLE', approverRoleId: bod, slaHours: 24 });
    if (t.variants?.length) {
      for (const v of t.variants)
        await tryDo(`wf ${t.code}/${v}`, () => admin.post('/api/v1/wf/definitions', { workflowCode: `WF_${t.code}_${v}`.slice(0, 50), workflowName: `${t.name} (${v})`, documentType: t.code, variant: v, priority: 100, steps }));
    } else
      await tryDo(`wf ${t.code}`, () => admin.post('/api/v1/wf/definitions', { workflowCode: `WF_${t.code}`.slice(0, 50), workflowName: t.name, documentType: t.code, priority: 100, steps }));
  }
  void twoStep;
  log('workflows configured');
}
