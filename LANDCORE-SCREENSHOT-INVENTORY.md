# LandCore – real product screenshot inventory

All images are **real screens of the running LandBase system** with demo data (tenant `DEMO`, fictional people, companies and amounts),
recaptured on **2026-12-21** from **LandBase `main` @ `0c77519`** (combined UI: navy sidebar with gold active bar, LandCore brand icons, executive home board,
phone card layouts; audits A01–A10 – frontend on `:5174`, API `:5132`, DB migrated to V171)
by `web/scripts/capture-screenshots.cjs`. Ids are defined in `web/src/content/shots.ts`; VI/EN alt + caption for every id are in
`web/src/content/{vi,en}/ui.ts` (`shotText`).

Capture rules: real screens only, demo data only. **No CSS or JS injected** (the earlier HIDE_CSS / chart-palette injection was removed);
only user-like actions – choosing filters, tabs, rows, scrolling, ticking checkboxes, opening a saved report. Some wide screens are rendered on a
larger viewport (1840×1150, 1920×1200 or 2000×1250) and downscaled to 1600×1000 (zoom-out, noted in the table). Personal data
(phone / ID numbers) is masked by LandBase itself. The browser runs with `locale vi-VN`, timezone Asia/Ho_Chi_Minh.

- Desktop: `public/images/modules/<file>.webp` 1600×1000 (WebP q82) + `<file>-800.webp` 800×500 – **95 ids**
- Mobile: `public/images/mobile/<file>.webp` 780×1688 (390×844 @2x) – **22 ids**
- Extras (not referenced by pages yet): `public/images/screenshots/desktop-1920/` 1920×1080 – 20 files; `public/images/screenshots/tablet/` 1024×1366 – 10 files

## Registry

