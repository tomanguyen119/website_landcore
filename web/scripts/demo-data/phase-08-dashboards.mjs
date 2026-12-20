// Phase 8 – dynamic dashboards (Report Studio datasets) built through the real API by the CEO and shared with the management roles.
// Each one is laid out on the 12-column grid so that it fills a 1600×1000 screen: a KPI row, then two rows of charts.
import { as, state, save, tryDo, log } from './lib.mjs';

const list = (r) => r?.items ?? r ?? [];
const C = (Column, Agg = 'count') => ({ column: Column, agg: Agg });
const cnt = C('Id');
const sum = (c) => C(c, 'sum');
const F = (column, op, value) => ({ column, op, value });
const q = (dataset, dimensions, measures, filters = [], sort = [], limit = 1000) => ({ dataset, dimensions, measures, filters, sort, limit });
const W = (title, type, query, visual, x, y, w, h) => ({ title, type, query, visual: visual ?? {}, x, y, w, h });
const in90 = () => { const d = new Date(); d.setDate(d.getDate() + 90); return d.toISOString().slice(0, 10); };
const SIGNED = F('Status', 'in', ['SIGNED', 'LIQUIDATED']);

export const DASHBOARDS = {
  dashExec: ['Điều hành kinh doanh', 'Toàn cảnh doanh số, tiền về, công nợ và giỏ hàng của tất cả dự án', [
    W('Giá trị HĐ ký trong tháng', 'KPI', q('CONTRACTS', ['SignedMonth'], [sum('ContractValueIncVat')], [SIGNED]), { goodWhen: 'UP' }, 0, 0, 3, 2),
    W('Tiền về trong tháng', 'KPI', q('RECEIPTS', ['ReceiptMonth'], [sum('Amount')]), { goodWhen: 'UP' }, 3, 0, 3, 2),
    W('Dư nợ phải thu', 'KPI', q('INSTALLMENTS', [], [sum('OutstandingAmount')], [F('Status', 'in', ['DUE', 'OVERDUE', 'PARTIALLY_PAID'])]), { goodWhen: 'DOWN' }, 6, 0, 3, 2),
    W('Hợp đồng đã ký trong tháng', 'KPI', q('CONTRACTS', ['SignedMonth'], [cnt], [SIGNED]), { goodWhen: 'UP' }, 9, 0, 3, 2),
    W('Giá trị hợp đồng ký theo tháng', 'LINE', q('CONTRACTS', ['SignedMonth'], [sum('ContractValueIncVat')], [SIGNED]), { area: true }, 0, 2, 8, 4),
    W('Giỏ hàng theo trạng thái', 'PIE', q('INVENTORY', ['SalesStatus'], [cnt]), { donut: true }, 8, 2, 4, 4),
    W('Giá trị hợp đồng theo dự án', 'BAR', q('CONTRACTS', ['ProjectId'], [sum('ContractValueIncVat')], [SIGNED], [{ key: 'sum_ContractValueIncVat', dir: 'desc' }]), { orientation: 'HORIZONTAL' }, 0, 6, 6, 4),
    W('Tiền về theo tháng', 'BAR', q('RECEIPTS', ['ReceiptMonth'], [sum('Amount')]), { x: 'ReceiptMonth' }, 6, 6, 6, 4),
  ]],
  dashSales: ['Kinh doanh – phễu giao dịch', 'Giữ chỗ, đặt cọc, ký hợp đồng theo tháng, theo kênh và theo dự án', [
    W('Giữ chỗ trong tháng', 'KPI', q('SALES_EVENTS', ['EventMonth'], [cnt], [F('EventType', 'eq', 'HOLD_CREATED')]), { goodWhen: 'UP' }, 0, 0, 3, 2),
    W('Đặt cọc trong tháng', 'KPI', q('SALES_EVENTS', ['EventMonth'], [cnt], [F('EventType', 'eq', 'DEPOSITED')]), { goodWhen: 'UP' }, 3, 0, 3, 2),
    W('Ký hợp đồng trong tháng', 'KPI', q('SALES_EVENTS', ['EventMonth'], [cnt], [F('EventType', 'eq', 'CONTRACT_SIGNED')]), { goodWhen: 'UP' }, 6, 0, 3, 2),
    W('Giao dịch hủy / hết hạn', 'KPI', q('SALES_EVENTS', ['EventMonth'], [cnt], [F('EventType', 'in', ['CANCELLED', 'EXPIRED', 'CONTRACT_TERMINATED'])]), { goodWhen: 'DOWN' }, 9, 0, 3, 2),
    W('Sự kiện bán hàng theo tháng', 'BAR', q('SALES_EVENTS', ['EventMonth', 'EventType'], [cnt], [F('EventType', 'in', ['HOLD_CREATED', 'DEPOSITED', 'CONTRACT_SIGNED'])]), { x: 'EventMonth', series: 'EventType', stacked: false }, 0, 2, 8, 4),
    W('Đặt cọc theo kênh bán', 'PIE', q('SALES_EVENTS', ['SalesChannel'], [cnt], [F('EventType', 'eq', 'DEPOSITED')]), { donut: true }, 8, 2, 4, 4),
    W('Hợp đồng ký theo dự án và loại', 'BAR', q('CONTRACTS', ['ProjectId', 'ContractKind'], [cnt], [SIGNED]), { x: 'ProjectId', series: 'ContractKind', stacked: true }, 0, 6, 6, 4),
    W('Giữ chỗ theo dự án', 'BAR', q('SALES_EVENTS', ['ProjectId'], [cnt], [F('EventType', 'eq', 'HOLD_CREATED')], [{ key: 'count_Id', dir: 'desc' }]), { orientation: 'HORIZONTAL' }, 6, 6, 6, 4),
  ]],
  dashInventory: ['Giỏ hàng & tồn kho', 'Số sản phẩm theo trạng thái bán, xây dựng, bàn giao – theo dự án và phân khu', [
    W('Tổng sản phẩm', 'KPI', q('INVENTORY', [], [cnt]), {}, 0, 0, 3, 2),
    W('Đang mở bán', 'KPI', q('INVENTORY', [], [cnt], [F('SalesStatus', 'eq', 'AVAILABLE')]), {}, 3, 0, 3, 2),
    W('Đã đặt cọc', 'KPI', q('INVENTORY', [], [cnt], [F('SalesStatus', 'eq', 'DEPOSITED')]), {}, 6, 0, 3, 2),
    W('Đã ký hợp đồng', 'KPI', q('INVENTORY', [], [cnt], [F('SalesStatus', 'eq', 'CONTRACT_SIGNED')]), {}, 9, 0, 3, 2),
    W('Sản phẩm theo dự án và trạng thái bán', 'BAR', q('INVENTORY', ['ProjectId', 'SalesStatus'], [cnt]), { x: 'ProjectId', series: 'SalesStatus', stacked: true, orientation: 'HORIZONTAL' }, 0, 2, 8, 4),
    W('Trạng thái bán', 'PIE', q('INVENTORY', ['SalesStatus'], [cnt]), { donut: true }, 8, 2, 4, 4),
    W('Sản phẩm theo dự án', 'PIE', q('INVENTORY', ['ProjectId'], [cnt]), { donut: true }, 0, 6, 4, 4),
    W('Sản phẩm theo phân khu', 'BAR', q('INVENTORY', ['SubdivisionId', 'SalesStatus'], [cnt]), { x: 'SubdivisionId', series: 'SalesStatus', stacked: true }, 4, 6, 8, 4),
  ]],
  dashCollection: ['Thu tiền & công nợ – toàn công ty', 'Tiền về theo tháng, tuổi nợ, phải thu so với đã thu và đợt quá hạn theo dự án', [
    W('Tiền về trong tháng', 'KPI', q('RECEIPTS', ['ReceiptMonth'], [sum('Amount')]), { goodWhen: 'UP' }, 0, 0, 4, 2),
    W('Dư nợ còn phải thu', 'KPI', q('RECEIVABLE_AGING', [], [sum('OutstandingAmount')]), { goodWhen: 'DOWN' }, 4, 0, 4, 2),
    W('Dư nợ quá hạn (sau ân hạn)', 'KPI', q('RECEIVABLE_AGING', [], [sum('OutstandingAmount')], [F('IsPastGrace', 'eq', 1)]), { goodWhen: 'DOWN' }, 8, 0, 4, 2),
    W('Tiền về theo tháng', 'LINE', q('RECEIPTS', ['ReceiptMonth'], [sum('Amount')]), { area: true }, 0, 2, 8, 4),
    W('Tuổi nợ phải thu', 'BAR', q('RECEIVABLE_AGING', ['AgingBucket'], [sum('OutstandingAmount')]), { x: 'AgingBucket' }, 8, 2, 4, 4),
    W('Phải thu và đã thu theo tháng đến hạn', 'BAR', q('INSTALLMENTS', ['DueMonth'], [sum('AmountDue'), sum('AmountPaid')], [F('DueDate', 'lte', new Date().toISOString().slice(0, 10))]), { x: 'DueMonth' }, 0, 6, 8, 4),
    W('Tiền về theo hình thức', 'PIE', q('RECEIPTS', ['Method'], [sum('Amount')]), { donut: true }, 8, 6, 4, 4),
  ]],
  dashAgency: ['Đại lý & hoa hồng', 'Doanh số kênh đại lý và hoa hồng theo đối tác, giai đoạn, trạng thái', [
    W('Hoa hồng đã ghi nhận', 'KPI', q('COMMISSION_LINES', [], [sum('Amount')], [F('Status', 'in', ['EARNED', 'IN_STATEMENT', 'PAID'])]), { goodWhen: 'UP' }, 0, 0, 4, 2),
    W('Giao dịch qua đại lý', 'KPI', q('AGENCY_SALES', [], [cnt]), { goodWhen: 'UP' }, 4, 0, 4, 2),
    W('Hoa hồng chờ điều kiện', 'KPI', q('COMMISSION_LINES', [], [sum('Amount')], [F('Status', 'eq', 'PENDING')]), {}, 8, 0, 4, 2),
    W('Hoa hồng theo đại lý', 'BAR', q('COMMISSION_LINES', ['PartnerName'], [sum('Amount')], [], [{ key: 'sum_Amount', dir: 'desc' }]), { orientation: 'HORIZONTAL' }, 0, 2, 8, 4),
    W('Hoa hồng theo dự án', 'PIE', q('COMMISSION_LINES', ['ProjectId'], [sum('Amount')]), { donut: true }, 8, 2, 4, 4),
    W('Sự kiện bán hàng qua đại lý', 'BAR', q('AGENCY_SALES', ['PartnerName', 'EventType'], [cnt]), { x: 'PartnerName', series: 'EventType', stacked: true }, 0, 6, 8, 4),
    W('Giao dịch đại lý theo dự án', 'PIE', q('AGENCY_SALES', ['ProjectId'], [cnt]), { donut: true }, 8, 6, 4, 4),
  ]],
  dashMarketing: ['Marketing, lead & chiến dịch', 'Lead mới theo nguồn, chuyển đổi, chi phí chiến dịch', [
    W('Lead mới trong tháng', 'KPI', q('LEADS', ['CreatedMonth'], [cnt]), { goodWhen: 'UP' }, 0, 0, 4, 2),
    W('Lead đã chuyển đổi', 'KPI', q('LEADS', ['CreatedMonth'], [cnt], [F('Status', 'eq', 'CONVERTED')]), { goodWhen: 'UP' }, 4, 0, 4, 2),
    W('Chi phí chiến dịch', 'KPI', q('MARKETING_FUNNEL', [], [sum('CostAmount')]), { goodWhen: 'DOWN' }, 8, 0, 4, 2),
    W('Lead theo tháng và nguồn', 'BAR', q('LEADS', ['CreatedMonth', 'SourceChannel'], [cnt]), { x: 'CreatedMonth', series: 'SourceChannel', stacked: true }, 0, 2, 8, 4),
    W('Trạng thái lead', 'PIE', q('LEADS', ['Status'], [cnt]), { donut: true }, 8, 2, 4, 4),
    W('Chi phí theo chiến dịch', 'BAR', q('MARKETING_FUNNEL', ['CampaignName'], [sum('CostAmount')], [], [{ key: 'sum_CostAmount', dir: 'desc' }]), { orientation: 'HORIZONTAL' }, 0, 6, 6, 4),
    W('Lead theo dự án', 'BAR', q('LEADS', ['ProjectId', 'Status'], [cnt]), { x: 'ProjectId', series: 'Status', stacked: true }, 6, 6, 6, 4),
  ]],
  dashCashflow: ['Dòng tiền & ngân sách', 'Kế hoạch thu theo lịch thanh toán so với tiền về, ngân sách so với cam kết mua sắm', [
    W('Tiền về lũy kế', 'KPI', q('RECEIPTS', [], [sum('Amount')]), { goodWhen: 'UP' }, 0, 0, 3, 2),
    W('Ngân sách đã duyệt', 'KPI', q('BUDGET_COMMITMENT', [], [sum('BudgetAmount')]), {}, 3, 0, 3, 2),
    W('Đã cam kết (đơn mua)', 'KPI', q('PURCHASE_ORDERS', [], [sum('OrderedAmount')], [F('IsCommitted', 'eq', 1)]), {}, 6, 0, 3, 2),
    W('Phải thu theo lịch', 'KPI', q('INSTALLMENTS', [], [sum('AmountDue')]), {}, 9, 0, 3, 2),
    W('Kế hoạch thu (đến hạn) và thực thu theo tháng', 'BAR', q('INSTALLMENTS', ['DueMonth'], [sum('AmountDue'), sum('AmountPaid')], [F('DueDate', 'lte', in90())]), { x: 'DueMonth' }, 0, 2, 12, 4),
    W('Cam kết mua sắm theo dự án và mã chi phí', 'BAR', q('PURCHASE_ORDERS', ['ProjectId', 'CostCode'], [sum('OrderedAmount')]), { x: 'ProjectId', series: 'CostCode', stacked: true, orientation: 'HORIZONTAL' }, 0, 6, 7, 4),
    W('Cam kết mua sắm theo nhà cung cấp', 'PIE', q('PURCHASE_ORDERS', ['SupplierName'], [sum('OrderedAmount')]), { donut: true }, 7, 6, 5, 4),
  ]],
};

