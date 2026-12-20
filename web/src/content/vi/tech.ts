// Trang “Bảo mật & tuân thủ” và “Kiến trúc hệ thống”.
// Nguồn: LandBase docs/operations/SECURITY_BASELINE.md (ASVS 4.0.3 L2), RUNBOOK.md, SQL2014.md, README (ADR-012, 069, 099, 100, 101, 106, 107)
// và LANDCORE-FEATURE-INVENTORY.md. Không nêu khách hàng, không nêu chứng nhận chưa có, không công bố cấu hình / bí mật / địa chỉ hạ tầng.

export type LayerIcon = 'identity' | 'access' | 'data' | 'app' | 'monitor' | 'ai' | 'workflow' | 'ops';
export interface SecurityLayer { icon: LayerIcon; title: string; summary: string; plain: string; items: string[] }
export interface Stat { value: string; label: string }
export interface Faq { q: string; a: string }

export interface SecurityContent {
  metaTitle: string; metaDescription: string; eyebrow: string; title: string; lead: string;
  principlesTitle: string; principles: { title: string; text: string }[];
  layersEyebrow: string; layersTitle: string; layersLead: string; techDetails: string; layers: SecurityLayer[];
  verifyTitle: string; verifyLead: string; verifyStats: Stat[]; verifyItems: string[]; verifyNote: string;
  openTitle: string; open: string[];
  sharedTitle: string; sharedLead: string; shared: string[];
  architectureLink: string; privacyLink: string;
  faqTitle: string; faq: Faq[];
}

export type ArchIcon = 'users' | 'gate' | 'server' | 'database' | 'log' | 'radar' | 'backup' | 'test' | 'home' | 'eye' | 'key' | 'ai';
export interface ArchBlock { icon: ArchIcon; step: string; title: string; text: string; tech: string }

export interface ArchitectureContent {
  metaTitle: string; metaDescription: string; eyebrow: string; title: string; lead: string;
  diagramTitle: string; diagramLead: string; diagramAria: string;
  blocks: ArchBlock[];
  shieldTitle: string; shield: { icon: ArchIcon; text: string }[];
  connectTitle: string; connects: { title: string; text: string }[];
  assurancesTitle: string; assurancesLead: string; assurances: { icon: ArchIcon; title: string; text: string }[];
  numbersTitle: string; numbersNote: string; numbers: Stat[];
  stackTitle: string; stackLead: string; stack: { label: string; items: string }[];
  notesTitle: string; notes: string[];
  securityLink: string;
  faqTitle: string; faq: Faq[];
}

