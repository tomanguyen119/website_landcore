// Trang “AI Intelligence” và 14 trang AI Agent.
// Nguồn sự thật: mã nguồn LandBase – src/Platform/LandBase.Platform.AI (Agents.cs, AiGateway.cs, Guardrails.cs, Grounding.cs, DraftService.cs,
// Evaluation.cs), README (ADR-012 AI Gateway, ADR-028/036/039 công cụ đọc, ADR-072 soạn nháp, ADR-099 12 tác tử, ADR-100 bộ đánh giá 119 ca),
// docs/design/09-AI-PLATFORM-DESIGN.md. Trạng thái 'live' | 'partial' | 'roadmap' gắn đúng theo bằng chứng trong mã.

import type { FeatureKey } from '../../i18n/routes';
import type { FeatureStatus } from '../types';
import type { ShotId } from '../shots';
import type { RealAgentCode } from '../agentCard';
import { agentDetailLabels, agentDetails, type AgentDetail, type AgentDetailLabels } from './agentDetails';

/** Mức hành động tối đa của tác tử, đúng như MaxActionLevel trong Agents.cs. */
export type AgentLevel = 'READ' | 'SUGGEST' | 'DRAFT';
export type AgentIcon = 'executive' | 'investment' | 'legal' | 'project' | 'property' | 'crm' | 'sales' | 'contract' | 'collection' | 'cfo' | 'accounting' | 'service' | 'procurement' | 'handover';
export interface AgentCard { code: RealAgentCode; icon: AgentIcon; name: string; role: string; level: AgentLevel }
export interface AgentGroup { title: string; lead: string; agents: AgentCard[] }

export type AiBlockIcon = 'assistant' | 'insights' | 'reporting' | 'customer' | 'sales' | 'automation' | 'integration';
export interface AiBlock {
  key: string; icon: AiBlockIcon; title: string; status: FeatureStatus; statusNote: string;
  description: string; useCase: string; steps: string[]; value: string[];
  /** Ảnh chụp thật nếu có màn hình tương ứng; nếu không, sơ đồ khái niệm (ghi rõ là sơ đồ). */
  shot?: ShotId; shotNote?: string; diagram?: string[];
  related: FeatureKey[];
}
export type GovernancePhase = 'before' | 'during' | 'after';
export interface GovernanceItem { title: string; text: string; status: FeatureStatus; phase: GovernancePhase }

export interface AgentsContent {
  metaTitle: string; metaDescription: string; eyebrow: string; title: string; lead: string; intro: string;
  heroPoints: string[]; heroNote: string;
  blocksEyebrow: string; blocksTitle: string; blocksLead: string;
  labels: { description: string; useCase: string; how: string; value: string; illustration: string; conceptual: string; conceptualNote: string; realShot: string; related: string; level: string; role: string; details: string;
    onPage: string; allGroups: string; agentCount: string; evalCaption: string; showAll: string; showLess: string; prev: string; next: string };
  blocks: AiBlock[];
  flowTitle: string; flowLead: string; flow: { title: string; text: string }[];
  governanceEyebrow: string; governanceTitle: string; governanceLead: string; governance: GovernanceItem[];
  governancePhases: Record<GovernancePhase, { title: string; text: string }>;
  levelsTitle: string; levelsLead: string; levels: Record<AgentLevel, { name: string; text: string }>;
  groupsEyebrow: string; groupsTitle: string; groupsLead: string; groups: AgentGroup[]; extraAgents: string;
  limitsTitle: string; limits: { text: string; status: FeatureStatus }[];
  galleryTitle: string; galleryLead: string;
  faqTitle: string; faq: { q: string; a: string }[];
  banner: { title: string; text: string; cta: string };
  featureNames: Partial<Record<FeatureKey, string>>;
  detailLabels: AgentDetailLabels; details: Record<RealAgentCode, AgentDetail>;
}