| id | file | route | user | state / data | caption (VI) |
|---|---|---|---|---|---|
| home | modules/dashboard/landcore-home.webp (+ -800) | `/app` | giamdoc | default view | Trang chủ – thẻ KPI theo quyền của người xem: bảng hàng, bán hàng, CRM, thu tiền, bàn giao |
| dashExecutive | modules/dashboard/landcore-executive-dashboard.webp (+ -800) | `/app/dashboards/17` | giamdoc | Nov 2026 vs Oct 2026; rendered 1840×1150, downscaled | Bảng điều hành – tồn kho, doanh số ký, tiền thực thu, nợ quá hạn theo dự án |
| dashSales | modules/dashboard/landcore-sales-dashboard.webp (+ -800) | `/app/dashboards/18` | giamdoc | Nov 2026 vs Oct 2026; rendered 1840×1150, downscaled | Dashboard kinh doanh – giữ chỗ, đặt cọc, ký hợp đồng và tỷ lệ chuyển đổi |
| dashInventory | modules/dashboard/landcore-dashboard-inventory.webp (+ -800) | `/app/dashboards/19` | giamdoc | Nov 2026 vs Oct 2026; rendered 1840×1150, downscaled | Giỏ hàng & tồn kho – 366 sản phẩm theo trạng thái bán, theo dự án và phân khu |
| dashCollection | modules/dashboard/landcore-dashboard-collection.webp (+ -800) | `/app/dashboards/23` | giamdoc | Nov 2026 vs Oct 2026; rendered 1840×1150, downscaled | Thu tiền & công nợ – tiền về theo tháng, tuổi nợ, phải thu so với đã thu theo đợt |
| dashAgency | modules/dashboard/landcore-dashboard-agency.webp (+ -800) | `/app/dashboards/24` | giamdoc | Nov 2026 vs Oct 2026; rendered 1840×1150, downscaled | Đại lý & hoa hồng – hoa hồng theo đại lý, giao dịch qua kênh phân phối theo dự án |
| dashMarketing | modules/dashboard/landcore-dashboard-marketing.webp (+ -800) | `/app/dashboards/25` | giamdoc | Nov 2026 vs Oct 2026; rendered 1840×1150, downscaled | Marketing & lead – lead theo tháng và nguồn, trạng thái lead, chi phí theo chiến dịch |
| dashCashflow | modules/dashboard/landcore-dashboard-cashflow.webp (+ -800) | `/app/dashboards/22` | giamdoc | Nov 2026 vs Oct 2026; rendered 1840×1150, downscaled | Dòng tiền & ngân sách – kế hoạch thu so với thực thu, cam kết mua sắm theo mã chi phí |
| dashboardList | modules/dashboard/landcore-dynamic-dashboards.webp (+ -800) | `/app/dashboards` | giamdoc | default view | Dashboard động – tự dựng lưới widget, chia sẻ cho người, vai trò, phòng ban |
| approvals | modules/dashboard/landcore-approval-inbox.webp (+ -800) | `/app/approvals` | giamdoc | detail of a contract item opened | Hộp phê duyệt – chứng từ chờ duyệt, bước, người trình, hạn xử lý |
| businessProcesses | modules/dashboard/landcore-business-process-center.webp (+ -800) | `/app/processes/department.sales` | giamdoc | Business Process Center, sales department node | Trung tâm quy trình – doanh nghiệp, phòng ban, phân hệ, giao dịch và sơ đồ từng bước |
| projects | modules/projects/landcore-projects.webp (+ -800) | `/app/projects` | giamdoc | default view | Danh mục dự án – pháp nhân, loại hình, trạng thái, số sản phẩm |
| projectDetail | modules/projects/landcore-project-detail.webp (+ -800) | `/app/projects/2` | giamdoc | default view | Chi tiết dự án – giai đoạn, thành viên, phạm vi dữ liệu theo dự án |
| milestones | modules/projects/landcore-construction-milestones.webp (+ -800) | `/app/ops/milestones` | giamdoc | project SRR | Mốc tiến độ – công trường báo cáo, người thứ hai xác nhận, làm đến hạn đợt thu theo mốc |
| inventoryGrid | modules/land-inventory/landcore-inventory-grid.webp (+ -800) | `/app/inventory` | giamdoc | project SRR, tower S1, coloured by sales status (Kinh doanh) | Bảng hàng – lưới căn theo tòa / tầng, màu theo trạng thái bán |
| inventoryProject | modules/land-inventory/landcore-inventory-by-project.webp (+ -800) | `/app/inventory/2` | giamdoc | project SRR, tower S2 | Tổng hợp quỹ hàng – phân khu × loại sản phẩm × trạng thái |
| properties | modules/land-inventory/landcore-properties.webp (+ -800) | `/app/properties` | giamdoc | project SRR, search "S2" | Danh sách sản phẩm – mã căn, loại, diện tích, trạng thái 7 chiều |
| propertyDetail | modules/land-inventory/landcore-property-detail.webp (+ -800) | `/app/properties/88` | giamdoc | default view | Chi tiết căn – trạng thái bán, pháp lý, xây dựng, thanh toán, bàn giao |
| propertyStatus | modules/land-inventory/landcore-property-status-history.webp (+ -800) | `/app/properties/${E.PST_ID || 3}` | giamdoc | scrolled to "Lịch sử trạng thái" | Lịch sử trạng thái – ghi thêm, có lý do và người thực hiện |
| propertyTypes | modules/land-inventory/landcore-property-types.webp (+ -800) | `/app/property-types` | giamdoc | default view | Loại sản phẩm – căn hộ, nhà phố, biệt thự, đất nền, shophouse… |
| parcels | modules/land-inventory/landcore-land-parcels.webp (+ -800) | `/app/land/parcels` | giamdoc | default view | Sổ thửa đất – số thửa, tờ bản đồ, diện tích, trạng thái xác minh pháp lý |
| adminUnits | modules/land-inventory/landcore-administrative-units.webp (+ -800) | `/app/admin/admin-units` | giamdoc | Thành phố Hà Nội expanded | Đơn vị hành chính – 34 tỉnh, 2 cấp theo danh mục từ 01/07/2025 |
| legalDocuments | modules/documents/landcore-legal-documents.webp (+ -800) | `/app/legal-documents` | giamdoc | project SRR | Văn bản pháp lý – xác minh bốn mắt, hiệu lực, liên kết dự án |
| legalDocTypes | modules/documents/landcore-legal-document-types.webp (+ -800) | `/app/legal-document-types` | giamdoc | default view | Loại văn bản pháp lý – danh mục do doanh nghiệp cấu hình |
| legalRisk | modules/documents/landcore-legal-risk-dashboard.webp (+ -800) | `/app/legal-risk` | giamdoc | all projects, 30-day expiry window | Bảng rủi ro pháp lý – giấy tờ sắp hết hạn, cổng mở bán, mức rủi ro từng dự án |
| salesGate | modules/documents/landcore-sales-gate.webp (+ -800) | `/app/sales-gate` | giamdoc | project SRR, first block | Cổng mở bán – đủ hồ sơ theo quy tắc đã duyệt mới được mở bán |
| priceLists | modules/sales/landcore-price-lists.webp (+ -800) | `/app/price-lists` | giamdoc | SRR, list "Bảng giá Riverside Residences" | Bảng giá – phiên bản, VAT, phí bảo trì, hiệu lực theo ngày |
| priceListVersion | modules/sales/landcore-price-list-version.webp (+ -800) | `/app/price-list-versions/2` | giamdoc | rendered 2000×1250, downscaled | Phiên bản bảng giá – giá từng căn, duyệt và kích hoạt |
| salesPolicies | modules/sales/landcore-sales-policies.webp (+ -800) | `/app/sales-policies` | giamdoc | SRR, policy "Ưu đãi đợt mở bán 3%" | Chính sách bán hàng – điều kiện, cách tính, phiên bản, xem thử áp dụng |
| promotions | modules/sales/landcore-promotions.webp (+ -800) | `/app/promotions` | giamdoc | SRR, tab "Suất & ngân sách đã dùng" | Khuyến mãi – điều kiện theo căn, tầng, đợt mở bán, đại lý; ưu đãi cấu hình được |
| paymentPlans | modules/sales/landcore-payment-plans.webp (+ -800) | `/app/payment-plans` | giamdoc | SRR, plan "Thanh toán tiêu chuẩn theo tiến độ" | Phương thức thanh toán – các đợt theo mốc, kiểm tra trần thu theo luật |
| leads | modules/crm/landcore-leads.webp (+ -800) | `/app/leads` | giamdoc | default view | Lead – nguồn, chiến dịch, SLA phản hồi, trạng thái |
| leadDetail | modules/crm/landcore-lead-detail.webp (+ -800) | `/app/leads/126` | giamdoc | lead 126 | Chi tiết lead – hoạt động gọi, Zalo, tham quan; chuyển đổi thành khách hàng |
| customers | modules/customers/landcore-customers.webp (+ -800) | `/app/customers` | giamdoc | default view | Khách hàng – dữ liệu cá nhân mã hóa, che theo quyền |
| customerDetail | modules/customers/landcore-customer-detail.webp (+ -800) | `/app/customers/36` | giamdoc | customer 36 | Hồ sơ khách hàng – giấy tờ, cơ hội, giao dịch, đồng ý xử lý dữ liệu |
| crmDuplicates | modules/customers/landcore-duplicate-check.webp (+ -800) | `/app/crm-duplicates` | giamdoc | default view | Nghi trùng – đánh dấu trùng / không trùng, gộp thận trọng có nhật ký |
| holds | modules/sales/landcore-holds.webp (+ -800) | `/app/holds` | giamdoc | "Của tôi" unchecked | Giữ chỗ – hạn mức, gia hạn, tự hết hạn, chống tranh chấp căn |
| transactions | modules/sales/landcore-transactions.webp (+ -800) | `/app/transactions` | giamdoc | default view | Giao dịch – giữ chỗ → báo giá → đặt cọc → hợp đồng |
| transactionDetail | modules/sales/landcore-transaction-detail.webp (+ -800) | `/app/transactions/18` | giamdoc | transaction 18 (contract signed, accepted quotation BG00000017) | Chi tiết giao dịch – báo giá khách đã chấp nhận, tiền cọc, bên giao dịch, lịch sử trạng thái |
| campaigns | modules/marketing/landcore-campaigns.webp (+ -800) | `/app/campaigns` | giamdoc | default view | Chiến dịch – chi phí, lead, chi phí/lead, % ngân sách |
| campaignDetail | modules/marketing/landcore-campaign-detail.webp (+ -800) | `/app/campaigns/3` | giamdoc | default view | Chi tiết chiến dịch – chi phí theo hóa đơn, lead gắn chiến dịch |
| agencies | modules/brokers/landcore-agencies.webp (+ -800) | `/app/agency` | giamdoc | default view | Đại lý – kích hoạt bốn mắt, hợp đồng phân phối, giỏ hàng được phân |
| agencyContract | modules/brokers/landcore-agency-contract.webp (+ -800) | `/app/agency-contracts/1` | giamdoc | default view | Hợp đồng phân phối – điều khoản hoa hồng, phân giỏ căn / phân khu |
| commission | modules/brokers/landcore-commission.webp (+ -800) | `/app/agency-commission` | giamdoc | tab "Dòng hoa hồng" | Hoa hồng – theo % giá, cố định mỗi căn, bậc thang; duyệt bốn mắt |
| agencyPortal | modules/brokers/landcore-agency-portal.webp (+ -800) | `/agency` | dl.saoviet | default view | Cổng đại lý – giỏ hàng được phân, trạng thái bán, giao dịch qua đại lý |
| agencyDeals | modules/brokers/landcore-agency-deals.webp (+ -800) | `/agency/deals` | dl.saoviet | default view | Cổng đại lý – giao dịch qua đại lý: căn, khách hàng, trạng thái, ngày cập nhật |
| contracts | modules/contracts/landcore-contracts.webp (+ -800) | `/app/contracts` | giamdoc | default view | Hợp đồng – soạn từ giao dịch đã cọc, kiểm tra nhất quán, rà soát pháp lý |
| contractDetail | modules/contracts/landcore-contract-detail.webp (+ -800) | `/app/contracts/88` | giamdoc | contract 88 | Chi tiết hợp đồng – lịch thanh toán, phê duyệt, ký hai người xác nhận |
| contractReview | modules/contracts/landcore-contract-legal-review.webp (+ -800) | `/app/contracts/91` | giamdoc | contract 91 at legal review | Rà soát pháp lý – giá trị chép từ báo giá đã chấp nhận, kiểm tra nhất quán: đạt / cảnh báo |
| contractTemplates | modules/contracts/landcore-contract-templates.webp (+ -800) | `/app/contract-templates` | giamdoc | default view | Mẫu tài liệu – .docx với trường trộn cho HĐMB, thỏa thuận cọc, thông báo |
| signingAuthorities | modules/contracts/landcore-signing-authorities.webp (+ -800) | `/app/signing-authorities` | giamdoc | default view | Thẩm quyền ký – người được ký theo pháp nhân và loại văn bản |
| receipts | modules/finance/landcore-receipts.webp (+ -800) | `/app/receipts` | giamdoc | status Đã xác nhận | Phiếu thu – một người ghi, người thứ hai xác nhận, phân bổ theo quy tắc |
| receivables | modules/finance/landcore-receivables.webp (+ -800) | `/app/receivables` | giamdoc | filter "Chưa đến hạn" | Công nợ theo đợt – còn phải thu, quá hạn, số đợt còn mở; lọc theo trạng thái |
| reminders | modules/finance/landcore-payment-reminders.webp (+ -800) | `/app/reminders` | giamdoc | default view | Nhắc hạn – SMS / Zalo ZNS, số ngày, nội dung, chỉ khách đã đồng ý |
| latePenalties | modules/finance/landcore-late-penalties.webp (+ -800) | `/app/late-penalties` | giamdoc | default view | Lãi chậm trả – theo chính sách, kẹp trần theo luật |
| payables | modules/finance/landcore-payables.webp (+ -800) | `/app/fin/payables` | giamdoc | rendered 1920×1200, downscaled | Công nợ phải trả – hóa đơn, đối chiếu ba chiều, hạn thanh toán |
| cash | modules/finance/landcore-cash-bank.webp (+ -800) | `/app/fin/cash` | giamdoc | default view | Quỹ & ngân hàng – số dư, thu chi, đối chiếu |
| refunds | modules/finance/landcore-refunds.webp (+ -800) | `/app/fin/refunds` | giamdoc | default view | Hoàn tiền – đề nghị, duyệt, chi trả |
| planActual | modules/finance/landcore-cash-plan-actual.webp (+ -800) | `/app/fin/plan-actual` | giamdoc | default view | Dòng tiền kế hoạch / thực tế theo kỳ |
| cashFlow | modules/finance/landcore-cash-flow.webp (+ -800) | `/app/cash-flow` | giamdoc | default view | Dòng tiền dự kiến – thu theo đợt, chi theo đơn mua, quá hạn tách riêng |
| journals | modules/finance/landcore-journal-entries.webp (+ -800) | `/app/gl/entries` | giamdoc | default view | Bút toán – lập, trình, người thứ hai ghi sổ; sửa sai bằng bút toán đảo |
| trialBalance | modules/finance/landcore-trial-balance.webp (+ -800) | `/app/gl/trial-balance` | giamdoc | from 01/01/2026 | Cân đối thử – số dư theo tài khoản và kỳ |
| autoPosting | modules/finance/landcore-auto-posting.webp (+ -800) | `/app/gl/auto-posting` | giamdoc | default view | Hạch toán tự động – bút toán nháp từ phiếu thu / nhận hàng theo quy tắc kế toán |
| accounts | modules/finance/landcore-chart-of-accounts.webp (+ -800) | `/app/gl/accounts` | giamdoc | default view | Hệ thống tài khoản – do doanh nghiệp khai báo |
| investmentCases | modules/analytics/landcore-investment-cases.webp (+ -800) | `/app/ivm/cases` | giamdoc | rendered 1920×1200, downscaled | Phương án đầu tư – số liệu từ báo cáo khả thi, duyệt qua quy trình |
| investmentAnalytics | modules/analytics/landcore-investment-analytics.webp (+ -800) | `/app/ivm/cases/1/analytics` | giamdoc | case 1, scrolled to "Kết quả tính" | Phân tích đầu tư – NPV, IRR, MIRR, hoàn vốn theo kịch bản cơ sở / lạc quan / bi quan |
| investmentCompare | modules/analytics/landcore-investment-compare.webp (+ -800) | `/app/ivm/cases` | giamdoc | all cases ticked; rendered 1920×1200, downscaled | So sánh phương án đầu tư – NPV, IRR, hoàn vốn, hòa vốn, nhu cầu vốn đỉnh |
| budgets | modules/finance/landcore-budgets.webp (+ -800) | `/app/bud/budgets` | giamdoc | project 1 | Ngân sách – phiên bản theo mã chi phí, so với cam kết đơn mua |
| purchaseRequests | modules/administration/landcore-purchase-requests.webp (+ -800) | `/app/pur/requests` | giamdoc | default view | Đề nghị mua – theo dự án, duyệt qua quy trình, không tự duyệt |
| suppliers | modules/administration/landcore-suppliers.webp (+ -800) | `/app/pur/suppliers` | giamdoc | default view | Nhà cung cấp – hồ sơ, tài khoản cổng, trạng thái |
| assets | modules/administration/landcore-assets.webp (+ -800) | `/app/ast/assets` | giamdoc | default view | Sổ tài sản – điều chuyển, khấu hao, thanh lý qua quy trình |
| handoverPlans | modules/projects/landcore-handover-plans.webp (+ -800) | `/app/handover-plans` | giamdoc | default view | Kế hoạch bàn giao – điều kiện bàn giao kiểm tra bốn mắt |
| handoverDetail | modules/projects/landcore-handover-plan-detail.webp (+ -800) | `/app/handover-plans/1` | giamdoc | plan 1 (6/9 handed over) | Chi tiết bàn giao – hẹn lịch, kiểm tra hiện trạng, lỗi tồn tại có ảnh |
| handoverItem | modules/projects/landcore-handover-item.webp (+ -800) | `/app/handover-items/3` | giamdoc | handover item 3 | Bàn giao từng căn – kiểm tra đủ điều kiện hợp đồng, tài chính, kỹ thuật, hồ sơ; lịch hẹn và tiến trình |
| checklistTemplates | modules/projects/landcore-handover-checklists.webp (+ -800) | `/app/checklist-templates` | giamdoc | first template opened | Checklist bàn giao – phiên bản, kích hoạt, ngừng dùng |
| tickets | modules/customers/landcore-service-tickets.webp (+ -800) | `/app/tickets` | giamdoc | default view | Ticket CSKH – kênh, loại, ưu tiên, SLA phản hồi / xử lý |
| customerPortal | modules/customers/landcore-customer-portal.webp (+ -800) | `/portal` | kh.demo | default view | Cổng khách hàng – căn, lịch thanh toán, khoản đã xác nhận, yêu cầu hỗ trợ |
| documents | modules/documents/landcore-documents.webp (+ -800) | `/app/documents` | giamdoc | default view | Thư viện tài liệu – mức mật, phiên bản chỉ ghi thêm, link tải có hạn |
| workflows | modules/documents/landcore-approval-workflows.webp (+ -800) | `/app/admin/workflows` | giamdoc | default view | Quy trình phê duyệt – bước, ngưỡng, SLA, ủy quyền, phiên bản |
| delegations | modules/documents/landcore-delegations.webp (+ -800) | `/app/delegations` | giamdoc | "Xem của mọi người" on | Ủy quyền duyệt – người nhận, thời hạn, phạm vi |
| reportStudio | modules/reports/landcore-report-studio.webp (+ -800) | `/app/report-studio` | giamdoc | saved report "Giá trị hợp đồng theo dự án", bar | Báo cáo tự thiết kế – chọn bộ dữ liệu, chiều, chỉ số; biểu đồ cột kèm bảng số liệu |
| reportStudioLine | modules/reports/landcore-report-studio-line.webp (+ -800) | `/app/report-studio` | giamdoc | saved report "Tiền về theo tháng (T4–T11/2026)", line | Báo cáo tự thiết kế – tiền đã thu theo tháng, biểu đồ đường kèm bảng số liệu |
| reportStudioPie | modules/reports/landcore-report-studio-pie.webp (+ -800) | `/app/report-studio` | giamdoc | saved report "Cơ cấu bảng hàng theo trạng thái bán", donut | Báo cáo tự thiết kế – cơ cấu 366 sản phẩm theo trạng thái bán |
| reportStudioStack | modules/reports/landcore-report-studio-sales-events.webp (+ -800) | `/app/report-studio` | giamdoc | saved report "Sự kiện bán hàng theo tháng", grouped columns | Báo cáo tự thiết kế – sự kiện giữ chỗ, đặt cọc, ký hợp đồng theo tháng |
| targets | modules/reports/landcore-targets.webp (+ -800) | `/app/targets` | giamdoc | default view | Chỉ tiêu – doanh số, số căn, tỷ lệ đạt theo kỳ |
| aiAdmin | modules/ai/landcore-ai-administration.webp (+ -800) | `/app/admin/ai` | giamdoc | tab "Tác tử & prompt", agent "Trợ lý điều hành" | Quản trị AI – tác tử theo nghiệp vụ, mức hành động tối đa (gợi ý / soạn nháp), phiên bản prompt |
| users | modules/administration/landcore-users.webp (+ -800) | `/app/admin/users` | giamdoc | default view | Người dùng – tạo, khóa, gán vai trò theo phạm vi |
| roles | modules/administration/landcore-roles.webp (+ -800) | `/app/admin/roles` | giamdoc | default view | Vai trò & quyền – không thêm quyền trọng yếu vào vai trò đang gán |
| auditLog | modules/administration/landcore-audit-log.webp (+ -800) | `/app/admin/audit-log` | giamdoc | action filter APPROVE | Nhật ký hoạt động – chỉ xem, che dữ liệu cá nhân, theo pháp nhân |
| rules | modules/administration/landcore-business-rules.webp (+ -800) | `/app/admin/rules` | giamdoc | rule "Thiết lập tính lãi / phạt chậm thanh toán" opened | Quy tắc nghiệp vụ – lập, duyệt có căn cứ, hiệu lực theo ngày |
| formulas | modules/administration/landcore-formulas.webp (+ -800) | `/app/admin/formulas` | giamdoc | default view | Công thức – ngôn ngữ an toàn, từ điển biến, phiên bản |
| orgChart | modules/administration/landcore-org-chart.webp (+ -800) | `/app/hr/org` | giamdoc | default view | Tổ chức – phòng ban, chức danh, quản lý trực tiếp |
| automations | modules/administration/landcore-automation-rules.webp (+ -800) | `/app/admin/automation-rules` | giamdoc | default view | Tự động hóa – khi [sự kiện] và [điều kiện] thì [hành động] |
| apiKeys | modules/administration/landcore-api-keys.webp (+ -800) | `/app/admin/api-keys` | giamdoc | after password step-up | Khóa API – tài khoản dịch vụ theo pháp nhân, chỉ lưu băm, thu hồi |
| security | modules/administration/landcore-account-security.webp (+ -800) | `/app/security` | giamdoc | default view | Bảo mật tài khoản – xác thực hai bước, mã khôi phục, thông báo email |
| mobileHome | mobile/landcore-mobile-home.webp | `/app` | giamdoc | default view | Di động – trang chủ: giá trị hợp đồng, tiền về, dư nợ, số hợp đồng ký trong tháng |
| mobileDashSales | mobile/landcore-mobile-dash-sales.webp | `/app/dashboards/18` | giamdoc | dashboard 18 | Di động – dashboard kinh doanh: giữ chỗ, đặt cọc, ký hợp đồng trong tháng |
| mobileDashboardChart | mobile/landcore-mobile-dashboard-chart.webp | `/app/dashboards/17` | giamdoc | dashboard 17, scrolled to "Giá trị hợp đồng theo dự án" | Di động – biểu đồ dashboard: giá trị hợp đồng theo dự án, tiền về theo tháng |
| mobileInventory | mobile/landcore-mobile-inventory.webp | `/app/inventory/2` | giamdoc | tower S2 | Di động – bảng hàng: lưới căn theo tầng, màu theo trạng thái kinh doanh |
| mobileProjects | mobile/landcore-mobile-projects.webp | `/app/projects` | giamdoc | default view | Di động – dự án: trạng thái, số căn, ngày bàn giao dự kiến |
| mobileProperties | mobile/landcore-mobile-properties.webp | `/app/properties` | giamdoc | project SRR | Di động – danh sách sản phẩm theo dự án, trạng thái kinh doanh |
| mobileProperty | mobile/landcore-mobile-property.webp | `/app/properties/88` | giamdoc | default view | Di động – chi tiết căn: giá, diện tích, tầng, hướng, trạng thái |
| mobileLeads | mobile/landcore-mobile-leads.webp | `/app/leads` | giamdoc | default view | Di động – lead: trạng thái, số điện thoại được che |
| mobileLead | mobile/landcore-mobile-lead.webp | `/app/leads/126` | giamdoc | lead 126 | Di động – chi tiết lead: nguồn, phụ trách, phản hồi đầu tiên, chuyển thành khách hàng |
| mobileCustomer | mobile/landcore-mobile-customer.webp | `/app/customers/36` | giamdoc | customer 36 | Di động – hồ sơ khách hàng: giao dịch, hợp đồng, đã thanh toán, còn phải thu |
| mobileTransactions | mobile/landcore-mobile-transactions.webp | `/app/transactions` | giamdoc | default view | Di động – giao dịch: giữ chỗ, nộp cọc, soạn hợp đồng |
| mobileTransaction | mobile/landcore-mobile-transaction.webp | `/app/transactions/74` | giamdoc | transaction 74 | Di động – chi tiết giao dịch: báo giá đã chấp nhận, đặt cọc |
| mobileContracts | mobile/landcore-mobile-contracts.webp | `/app/contracts` | giamdoc | default view | Di động – hợp đồng: giá trị, trạng thái soạn / rà soát / đã ký |
| mobileContract | mobile/landcore-mobile-contract.webp | `/app/contracts/88` | giamdoc | contract 88 | Di động – chi tiết hợp đồng: giá trị, thuế, kinh phí bảo trì, ngày ký |
| mobileReceivables | mobile/landcore-mobile-receivables.webp | `/app/receivables` | giamdoc | filter "Chưa đến hạn" | Di động – công nợ theo đợt: còn phải thu, quá hạn, các đợt chưa đến hạn |
| mobileReceipts | mobile/landcore-mobile-receipts.webp | `/app/receipts` | giamdoc | status Đã xác nhận | Di động – phiếu thu: giao dịch, hình thức, mã chuyển khoản |
| mobileApprovals | mobile/landcore-mobile-approvals.webp | `/app/approvals` | giamdoc | default view | Di động – hộp duyệt: đề nghị thanh toán, đề nghị mua, hợp đồng, kế hoạch bàn giao |
| mobileHandover | mobile/landcore-mobile-handover.webp | `/app/handover-plans/1` | giamdoc | plan 1 | Di động – kế hoạch bàn giao: 6/9 căn đã bàn giao, trạng thái từng căn |
| mobileReportStudio | mobile/landcore-mobile-report-studio.webp | `/app/report-studio` | giamdoc | saved report "Tiền về theo tháng", line | Di động – báo cáo tự thiết kế: tiền về theo tháng, biểu đồ kèm bảng số liệu |
| mobileCustomerPortal | mobile/landcore-mobile-customer-portal.webp | `/portal` | kh.demo | default view | Di động – cổng khách hàng: còn phải thanh toán, đợt tới hạn, căn của tôi |
| mobileAgencyPortal | mobile/landcore-mobile-agency-portal.webp | `/agency` | dl.saoviet | default view | Di động – cổng đại lý: hợp đồng phân phối, căn được phân, giỏ hàng |
| mobileAgencyDeals | mobile/landcore-mobile-agency-deals.webp | `/agency/deals` | dl.saoviet | default view | Di động – cổng đại lý: giao dịch qua đại lý và trạng thái |