export const security: SecurityContent = {
  metaTitle: 'Bảo mật & tuân thủ LandCore – phân quyền, cách ly pháp nhân, mã hóa, nhật ký kiểm toán | LandCore',
  metaDescription: 'Cách LandCore bảo vệ dữ liệu doanh nghiệp bất động sản: kiểm quyền ở máy chủ, cách ly tenant và pháp nhân bằng Row-Level Security, mã hóa dữ liệu cá nhân, xác thực hai lớp, nguyên tắc bốn mắt, nhật ký kiểm toán, quét mã độc và giới hạn cho AI.',
  eyebrow: 'Bảo mật & tuân thủ',
  title: 'Dữ liệu khách hàng, giao dịch và dòng tiền được bảo vệ ở mọi lớp.',
  lead: 'Thông tin khách hàng, bảng giá, hợp đồng và công nợ là tài sản nhạy cảm nhất của doanh nghiệp bất động sản. LandCore bảo vệ chúng bằng nhiều lớp độc lập – đăng nhập, phân quyền, cơ sở dữ liệu, tệp tài liệu và vận hành – được đối chiếu với danh mục OWASP ASVS 4.0.3 mức L2.',

  principlesTitle: 'Bốn nguyên tắc thiết kế',
  principles: [
    { title: 'Mặc định từ chối', text: 'Mọi thao tác được kiểm quyền ở máy chủ trước khi đọc hay ghi dữ liệu; không có quyền thì không có dữ liệu.' },
    { title: 'Cách ly ở tầng dữ liệu', text: 'Doanh nghiệp và pháp nhân được tách bằng Row-Level Security trong cơ sở dữ liệu, không chỉ dựa vào giao diện.' },
    { title: 'Hai người cho việc trọng yếu', text: 'Người lập khác người duyệt: phân quyền, phiếu thu, bút toán, hợp đồng, xác minh pháp lý đều cần người thứ hai.' },
    { title: 'Mọi thay đổi có dấu vết', text: 'Nhật ký kiểm toán chỉ ghi thêm, có mã tương quan để lần từ yêu cầu tới thao tác.' },
  ],

  layersEyebrow: 'Các lớp bảo vệ',
  layersTitle: 'Tám lớp bảo vệ trong LandCore',
  layersLead: 'Các chức năng dưới đây đã có trong mã nguồn hiện tại và có kiểm thử tự động; điểm còn hạn chế được nêu riêng ở cuối trang.',
  techDetails: 'Chi tiết kỹ thuật (dành cho bộ phận CNTT)',
  layers: [
    { icon: 'identity', title: 'Danh tính & đăng nhập', summary: 'Mật khẩu mạnh, xác thực hai lớp, phiên ngắn.', plain: 'Kẻ gian có mật khẩu của nhân viên cũng khó đăng nhập; phiên bị đánh cắp sẽ bị thu hồi.', items: [
      'Mật khẩu tối thiểu 12 ký tự, kiểm tra mật khẩu yếu; lưu bằng hàm băm PBKDF2 có salt',
      'Khóa tài khoản tạm thời sau nhiều lần nhập sai, kết hợp giới hạn tần suất đăng nhập theo IP',
      'Xác thực hai lớp bằng ứng dụng TOTP; xác thực lại (step-up) trước các thao tác nhạy cảm',
      'Mã truy cập JWT sống 15 phút; mã làm mới xoay vòng, lưu dạng băm, nằm trong cookie HttpOnly, Secure, SameSite=Strict',
      'Đổi mật khẩu hay khóa tài khoản thu hồi phiên ngay ở yêu cầu kế tiếp',
    ] },
    { icon: 'access', title: 'Phân quyền & cách ly dữ liệu', summary: 'Đúng người, đúng doanh nghiệp, đúng pháp nhân, đúng dự án.', plain: 'Nhân viên chỉ thấy phần được giao; dữ liệu pháp nhân này không lẫn sang pháp nhân khác.', items: [
      'Vai trò và quyền chi tiết khai báo theo từng phân hệ, kiểm tra ở máy chủ trước mọi đọc / ghi',
      'Row-Level Security trong SQL Server cách ly doanh nghiệp (tenant) và pháp nhân; phạm vi theo pháp nhân / dự án',
      'Đọc bản ghi ngoài phạm vi trả về “không tìm thấy”, không lộ sự tồn tại của dữ liệu',
      'Gán vai trò trọng yếu đi qua quy trình duyệt hai người; một số quyền chỉ dành cho người (không cấp cho AI hay khóa API)',
    ] },
    { icon: 'workflow', title: 'Kiểm soát nghiệp vụ', summary: 'Bốn mắt, ngưỡng duyệt, chống thao tác lặp.', plain: 'Không ai một mình tạo và duyệt cùng một chứng từ quan trọng.', items: [
      'Engine phê duyệt có phiên bản: nhiều bước, ngưỡng giá trị, SLA, ủy quyền, trả lại, rút lại, lịch sử',
      'Người lập ≠ người duyệt trong các quy trình; tự duyệt yêu cầu của chính mình bị từ chối',
      'Idempotency-Key bắt buộc cho thao tác tạo mới để chống gửi lặp; khóa lạc quan khi sửa để chống ghi đè',
      'Cổng mở bán chặn giữ chỗ, đặt cọc, hợp đồng khi hồ sơ pháp lý của phân khu chưa đủ',
    ] },
    { icon: 'data', title: 'Bảo vệ dữ liệu', summary: 'Mã hóa dữ liệu cá nhân, tài liệu được kiểm soát.', plain: 'Số điện thoại, giấy tờ tùy thân của khách được mã hóa; tệp tải lên được quét trước khi lưu.', items: [
      'Dữ liệu cá nhân mã hóa AES-256-GCM có mã khóa, kèm băm HMAC để tra cứu mà không giải mã',
      'Tệp tải lên: kiểm tra kiểu theo nội dung, quét mã độc ClamAV theo nguyên tắc fail-closed, lưu ngoài thư mục web với tên ngẫu nhiên',
      'Tài liệu có phiên bản chỉ ghi thêm, mức mật, tải về qua đường dẫn ký số có hạn 5 phút',
      'Phản hồi chứa mã phiên không được lưu bộ nhớ đệm; thông báo lỗi chung chung, không lộ chi tiết máy chủ',
    ] },
    { icon: 'app', title: 'Ứng dụng & API', summary: 'Truy vấn tham số hóa, chống XSS / CSRF, khóa API thu hồi được.', plain: 'Các kiểu tấn công web phổ biến được chặn từ thiết kế.', items: [
      'Truy vấn cơ sở dữ liệu tham số hóa (Dapper); công thức nghiệp vụ chạy trong bộ đánh giá giới hạn',
      'CSP không cho phép script nội tuyến hay eval; React tự escape nội dung',
      'API chỉ nhận mã Bearer trong header; cookie làm mới giới hạn đường dẫn để chống CSRF',
      'Khóa API cho hệ thống đối tác lưu dạng băm, thu hồi được và có giới hạn tần suất',
    ] },
    { icon: 'monitor', title: 'Nhật ký & giám sát', summary: 'Nhật ký kiểm toán, log có cấu trúc, số liệu vận hành.', plain: 'Biết ai làm gì, lúc nào, và phát hiện sớm khi hệ thống có vấn đề.', items: [
      'Nhật ký kiểm toán chỉ ghi thêm: đăng nhập, đổi quyền, thao tác nghiệp vụ, xuất dữ liệu – có mã tương quan',
      'Màn hình Nhật ký hoạt động chỉ xem, che thông tin cá nhân, lọc theo pháp nhân',
      'Log JSON có cấu trúc chỉ ghi mã định danh; mã X-Request-Id xuyên suốt',
      'Giám sát Prometheus, Loki, Grafana; kiểm tra sẵn sàng theo từng thành phần',
    ] },
    { icon: 'ai', title: 'Giới hạn cho AI', summary: 'Tắt mặc định, chỉ đọc, chạy bằng quyền người hỏi.', plain: 'AI chỉ thấy những gì người hỏi được thấy và không tự ghi dữ liệu.', items: [
      'AI Gateway tắt mặc định; chỉ bật khi có chính sách dữ liệu được duyệt cho từng loại dữ liệu và ngân sách tháng',
      'Công cụ AI chỉ đọc, chạy dưới quyền và phạm vi pháp nhân của người hỏi',
      'Guardrails chặn hành động bị cấm, gắn cờ chèn lệnh, che thông tin cá nhân; nhật ký chỉ ghi thêm',
      'Bộ đánh giá 119 ca (định tuyến, quyền & pháp nhân, số liệu, từ chối, chèn lệnh) và kiểm tra nguồn gốc con số',
    ] },
    { icon: 'ops', title: 'Triển khai & vận hành', summary: 'Container không root, TLS, sao lưu có diễn tập.', plain: 'Hạ tầng được dựng theo cấu hình an toàn và có phương án khi sự cố.', items: [
      'Image Docker không chạy root, image .NET chiseled (không shell), hệ thống tệp gốc chỉ đọc',
      'Chỉ Nginx mở cổng ra ngoài: TLS 1.2/1.3, HSTS, CSP, giới hạn tần suất; điểm cuối nội bộ không công khai',
      'Tách login cơ sở dữ liệu: chạy ứng dụng (không DDL, chịu RLS), job nền, nâng cấp schema, sao lưu',
      'Sao lưu full / diff / log, chép ra kho ngoài, khôi phục tới thời điểm và diễn tập khôi phục',
      'Quét lỗ hổng gói phụ thuộc và image trong CI',
    ] },
  ],

  verifyTitle: 'Kiểm chứng như thế nào',
  verifyLead: 'Bảo mật được đối chiếu với danh mục OWASP ASVS 4.0.3 mức L2 và kiểm tra bằng kiểm thử tự động chạy trên SQL Server thật.',
  verifyStats: [
    { value: 'ASVS L2', label: 'danh mục OWASP ASVS 4.0.3 được ánh xạ tới mã nguồn, có gợi ý kiểm tra cho pentest' },
    { value: '119', label: 'ca đánh giá chất lượng AI, trong đó rò rỉ / ghi dữ liệu phải bằng 0' },
    { value: '15 phút', label: 'thời hạn mã truy cập; mã làm mới xoay vòng mỗi lần dùng' },
    { value: '5 phút', label: 'thời hạn đường dẫn tải tài liệu đã ký số' },
  ],
  verifyItems: [
    'Kiểm thử tích hợp trên SQL Server thật cho cách ly tenant / pháp nhân, phân quyền, bốn mắt và AI',
    'Kiểm thử chạy ở cả chế độ SQL Server hiện đại và chế độ tương thích SQL Server 2014',
    'Quét gói phụ thuộc (NuGet, npm) và image container trong CI; lỗ hổng nghiêm trọng chặn bản phát hành',
    'Danh mục ASVS ghi rõ trạng thái từng yêu cầu: Có / Một phần / Phụ thuộc vận hành',
  ],
  verifyNote: 'Đây là đối chiếu và kiểm thử nội bộ, không phải chứng nhận của bên thứ ba. LandCore chưa có chứng nhận ISO 27001 hay báo cáo kiểm thử xâm nhập độc lập.',

  openTitle: 'Những điểm chúng tôi công khai còn hạn chế',
  open: [
    'Chưa hỗ trợ đăng nhập một lần (SSO / SAML) và passkey.',
    'Chưa có kiểm thử xâm nhập độc lập; khuyến nghị thực hiện trước khi vận hành chính thức.',
    'Chưa ký số image container và chưa có WAF tích hợp sẵn.',
    'Chưa có công cụ mã hóa lại dữ liệu cá nhân cũ khi xoay khóa mã hóa.',
    'Gói cài đặt Windows Server 2016 + IIS đã hoàn thiện nhưng chưa chạy thử trên máy chủ WS2016 thật.',
  ],

  sharedTitle: 'Trách nhiệm của doanh nghiệp khi tự vận hành (on-premise)',
  sharedLead: 'Khi LandCore chạy trên hạ tầng của doanh nghiệp, một số lớp bảo vệ thuộc về đội vận hành của doanh nghiệp. Đội LandCore hướng dẫn theo runbook khi triển khai.',
  shared: [
    'Tường lửa, cập nhật hệ điều hành, chứng chỉ TLS và quyền truy cập máy chủ',
    'Lịch sao lưu, nơi lưu bản sao lưu và diễn tập khôi phục định kỳ',
    'Quản lý khóa bí mật, khóa mã hóa dữ liệu cá nhân và tài khoản quản trị',
    'Chính sách mật khẩu, xác thực hai lớp và rà soát quyền người dùng định kỳ',
  ],
  architectureLink: 'Xem kiến trúc hệ thống',
  privacyLink: 'Chính sách bảo mật thông tin của website',

  faqTitle: 'Câu hỏi thường gặp về bảo mật',
  faq: [
    { q: 'Dữ liệu được lưu ở đâu?', a: 'LandCore có thể triển khai trên cloud hoặc on-premise. Khi on-premise, cơ sở dữ liệu và kho tệp nằm trên máy chủ do doanh nghiệp quản lý.' },
    { q: 'Nhân viên pháp nhân này có xem được dữ liệu pháp nhân khác không?', a: 'Không, trừ khi được cấp phạm vi. Row-Level Security trong cơ sở dữ liệu lọc theo doanh nghiệp và pháp nhân ở mọi truy vấn; bản ghi ngoài phạm vi trả về “không tìm thấy”.' },
    { q: 'AI có tự duyệt hay ghi dữ liệu được không?', a: 'Không. Công cụ AI chỉ đọc, chạy bằng quyền người hỏi; mức cao nhất là soạn nháp để người dùng xem lại. AI không bao giờ phê duyệt.' },
    { q: 'LandCore đã có chứng nhận bảo mật chưa?', a: 'Chưa. Trang này mô tả đối chiếu ASVS và kiểm thử nội bộ. Khi có chứng nhận hoặc kiểm thử độc lập, chúng tôi sẽ công bố kèm phạm vi.' },
  ],
};

