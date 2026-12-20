// Bảng giá LandCore: 5 gói KHÔNG kèm giá, KHÔNG cam kết SLA. Phạm vi phân hệ đối chiếu LANDCORE-FEATURE-INVENTORY.md;
// cách đóng gói là gợi ý – phạm vi chính thức được chốt trong báo giá. Cũng chứa nội dung các trang Liên hệ / Demo / Nhận báo giá / Cảm ơn.
import type { FeatureKey } from '../../i18n/routes';
import type { Cell, PackageContent, PackageKey, ScopeNote } from '../pricing-keys';
export type { Cell, PackageContent, PackageKey, ScopeNote } from '../pricing-keys';

export interface LeadPageText { metaTitle: string; metaDescription: string; eyebrow: string; title: string; lead: string; submit: string; aside: string[] }

export const pricing = {
  metaTitle: 'Bảng giá LandCore – 5 gói theo quy mô, báo giá theo nhu cầu | LandCore',
  metaDescription: 'Các gói LandCore Starter, Business, Professional, Enterprise và On-Premise cho chủ đầu tư, sàn và doanh nghiệp bất động sản. Không có giá niêm yết: chi phí tính theo người dùng, dự án, phân hệ, triển khai, tích hợp và mức sử dụng AI.',
  eyebrow: 'Bảng giá',
  title: 'Đầu tư đúng phạm vi doanh nghiệp cần',
  lead: 'Mỗi doanh nghiệp bất động sản có số dự án, mô hình bán hàng và cách quản trị khác nhau. LandCore không niêm yết giá cố định: chúng tôi tìm hiểu nhu cầu rồi gửi báo giá tách bạch theo từng hạng mục.',
  heroPoints: ['5 gói từ khởi đầu tới tập đoàn và triển khai on-premise', 'Báo giá tách bạch: phần mềm, triển khai, tích hợp, AI, hỗ trợ', 'Mở rộng phân hệ khi doanh nghiệp tăng trưởng'],
  ctaQuote: 'Nhận báo giá theo nhu cầu', ctaDemo: 'Đặt lịch Demo', ctaContact: 'Trao đổi với chuyên gia',

  packagesEyebrow: 'Các gói LandCore',
  packagesTitle: '5 gói theo quy mô và mô hình vận hành',
  packagesLead: 'Giá không công khai: mỗi phương án được báo giá theo phạm vi thực tế. Danh sách dưới đây giúp doanh nghiệp định hình nhu cầu trước khi trao đổi.',
  priceLabel: 'Báo giá theo nhu cầu',
  audienceLabel: 'Phù hợp với',
  recommended: 'Phổ biến',
  scopeNotes: { live: 'Có sẵn', partial: 'Một phần', service: 'Theo dự án' } as Record<ScopeNote, string>,
  scopeLegend: '“Một phần”: chức năng đã có nhưng còn giới hạn, được nêu rõ khi tư vấn. “Theo dự án”: dịch vụ hoặc tích hợp thực hiện theo phạm vi, báo giá riêng.',
  packages: {
    starter: {
      name: 'Starter', tagline: 'Số hóa giỏ hàng và bán hàng',
      audience: 'Chủ đầu tư hoặc sàn mới bắt đầu số hóa, quản lý một vài dự án và một đội kinh doanh.',
      items: [
        { text: 'Dự án, giai đoạn, cây phân khu / tòa' }, { text: 'Bảng hàng sản phẩm và trạng thái căn' }, { text: 'Bảng giá, chính sách bán hàng, khuyến mãi' },
        { text: 'CRM: lead, khách hàng, cơ hội' }, { text: 'Giữ chỗ, báo giá, đặt cọc' }, { text: 'Bảng điều hành KPI' }, { text: 'Phân quyền, nhật ký kiểm toán' },
      ],
      cta: 'Nhận báo giá Starter',
    },
    business: {
      name: 'Business', tagline: 'Khép kín bán hàng – hợp đồng – thu tiền', recommended: true,
      audience: 'Chủ đầu tư đang mở bán nhiều phân khu, làm việc với đại lý và cần kiểm soát hợp đồng, công nợ.',
      includesPrev: 'Toàn bộ Starter, thêm:',
      items: [
        { text: 'Pháp lý dự án và cổng mở bán' }, { text: 'Đại lý, phân giỏ, hoa hồng' }, { text: 'Hợp đồng mua bán, phụ lục, ký hai người' },
        { text: 'Lịch thanh toán, phiếu thu, công nợ theo đợt' }, { text: 'Marketing: chiến dịch, chi phí trên mỗi lead' }, { text: 'Quy trình phê duyệt dùng chung' },
      ],
      cta: 'Nhận báo giá Business',
    },
    professional: {
      name: 'Professional', tagline: 'Từ đầu tư tới bàn giao và kế toán',
      audience: 'Doanh nghiệp phát triển nhiều dự án, cần nối dữ liệu đầu tư, ngân sách, kế toán và bàn giao.',
      includesPrev: 'Toàn bộ Business, thêm:',
      items: [
        { text: 'Quỹ đất và phân tích hiệu quả đầu tư' }, { text: 'Sổ cái, hạch toán tự động có điều chỉnh, khấu hao' }, { text: 'Bàn giao và chăm sóc khách hàng' },
        { text: 'Báo cáo tự thiết kế, kế hoạch / chỉ tiêu' }, { text: 'Cổng khách hàng và đại lý', note: 'partial' }, { text: 'AI Intelligence (tùy chọn)', note: 'partial' },
      ],
      cta: 'Nhận báo giá Professional',
    },
    enterprise: {
      name: 'Enterprise', tagline: 'Tập đoàn, nhiều pháp nhân',
      audience: 'Tập đoàn, tổng công ty có nhiều pháp nhân, nhiều dự án và yêu cầu tích hợp với hệ thống sẵn có.',
      includesPrev: 'Toàn bộ Professional, thêm:',
      items: [
        { text: 'Đa pháp nhân, cách ly dữ liệu theo pháp nhân' }, { text: 'Mua sắm, ngân sách theo mã chi phí, tài sản' }, { text: 'Cổng khách hàng, đại lý, nhà cung cấp', note: 'partial' },
        { text: '12 AI Agent theo vai trò', note: 'partial' }, { text: 'Khóa API cho hệ thống đối tác' }, { text: 'Tích hợp hệ thống sẵn có', note: 'service' },
      ],
      cta: 'Trao đổi giải pháp Enterprise',
    },
    onpremise: {
      name: 'On-Premise', tagline: 'Cài trên hạ tầng của doanh nghiệp',
      audience: 'Doanh nghiệp yêu cầu dữ liệu nằm trên máy chủ của mình hoặc trung tâm dữ liệu riêng.',
      includesPrev: 'Phạm vi phân hệ như Enterprise hoặc theo lựa chọn, triển khai:',
      items: [
        { text: 'Docker trên Linux, hoặc Windows Server + IIS' }, { text: 'SQL Server 2014 trở lên' }, { text: 'Sao lưu, khôi phục, giám sát theo runbook' },
        { text: 'Bí mật và khóa mã hóa do doanh nghiệp quản lý' }, { text: 'Cài đặt, chuyển giao vận hành', note: 'service' },
      ],
      cta: 'Nhận báo giá On-Premise',
    },
  } as Record<PackageKey, PackageContent>,

  factorsEyebrow: 'Yếu tố chi phí',
  factorsTitle: 'Báo giá LandCore được tính từ 10 yếu tố',
  factorsLead: 'Báo giá liệt kê riêng từng hạng mục để doanh nghiệp thấy rõ mình trả cho điều gì.',
  factors: [
    { title: 'Số người dùng', text: 'Người dùng nội bộ theo vai trò; tài khoản cổng khách hàng / đại lý được tính riêng.' },
    { title: 'Số dự án', text: 'Số dự án và phân khu vận hành đồng thời trên hệ thống.' },
    { title: 'Phân hệ', text: 'Các phân hệ được kích hoạt: bán hàng, hợp đồng, tài chính, kế toán, đầu tư…' },
    { title: 'Quy mô dữ liệu', text: 'Số sản phẩm, giao dịch, tài liệu và lượng dữ liệu cần chuyển đổi.' },
    { title: 'Hình thức triển khai', text: 'Cloud, on-premise hoặc kết hợp; yêu cầu hạ tầng, sao lưu và giám sát.' },
    { title: 'Tích hợp API', text: 'Kết nối hệ thống kế toán, ngân hàng, tổng đài, website… qua khóa API đối tác.' },
    { title: 'Mức sử dụng AI', text: 'Chi phí gọi mô hình theo ngân sách tháng doanh nghiệp đặt; khóa API AI do doanh nghiệp cung cấp.' },
    { title: 'Triển khai', text: 'Khảo sát, cấu hình quy tắc nghiệp vụ, quy trình duyệt, nhập dữ liệu, nghiệm thu.' },
    { title: 'Đào tạo', text: 'Đào tạo quản trị hệ thống và người dùng theo vai trò.' },
    { title: 'Bảo trì & hỗ trợ', text: 'Cập nhật phiên bản, hỗ trợ kỹ thuật theo phạm vi thỏa thuận trong hợp đồng.' },
  ],

  tableEyebrow: 'So sánh',
  tableTitle: 'Phân hệ theo từng gói',
  tableLead: 'Bảng tham khảo dựa trên các phân hệ thực có của LandCore. Cách đóng gói cuối cùng được chốt trong báo giá theo nhu cầu của doanh nghiệp.',
  tablePick: 'Xem phân hệ của gói',
  tableModule: 'Phân hệ',
  cells: { yes: 'Bao gồm', option: 'Tùy chọn', no: 'Không gồm' } as Record<Cell, string>,
  tableGroups: [
    { title: 'Quỹ đất & dự án', rows: ['projects', 'planning', 'inventory', 'legal', 'investment'] },
    { title: 'Kinh doanh', rows: ['pricing', 'crm', 'sales', 'brokers', 'marketing', 'contracts'] },
    { title: 'Tài chính & vận hành', rows: ['finance', 'accounting', 'operations', 'handover'] },
    { title: 'Nền tảng', rows: ['documents', 'analytics', 'portals', 'administration', 'ai'] },
  ] as { title: string; rows: (FeatureKey | 'ai')[] }[],
  moduleNames: {
    projects: 'Quản lý dự án', planning: 'Cấu trúc & quy hoạch dự án', inventory: 'Quỹ đất & bảng hàng', legal: 'Pháp lý & cổng mở bán', investment: 'Phân tích đầu tư',
    pricing: 'Bảng giá & chính sách', crm: 'CRM', sales: 'Bán hàng', brokers: 'Đại lý & hoa hồng', marketing: 'Marketing', contracts: 'Hợp đồng',
    finance: 'Tài chính & thu tiền', accounting: 'Kế toán', operations: 'Mua sắm, ngân sách, tài sản', handover: 'Bàn giao & CSKH',
    documents: 'Tài liệu & quy trình duyệt', analytics: 'Báo cáo & phân tích', portals: 'Cổng khách hàng, đại lý, NCC', administration: 'Quản trị & bảo mật', ai: 'AI Intelligence',
  } as Record<FeatureKey | 'ai', string>,
  tableNote: 'Gói On-Premise có phạm vi phân hệ như Enterprise hoặc theo lựa chọn; khác biệt nằm ở hình thức triển khai trên hạ tầng doanh nghiệp.',

  faqTitle: 'Câu hỏi thường gặp về bảng giá',
  faq: [
    { q: 'Vì sao LandCore không công khai giá?', a: 'Chi phí phụ thuộc số người dùng, số dự án, phân hệ, quy mô dữ liệu, hình thức triển khai, tích hợp và mức sử dụng AI. Báo giá sau khi tìm hiểu nhu cầu giúp phương án sát với thực tế và không phát sinh chi phí ngoài dự kiến.' },
    { q: 'Có thể bắt đầu với Starter rồi nâng cấp không?', a: 'Có. Các phân hệ dùng chung một nền tảng và một cơ sở dữ liệu, nên doanh nghiệp có thể kích hoạt thêm phân hệ, dự án hoặc người dùng khi cần. Phạm vi mở rộng được báo giá tại thời điểm mở rộng.' },
    { q: 'Chi phí AI được tính thế nào?', a: 'AI là tùy chọn và tắt mặc định. Doanh nghiệp đặt ngân sách tháng trong màn hình quản trị AI; chi phí gọi mô hình phụ thuộc mức sử dụng thực tế và nhà cung cấp mô hình mà doanh nghiệp chọn.' },
    { q: 'LandCore có cam kết SLA không?', a: 'Mức hỗ trợ và thời gian phản hồi được thỏa thuận cụ thể trong hợp đồng theo phạm vi dịch vụ; trang này không công bố cam kết SLA chung.' },
    { q: 'Khác biệt giữa Enterprise và On-Premise là gì?', a: 'Phạm vi phân hệ có thể giống nhau. Enterprise thường vận hành trên hạ tầng cloud; On-Premise cài trên máy chủ của doanh nghiệp (Docker trên Linux hoặc Windows Server + IIS, SQL Server 2014 trở lên) và doanh nghiệp tự quản lý dữ liệu, sao lưu, khóa mã hóa.' },
    { q: 'Báo giá gồm những hạng mục nào?', a: 'Báo giá tách riêng phần mềm (theo người dùng, dự án, phân hệ), triển khai và chuyển đổi dữ liệu, tích hợp, đào tạo, bảo trì – hỗ trợ và ước tính chi phí AI nếu doanh nghiệp sử dụng.' },
  ],

  finalTitle: 'Nhận báo giá theo nhu cầu của doanh nghiệp bạn',
  finalText: 'Cho chúng tôi biết quy mô, số dự án và phân hệ quan tâm. Chuyên viên LandCore sẽ liên hệ để làm rõ phạm vi trước khi gửi báo giá.',
  finalNote: 'Không có giá niêm yết: mỗi báo giá tương ứng đúng phạm vi đã thống nhất với doanh nghiệp.',

  quiz: {
    eyebrow: 'Gợi ý nhanh',
    title: 'Gói nào phù hợp với doanh nghiệp của bạn?',
    lead: 'Trả lời 4 câu hỏi để nhận gợi ý tham khảo. Gói chính thức được chốt sau khi chuyên viên LandCore tìm hiểu quy trình thực tế.',
    questions: [
      { id: 'projects', q: 'Số dự án đang vận hành', options: [['s', '1 – 2 dự án'], ['m', '3 – 5 dự án'], ['l', '6 – 20 dự án'], ['xl', 'Trên 20 dự án']] },
      { id: 'scope', q: 'Nhu cầu chính hiện nay', options: [['s', 'Giỏ hàng, CRM, bán hàng'], ['m', 'Thêm hợp đồng, thu tiền, đại lý'], ['l', 'Thêm đầu tư, kế toán, bàn giao'], ['xl', 'Toàn bộ, nhiều pháp nhân, tích hợp']] },
      { id: 'users', q: 'Số người dùng nội bộ', options: [['s', 'Dưới 30'], ['m', '30 – 100'], ['l', '101 – 300'], ['xl', 'Trên 300']] },
      { id: 'deploy', q: 'Hình thức triển khai mong muốn', options: [['cloud', 'Cloud'], ['onprem', 'Máy chủ của doanh nghiệp'], ['hybrid', 'Kết hợp'], ['unsure', 'Chưa xác định']] },
    ] as { id: string; q: string; options: [string, string][] }[],
    result: 'Gợi ý tham khảo:',
    resultNote: 'Đây chỉ là gợi ý dựa trên câu trả lời, không phải báo giá hay cam kết phạm vi.',
    cta: 'Nhận báo giá gói này', reset: 'Làm lại', pending: 'Trả lời đủ 4 câu để xem gợi ý.',
  },

  /** Trang Liên hệ / Đặt lịch Demo / Nhận báo giá. Nhãn ô nhập nằm ở ui.form. */
  leadPages: {
    contact: {
      metaTitle: 'Liên hệ LandCore – trao đổi với chuyên gia', metaDescription: 'Liên hệ đội ngũ LandCore để trao đổi về nền tảng quản trị doanh nghiệp bất động sản: dự án, giỏ hàng, bán hàng, hợp đồng, tài chính và AI.',
      eyebrow: 'Liên hệ', title: 'Trao đổi với chuyên gia LandCore',
      lead: 'Cho chúng tôi biết về doanh nghiệp và nhu cầu của bạn. Chuyên viên LandCore sẽ liên hệ để tìm hiểu và đề xuất hướng triển khai phù hợp.',
      submit: 'Gửi yêu cầu', aside: ['Trao đổi về quy trình hiện tại và điểm nghẽn', 'Đề xuất phân hệ và lộ trình triển khai', 'Không ràng buộc, không chia sẻ thông tin cho bên thứ ba'],
    },
    demo: {
      metaTitle: 'Đặt lịch Demo LandCore', metaDescription: 'Đặt lịch demo LandCore: xem quy trình dự án, giỏ hàng, giữ chỗ, hợp đồng, thu tiền, báo cáo và AI trên hệ thống thật với dữ liệu demo.',
      eyebrow: 'Đặt lịch Demo', title: 'Xem LandCore vận hành trên hệ thống thật',
      lead: 'Buổi demo trực tuyến tập trung vào các phân hệ bạn chọn, trình diễn trên hệ thống LandCore với dữ liệu demo.',
      submit: 'Đặt lịch Demo', aside: ['Demo theo đúng phân hệ doanh nghiệp quan tâm', 'Hỏi đáp trực tiếp với chuyên viên sản phẩm', 'Gợi ý lộ trình triển khai sau buổi demo'],
    },
    quote: {
      metaTitle: 'Nhận báo giá LandCore theo nhu cầu', metaDescription: 'Gửi yêu cầu báo giá LandCore: chọn gói Starter, Business, Professional, Enterprise hoặc On-Premise; chuyên viên LandCore liên hệ làm rõ phạm vi trước khi gửi báo giá.',
      eyebrow: 'Nhận báo giá', title: 'Nhận báo giá theo nhu cầu',
      lead: 'Chia sẻ quy mô, số dự án, phân hệ và hình thức triển khai mong muốn. Báo giá được tách bạch theo từng hạng mục.',
      submit: 'Gửi yêu cầu báo giá', aside: ['Báo giá theo người dùng, dự án, phân hệ', 'Tách bạch triển khai, tích hợp, AI, hỗ trợ', 'Demo trên hệ thống thật trước khi quyết định'],
    },
  } as Record<'contact' | 'demo' | 'quote', LeadPageText>,
};
export type PricingContent = typeof pricing;