## Extras

| file | 1920×1080 source id | | file | tablet source id |
|---|---|---|---|---|
| landcore-home | home | | landcore-home | home |
| landcore-executive-dashboard | dashExecutive | | landcore-executive-dashboard | dashExecutive |
| landcore-sales-dashboard | dashSales | | landcore-inventory-grid | inventoryGrid |
| landcore-collection-dashboard | dashCollection | | landcore-customer-detail | customerDetail |
| landcore-cashflow-dashboard | dashCashflow | | landcore-transaction-detail | transactionDetail |
| landcore-inventory-grid | inventoryGrid | | landcore-contract-detail | contractDetail |
| landcore-transactions | transactions | | landcore-receivables | receivables |
| landcore-transaction-detail | transactionDetail | | landcore-approval-inbox | approvals |
| landcore-contract-detail | contractDetail | | landcore-report-studio | reportStudioPie |
| landcore-receivables | receivables | | landcore-handover-plan | handoverDetail |
| landcore-customers | customers | |  |  |
| landcore-customer-detail | customerDetail | |  |  |
| landcore-leads | leads | |  |  |
| landcore-agency-commission | commission | |  |  |
| landcore-investment-analytics | investmentAnalytics | |  |  |
| landcore-report-studio | reportStudioLine | |  |  |
| landcore-handover-plan | handoverDetail | |  |  |
| landcore-sales-gate | salesGate | |  |  |
| landcore-approval-inbox | approvals | |  |  |
| landcore-projects | projects | |  |  |

