// Chuỗi của biểu mẫu lead (Liên hệ / Demo / Nhận báo giá), biểu mẫu gọi lại và trang Cảm ơn – thuộc ui.ts (ui.form, ui.callback, ui.thanks).
// Mã lựa chọn phải trùng LeadRules trong api/src/LandcoreWeb.Api/Leads/LeadModels.cs.
type Opt = [string, string][];

export const form = {
  asideTitle: 'Bạn sẽ nhận được',
  fields: {
    fullName: 'Họ tên', companyName: 'Công ty', email: 'Email', phone: 'Số điện thoại', jobTitle: 'Chức vụ', industry: 'Ngành nghề',
    companySize: 'Quy mô doanh nghiệp', projectCount: 'Số lượng dự án', modules: 'Nhu cầu triển khai', modulesHint: 'Chọn một hoặc nhiều phân hệ',
    deploymentMode: 'Hình thức triển khai', package: 'Gói quan tâm', requirements: 'Nội dung yêu cầu', preferredDate: 'Ngày mong muốn demo',
    requirementsPlaceholder: 'Ví dụ: 3 dự án đang mở bán, cần quản lý giỏ hàng theo phân khu, giữ chỗ qua đại lý và theo dõi công nợ theo đợt…',
    consent: 'Tôi đồng ý để LandCore / xFlow AI xử lý thông tin trên nhằm liên hệ tư vấn theo', consentLink: 'Chính sách bảo mật',
    requiredHint: 'Trường bắt buộc', select: 'Chọn…', honeypot: 'Để trống ô này', optional: 'không bắt buộc',
  },
  options: {
    industry: [
      ['DEVELOPER', 'Chủ đầu tư / phát triển dự án'], ['INVESTMENT', 'Công ty đầu tư bất động sản'], ['AGENCY', 'Sàn / đại lý phân phối'], ['BROKERAGE', 'Công ty môi giới'],
      ['PROPERTY_MANAGEMENT', 'Quản lý vận hành bất động sản'], ['INDUSTRIAL', 'Bất động sản công nghiệp'], ['COMMERCIAL', 'Bất động sản thương mại'], ['RESIDENTIAL', 'Bất động sản nhà ở'], ['OTHER', 'Khác'],
    ] as Opt,
    jobTitle: [
      ['OWNER_CEO', 'Chủ doanh nghiệp / CEO'], ['BOARD', 'Ban điều hành'], ['DIRECTOR', 'Giám đốc khối / phòng'], ['MANAGER', 'Trưởng / phó phòng'],
      ['IT', 'CNTT / chuyển đổi số'], ['SPECIALIST', 'Chuyên viên'], ['OTHER', 'Khác'],
    ] as Opt,
    companySize: [['1-50', 'Dưới 50 nhân sự'], ['51-200', '51 – 200 nhân sự'], ['201-500', '201 – 500 nhân sự'], ['501-1000', '501 – 1.000 nhân sự'], ['1000+', 'Trên 1.000 nhân sự']] as Opt,
    projectCount: [['0', 'Chưa có dự án đang triển khai'], ['1-2', '1 – 2 dự án'], ['3-5', '3 – 5 dự án'], ['6-10', '6 – 10 dự án'], ['11-20', '11 – 20 dự án'], ['20+', 'Trên 20 dự án']] as Opt,
    deploymentMode: [['CLOUD', 'Cloud'], ['ON_PREMISE', 'On-premise (máy chủ doanh nghiệp)'], ['HYBRID', 'Kết hợp (hybrid)'], ['UNDECIDED', 'Chưa xác định']] as Opt,
    package: [['STARTER', 'Starter'], ['BUSINESS', 'Business'], ['PROFESSIONAL', 'Professional'], ['ENTERPRISE', 'Enterprise'], ['ON_PREMISE', 'On-Premise'], ['UNSURE', 'Chưa xác định – cần tư vấn']] as Opt,
    modules: [
      ['PROJECTS', 'Quản lý dự án'], ['PLANNING', 'Cấu trúc & quy hoạch dự án'], ['INVENTORY', 'Quỹ đất & bảng hàng'], ['LEGAL', 'Pháp lý & cổng mở bán'], ['INVESTMENT', 'Phân tích đầu tư'],
      ['PRICING', 'Bảng giá & chính sách'], ['CRM', 'CRM'], ['SALES', 'Bán hàng'], ['BROKERS', 'Đại lý & hoa hồng'], ['MARKETING', 'Marketing'], ['CONTRACTS', 'Hợp đồng'],
      ['FINANCE', 'Tài chính & thu tiền'], ['ACCOUNTING', 'Kế toán'], ['OPERATIONS', 'Mua sắm, ngân sách, tài sản'], ['HANDOVER', 'Bàn giao & CSKH'],
      ['DOCUMENTS', 'Tài liệu & quy trình duyệt'], ['ANALYTICS', 'Báo cáo & phân tích'], ['PORTALS', 'Cổng khách hàng & đại lý'], ['ADMINISTRATION', 'Quản trị & bảo mật'], ['AI', 'AI Intelligence'],
    ] as Opt,
  },
  errors: {
    required: 'Vui lòng nhập thông tin này.', email: 'Email không hợp lệ.', phone: 'Số điện thoại không hợp lệ (9–15 chữ số).',
    consent: 'Bạn cần đồng ý với chính sách bảo mật để gửi yêu cầu.', modules: 'Chọn ít nhất một nhu cầu triển khai.', tooLong: 'Nội dung quá dài.',
    summary: 'Vui lòng kiểm tra các trường được đánh dấu.', network: 'Không gửi được yêu cầu. Vui lòng kiểm tra kết nối và thử lại.',
    rateLimited: 'Bạn đã gửi quá nhiều yêu cầu. Vui lòng thử lại sau ít phút.', server: 'Hệ thống đang bận. Vui lòng thử lại sau.', invalid: 'Giá trị không hợp lệ.',
  },
  groups: { contact: 'Thông tin liên hệ', company: 'Doanh nghiệp', needs: 'Nhu cầu' },
  selectAll: 'Chọn tất cả', clearAll: 'Bỏ chọn', selected: 'đã chọn',
  nextTitle: 'Sau khi gửi yêu cầu',
  nextSteps: [
    { title: 'Nhận mã yêu cầu', text: 'Hệ thống ghi nhận và hiển thị mã yêu cầu ngay sau khi gửi.' },
    { title: 'Chuyên viên liên hệ', text: 'Chuyên viên LandCore liên hệ để làm rõ quy trình, quy mô và phân hệ quan tâm.' },
    { title: 'Demo hoặc đề xuất', text: 'Buổi demo trên hệ thống thật, đề xuất lộ trình hoặc báo giá theo đúng phạm vi đã thống nhất.' },
  ],
  sending: 'Đang gửi…',
  privacyNote: 'Thông tin chỉ dùng để liên hệ tư vấn, được bảo vệ theo quy định về bảo vệ dữ liệu cá nhân và không chia sẻ cho bên thứ ba.',
};


export const thanks = {
  metaTitle: 'Cảm ơn anh/chị đã liên hệ – LandCore',
  title: 'Cảm ơn anh/chị đã quan tâm đến LandCore.',
  text: 'Chuyên viên LandCore sẽ liên hệ để tìm hiểu nhu cầu và trao đổi phương án phù hợp.',
  quoteTitle: 'Đã nhận yêu cầu báo giá.',
  quoteText: 'Chuyên viên LandCore sẽ liên hệ để làm rõ phạm vi (người dùng, dự án, phân hệ, hình thức triển khai) trước khi gửi báo giá.',
  demoTitle: 'Đã nhận yêu cầu đặt lịch demo.',
  demoText: 'Chuyên viên LandCore sẽ liên hệ để thống nhất thời gian và nội dung buổi demo theo nghiệp vụ của doanh nghiệp.',
  code: 'Mã yêu cầu của anh/chị',
  emailNote: 'Nếu đã nhập email, anh/chị sẽ nhận được e-mail xác nhận kèm mã yêu cầu.',
  next: 'Trong lúc chờ',
  links: { ai: 'Khám phá AI Intelligence', pricing: 'Xem các gói LandCore', compare: 'LandCore so với bảng tính', security: 'Bảo mật & tuân thủ' },
};
