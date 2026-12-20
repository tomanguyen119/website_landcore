// Admin API client. Session = HttpOnly cookie set by the API; nothing sensitive is kept in JS/localStorage.
export class ApiError extends Error { constructor(public status: number, public body: unknown) { super(`HTTP ${status}`); } }

export async function api<T>(url: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(url, {
    ...init, credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'landcore-admin', ...(init.headers || {}) },
  });
  let body: unknown = null;
  try { body = await res.json(); } catch { /* empty */ }
  if (!res.ok) throw new ApiError(res.status, body);
  return (body as { data: T }).data;
}

export interface Me { id: number; email: string; name: string; role: string }
export interface LeadRow {
  id: number; code: string; type: string; status: string; fullName: string; companyName?: string; phone?: string; email?: string; industry?: string;
  modules?: string; package?: string; leadSource?: string; resource?: string; score?: number; overdue?: boolean; locale: string; utmSource?: string; utmCampaign?: string; createdAt: string; assignedToId?: number; assignedToName?: string;
}
export interface LeadDetail {
  lead: LeadRow & Record<string, string | number | null | undefined>;
  activities: { id: number; type: string; note?: string; fromStatus?: string; toStatus?: string; createdAt: string; actorName?: string }[];
  emails: { kind: string; status: string; attempts: number; createdAt: string; sentAt?: string }[];
}
export const STATUSES: [string, string][] = [
  ['NEW', 'Mới'], ['CONTACTED', 'Đã liên hệ'], ['QUALIFIED', 'Đủ điều kiện'], ['DEMO_SCHEDULED', 'Đã hẹn demo'], ['PROPOSAL_SENT', 'Đã gửi đề xuất'],
  ['NEGOTIATION', 'Đàm phán'], ['WON', 'Thành công'], ['LOST', 'Thất bại'],
];
export const statusLabel = (s: string) => STATUSES.find(x => x[0] === s)?.[1] ?? s;

export const TYPES: [string, string][] = [['CONTACT', 'Liên hệ'], ['DEMO', 'Demo'], ['QUOTE', 'Báo giá'], ['CALLBACK', 'Gọi lại'], ['RESOURCE', 'Tải tài liệu']];
export const typeLabel = (t: string) => TYPES.find(x => x[0] === t)?.[1] ?? t;
/** Same codes as LeadRules.Packages in the API (LandCore pricing page). */
export const PACKAGES: [string, string][] = [['STARTER', 'Starter'], ['BUSINESS', 'Business'], ['PROFESSIONAL', 'Professional'], ['ENTERPRISE', 'Enterprise'], ['ON_PREMISE', 'On-Premise'], ['UNSURE', 'Chưa chọn gói']];
const label = (list: [string, string][], v: unknown) => (v == null || v === '' ? '' : list.find(x => x[0] === v)?.[1] ?? String(v));
export const packageLabel = (v: unknown) => label(PACKAGES, v);
export const INDUSTRIES: [string, string][] = [
  ['DEVELOPER', 'Chủ đầu tư / phát triển dự án'], ['INVESTMENT', 'Công ty đầu tư BĐS'], ['AGENCY', 'Sàn / đại lý phân phối'], ['BROKERAGE', 'Công ty môi giới'],
  ['PROPERTY_MANAGEMENT', 'Quản lý vận hành BĐS'], ['INDUSTRIAL', 'BĐS công nghiệp'], ['COMMERCIAL', 'BĐS thương mại'], ['RESIDENTIAL', 'BĐS nhà ở'], ['OTHER', 'Khác'],
];
export const JOB_TITLES: [string, string][] = [
  ['OWNER_CEO', 'Chủ doanh nghiệp / CEO'], ['BOARD', 'Ban điều hành'], ['DIRECTOR', 'Giám đốc khối / phòng'], ['MANAGER', 'Trưởng / phó phòng'],
  ['IT', 'CNTT / chuyển đổi số'], ['SPECIALIST', 'Chuyên viên'], ['OTHER', 'Khác'],
];
export const DEPLOYMENTS: [string, string][] = [['CLOUD', 'Cloud'], ['ON_PREMISE', 'On-premise'], ['HYBRID', 'Hybrid'], ['UNDECIDED', 'Chưa xác định']];
export const MODULES: [string, string][] = [
  ['PROJECTS', 'Dự án'], ['INVENTORY', 'Quỹ đất & giỏ hàng'], ['PLANNING', 'Quy hoạch tổng thể'], ['LEGAL', 'Pháp lý & cổng mở bán'], ['PRICING', 'Bảng giá & chính sách'],
  ['CRM', 'CRM'], ['SALES', 'Bán hàng'], ['BROKERS', 'Đại lý & môi giới'], ['MARKETING', 'Marketing'], ['CONTRACTS', 'Hợp đồng'], ['FINANCE', 'Tài chính & thu tiền'],
  ['ACCOUNTING', 'Kế toán'], ['INVESTMENT', 'Phân tích đầu tư'], ['HANDOVER', 'Bàn giao & CSKH'], ['DOCUMENTS', 'Tài liệu & quy trình'], ['ANALYTICS', 'Báo cáo & phân tích'],
  ['OPERATIONS', 'Mua sắm, ngân sách, tài sản'], ['PORTALS', 'Cổng khách hàng & đại lý'], ['ADMINISTRATION', 'Quản trị & bảo mật'], ['AI', 'AI Intelligence'],
];
export const industryLabel = (v: unknown) => label(INDUSTRIES, v);
export const jobTitleLabel = (v: unknown) => label(JOB_TITLES, v);
export const deploymentLabel = (v: unknown) => label(DEPLOYMENTS, v);
export const modulesLabel = (v: unknown) => (typeof v === 'string' && v ? v.split(',').map(m => label(MODULES, m)).join(', ') : '');
/** Same thresholds as AdminEndpoints.ScoreSql. */
export const priorityOf = (score = 0) => (score >= 50 ? 'HIGH' : score >= 25 ? 'MEDIUM' : 'LOW');
export const PRIORITIES: [string, string][] = [['HIGH', 'Ưu tiên cao'], ['MEDIUM', 'Trung bình'], ['LOW', 'Thấp']];

/** CSV export (ADMIN only on the server). Fetched with the CSRF header, then saved as a file. */
export async function downloadCsv(query: URLSearchParams) {
  const res = await fetch(`/api/admin/leads/export?${query}`, { credentials: 'same-origin', headers: { 'X-Requested-With': 'landcore-admin' } });
  if (!res.ok) throw new ApiError(res.status, null);
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = `landcore-leads-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