## Removed ids (and why)

| id | reason | references repointed to |
|---|---|---|
| aiAssistant | AI provider is switched off in the demo – no real assistant answer can be shown | aiAdmin (AI page hero, pages, agents), article covers → aiAdmin / reportStudio* / dashSales / dashExecutive |
| aiEval | AI off – the quality page has no run ("Chưa có lần chạy") | auditLog (AI page), article covers → reportStudio / reportStudioLine / aiAdmin |
| paymentRequests | its list fails on the running API (INTERNAL_ERR) | dropped from the finance feature gallery (payables stays) |
| parcelDetail | LandBase has no parcel detail page | parcels; industries gallery → investmentCompare; article covers → parcels / priceListVersion |
| projectStructure | the project page shows raw codes, not a zone/block/floor tree as the caption claimed | inventoryProject / inventoryGrid |
| projectForm | the edit dialog has clipped selects; no create form worth showing | inventoryProject / inventoryGrid |
| quote | no separate quotation screen; it duplicated transactionDetail (which now shows the accepted quotation) | transactionDetail / transactions / contracts; article cover → priceListVersion |

Their image files were deleted, as were stale `analytics/landcore-investment-comparison`, `mobile/landcore-mobile-dashboard` and `mobile/landcore-mobile-holds`.

## Added ids