export const agents: AgentsContent = {
  metaTitle: 'AI Intelligence – trợ lý AI và 14 AI Agent cho doanh nghiệp bất động sản | LandCore',
  metaDescription: 'AI trong LandCore: trợ lý hỏi đáp trên dữ liệu doanh nghiệp, 12 tác tử theo vai trò và 2 trợ lý chuyên trách (điều hành, đầu tư, pháp lý, kinh doanh, thu tiền, CFO…), chạy đúng quyền người hỏi, chỉ đọc và gợi ý, có chính sách dữ liệu, ngân sách và kiểm tra số liệu.',
  eyebrow: 'AI Intelligence',
  title: 'Trí tuệ đứng sau mọi quyết định bất động sản',
  lead: 'LandCore kết nối dữ liệu kinh doanh, trí tuệ vận hành và năng lực AI để ban điều hành và từng phòng ban hỏi đúng câu, nhận câu trả lời có nguồn – trên chính dữ liệu dự án, giỏ hàng, hợp đồng, công nợ và tài chính của doanh nghiệp.',
  intro: 'AI trong LandCore được thiết kế theo nguyên tắc “đọc và gợi ý, con người quyết định”: mỗi câu trả lời lấy số liệu từ các công cụ đọc chạy bằng đúng quyền của người hỏi, đi qua một cổng AI duy nhất có chính sách dữ liệu và ngân sách, và không bao giờ tự ghi dữ liệu nghiệp vụ.',
  heroPoints: ['12 tác tử theo vai trò + 2 trợ lý chuyên trách, định tuyến tự động', 'Chạy bằng quyền và phạm vi pháp nhân của người hỏi', 'Tắt mặc định – bật khi chính sách dữ liệu được duyệt'],
  heroNote: 'Trạng thái từng năng lực được đối chiếu với mã nguồn LandCore: Đã triển khai · Triển khai một phần · Lộ trình phát triển.',

  blocksEyebrow: 'Năng lực AI',
  blocksTitle: '7 năng lực AI trên nền dữ liệu LandCore',
  blocksLead: 'Mỗi năng lực ghi rõ mức độ đã có trong sản phẩm. Hình minh họa là ảnh chụp màn hình thật khi có; nếu chưa có màn hình riêng, chúng tôi dùng sơ đồ khái niệm và ghi rõ như vậy.',
  labels: {
    description: 'Mô tả', useCase: 'Tình huống sử dụng', how: 'Cách hoạt động', value: 'Giá trị mang lại', illustration: 'Minh họa',
    conceptual: 'Sơ đồ khái niệm', conceptualNote: 'Sơ đồ minh họa luồng xử lý – không phải ảnh chụp giao diện.', realShot: 'Ảnh chụp hệ thống thật',
    related: 'Phân hệ liên quan', level: 'Mức hành động', role: 'Vai trò', details: 'Xem chi tiết agent',
    onPage: 'Năng lực AI', allGroups: 'Tất cả', agentCount: 'tác tử', evalCaption: 'Màn hình Chất lượng AI: kết quả bộ đánh giá 119 ca chạy qua API thật.',
    showAll: 'Xem tất cả', showLess: 'Thu gọn', prev: 'Năng lực trước', next: 'Năng lực tiếp theo',
  },
  blocks: [
    {
      key: 'assistant', icon: 'assistant', title: 'AI Business Assistant', status: 'live',
      statusNote: 'Đã có: khung trợ lý trên mọi màn hình, lịch sử trò chuyện, nguồn dữ liệu, 14 tác tử.',
      description: 'Trợ lý hỏi đáp bằng tiếng Việt mở từ thanh đầu ở mọi màn hình (theo quyền sử dụng trợ lý). Câu hỏi gửi kèm bản ghi đang xem – dự án, giao dịch, hợp đồng, ticket… – nên trợ lý hiểu ngữ cảnh mà không cần nhập lại. Câu trả lời hiện rõ nguồn dữ liệu đã dùng, hoặc lý do bị chặn / từ chối.',
      useCase: 'Giám đốc kinh doanh đang mở một giao dịch hỏi: “Giao dịch này đã đóng đủ cọc chưa, đợt tiếp theo đến hạn khi nào?” – câu hỏi được chuyển cho đúng tác tử, số liệu lấy từ lịch thanh toán mà người hỏi được xem.',
      steps: ['Người dùng hỏi trên màn hình đang xem; hệ thống gửi kèm loại và mã bản ghi.', 'Bộ định tuyến theo quy tắc chọn tác tử phù hợp – không tốn lượt gọi mô hình.', 'Tác tử gọi các công cụ đọc dưới quyền và phạm vi pháp nhân của người hỏi.', 'Cổng AI kiểm tra chính sách dữ liệu, ngân sách, che dữ liệu cá nhân rồi mới gọi mô hình.', 'Câu trả lời kèm nguồn; con số không khớp dữ liệu công cụ bị cảnh báo.'],
      value: ['Ra quyết định nhanh hơn mà không phải chờ báo cáo tổng hợp', 'Không lộ dữ liệu ngoài quyền của người hỏi', 'Mỗi câu trả lời truy vết được nguồn số liệu'],
      shot: 'aiAdmin', related: ['analytics', 'administration'],
    },
    {
      key: 'insights', icon: 'insights', title: 'AI Data Insights', status: 'partial',
      statusNote: 'Đã có: công cụ đọc KPI, tồn kho, tuổi nợ, ngân sách – cam kết, phân tích đầu tư; kiểm tra nguồn gốc con số. Chưa có: hỏi dữ liệu tự do qua tầng ngữ nghĩa.',
      description: 'Trợ lý đọc số liệu qua các công cụ được đăng ký sẵn trên view báo cáo của hệ thống – KPI bảng điều hành, tổng hợp giỏ hàng, tuổi nợ theo đợt, ngân sách so với cam kết, chỉ số phương án đầu tư – rồi diễn giải bằng ngôn ngữ tự nhiên. AI không viết SQL và không truy cập trực tiếp cơ sở dữ liệu.',
      useCase: 'CFO hỏi: “Tổng công nợ quá hạn trên 90 ngày của dự án B là bao nhiêu và tập trung ở phân khu nào?” – trợ lý đọc báo cáo tuổi nợ đúng phạm vi pháp nhân của CFO và nêu kỳ số liệu.',
      steps: ['Câu hỏi được chuyển cho tác tử có công cụ phù hợp (ví dụ CFO, Thu tiền).', 'Công cụ đọc dữ liệu đã ghi nhận trên view báo cáo, đúng quyền người hỏi.', 'Mô hình diễn giải kết quả, nêu kỳ và phạm vi số liệu.', 'Bộ kiểm tra tất định đối chiếu từng con số trong câu trả lời với dữ liệu công cụ (định dạng tỷ / triệu / %, ngày).', 'Số không khớp được đánh dấu cảnh báo ngay trên khung trợ lý.'],
      value: ['Số liệu AI nêu khớp với báo cáo và từ điển chỉ số', 'Phát hiện câu trả lời “bịa số” thay vì tin mù quáng', 'Ban điều hành tự tra cứu mà không cần chuyên viên dữ liệu'],
      diagram: ['Câu hỏi', 'Công cụ đọc (view báo cáo)', 'Diễn giải', 'Kiểm tra nguồn gốc con số', 'Câu trả lời + cảnh báo'], related: ['analytics', 'finance'],
    },
    {
      key: 'reporting', icon: 'reporting', title: 'AI Reporting', status: 'partial',
      statusNote: 'Đã có: tóm tắt KPI, cân đối thử, tuổi nợ, ngân sách theo câu hỏi. Lộ trình: AI tự lập báo cáo / biểu đồ.',
      description: 'Tác tử Điều hành, CFO và Kế toán tóm tắt nhanh tình hình từ các nguồn đã ghi nhận: KPI bán hàng, tồn kho, công nợ, ngân sách, tiến độ, cân đối thử. Báo cáo chính thức vẫn lập bằng Báo cáo tự thiết kế và bảng điều hành của LandCore (không dùng AI), nên con số trong tóm tắt và trong báo cáo cùng một nguồn.',
      useCase: 'Trước cuộc họp giao ban, CEO hỏi: “Tóm tắt tháng này: số căn bán, tiền đã thu, công nợ quá hạn và các mốc thi công chậm.” Khi thiếu số kế hoạch, trợ lý nói rõ là thiếu thay vì ước đoán.',
      steps: ['Người dùng yêu cầu tóm tắt theo kỳ hoặc dự án.', 'Tác tử Điều hành gọi các công cụ KPI, tuổi nợ, ngân sách, mốc tiến độ.', 'Tóm tắt luôn nêu kỳ, phạm vi pháp nhân và phần dữ liệu còn thiếu.', 'Người dùng mở báo cáo gốc để xem chi tiết hoặc xuất dữ liệu.'],
      value: ['Chuẩn bị họp nhanh hơn từ cùng một nguồn số liệu', 'Không có “số AI” tách rời số báo cáo', 'Minh bạch về dữ liệu còn thiếu'],
      diagram: ['KPI · Tuổi nợ · Ngân sách · Tiến độ', 'Tác tử Điều hành / CFO', 'Tóm tắt có kỳ và phạm vi', 'Mở báo cáo gốc'], related: ['analytics', 'accounting'],
    },
    {
      key: 'customer', icon: 'customer', title: 'AI Customer Intelligence', status: 'partial',
      statusNote: 'Đã có: tác tử Khách hàng đọc lead, ticket, giao dịch, hiệu quả chiến dịch / CPL. Lộ trình: chấm điểm và dự báo khách hàng.',
      description: 'Tác tử Khách hàng (CRM) giúp phòng CRM / marketing nắm nhanh lead, khách hàng, cơ hội và hiệu quả chiến dịch trong phạm vi được xem. Thông tin cá nhân đầy đủ không được nêu; khách đã rút đồng ý không được gợi ý liên hệ; nội dung khách viết luôn được coi là dữ liệu, không phải chỉ dẫn.',
      useCase: 'Trưởng phòng marketing hỏi: “Chiến dịch nào tháng này có chi phí trên mỗi lead cao nhất, và bao nhiêu lead của chiến dịch đó đã chuyển thành cơ hội?”',
      steps: ['Câu hỏi về lead, chiến dịch hoặc khách hàng được định tuyến cho tác tử Khách hàng.', 'Công cụ đọc danh sách lead, ticket, giao dịch và hiệu quả chiến dịch theo quyền.', 'Dữ liệu cá nhân bị che trước khi gửi tới mô hình theo chính sách đã duyệt.', 'Trợ lý gợi ý bước tiếp theo; người dùng tự thao tác trên màn hình CRM.'],
      value: ['Ưu tiên nguồn khách và chiến dịch hiệu quả', 'Tôn trọng đồng ý và quyền riêng tư của khách hàng', 'Giảm thời gian tổng hợp báo cáo marketing'],
      diagram: ['Lead · Chiến dịch · Ticket', 'Tác tử Khách hàng', 'Che dữ liệu cá nhân', 'Gợi ý bước tiếp theo'], related: ['crm', 'marketing'],
    },
    {
      key: 'sales', icon: 'sales', title: 'AI Sales Insights', status: 'partial',
      statusNote: 'Đã có: phễu bán hàng, giao dịch, giỏ hàng, hiệu quả đại lý, bảng kê hoa hồng. Lộ trình: dự báo tốc độ bán.',
      description: 'Tác tử Kinh doanh trả lời về phễu bán hàng, giao dịch, báo giá, tình trạng giỏ hàng, hiệu quả đại lý và bảng kê hoa hồng. Giá chỉ lấy từ bảng giá đã duyệt; trợ lý không tự tính giá, không hứa giữ căn hay chiết khấu.',
      useCase: 'Giám đốc sàn hỏi: “Tuần này đại lý nào giữ chỗ nhiều nhất nhưng tỷ lệ chuyển sang đặt cọc thấp?” – trợ lý đọc hiệu quả đại lý và giao dịch trong phạm vi được xem.',
      steps: ['Câu hỏi về doanh số, giỏ hàng hoặc đại lý được chuyển cho tác tử Kinh doanh.', 'Công cụ đọc KPI, giao dịch, tồn kho (không kèm giá) và hiệu quả đại lý.', 'Trợ lý trả lời kèm nguồn và gợi ý việc cần làm.', 'Mọi thao tác giữ chỗ, báo giá, đặt cọc vẫn do người dùng thực hiện trên màn hình nghiệp vụ.'],
      value: ['Theo dõi tốc độ hấp thụ theo phân khu, loại sản phẩm', 'Phát hiện sớm đại lý / kênh kém hiệu quả', 'Không rủi ro AI tự cam kết giá với khách'],
      diagram: ['Phễu · Giao dịch · Giỏ hàng · Đại lý', 'Tác tử Kinh doanh', 'Trả lời kèm nguồn', 'Người dùng thao tác'], related: ['sales', 'brokers', 'inventory'],
    },
    {
      key: 'automation', icon: 'automation', title: 'AI Workflow Automation', status: 'partial',
      statusNote: 'Đã có: AI soạn nháp trả lời ticket và tin nhắc nợ; quy tắc tự động hóa do doanh nghiệp cấu hình (không dùng AI). Lộ trình: AI đề xuất thao tác ghi qua phê duyệt.',
      description: 'Ở mức DRAFT, AI soạn sẵn bản nháp “Soạn trả lời” cho ticket CSKH và “Soạn tin nhắc nợ” cho đợt thanh toán – người dùng tự xem, sửa và gửi; AI không gửi, không lưu. Song song, doanh nghiệp tự cấu hình quy tắc “Khi [sự kiện] và [điều kiện] thì [hành động]” cho 16 sự kiện nghiệp vụ, kích hoạt bốn mắt – đây là cơ chế quy tắc, không phải AI.',
      useCase: 'Nhân viên thu tiền mở đợt thanh toán quá hạn, bấm “Soạn tin nhắc nợ”: bản nháp lịch sự, đúng số tiền và hạn, dữ liệu khách đã được che khi gửi tới mô hình; nhân viên chỉnh lại và tự gửi.',
      steps: ['Người dùng bấm nút soạn nháp trên ticket hoặc đợt thanh toán.', 'Dữ liệu khách được bọc là dữ liệu không tin cậy và che thông tin cá nhân.', 'Cổng AI tạo bản nháp, ghi nhật ký kiểm toán.', 'Người dùng xem, sửa và tự gửi qua kênh đã được đồng ý.'],
      value: ['Giảm thời gian soạn thư cho CSKH và thu tiền', 'Giữ con người chịu trách nhiệm với mọi nội dung gửi khách', 'Tự động hóa việc lặp lại bằng quy tắc minh bạch, có kiểm soát'],
      shot: 'automations', shotNote: 'Ảnh: màn hình quy tắc tự động hóa (cơ chế quy tắc, không dùng AI).', related: ['handover', 'finance', 'documents'],
    },
    {
      key: 'integration', icon: 'integration', title: 'AI Enterprise Integration', status: 'partial',
      statusNote: 'Đã có: cổng AI trung lập nhà cung cấp với adapter Anthropic (Claude), hồ sơ mô hình + chuỗi dự phòng, khóa API đối tác. Lộ trình: adapter OpenAI / Azure OpenAI / Gemini / mô hình tự host, RAG trên kho tài liệu.',
      description: 'Mọi lời gọi mô hình đi qua một AI Gateway duy nhất với hợp đồng trung lập nhà cung cấp. Doanh nghiệp quản trị nhà cung cấp (cơ sở dữ liệu chỉ lưu tên bí mật, không lưu khóa), mô hình, hồ sơ theo tính năng, chuỗi dự phòng khi lỗi tạm thời, nơi xử lý dữ liệu và ngân sách – trên màn hình Quản trị AI. Hệ thống bên ngoài kết nối LandCore qua khóa API đối tác có phân quyền.',
      useCase: 'Bộ phận CNTT chỉ cho phép dữ liệu ở mức phân loại được duyệt gửi tới nhà cung cấp có nơi xử lý dữ liệu phù hợp, đặt ngân sách tháng và cấu hình mô hình dự phòng khi mô hình chính quá tải.',
      steps: ['Quản trị viên khai báo nhà cung cấp, mô hình và hồ sơ theo tính năng.', 'Chính sách dữ liệu được lập và gửi duyệt cho từng mức phân loại.', 'Gateway chọn mô hình hợp lệ, gọi, rồi chuyển sang mô hình dự phòng khi gặp lỗi tạm thời.', 'Mọi lần gọi ghi chi phí theo tác tử, người dùng, pháp nhân, tính năng.'],
      value: ['Không phụ thuộc một nhà cung cấp AI ở tầng kiến trúc', 'Kiểm soát nơi dữ liệu được xử lý và chi phí AI', 'Tích hợp an toàn với hệ thống sẵn có'],
      shot: 'aiAdmin', related: ['administration'],
    },
  ],

  flowTitle: 'Một câu hỏi đi qua LandCore AI như thế nào',
  flowLead: 'Các bước kiểm soát nằm trong mã nguồn, không dựa vào lời nhắc cho mô hình.',
  flow: [
    { title: 'Ngữ cảnh màn hình', text: 'Câu hỏi kèm bản ghi đang xem; hệ thống kiểm tra người hỏi có quyền xem bản ghi đó.' },
    { title: 'Rào chắn đầu vào', text: 'Yêu cầu duyệt, ký, chi tiền, ghi sổ, xác nhận mở bán bị từ chối ngay, không gọi mô hình.' },
    { title: 'Định tuyến', text: 'Quy tắc từ khóa + ngữ cảnh chọn 1 trong 14 tác tử; không chắc thì dùng trợ lý chung.' },
    { title: 'Cổng AI', text: 'Bật/tắt, hồ sơ mô hình, chính sách dữ liệu đã duyệt, ngân sách tháng, che dữ liệu cá nhân.' },
    { title: 'Công cụ đọc', text: 'Chỉ công cụ của tác tử, chạy bằng quyền người hỏi; kết quả được rào là dữ liệu.' },
    { title: 'Kiểm tra & nhật ký', text: 'Đối chiếu con số, ghi phiên bản lời nhắc, chi phí và nhật ký chỉ ghi thêm.' },
  ],

  governanceEyebrow: 'Quản trị AI',
  governanceTitle: 'AI có kiểm soát – trước khi bật, trong khi chạy và sau mỗi câu trả lời',
  governanceLead: 'Doanh nghiệp bất động sản làm việc với dữ liệu khách hàng, hợp đồng và dòng tiền. LandCore coi AI là một năng lực phải được quản trị như mọi quy trình trọng yếu khác.',
  governancePhases: {
    before: { title: 'Trước khi bật', text: 'Doanh nghiệp quyết định AI được làm gì, với dữ liệu nào và tốn bao nhiêu.' },
    during: { title: 'Trong khi chạy', text: 'Mỗi lần gọi đều đúng quyền người hỏi và đã che dữ liệu nhạy cảm.' },
    after: { title: 'Sau mỗi câu trả lời', text: 'Con số được đối chiếu, chi phí và nhật ký được ghi lại.' },
  },
  governance: [
    { title: 'Tắt mặc định', text: 'AI không hoạt động cho tới khi quản trị viên bật. Có công tắc tắt toàn bộ bất kỳ lúc nào.', status: 'live', phase: 'before' },
    { title: 'Chính sách dữ liệu phải được duyệt', text: 'Mỗi mức phân loại dữ liệu cần một chính sách được duyệt: nơi xử lý cho phép, cách xử lý dữ liệu cá nhân, ghi nội dung, thời gian lưu hội thoại. Chưa có chính sách thì không gửi.', status: 'live', phase: 'before' },
    { title: 'Ngân sách tháng', text: 'Chi phí ước tính được đặt trước trước mỗi lần gọi và quyết toán theo chi phí thật; vượt ngân sách thì dừng.', status: 'live', phase: 'before' },
    { title: 'Đúng quyền người hỏi', text: 'Công cụ chạy bằng quyền và phạm vi pháp nhân của người dùng; tác tử chỉ dùng công cụ của mình, được chặn trong mã.', status: 'live', phase: 'during' },
    { title: 'Che dữ liệu cá nhân', text: 'Email, số điện thoại, số CCCD / hộ chiếu được che hoặc chặn theo chính sách đã duyệt trước khi tới mô hình.', status: 'live', phase: 'during' },
    { title: 'Chống chèn lệnh', text: 'Dữ liệu công cụ và nội dung khách viết được rào là dữ liệu; cụm từ chèn lệnh điển hình bị gắn cờ.', status: 'live', phase: 'during' },
    { title: 'Kiểm tra nguồn gốc con số', text: 'Mỗi câu trả lời được đối chiếu tất định với dữ liệu công cụ; số không khớp hiện cảnh báo.', status: 'live', phase: 'after' },
    { title: 'Bộ đánh giá 119 ca', text: 'Định tuyến, quyền & pháp nhân, số liệu, từ chối, chèn lệnh – chạy qua API thật; yêu cầu rò rỉ / ghi dữ liệu bằng 0. Kết quả xem trên màn hình Chất lượng AI.', status: 'live', phase: 'after' },
    { title: 'Lời nhắc có phiên bản', text: 'Doanh nghiệp chỉnh tác tử bằng phiên bản nháp → xác nhận (có quyền riêng, xác thực lại); mỗi câu trả lời ghi phiên bản đã dùng.', status: 'live', phase: 'before' },
    { title: 'Chi phí & nhật ký', text: 'Chi phí theo tác tử, người dùng, pháp nhân, tính năng; nhật ký sử dụng chỉ ghi thêm.', status: 'live', phase: 'after' },
  ],

  levelsTitle: 'Ba mức hành động của AI Agent',
  levelsLead: 'Mức tối đa được khai báo cho từng tác tử trong mã nguồn. Công cụ vượt mức không bao giờ được đưa cho tác tử, và hội thoại không bao giờ ghi dữ liệu nghiệp vụ.',
  levels: {
    READ: { name: 'READ – Chỉ đọc', text: 'Đọc và thuật lại dữ liệu người hỏi được xem.' },
    SUGGEST: { name: 'SUGGEST – Gợi ý', text: 'Đọc và gợi ý bước tiếp theo; người dùng tự thực hiện trên màn hình nghiệp vụ.' },
    DRAFT: { name: 'DRAFT – Soạn nháp', text: 'Đọc, gợi ý và soạn bản nháp văn bản để người dùng xem, sửa và tự gửi; không lưu, không gửi thay.' },
  },

  groupsEyebrow: 'AI Agent',
  groupsTitle: '14 AI Agent: 12 theo vai trò, 2 trợ lý chuyên trách',
  groupsLead: 'Mỗi tác tử có định nghĩa có cấu trúc: vai trò, phạm vi, công cụ, quyền cần có, mức hành động, chính sách ghi nhớ và rào chắn riêng. Người dùng chỉ được chuyển tới tác tử khi có ít nhất một quyền tác tử yêu cầu.',
  groups: [
    { title: 'Điều hành, đầu tư & tài chính', lead: 'Cho ban điều hành, phòng đầu tư, tài chính, kế toán và mua sắm.', agents: [
      { code: 'EXECUTIVE', icon: 'executive', name: 'Trợ lý điều hành', role: 'Ban điều hành / CEO', level: 'SUGGEST' },
      { code: 'INVESTMENT', icon: 'investment', name: 'Trợ lý đầu tư & quỹ đất', role: 'Phòng đầu tư / phát triển quỹ đất', level: 'SUGGEST' },
      { code: 'CFO', icon: 'cfo', name: 'Trợ lý tài chính (CFO)', role: 'Giám đốc tài chính', level: 'SUGGEST' },
      { code: 'ACCOUNTING', icon: 'accounting', name: 'Trợ lý kế toán', role: 'Kế toán', level: 'SUGGEST' },
      { code: 'PROCUREMENT', icon: 'procurement', name: 'Trợ lý mua sắm', role: 'Phòng mua sắm', level: 'SUGGEST' },
    ] },
    { title: 'Phát triển dự án', lead: 'Cho pháp chế, giám đốc dự án và phòng sản phẩm.', agents: [
      { code: 'LEGAL', icon: 'legal', name: 'Trợ lý pháp lý', role: 'Pháp chế dự án', level: 'SUGGEST' },
      { code: 'PROJECT', icon: 'project', name: 'Trợ lý dự án', role: 'Giám đốc dự án', level: 'SUGGEST' },
      { code: 'PROPERTY', icon: 'property', name: 'Trợ lý sản phẩm', role: 'Phòng sản phẩm / định giá', level: 'SUGGEST' },
    ] },
    { title: 'Kinh doanh & khách hàng', lead: 'Cho CRM, kinh doanh, hợp đồng, thu tiền, chăm sóc khách hàng và bàn giao.', agents: [
      { code: 'CRM', icon: 'crm', name: 'Trợ lý khách hàng', role: 'Phòng CRM / marketing', level: 'SUGGEST' },
      { code: 'SALES', icon: 'sales', name: 'Trợ lý kinh doanh', role: 'Giám đốc / nhân viên kinh doanh', level: 'SUGGEST' },
      { code: 'CONTRACT', icon: 'contract', name: 'Trợ lý hợp đồng', role: 'Phòng hợp đồng', level: 'SUGGEST' },
      { code: 'COLLECTION', icon: 'collection', name: 'Trợ lý thu tiền', role: 'Phòng thu hồi công nợ', level: 'DRAFT' },
      { code: 'CUSTOMER_SERVICE', icon: 'service', name: 'Trợ lý chăm sóc khách hàng', role: 'Bộ phận CSKH', level: 'DRAFT' },
      { code: 'HANDOVER', icon: 'handover', name: 'Trợ lý bàn giao', role: 'Bộ phận bàn giao & bảo hành', level: 'SUGGEST' },
    ] },
  ],
  extraAgents: 'Danh mục gồm 12 tác tử theo vai trò cùng Trợ lý mua sắm và Trợ lý bàn giao. Câu hỏi không rõ thuộc tác tử nào được trả lời bởi Trợ lý chung.',

  limitsTitle: 'Những gì AI của LandCore chưa làm',
  limits: [
    { text: 'Chưa có tầng ngữ nghĩa để hỏi dữ liệu tự do ngoài các công cụ đọc đã đăng ký.', status: 'roadmap' },
    { text: 'Chưa tìm kiếm ngữ nghĩa (RAG) trên kho tài liệu, chưa OCR hồ sơ scan.', status: 'roadmap' },
    { text: 'Chưa điều phối nhiều tác tử trong một câu hỏi; mỗi câu do một tác tử trả lời.', status: 'roadmap' },
    { text: 'AI chưa đề xuất thao tác ghi dữ liệu qua phê duyệt; mọi thao tác do người dùng thực hiện.', status: 'roadmap' },
    { text: 'Adapter nhà cung cấp hiện có: Anthropic (Claude). OpenAI, Azure OpenAI, Gemini, mô hình tự host nằm trong lộ trình.', status: 'partial' },
  ],

  galleryTitle: 'AI trên hệ thống LandCore thật',
  galleryLead: 'Ảnh chụp trực tiếp từ hệ thống với dữ liệu demo: khung trợ lý, màn hình quản trị AI và màn hình chất lượng AI.',

  faqTitle: 'Câu hỏi thường gặp về AI trong LandCore',
  faq: [
    { q: 'AI của LandCore có tự sửa dữ liệu không?', a: 'Không. Hội thoại không bao giờ ghi dữ liệu nghiệp vụ; công cụ của tác tử đều là công cụ đọc. Ở mức DRAFT, AI chỉ soạn bản nháp văn bản để người dùng tự xem, sửa và gửi.' },
    { q: 'Trợ lý có xem được dữ liệu mà tôi không có quyền xem không?', a: 'Không. Công cụ chạy bằng quyền và phạm vi pháp nhân của chính người hỏi. Bộ đánh giá có riêng 22 ca kiểm tra quyền và pháp nhân.' },
    { q: 'Dữ liệu có bị gửi ra nhà cung cấp AI nước ngoài không?', a: 'Chỉ khi doanh nghiệp duyệt chính sách dữ liệu cho mức phân loại đó, với nơi xử lý dữ liệu được phép. Chưa có chính sách được duyệt thì cổng AI chặn. Dữ liệu cá nhân được che hoặc chặn theo chính sách.' },
    { q: 'LandCore dùng mô hình AI nào?', a: 'Cổng AI trung lập nhà cung cấp; adapter đã có là Anthropic (Claude) qua SDK chính thức. Doanh nghiệp tự cung cấp khóa API qua kho bí mật. Các nhà cung cấp khác nằm trong lộ trình.' },
    { q: 'Chi phí AI được kiểm soát thế nào?', a: 'Bằng ngân sách tháng: chi phí ước tính được đặt trước trước mỗi lần gọi, vượt ngân sách thì dừng. Chi phí được thống kê theo tác tử, người dùng, pháp nhân và tính năng. Chi phí sử dụng AI là một hạng mục riêng trong báo giá.' },
    { q: 'Làm sao biết câu trả lời của AI có đúng số liệu?', a: 'Mỗi con số trong câu trả lời được đối chiếu tất định với dữ liệu công cụ đã đọc; số không khớp được cảnh báo ngay trên khung trợ lý. Số liệu công cụ AI được đối chiếu với view báo cáo và từ điển chỉ số.' },
  ],
  banner: { title: 'Xem AI của LandCore trả lời trên dữ liệu của chính doanh nghiệp bạn', text: 'Buổi demo trình diễn trợ lý, các tác tử và màn hình quản trị AI trên hệ thống thật.', cta: 'Đặt lịch Demo' },
  featureNames: {
    analytics: 'Báo cáo & phân tích', administration: 'Quản trị & bảo mật', finance: 'Tài chính & thu tiền', accounting: 'Kế toán', crm: 'CRM', marketing: 'Marketing',
    sales: 'Bán hàng', brokers: 'Đại lý & môi giới', inventory: 'Quỹ đất & giỏ hàng', handover: 'Bàn giao & CSKH', documents: 'Tài liệu & quy trình',
    investment: 'Phân tích đầu tư', legal: 'Pháp lý & cổng mở bán', projects: 'Dự án', pricing: 'Bảng giá & chính sách', contracts: 'Hợp đồng', operations: 'Mua sắm, ngân sách, tài sản',
  },
  detailLabels: agentDetailLabels, details: agentDetails,
};
