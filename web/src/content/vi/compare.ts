// Trang so sánh “LandCore và bảng tính (Excel / Google Sheets) / phần mềm rời rạc” cho doanh nghiệp bất động sản.
// Mọi nội dung về LandCore đối chiếu với LANDCORE-FEATURE-INVENTORY.md; không nêu khách hàng, số liệu thị trường hay tên đối thủ.
export const compare = {
  metaTitle: 'Quản lý bất động sản bằng Excel hay phần mềm? LandCore so với bảng tính | LandCore',
  metaDescription: 'Quản lý giỏ hàng, giữ chỗ, hợp đồng, công nợ dự án bất động sản bằng Excel đến đâu là đủ? So sánh thẳng thắn bảng tính và LandCore, dấu hiệu nên chuyển và lộ trình chuyển đổi.',
  eyebrow: 'So sánh',
  title: 'LandCore và bảng tính: khi nào doanh nghiệp bất động sản nên chuyển?',
  lead: 'Excel và Google Sheets linh hoạt, quen tay và đủ dùng ở giai đoạn đầu. Khi số dự án, số đại lý và số căn tăng lên, bảng hàng, giữ chỗ, hợp đồng và công nợ nằm rải rác ở nhiều file bắt đầu gây lệch số và rủi ro. Trang này so sánh thẳng thắn hai cách làm.',

  tableTitle: 'Bảng tính / phần mềm rời rạc và LandCore, theo từng việc',
  colTopic: 'Nội dung',
  colSheets: 'Bảng tính / phần mềm rời rạc',
  colLandcore: 'LandCore',
  rows: [
    { topic: 'Nguồn dữ liệu', sheets: 'Mỗi phòng một file: bảng hàng, khách hàng, hợp đồng, thu tiền, hoa hồng. Số liệu chép qua lại nên dễ lệch giữa các bản.', landcore: 'Một cơ sở dữ liệu chung từ quỹ đất, dự án, sản phẩm tới giao dịch, hợp đồng, thu tiền và kế toán; các phân hệ dùng chung danh mục.' },
    { topic: 'Bảng hàng & trạng thái căn', sheets: 'Bảng hàng tô màu thủ công, gửi đi nhiều phiên bản; hai nhân viên có thể cùng chào một căn.', landcore: 'Lưới bảng hàng theo dự án – phân khu – tòa, trạng thái căn cập nhật theo giao dịch thật; nhập sản phẩm hàng loạt có bước xem trước và xác nhận.' },
    { topic: 'Giữ chỗ & tranh chấp căn', sheets: 'Giữ chỗ ghi tay, hạn giữ chỗ do người nhớ; đại lý giữ chồng căn khó phát hiện.', landcore: 'Giữ chỗ được hệ thống tuần tự hóa nên một căn chỉ có một giữ chỗ hiệu lực; hạn mức, gia hạn, tự hết hạn; hạn mức riêng cho từng đại lý.' },
    { topic: 'Pháp lý & điều kiện mở bán', sheets: 'Danh sách giấy tờ ở một file riêng; không có gì ngăn việc nhận cọc khi hồ sơ pháp lý chưa đủ.', landcore: 'Cổng bán hàng theo phân khu (Đóng → Giữ chỗ → Đặt cọc → Ký HĐ) với danh mục hồ sơ bắt buộc; giao dịch, hợp đồng bị chặn khi cổng chưa đủ mức.' },
    { topic: 'Bảng giá & chính sách', sheets: 'Bảng giá, chiết khấu, khuyến mãi nằm ở các file khác nhau; khó biết báo giá đã dùng phiên bản nào.', landcore: 'Bảng giá có phiên bản và duyệt; báo giá tính từ bảng giá + chính sách + khuyến mãi + VAT + lịch thanh toán; chiết khấu vượt thẩm quyền đi qua quy trình duyệt.' },
    { topic: 'Hợp đồng', sheets: 'Soạn từ file Word mẫu, sửa tay từng hợp đồng; khó kiểm soát bản đang dùng.', landcore: 'Mẫu hợp đồng có phiên bản, sinh hợp đồng .docx từ dữ liệu giao dịch, phụ lục, thẩm quyền ký theo cấu hình.' },
    { topic: 'Thu tiền & công nợ', sheets: 'Lịch thanh toán theo đợt tính tay; tuổi nợ, phạt chậm trả tổng hợp cuối tháng.', landcore: 'Lịch thanh toán sinh từ phương án thanh toán; phiếu thu, công nợ theo đợt, tuổi nợ, nhắc thanh toán, phạt chậm trả theo quy tắc cấu hình.' },
    { topic: 'Đại lý & hoa hồng', sheets: 'Bảng kê hoa hồng làm tay cho từng đại lý, dễ sai khi giao dịch bị hủy hoặc đổi căn.', landcore: 'Chính sách hoa hồng cấu hình được (%, cố định, bậc thang, thưởng chỉ tiêu), tính lại khi hủy/đổi căn, bảng kê theo kỳ, đại lý xác nhận trên cổng.' },
    { topic: 'Phê duyệt & kiểm soát', sheets: 'Duyệt qua tin nhắn hoặc chữ ký tay; không còn dấu vết ai duyệt, theo ngưỡng nào.', landcore: 'Quy trình duyệt nhiều bước cấu hình được, ủy quyền, nguyên tắc bốn mắt (người lập ≠ người duyệt), nhật ký kiểm toán chỉ ghi thêm.' },
    { topic: 'Phân quyền & bảo mật', sheets: 'Ai có file là xem được toàn bộ, kể cả thông tin cá nhân khách hàng.', landcore: 'Phân quyền theo vai trò, cách ly dữ liệu theo pháp nhân ở tầng cơ sở dữ liệu, mã hóa thông tin cá nhân, xác thực hai lớp.' },
    { topic: 'Báo cáo điều hành', sheets: 'Tổng hợp tay từ nhiều file, số liệu chậm vài ngày và phụ thuộc người làm báo cáo.', landcore: 'Bảng điều hành KPI, dashboard động, Report Studio xuất Excel/CSV có ghi nhật ký; số liệu theo quyền người xem.' },
  ],

  hiddenTitle: 'Chi phí ẩn của việc vận hành bằng bảng tính',
  hidden: [
    { title: 'Bán trùng căn', text: 'Khi trạng thái căn không cập nhật tức thời, hai giao dịch có thể chạm cùng một căn; xử lý hậu quả tốn thời gian và uy tín.' },
    { title: 'Nhận cọc khi pháp lý chưa đủ', text: 'Không có cơ chế chặn tự động, việc mở bán sớm phụ thuộc hoàn toàn vào sự cẩn trọng của từng người.' },
    { title: 'Lệch số công nợ', text: 'Lịch thanh toán, phiếu thu và kế toán nằm ở các file khác nhau nên số công nợ mỗi phòng một kiểu.' },
    { title: 'Tranh chấp hoa hồng', text: 'Bảng kê làm tay khó giải thích khi giao dịch bị hủy, đổi căn hay đổi chính sách giữa kỳ.' },
    { title: 'Rủi ro dữ liệu cá nhân', text: 'File khách hàng được gửi qua email, nhóm chat; khó kiểm soát ai đang giữ bản sao.' },
    { title: 'Báo cáo chậm', text: 'Ban điều hành nhận số liệu sau nhiều ngày tổng hợp, khi quyết định cần đưa ra ngay trong đợt mở bán.' },
  ],

  signsTitle: 'Dấu hiệu nên chuyển khỏi bảng tính',
  signs: [
    'Từ 2–3 dự án hoặc nhiều phân khu mở bán cùng lúc.',
    'Làm việc với nhiều đại lý, cần phân giỏ hàng và hạn mức giữ chỗ.',
    'Đã từng xảy ra trùng căn hoặc nhầm trạng thái căn.',
    'Công nợ theo đợt phải đối chiếu thủ công giữa kinh doanh và kế toán.',
    'Nhiều pháp nhân cần tách dữ liệu nhưng vẫn cần báo cáo tổng.',
    'Ban điều hành cần số liệu bán hàng, thu tiền trong ngày.',
  ],
  stillFineTitle: 'Khi nào bảng tính vẫn đủ dùng',
  stillFine: [
    'Một dự án nhỏ, ít sản phẩm, một đội kinh doanh và không làm việc qua đại lý.',
    'Giai đoạn nghiên cứu ý tưởng, chưa mở bán và chưa phát sinh hợp đồng.',
    'Phân tích tạm thời một lần, không cần kiểm soát phiên bản hay phân quyền.',
  ],

  migrationTitle: 'Lộ trình chuyển từ bảng tính sang LandCore',
  migration: [
    { title: 'Khảo sát', text: 'Rà soát các file đang dùng, quy trình bán hàng, duyệt và thu tiền hiện tại.' },
    { title: 'Cấu hình', text: 'Thiết lập pháp nhân, dự án, phân khu, vai trò, quy trình duyệt và quy tắc nghiệp vụ.' },
    { title: 'Chuyển dữ liệu', text: 'Nhập sản phẩm hàng loạt từ tệp với bước xem trước – xác nhận; chuyển khách hàng, giao dịch đang chạy theo phạm vi thống nhất.' },
    { title: 'Chạy song song', text: 'Vận hành thử một dự án hoặc phân khu, đối chiếu số liệu với bảng tính cũ.' },
    { title: 'Mở rộng', text: 'Đưa các dự án, phân hệ và đại lý còn lại vào hệ thống khi đội ngũ đã quen.' },
  ],

  limitsTitle: 'Nói rõ để doanh nghiệp quyết định đúng',
  limits: [
    'Nhập hàng loạt hiện có cho danh mục sản phẩm; chuyển đổi dữ liệu khác được thực hiện như một hạng mục triển khai theo phạm vi.',
    'Hợp đồng được sinh ở dạng .docx; LandCore chưa có chữ ký số / ký điện tử.',
    'Khách hàng chưa tự giữ chỗ, đặt cọc hay thanh toán trực tuyến trên cổng khách hàng.',
    'Phần mềm không thay thế được quy trình: hiệu quả phụ thuộc vào việc thống nhất quy tắc nghiệp vụ trước khi triển khai.',
  ],

  faqTitle: 'Câu hỏi thường gặp',
  faq: [
    { q: 'Có thể tiếp tục dùng Excel song song không?', a: 'Có. Report Studio và dashboard cho phép xuất Excel/CSV để phân tích thêm; việc xuất được ghi nhật ký kiểm toán. Điểm khác là dữ liệu gốc nằm ở một nơi.' },
    { q: 'Dữ liệu bảng hàng hiện tại có đưa vào được không?', a: 'Danh mục sản phẩm có chức năng nhập hàng loạt từ tệp với bước xem trước và xác nhận. Dữ liệu khách hàng, giao dịch đang chạy được chuyển theo phạm vi thống nhất trong dự án triển khai.' },
    { q: 'Chuyển đổi mất bao lâu?', a: 'Phụ thuộc số dự án, số phân hệ và mức độ sạch của dữ liệu hiện có. Thời gian cụ thể được thống nhất sau buổi khảo sát.' },
    { q: 'Doanh nghiệp nhỏ có cần LandCore không?', a: 'Nếu chỉ có một dự án nhỏ và không làm việc qua đại lý, bảng tính có thể vẫn đủ. LandCore phù hợp khi số dự án, đại lý và giao dịch tăng lên, và cần kiểm soát, phân quyền, báo cáo theo thời gian thực.' },
  ],

  galleryTitle: 'Những việc bảng tính khó làm – trên hệ thống LandCore thật',
  galleryLead: 'Ảnh chụp từ LandCore với dữ liệu demo: bảng hàng, giữ chỗ, cổng mở bán, công nợ, phê duyệt và bảng điều hành.',
  ctaTitle: 'Xem quy trình của doanh nghiệp bạn chạy trên LandCore',
  ctaText: 'Đặt lịch demo trên dữ liệu mẫu: từ bảng hàng, giữ chỗ, hợp đồng tới thu tiền và báo cáo điều hành.',
};
export type CompareContent = typeof compare;