agencyDeals, contractReview, handoverItem, investmentCompare, reportStudioLine, reportStudioPie, reportStudioStack and 18 mobile ids
(mobileDashSales, mobileDashboardChart, mobileProjects, mobileProperties, mobileProperty, mobileLeads, mobileLead, mobileTransactions,
mobileTransaction, mobileContracts, mobileContract, mobileReceivables, mobileReceipts, mobileHandover, mobileReportStudio,
mobileCustomerPortal, mobileAgencyPortal, mobileAgencyDeals).

### 2026-12-21 – recapture on LandBase main 0c77519

- Added `businessProcesses` (Business Process Center, sales department node – the transaction/module nodes list internal "Chưa có trong hệ thống"
  gap notes, so the department node is used) and `legalRisk` (A04 legal risk dashboard). Shown in the approvals/workflow and legal feature galleries.
- The demo CEO role (BAN_DIEU_HANH) was given the four new view permissions from the audits (`sal.report.view`, `lgl.risk.view`,
  `pur.contract.view`, `core.bizconfig.view`) through the admin API so it still "sees every module".
- Not added: sales funnel (sellers shown only as #id, sparse), contractor contracts (no demo data), project lifecycle tab (no stages
  initialised), Security Center (shows 2FA off for all demo users).
- Script: selects/checkboxes are found by `<label>` as well as `aria-label` (new form fields); audit-log action is now a select ("Duyệt").