export const architecture: ArchitectureContent = {
  metaTitle: 'Kiến trúc hệ thống LandCore – một nền tảng dữ liệu cho doanh nghiệp bất động sản | LandCore',
  metaDescription: 'Kiến trúc LandCore: modular monolith trên .NET 8 và SQL Server, một cơ sở dữ liệu cho mọi phân hệ, Row-Level Security theo pháp nhân, API cho đối tác, AI Gateway có kiểm soát; triển khai Docker trên Linux hoặc Windows Server + IIS, SQL Server 2014 trở lên.',
  eyebrow: 'Kiến trúc hệ thống',
  title: 'Một nền tảng dữ liệu thống nhất – kiểm soát ở mọi chặng.',
  lead: 'Mọi phân hệ của LandCore – quỹ đất, dự án, bán hàng, hợp đồng, thu tiền, kế toán – dùng chung một cơ sở dữ liệu và một lớp phân quyền. Mỗi thao tác đi qua bốn chặng, chặng nào cũng có kiểm soát.',

  diagramTitle: 'Một thao tác đi qua 4 chặng',
  diagramLead: 'Ví dụ: nhân viên kinh doanh tạo giữ chỗ cho một căn.',
  diagramAria: 'Sơ đồ kiến trúc LandCore gồm 4 chặng và lớp bảo vệ bao quanh',
  blocks: [
    { icon: 'users', step: '1', title: 'Người dùng', text: 'Truy cập từ trình duyệt trên máy tính, máy tính bảng hoặc điện thoại; giao diện theo quyền.', tech: 'React 18 · TypeScript' },
    { icon: 'gate', step: '2', title: 'Cổng truy cập', text: 'Kết nối mã hóa, giới hạn tần suất, tiêu đề bảo mật; chỉ cổng này mở ra ngoài.', tech: 'Nginx / IIS · TLS 1.2+' },
    { icon: 'server', step: '3', title: 'Máy chủ LandCore', text: 'Kiểm quyền, kiểm quy tắc nghiệp vụ (cổng mở bán, hạn mức giữ chỗ), ghi nhật ký kiểm toán.', tech: 'ASP.NET Core 8 · Dapper' },
    { icon: 'database', step: '4', title: 'Cơ sở dữ liệu', text: 'Một cơ sở dữ liệu cho mọi phân hệ; Row-Level Security cách ly doanh nghiệp và pháp nhân.', tech: 'SQL Server 2014+' },
  ],
  shieldTitle: 'Lớp bảo vệ bao quanh cả 4 chặng',
  shield: [
    { icon: 'log', text: 'Nhật ký kiểm toán chỉ ghi thêm cho thao tác quan trọng' },
    { icon: 'radar', text: 'Giám sát Prometheus, Loki, Grafana và kiểm tra sẵn sàng' },
    { icon: 'backup', text: 'Sao lưu full / diff / log, khôi phục tới thời điểm, diễn tập' },
    { icon: 'test', text: 'Kiểm thử tự động trên SQL Server thật trước mỗi bản phát hành' },
  ],
  connectTitle: 'Kết nối với hệ thống khác',
  connects: [
    { title: 'API cho đối tác', text: 'Khóa API lưu dạng băm, thu hồi được' },
    { title: 'Sự kiện & quy tắc tự động', text: 'Outbox giao sự kiện tin cậy; quy tắc tự động theo sự kiện' },
    { title: 'Email', text: 'Thông báo, báo cáo định kỳ' },
    { title: 'Mô hình AI', text: 'Qua AI Gateway; hiện hỗ trợ Anthropic, doanh nghiệp cấp khóa' },
  ],

  assurancesTitle: '6 điều kiến trúc LandCore bảo đảm',
  assurancesLead: 'Tóm tắt cho ban điều hành – chi tiết kỹ thuật ở trang Bảo mật & tuân thủ.',
  assurances: [
    { icon: 'home', title: 'Chọn nơi đặt dữ liệu', text: 'Triển khai cloud hoặc trên máy chủ của doanh nghiệp, kể cả Windows Server + IIS và SQL Server 2014.' },
    { icon: 'eye', title: 'Ai thấy gì, đã định rõ', text: 'Quyền theo vai trò, phạm vi theo pháp nhân và dự án; khách hàng, đại lý chỉ thấy phần của họ trên cổng.' },
    { icon: 'key', title: 'Dữ liệu cá nhân được mã hóa', text: 'Thông tin cá nhân của khách mã hóa AES-256-GCM; tài liệu tải qua đường dẫn có hạn.' },
    { icon: 'log', title: 'Mọi thay đổi có dấu vết', text: 'Nhật ký kiểm toán chỉ ghi thêm; chứng từ đã duyệt được điều chỉnh bằng bút toán đảo, không sửa đè.' },
    { icon: 'backup', title: 'Có phương án khi sự cố', text: 'Runbook sao lưu – khôi phục, diễn tập khôi phục và quy trình nâng cấp có điểm quay lại.' },
    { icon: 'ai', title: 'AI không tự quyết', text: 'AI tắt mặc định, chỉ đọc theo quyền người hỏi; phê duyệt luôn do con người.' },
  ],

  numbersTitle: 'Những con số kiến trúc',
  numbersNote: 'Theo tài liệu kỹ thuật và mã nguồn LandCore tại thời điểm xuất bản.',
  numbers: [
    { value: '1', label: 'cơ sở dữ liệu cho mọi phân hệ, dùng chung danh mục' },
    { value: '4', label: 'login cơ sở dữ liệu tách quyền: ứng dụng, job nền, nâng cấp, sao lưu' },
    { value: '14', label: 'AI Agent theo vai trò, mỗi tác tử có định nghĩa và phiên bản' },
    { value: '2014+', label: 'phiên bản SQL Server được hỗ trợ, kể cả chế độ tương thích' },
  ],

  stackTitle: 'Nền tảng công nghệ',
  stackLead: 'Công nghệ phổ biến, được hỗ trợ lâu dài – doanh nghiệp dễ tìm người vận hành.',
  stack: [
    { label: 'Giao diện', items: 'React 18, TypeScript, Vite, Tailwind – chạy trên trình duyệt hiện đại, máy tính và điện thoại' },
    { label: 'Máy chủ ứng dụng', items: 'ASP.NET Core 8 (modular monolith), Dapper, job nền Hangfire' },
    { label: 'Cơ sở dữ liệu', items: 'Microsoft SQL Server 2014 trở lên; Row-Level Security gốc từ 2016, mô phỏng trên 2014' },
    { label: 'Lưu trữ tệp', items: 'Kho tương thích S3, quét mã độc ClamAV' },
    { label: 'Triển khai', items: 'Docker trên Linux (Nginx) hoặc Windows Server + IIS; giám sát Prometheus, Loki, Grafana' },
  ],

  notesTitle: 'Lưu ý',
  notes: [
    'Gói cài đặt Windows Server 2016 + IIS đã hoàn thiện nhưng chưa chạy thử trên máy chủ WS2016 thật.',
    'Chưa có ứng dụng di động riêng: hệ thống chạy trên trình duyệt điện thoại.',
    'Kết nối ngân hàng hiện qua nhập sao kê CSV / XLSX, chưa có API ngân hàng trực tiếp.',
  ],
  securityLink: 'Xem chi tiết bảo mật & tuân thủ',

  faqTitle: 'Câu hỏi thường gặp',
  faq: [
    { q: 'Doanh nghiệp cần chuẩn bị hạ tầng gì để chạy on-premise?', a: 'Một máy chủ Linux chạy Docker, hoặc Windows Server + IIS, cùng SQL Server 2014 trở lên. Đội LandCore khảo sát và đề xuất cấu hình trước khi triển khai.' },
    { q: 'Có kết nối được với phần mềm khác không?', a: 'Có, qua API với khóa API dành cho đối tác. Phạm vi tích hợp với từng hệ thống được báo giá riêng.' },
    { q: 'Hệ thống có mở rộng theo số dự án được không?', a: 'Các dự án, phân khu, pháp nhân dùng chung một nền tảng; thêm dự án hay pháp nhân là thao tác cấu hình, không phải cài đặt mới.' },
  ],
};