// Month-bucketed widgets count closed months only: a KPI then compares last month with the month before (not a half month with a full one),
// and trend lines do not dip at the right edge.
const MONTH_DATE = { SignedMonth: 'SignedDate', ReceiptMonth: 'ReceiptDate', EventMonth: 'EventDate', CreatedMonth: 'CreatedDate' };
const lastClosedDay = () => { const d = new Date(); d.setUTCDate(0); return d.toISOString().slice(0, 10); };
for (const [, , widgets] of Object.values(DASHBOARDS))
  for (const w of widgets) {
    const m = w.query.dimensions.find((x) => MONTH_DATE[x]);
    if (m && !w.query.filters.some((f) => f.column === MONTH_DATE[m])) w.query.filters.push(F(MONTH_DATE[m], 'lte', lastClosedDay()));
  }

export async function run() {
  const ceo = await as('giamdoc');
  state.dashboards ??= {};
  const roles = state.roles ?? {};
  const shares = ['BAN_DIEU_HANH', 'TP_KINH_DOANH', 'KE_TOAN'].filter((r) => roles[r]).map((r) => ({ targetType: 'ROLE', targetId: roles[r] }));
  const mine = list(await ceo.get('/api/v1/rpt/dashboards'));
  for (const [key, [name, description, widgets]] of Object.entries(DASHBOARDS)) {
    const body = { name, description, visibility: 'SHARED_TARGETED', widgets, shares };
    const ex = mine.find((d) => (d.name ?? d.dashboardName) === name && d.id !== undefined && !d.templateCode);
    let r;
    if (ex) { const cur = await ceo.get(`/api/v1/rpt/dashboards/${ex.id}`); r = await tryDo(`update ${name}`, () => ceo.put(`/api/v1/rpt/dashboards/${ex.id}`, { ...body, rowVersion: cur.rowVersion })); r ??= ex; }
    else r = await tryDo(`dashboard ${name}`, () => ceo.post('/api/v1/rpt/dashboards', body));
    if (r?.id) state.dashboards[key] = r.id;
  }
  // the executive dashboard is the CEO's home page
  if (state.dashboards.dashExec) await tryDo('home', () => ceo.put('/api/v1/rpt/dashboards/home', { dashboardId: state.dashboards.dashExec }));
  log('dashboards', state.dashboards);
  save();
}