## Known weak spots (product, not capture)

- `transactionDetail` / `mobileTransaction`: the quotation "Chiết khấu" column shows a bare "%" (no value), and the generated-documents card is empty.
- `receivables` / `mobileReceivables`: rows with status "Chưa đến hạn" are sub-labelled "quá hạn N ngày" (inconsistent date maths).
- `projects`, `projectDetail`, `workflows`, `crmDuplicates`, `assets`: some raw codes (e.g. LANDED_HOUSING, wf.WorkflowTask).
- `salesPolicies` shows JSON blocks; `roles` has long permission chips; `planActual` / `accounts` month pickers render "April 2026" (browser control).
- `reportStudioStack`: December bar for "Giữ chỗ" is a spike (≈67) from the year-end sales wave.

## How to re-run

```bash
# refresh lead timestamps (idempotent, timestamps only)
sqlcmd … -i scripts/demo-data/phase-10-realism.sql
# capture (sharp + playwright installed outside the website; one browser, sequential, one login per user/viewport)
LB_WEB=http://127.0.0.1:5174 LB_USER_PASSWORD=… SHARP_DIR=<dir> PLAYWRIGHT_DIR=<global node_modules> \
  node scripts/capture-screenshots.cjs            # review PNGs only (RAW_DIR)
  node scripts/capture-screenshots.cjs --write    # all registered ids + wide + tablet; or: --write <id …> | desk | mob | wide | tablet
```
