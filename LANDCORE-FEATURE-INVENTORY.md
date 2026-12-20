# LandCore – Kiểm kê chức năng (Feature Inventory)

> Nguồn sự thật: mã nguồn LandBase `/home/user/tomanguyen119/landbase` nhánh `main` (chỉ đọc), rà soát ngày 2026-12-20.
> Bằng chứng: README.md (bảng trạng thái theo ADR/sprint), `docs/user-guide/*.md` (28 hướng dẫn), `docs/design/03|07|09|10`,
> menu `web/src/shells/internal/navigation.ts`, `web/src/modules/*`, `src/Modules/*`, `src/Hosts/LandBase.Api/*Endpoints.cs`.
> Thương hiệu trên website là **LandCore**; "LandBase" chỉ xuất hiện trong tài liệu nội bộ này.
>
> Trạng thái: **live** = có màn hình + API + kiểm thử, chạy end-to-end · **partial** = có nhưng giới hạn (chỉ xem, chỉ API, chờ BQ,
> thiếu một nửa luồng) · **roadmap** = có trong thiết kế (`docs/design`) hoặc README "chưa làm" – KHÔNG được quảng bá như đã có.
> Đường dẫn màn hình là đường dẫn trong ứng dụng LandBase (`/app/...`, `/portal`, `/agency`, `/vendor`). Shot id = `web/src/content/shots.ts`.

## 0. Nguyên tắc nền tảng xuyên suốt (dùng được cho mọi trang)
| Năng lực | Trạng thái | Bằng chứng |
|---|---|---|
| Đa doanh nghiệp (tenant) + đa pháp nhân, cách ly dữ liệu bằng Row-Level Security SQL Server (mô phỏng trên SQL 2014) | live | Sprint 1–2, ADR-106 |
| Phân quyền RBAC + phạm vi dự án, cổng theo loại người dùng (nội bộ / khách / đại lý / NCC / hệ thống), tách nhiệm vụ (SoD) | live | Sprint 2, 05-AUTHORIZATION |
| Kiểm soát bốn mắt: người lập ≠ người xác nhận/duyệt ở phiếu thu, hợp đồng, bút toán, giấy tờ pháp lý, đơn mua… | live | ADR-011, 019, 020, 030, 031 |
| Workflow phê duyệt dùng chung (26 loại chứng từ), ủy quyền, chuyển người duyệt khi kẹt, nhắc SLA | live | ADR-011, 048, 068, 103 |
| Business Rule Registry: không có giá trị pháp lý/kế toán mặc định, thiếu quy tắc ⇒ `RULE_NOT_CONFIGURED` | live | Nguyên tắc README, Sprint 47, 55 |
| Audit log chỉ ghi thêm, step-up (xác thực lại) cho thao tác trọng yếu, Idempotency-Key bắt buộc cho POST nghiệp vụ | live | ADR-053, 060, 063, 103 |
| Thông báo trong ứng dụng thời gian thực (SSE) + email | live | ADR-071, Sprint 58 |
| Triển khai: Docker/compose (Linux) hoặc Windows Server + IIS + SQL Server 2014+ ; sao lưu/khôi phục, giám sát | live (WS2016 chưa chạy thử thật) | ADR-101, 106, 107 |
| Giao diện web responsive (dùng trên điện thoại qua trình duyệt) | partial | Không có ứng dụng di động native |

> Lưu ý: mục "Hạn chế đã biết" trong README có dòng đã lỗi thời (SSE, email, SMS/Zalo, Idempotency, mã khôi phục 2FA, quên mật khẩu, quét virus,
> kho S3, link chia sẻ **đã làm** ở các sprint sau). Khi mâu thuẫn, bảng trạng thái README (theo ADR) được ưu tiên.

---

## 1. Ánh xạ 19 feature key → module LandBase
| Key (slug) | Tên sản phẩm website | Trụ cột (pillar) | Module LandBase |
|---|---|---|---|
| projects (`project-management`) | LandCore Projects | development | M04 Project, M14 Construction (mốc) |
| inventory (`land-inventory`) | LandCore Inventory | land | M06 Property (bảng hàng, sản phẩm, trạng thái 7 chiều), M03 Land (thửa đất) |
| planning (`master-planning`) | LandCore Planning | land | M04 cấu trúc dự án (giai đoạn, cây phân khu/tòa), M06 loại SP, danh mục ĐVHC, nhập SP hàng loạt |
| legal (`legal-sales-gate`) | LandCore Legal | land | M05 Legal (giấy tờ, cổng bán hàng) |
| pricing (`pricing-policies`) | LandCore Pricing | development | M06 bảng giá, chính sách, khuyến mãi, phương thức thanh toán; bộ máy công thức |
| crm (`crm`) | LandCore CRM | development | M08 CRM |
| sales (`sales-management`) | LandCore Sales | development | M09 Sales |
| brokers (`broker-management`) | LandCore Brokers | development | M10 Agency + hoa hồng |
| marketing (`marketing`) | LandCore Marketing | development | M07 Marketing + tự động hóa tin nhắn |
| contracts (`contract-management`) | LandCore Contracts | development | M11 Contract |
| finance (`finance-payments`) | LandCore Finance | enterprise | M12 Collection + ADR-097 (phải trả, quỹ/ngân hàng, hoàn tiền) |
| accounting (`accounting`) | LandCore Accounting | enterprise | M17 GL, khấu hao, hạch toán hoa hồng |
| investment (`investment-analysis`) | LandCore Investment | land | M03 phương án đầu tư + ADR-102 phân tích hiệu quả |
| handover (`handover-customer-care`) | LandCore Handover | development | M21 Handover, M13 Customer Service |
| documents (`documents-workflow`) | LandCore Documents | enterprise | Platform Documents, Workflow, mẫu .docx |
| analytics (`analytics-reporting`) | LandCore Analytics | ai | M01 dashboard, M19 Report Studio, dashboard động, kế hoạch/chỉ tiêu |
| operations (`procurement-budget-assets`) | LandCore Operations | enterprise | M15 Procurement, M18 Budget, M16 Asset |
| portals (`customer-agency-portals`) | LandCore Portals | enterprise | Cổng khách hàng `/portal`, đại lý `/agency`, nhà cung cấp `/vendor` |
| administration (`administration-security`) | LandCore Admin & Security | enterprise | M20 quản trị, M02 HR tổ chức, bảo mật, tự động hóa, API key, AI admin |

---

## 2. Chi tiết theo feature key

### 2.1 projects – Quản lý dự án
**Live**
- Dự án CRUD (rowVersion), mã/tên/pháp nhân/tỉnh–xã theo danh mục 34 tỉnh, thành viên dự án, phạm vi dữ liệu theo dự án – ADR-013, ADR-093.
- Giai đoạn dự án (thêm/sửa: mã, tên, thứ tự, thời gian dự kiến, trạng thái) – Sprint 51.
- Cây phân khu / tòa (chặn vòng lặp) – ADR-013.
- Đổi trạng thái dự án bắt buộc lý do – ADR-104.
- Mốc tiến độ thi công dự án/phân khu: công trường báo cáo kèm biên bản, **người thứ hai xác nhận** (step-up) ⇒ làm đến hạn đợt thu `MILESTONE` của lịch HĐ – ADR-034 (`/app/ops/milestones`).
- Lịch sử phê duyệt trên chi tiết; trường tuỳ chỉnh trên chi tiết dự án; lọc trường tuỳ chỉnh ở danh sách – Sprint 53, ADR-079, 084.
- AI tác tử `PROJECT` (đọc ngân sách, mốc, dự án).
**Partial**: thi công chỉ ở mức mốc tiến độ (không BOQ, nhật ký công trường, nghiệm thu khối lượng, quản lý nhà thầu – các phần đó thuộc ConBase, chưa port).
**Màn hình**: `/app/projects`, `/app/projects/:id`, `/app/ops/milestones`. **Shots**: projects, projectDetail, projectStructure, projectForm, milestones.
**KHÔNG có (không quảng bá)**: Gantt/lịch tiến độ, quản lý công việc (task), BIM, nhật ký thi công, quản lý thầu phụ, quyết toán công trình.

### 2.2 inventory – Quỹ đất & bảng hàng (giỏ hàng)
**Live**
- Đăng ký sản phẩm (căn/lô/nền) theo dự án–phân khu–loại; nhập hàng loạt từ tệp xem trước → xác nhận (`prop.property.import`) – ADR-013, 103.
- **Bảng hàng (inventory grid)** theo dự án, màu theo trạng thái; **bảng tổng hợp** phân khu × loại × trạng thái – Sprint 54.
- **Trạng thái sản phẩm 7 chiều độc lập**: Bán hàng, Thanh toán, Xây dựng, Bàn giao, Pháp lý, Khai thác (Occupancy), Bảo hành; một đường ghi qua thủ tục CSDL, lịch sử chỉ ghi thêm, ràng buộc liên chiều, khóa/mở khóa có lý do – doc 10, ADR-013.
- Cập nhật trạng thái thủ công theo cấu hình (vd tiến độ xây dựng), lý do bắt buộc, xác thực lại – Sprint 52.
- Bộ đếm dẫn xuất: lỗi bàn giao đang mở, khiếu nại đang mở – doc 10.
- Mở bán `READY_FOR_SALE → AVAILABLE` gắn bảng giá + cổng bán hàng – ADR-014.
- Sổ thửa đất (số tờ, số thửa, diện tích, mục đích, thời hạn, GCN đính kèm), **xác minh pháp lý bởi người thứ hai**, sửa dữ liệu pháp lý ⇒ xác minh lại, đánh dấu tranh chấp – ADR-035, 104.
- Trường tuỳ chỉnh cho sản phẩm, lọc `cf.*` – ADR-079.
- AI: `prop.inventory_list` (không giá), `prop.inventory_summary`, `land.parcel_list`.
**Màn hình**: `/app/inventory`, `/app/inventory/:projectId`, `/app/properties`, `/app/properties/:id`, `/app/property-types`, `/app/land/parcels`.
**Shots**: inventoryGrid, inventoryProject, properties, propertyDetail, propertyStatus, propertyTypes, parcels, parcelDetail, mobileInventory.
**KHÔNG có**: bản đồ GIS / bản đồ quy hoạch tương tác, sơ đồ mặt bằng tầng click-chọn căn, ảnh 360°/VR, đồng bộ giỏ hàng ra website/sàn công khai, đền bù GPMB (README: chưa làm theo quyết định DN).

### 2.3 planning – Cấu trúc & quy hoạch dự án
**Live**: giai đoạn, cây phân khu/tòa/khối, loại sản phẩm theo nhóm (căn hộ, shophouse, nhà phố, biệt thự, đất nền, officetel, condotel, mặt bằng thương mại…), danh mục đơn vị hành chính chuẩn mới 34 tỉnh / 3.321 xã có phiên bản theo ngày hiệu lực (ADR-093), nhập sản phẩm hàng loạt, giấy tờ quy hoạch lưu như giấy tờ pháp lý có hạn hiệu lực.
**Partial**: "quy hoạch" ở mức cấu trúc dữ liệu dự án → phân khu → sản phẩm + chỉ tiêu diện tích trên sản phẩm/thửa; không có công cụ thiết kế quy hoạch.
**Màn hình**: `/app/projects/:id`, `/app/property-types`, `/app/admin/admin-units`. **Shots**: projectStructure, projectForm, propertyTypes, adminUnits, inventoryProject.
**KHÔNG có**: trình xem master plan trên bản đồ, bản vẽ quy hoạch 1/500 tương tác, tính chỉ tiêu quy hoạch (mật độ, hệ số SDĐ) tự động, tích hợp CAD/GIS.

### 2.4 legal – Pháp lý & cổng bán hàng
**Live**: giấy tờ pháp lý dự án/phân khu (số hiệu, cơ quan cấp, hiệu lực, hết hạn, tệp scan, mức mật) với **xác minh 4 mắt**, thu hồi, thay thế; lọc sắp hết hạn 60 ngày; danh mục loại giấy tờ (thêm/sửa/ngừng); **cổng bán hàng** theo phân khu với 4 mức Đóng → Giữ chỗ → Đặt cọc → Ký HĐ, danh mục hồ sơ theo quy tắc `SAL_GATE_REQUIREMENTS`, người chuẩn bị ≠ người xác nhận, quyết định mở/thu hẹp/đóng qua workflow; bán hàng/hợp đồng bị chặn nếu cổng chưa đủ mức – ADR-014, 104. AI `LEGAL`: `lgl.document_list`, `lgl.deadline_list`, `lgl.sales_gate_overview` (không kết luận mở bán).
**Partial**: theo dõi GCN cho khách sau bàn giao chỉ ở chiều trạng thái Pháp lý của sản phẩm (chưa có luồng hồ sơ cấp sổ riêng).
**Màn hình**: `/app/legal-documents`, `/app/legal-document-types`, `/app/sales-gate`. **Shots**: legalDocuments, legalDocTypes, salesGate.
**KHÔNG có**: tra cứu văn bản pháp luật, kết nối cổng dịch vụ công, AI tự kết luận đủ điều kiện mở bán.

### 2.5 pricing – Bảng giá, chính sách, khuyến mãi, phương thức thanh toán
**Live**: bảng giá có phiên bản (VAT, phí bảo trì, làm tròn theo quy tắc, duyệt, kích hoạt theo ngày hiệu lực) – ADR-014; chính sách bán hàng DSL điều kiện/cách tính, phiên bản, duyệt – ADR-015; **khuyến mãi cấu hình được** (điều kiện căn/tầng/đợt/đại lý/khách cũ/thanh toán nhanh; ưu đãi %, quà tặng, hỗ trợ lãi suất, miễn phí quản lý; cộng dồn + trần tổng; suất/ngân sách; mô phỏng) – ADR-083; mẫu lịch thanh toán = phương thức thanh toán (đợt theo mốc, thời hạn bằng chữ, trần thu tiền theo luật `COL_PAYMENT_CAPS`, gắn chính sách phạt) – ADR-015, 089, 094; **giá theo phương thức thanh toán bằng công thức** – ADR-092; **bộ máy công thức tính động** (15 nhóm, phiên bản, duyệt 4 mắt, snapshot từng bước, mô phỏng, không cài sẵn công thức pháp lý) – ADR-091.
**Màn hình**: `/app/price-lists`, `/app/price-list-versions/:vid`, `/app/sales-policies`, `/app/promotions`, `/app/payment-plans`, `/app/admin/formulas`. **Shots**: priceLists, priceListVersion, salesPolicies, promotions, paymentPlans, formulas.
**KHÔNG có**: định giá tự động bằng AI/thị trường (AVM), so sánh giá đối thủ, đấu giá.

### 2.6 crm – CRM bất động sản
**Live**: lead (nhập idempotent qua API/khóa API đối tác, nguồn theo danh mục: Website, Facebook, Zalo, Google, TikTok, sự kiện, giới thiệu, đại lý, hotline…), SLA liên hệ, máy trạng thái, chuyển lead cho người khác, chuyển đổi thành khách + cơ hội; hoạt động (loại/kết quả theo danh mục); khách hàng với **PII mã hóa AES-GCM**, xem đầy đủ cần quyền + step-up + lý do + audit; **đồng ý xử lý dữ liệu cá nhân** theo mục đích (Luật 91/2025, NĐ 356/2025); giấy tờ tùy thân mã hóa; chống trùng không lộ khách pháp nhân khác, màn hình nghi trùng, gộp khách thận trọng; cơ hội đóng thắng/thua, lý do mất 2 cấp, mở lại có quyền riêng; thẻ khách hàng – ADR-016, 050, 061, 088, Sprint 46.
**Màn hình**: `/app/leads`, `/app/leads/:id`, `/app/customers`, `/app/customers/:id`, `/app/crm-duplicates`. **Shots**: leads, leadDetail, customers, customerDetail, crmDuplicates, mobileCustomer.
**KHÔNG có**: tích hợp trực tiếp Facebook Lead Ads / Zalo form / Google Ads (nguồn chỉ là danh mục; lead vào qua API/nhập), tổng đài/call center, chấm điểm lead bằng AI, email marketing hàng loạt.

### 2.7 sales – Bán hàng
**Live**: giữ chỗ (CSDL tuần tự hóa tranh chấp căn, hạn mức, gia hạn, hết hạn bằng job); báo giá tính từ bảng giá + chính sách + khuyến mãi + VAT + lịch thanh toán (thẩm quyền chiết khấu qua workflow); chấp nhận báo giá; đặt cọc trong cổng mức DEPOSIT; bên mua / đồng sở hữu / người bảo lãnh (tổng 100%); **hủy giao dịch và đổi căn có duyệt**; đổi phương thức thanh toán (so sánh trước/sau, duyệt 4 mắt) – ADR-017, 018, 090, Sprint 50. Kênh đại lý cho giữ chỗ với hạn mức theo đại lý – ADR-024.
**Màn hình**: `/app/holds`, `/app/transactions`, `/app/transactions/:id`. **Shots**: holds, transactions, transactionDetail, quote.
**KHÔNG có**: khách tự giữ chỗ/đặt cọc online trên cổng (chờ BQ-155/156), thanh toán online cổng (VNPay/MoMo…), sự kiện mở bán bốc thăm/booking online đại trà.

### 2.8 brokers – Đại lý, môi giới & hoa hồng
**Live**: đối tác kích hoạt 4 mắt; hợp đồng phân phối duyệt qua workflow; **phân giỏ căn/phân khu (độc quyền)**; giữ chỗ kênh đại lý có hạn mức – ADR-024; **chính sách hoa hồng cấu hình được** (phiên bản, %/cố định/bậc thang/thưởng chỉ tiêu/trần, giai đoạn ghi nhận cọc–ký–%TT–bàn giao, thu hồi khi hủy, tính lại idempotent, bảng kê theo kỳ, đại lý xác nhận/khiếu nại trên cổng, ghi nhận đã chi) – ADR-076, 095; thuế & hạch toán hoa hồng (hồ sơ thuế người nhận, hóa đơn GTGT, khấu trừ TNCN, chặn chi khi thiếu hóa đơn, bút toán nháp) – ADR-080. AI `agy.agency_performance`, `agy.commission_statement_list`.
**Màn hình**: `/app/agency`, `/app/agency-contracts/:id`, `/app/agency-commission`; cổng `/agency`. **Shots**: agencies, agencyContract, commission, agencyPortal.
**KHÔNG có**: quản lý môi giới cá nhân tự do (F2) theo cây đa cấp, app cho sale, chấm công/KPI nhân viên sale, chuyển tiền hoa hồng tự động.

### 2.9 marketing – Marketing
**Live**: chiến dịch theo pháp nhân/dự án, kênh theo danh mục, ghi chi phí theo hóa đơn (chỉ hủy), lead gắn chiến dịch; chi phí/lead (CPL), chi phí/chuyển đổi, % ngân sách – ADR-026; tập dữ liệu `MARKETING_FUNNEL`; tin nhắn tự động sinh nhật/nhắc hạn/nhắc lịch bàn giao qua **SMS brandname (eSMS/SpeedSMS/HTTP) & Zalo OA ZNS**, chỉ khách đã đồng ý, giờ yên lặng – ADR-064, 066; quy tắc tự động hóa "Khi–Và–Thì" – ADR-081.
**Màn hình**: `/app/campaigns`, `/app/campaigns/:id`, `/app/admin/automations`, `/app/admin/messaging`. **Shots**: campaigns, campaignDetail, automations.
**KHÔNG có**: chạy quảng cáo/đồng bộ chi phí từ Facebook/Google, landing page builder, email marketing hàng loạt, A/B test, attribution đa chạm.

### 2.10 contracts – Hợp đồng mua bán
**Live**: mẫu HĐ có duyệt; soạn HĐ từ giao dịch đã cọc (giá trị chép từ báo giá); 10 kiểm tra nhất quán; rà soát pháp lý; duyệt `SALE_CONTRACT`; **ký tay do một người ghi nhận, người thứ hai xác nhận**; thẩm quyền ký hai người; lịch thanh toán theo HĐ thay lịch cọc – ADR-020; phụ lục đổi phương thức/giá sau ký (chỉ xếp lại phần chưa thu) – ADR-090, 092; **tạo tài liệu từ mẫu Word .docx** (trường trộn, dòng lặp đợt, số tiền bằng chữ, lưu kho tài liệu + SHA-256) – ADR-085. AI `CONTRACT`: `ctr.contract_list`, `ctr.contract_detail`.
**Màn hình**: `/app/contracts`, `/app/contracts/:id`, `/app/contract-templates`, `/app/signing-authorities`. **Shots**: contracts, contractDetail, contractTemplates, signingAuthorities.
**KHÔNG có**: **chữ ký số / ký điện tử** (BQ-62/118 còn mở), xuất PDF (chỉ .docx), công chứng điện tử, khách tải HĐ trên cổng (chờ BQ).

### 2.11 finance – Thu tiền, công nợ, thanh toán, quỹ & dòng tiền
**Live**: lịch cọc & lịch HĐ; phiếu thu chuyển khoản/tiền mặt/POS do một người ghi, **người thứ hai xác nhận**; phân bổ tự động theo quy tắc `COL_ALLOCATION_ORDER`, phân bổ tay, đảo phân bổ – ADR-019, 021; công nợ theo đợt, tuổi nợ; **nhắc hạn SMS/Zalo** (chỉ khách đồng ý) – ADR-065; AI soạn tin nhắc nợ (DRAFT) – ADR-072; **phạt chậm thanh toán** (chính sách có phiên bản, trần lãi 20%/năm là dữ liệu hệ thống, ân hạn, tính thử, thông báo phạt lập–duyệt–phát hành–miễn) – ADR-082, 095; **công nợ phải trả** NCC/nhà thầu, đối chiếu 3 chiều, đề nghị thanh toán duyệt workflow, phiếu chi/UNC người thứ hai, **sổ quỹ & tài khoản ngân hàng, nhập sao kê CSV/XLSX gợi ý khớp**, hoàn tiền khách, dòng tiền kế hoạch – thực tế – ADR-097; dòng tiền dự kiến – ADR-052.
**Màn hình**: `/app/receipts`, `/app/receivables`, `/app/reminders`, `/app/late-penalties`, `/app/fin/payables`, `/app/fin/payment-requests`, `/app/fin/cash`, `/app/fin/refunds`, `/app/fin/plan-actual`, `/app/cash-flow`.
**Shots**: receipts, receivables, reminders, latePenalties, payables, paymentRequests, cash, refunds, planActual, cashFlow.
**KHÔNG có**: kết nối API ngân hàng (chỉ nhập sao kê), cổng thanh toán online, QR động đối soát tự động, hóa đơn điện tử.

### 2.12 accounting – Kế toán
**Live**: hệ thống tài khoản do DN khai báo (không bộ mặc định), kỳ tháng, khóa kỳ (step-up); bút toán thủ công lập – trình – **người thứ hai ghi sổ**, trả lại, đảo; cân đối thử – ADR-030; **hạch toán tự động có điều chỉnh** từ phiếu thu / nhận hàng / khấu hao / hoa hồng theo quy tắc định khoản do kế toán khai báo, bút toán nháp – ADR-041, 080; khấu hao đường thẳng – ADR-042. AI `ACCOUNTING`, `gl.trial_balance`.
**Màn hình**: `/app/gl/entries`, `/app/gl/trial-balance`, `/app/gl/auto-posting`, `/app/gl/accounts`, `/app/ast/depreciation`. **Shots**: journals, trialBalance, autoPosting, accounts.
**KHÔNG có**: báo cáo tài chính theo TT200/TT133 dựng sẵn (BCĐKT, KQKD, LCTT), hóa đơn điện tử, thuế GTGT/TNDN tờ khai, đa tiền tệ, hợp nhất tập đoàn. Ghi nhận doanh thu BĐS theo bàn giao: chưa tự động.

### 2.13 investment – Phân tích đầu tư
**Live**: phương án đầu tư với số liệu từ báo cáo khả thi, duyệt workflow `INVESTMENT_CASE` – ADR-035; **phân tích hiệu quả đầu tư** từ lịch dòng tiền theo kịch bản cơ sở/lạc quan/bi quan (nhập Excel): NPV, IRR (báo không nghiệm/nhiều nghiệm), MIRR, hoàn vốn (có chiết khấu), ROI/biên, hòa vốn (% và số căn), vốn đỉnh, độ nhạy giá × tốc độ bán, so sánh kịch bản/phương án, snapshot đóng băng khi duyệt – ADR-102. AI `INVESTMENT`: `ivm.case_list`, `ivm.case_analytics`.
**Màn hình**: `/app/ivm/cases`, `/app/ivm/cases/:id/analytics`. **Shots**: investmentCases, investmentAnalytics, parcels.
**KHÔNG có**: dữ liệu thị trường/giá đất bên ngoài, AI dự báo giá, mô phỏng Monte Carlo, quản lý quỹ/nhà đầu tư góp vốn.

### 2.14 handover – Bàn giao & chăm sóc khách hàng
**Live**: kế hoạch bàn giao có duyệt; kiểm tra đủ điều kiện 4 mắt (8 điều kiện; tài chính theo `HDO_FINANCIAL_CONDITIONS`); hẹn – thông báo; kiểm tra hiện trạng theo **checklist có phiên bản**, lỗi tồn tại (punch list) có ảnh trước/sau, nghiệm thu 4 mắt; biên bản ký tay; lệnh hoàn tất riêng; bàn giao có tồn tại kèm cam kết – ADR-022, 023, 050, 104; **ticket CSKH** (kênh, loại, ưu tiên, căn, SLA theo `CS_TICKET_SLA`, chờ khách, mở lại, chỉ đóng khi khách xác nhận) – ADR-027; AI soạn trả lời ticket (DRAFT) – ADR-072; khách gửi yêu cầu qua cổng.
**Partial**: bảo hành: có chiều trạng thái Bảo hành của sản phẩm; **chưa có** module yêu cầu bảo hành riêng (doc 10 §8.6 – roadmap).
**Màn hình**: `/app/handover-plans`, `/app/handover-plans/:id`, `/app/handover-items/:id`, `/app/checklist-templates`, `/app/tickets`, `/app/tickets/:id`. **Shots**: handoverPlans, handoverDetail, checklistTemplates, tickets, customerPortal.
**KHÔNG có**: quản lý vận hành tòa nhà (BQL, phí dịch vụ, điện nước), cho thuê/leasing, app cư dân, khảo sát CSAT/NPS tự động.

### 2.15 documents – Tài liệu & quy trình phê duyệt
**Live**: thư viện tài liệu (kiểm tra loại tệp theo nội dung, SHA-256, phiên bản chỉ ghi thêm, mức mật, link tải ký 5 phút), quét virus ClamAV, kho S3-compatible (AWS/MinIO/Viettel/VNPT/CMC), **link chia sẻ ra ngoài** có hạn + giới hạn lượt tải – ADR-051, 070, Sprint 59; workflow phê duyệt (định nghĩa có phiên bản, bước ANY/ALL, ngưỡng, SLA, ủy quyền, trả lại, rút lại), hộp duyệt, ủy quyền duyệt, chuyển người duyệt, duyệt theo trưởng phòng/quản lý trực tiếp – ADR-011, 048, 068, 074; tạo tài liệu từ mẫu .docx – ADR-085.
**Màn hình**: `/app/documents`, `/app/approvals`, `/app/delegations`, `/app/admin/workflows`. **Shots**: documents, approvals, workflows, delegations, mobileApprovals.
**KHÔNG có**: OCR/đọc nội dung tài liệu bằng AI (RAG), watermark khi tải tài liệu mật, soạn thảo cộng tác trực tuyến, ký số.

### 2.16 analytics – Dashboard, BI & báo cáo
**Live**: bảng điều hành với **22 KPI** định nghĩa trong mã (xem §3), ẩn KPI khi thiếu quyền nguồn, lọc dự án/kỳ/pháp nhân – ADR-025; **dashboard động** (thẻ KPI so kỳ trước + sparkline, cột, đường/vùng, tròn, bảng; chia sẻ theo người/vai trò/phòng ban, số liệu theo quyền người xem; 4 mẫu: Kinh doanh, Thu tiền & công nợ, Kho căn, Marketing & lead; đặt làm trang chủ, CSV từng widget) – ADR-077, 096; **Report Studio** 16 bộ dữ liệu, pivot, top-N, chỉ số tính toán, xuất Excel/CSV có audit, lịch gửi email định kỳ – ADR-073, 078, 084; **kế hoạch/chỉ tiêu** có phiên bản, duyệt 4 mắt, "so với kế hoạch" – ADR-102.
**Màn hình**: `/app`, `/app/dashboards`, `/app/dashboards/:id`, `/app/report-studio`, `/app/targets`. **Shots**: dashExecutive, dashSales, dashboardList, reportStudio, targets, home, mobileHome.
**KHÔNG có**: semantic layer cho AI (09 §7 – roadmap), kết nối Power BI/Looker chính thức, kho dữ liệu riêng (data warehouse), dự báo bằng ML.

### 2.17 operations – Mua sắm, ngân sách, tài sản
**Live**: nhà cung cấp (chặn có lý do, đổi tài khoản ngân hàng qua duyệt); đề nghị mua theo dự án duyệt `PURCHASE_REQUEST`; đơn mua từ đề nghị, **người thứ hai phát hành**, nhận hàng theo dòng – ADR-031; ngân sách dự án theo mã chi phí có phiên bản, duyệt `BUDGET`, so với cam kết (vượt/ngoài ngân sách/chưa gắn mã) – ADR-032, 040; sổ tài sản, điều chuyển, thanh lý qua workflow, khấu hao – ADR-033, 042; cổng NCC xác nhận đơn/gửi hóa đơn – ADR-046, 075.
**Màn hình**: `/app/pur/requests`, `/app/pur/suppliers`, `/app/pur/orders/:id`, `/app/bud/budgets`, `/app/ast/assets`. **Shots**: purchaseRequests, suppliers, budgets, assets.
**KHÔNG có**: đấu thầu/RFQ nhiều NCC, quản lý kho vật tư (xuất–nhập–tồn), hợp đồng thầu phụ, bảo trì tài sản định kỳ.

### 2.18 portals – Cổng khách hàng, đại lý, nhà cung cấp
**Live**: cổng khách hàng `/portal` (xem căn/giao dịch, lịch thanh toán, khoản đã xác nhận, phương thức + tóm tắt phạt, lịch bàn giao, gửi & theo dõi yêu cầu hỗ trợ) – ADR-043; cổng đại lý `/agency` (HĐ phân phối đã duyệt, giỏ hàng được phân kèm trạng thái, giao dịch qua đại lý, xác nhận/khiếu nại bảng kê hoa hồng) – ADR-044, 076; cổng NCC `/vendor` (đơn mua, nhận hàng, xác nhận/từ chối đơn, gửi hóa đơn PDF/XML) – ADR-046, 075; 2FA ở mọi cổng; rà soát tài khoản cổng.
**Partial**: cổng khách/đại lý chủ yếu xem + gửi yêu cầu.
**Shots**: customerPortal, agencyPortal.
**KHÔNG có**: khách tự giữ chỗ/thanh toán online/tải HĐ (chờ BQ-155/156), đại lý tự giữ chỗ trên cổng, ứng dụng di động native.

### 2.19 administration – Quản trị & bảo mật
**Live**: pháp nhân, người dùng (tạo/khóa/gán vai trò theo phạm vi), vai trò & quyền (không thêm quyền trọng yếu vào vai trò đang gán), quy tắc nghiệp vụ lập–duyệt, danh sách quy tắc bắt buộc còn thiếu (checklist go-live), trường tuỳ chỉnh (9 kiểu, chặn PII), danh mục động, sơ đồ tổ chức (phòng ban, chức danh, quản lý trực tiếp), nhật ký hoạt động (che PII), **2FA TOTP + mã khôi phục + bắt buộc theo vai trò**, quên mật khẩu qua email, khóa API đối tác (`X-Api-Key`, băm, hạn dùng, giới hạn tần suất), kết nối SMS/Zalo, quy tắc tự động hóa, quản trị AI – ADR-045, 047, 054, 067, 069, 074, 079, 081, 082, 103; Sprint 57, 60.
**Màn hình**: `/app/admin/*`, `/app/hr/org`, `/app/security`. **Shots**: users, roles, auditLog, rules, formulas, orgChart, automations, apiKeys, security.
**KHÔNG có**: SSO/SAML/OIDC với AD doanh nghiệp, passkey, nhân sự–lương–bảo hiểm (M02 chỉ tổ chức), chứng nhận ISO 27001/SOC 2 (không được tuyên bố).

---

## 3. KPIs actually available (cho phần BI trang chủ)
Định nghĩa trong `src/Modules/Reporting/LandBase.Modules.Reporting/DashboardService.cs` (đối chiếu `docs/design/07-METRIC-DICTIONARY.md`):
- **Kho căn (INV)**: `INV_UNITS_TOTAL` tổng sản phẩm · `INV_UNITS_AVAILABLE` đang mở bán còn trống · `INV_UNITS_IN_PROCESS` đang giao dịch chưa ký (giữ chỗ/đặt chỗ/cọc) · `INV_UNITS_SOLD` đã ký HĐ lũy kế · `INV_UNITS_PAYMENT_OVERDUE` đã bán đang quá hạn thanh toán.
- **Bán hàng (SAL/CTR)**: `SAL_HOLDS_CREATED` lượt giữ chỗ · `SAL_DEPOSITS` giao dịch đặt cọc · `SAL_HOLD_TO_DEPOSIT_RATE` tỷ lệ giữ chỗ → cọc · `SAL_CANCELLATIONS` hủy/chấm dứt · `SAL_UNITS_SOLD` số SP ký HĐ trong kỳ · `SAL_CONTRACT_VALUE` doanh số ký (trước VAT) · `CTR_PENDING_SIGN_COUNT` HĐ chờ ký.
- **CRM**: `CRM_LEADS_NEW` lead mới (không tính trùng) · `CRM_LEADS_UNCONTACTED` lead chưa liên hệ.
- **Thu tiền (COL)**: `COL_CASH_IN` tiền thực thu theo HĐ · `COL_CASH_IN_TOTAL` tổng đã thu & phân bổ · `COL_DUE` phải thu đến hạn · `COL_OVERDUE` nợ quá hạn · `COL_OVERDUE_RATIO` tỷ lệ quá hạn.
- **Bàn giao (HDO)**: `HDO_UNITS_DUE` đến hạn bàn giao · `HDO_HANDED_OVER` đã bàn giao · `HDO_OPEN_DEFECTS` lỗi bàn giao đang mở.
- So với kế hoạch (% đạt, chênh lệch) cho KPI có chỉ tiêu; so kỳ trước cùng độ dài (ADR-084, 102).
- Report Studio 16 bộ dữ liệu: INVENTORY, SALES_EVENTS, CONTRACTS, INSTALLMENTS, RECEIPTS, LEADS, CS_TICKETS, RECEIVABLE_AGING, PURCHASE_ORDERS, BUDGET_COMMITMENT, HANDOVER_ITEMS, MARKETING_FUNNEL, AGENCY_SALES, PROMOTIONS, COMMISSION_LINES (+ trường tuỳ chỉnh). Marketing: CPL, chi phí/chuyển đổi, % ngân sách (ADR-026). Đầu tư: NPV, IRR, MIRR, hoàn vốn, hòa vốn (ADR-102). Tài chính: tuổi nợ phải thu/phải trả, vị thế tiền, dòng tiền kế hoạch–thực tế.
- **Không có trong v1** (07 §5.7 `NOT_SOURCEABLE`): biên lợi nhuận dự án thực tế, doanh thu kế toán ghi nhận theo bàn giao, tốc độ hấp thụ thị trường, CSAT/NPS. Không quảng bá các KPI này như có sẵn.

## 4. AI capabilities (thực tế)
- **AI Gateway** (ADR-012, 049): tắt mặc định; chặn khi chưa có chính sách dữ liệu được duyệt (BQ-45) và ngân sách tháng; hồ sơ mô hình, chuỗi mô hình dự phòng; guardrails, che PII, dữ liệu khách bọc UNTRUSTED; nhật ký chỉ ghi thêm; chi phí theo tác tử/người dùng/pháp nhân/tính năng. Adapter hiện có: **Anthropic** (SDK C# chính thức); khóa API do DN cấu hình (CSDL chỉ lưu tên bí mật).
- **Trợ lý theo màn hình** (ADR-029, 099): ngăn trợ lý trên thanh đầu, gửi ngữ cảnh bản ghi đang xem trên 17+ màn hình chi tiết, nút hỏi nhanh, hiện nguồn dữ liệu, lịch sử trò chuyện riêng (Sprint 56).
- **14 tác tử có định nghĩa trong mã** (`src/Platform/LandBase.Platform.AI/Agents.cs`) – mã thật: `EXECUTIVE`, `INVESTMENT`, `LEGAL`, `PROJECT`, `PROPERTY`, `CRM`, `SALES`, `CONTRACT`, `COLLECTION`, `CFO`, `ACCOUNTING`, `CUSTOMER_SERVICE`, `PROCUREMENT`, `HANDOVER` (+ `GENERAL` mặc định). ⚠ Website dùng slug `PRODUCT` (= mã thật `PROPERTY`) và `CUSTOMER` (= mã thật `CRM`). Mức tối đa: `COLLECTION`, `CUSTOMER_SERVICE` = DRAFT; còn lại SUGGEST. Prompt theo tenant có phiên bản nháp → xác nhận.
- **Bộ định tuyến rule-first** (ADR-037): PRESET / CONTEXT / LEXICON, không tốn token; tác tử chỉ dùng công cụ của mình.
- **~36 công cụ ĐỌC** chạy dưới quyền & phạm vi người hỏi: `rpt.dashboard_kpis`, `col.installment_aging`, `cs.ticket_list`, `crm.lead_list`, `pur.order_list`, `bud.budget_comparison`, `ops.milestone_list`, `land.parcel_list`, `gl.trial_balance`, `hdo.item_list`, `hdo.defect_list`, `prop.inventory_list`, `prop.inventory_summary`, `prop.price_list`, `sal.transaction_list`, `ctr.contract_list`, `ctr.contract_detail`, `lgl.document_list`, `lgl.deadline_list`, `lgl.sales_gate_overview`, `ivm.case_list`, `ivm.case_analytics`, `mkt.campaign_performance`, `agy.agency_performance`, `agy.commission_statement_list`, `ast.asset_list`, `hr.org_structure`, `fml.formula_list`, `fml.snapshot_explain`, `fin.ap_aging`, `fin.cash_position`, `doc.search_documents` (chỉ siêu dữ liệu), `wf.my_pending_approvals`, `core.my_notifications`, `core.rule_overview`, `context.get_current_entity`.
- **Soạn nháp (DRAFT)** (ADR-072): soạn trả lời ticket CSKH, soạn tin nhắc nợ – không gửi, không lưu, người dùng tự dùng.
- **Grounding & đánh giá** (ADR-100): kiểm tra nguồn gốc con số tất định (định dạng VN tỷ/triệu/%), lưu `GroundingStatus`, cảnh báo trong khung trợ lý; bộ đánh giá **119 ca** (định tuyến 28, quyền & pháp nhân 22, số liệu 23, từ chối 24, chèn lệnh 22), chế độ MOCK (CI) / LIVE; màn hình "Chất lượng AI" (`/app/admin/ai/eval`).
- **Chưa làm (roadmap – không quảng bá như có)**: điều phối nhiều tác tử / planner DAG; AI ghi dữ liệu hoặc đề xuất ghi qua ActionProposal (L4) – AI **không bao giờ duyệt**; RAG/đọc nội dung tài liệu, OCR; semantic layer; router mô hình theo độ khó; hỏi lại khi mơ hồ; AI dự báo/chấm điểm lead; adapter nhà cung cấp khác ngoài Anthropic (kiến trúc trung lập nhưng chỉ có một adapter).
- **Shots**: aiAssistant, aiAdmin, aiEval.

## 5. Danh sách "brief yêu cầu nhưng LandBase KHÔNG có" (tổng hợp – cấm quảng bá như đã có)
| Hạng mục | Thực tế |
|---|---|
| Bản đồ quy hoạch / master plan tương tác, GIS, sơ đồ tầng click chọn căn | Không có (không có thư viện bản đồ trong `web/package.json`) |
| Chữ ký số / ký điện tử / công chứng điện tử | Không có – ký tay + người thứ hai xác nhận (BQ-62/118 mở) |
| Thanh toán trực tuyến (VNPay, MoMo, thẻ), QR đối soát tự động, API ngân hàng | Không có – nhập sao kê CSV/XLSX |
| Cho thuê / leasing, quản lý vận hành tòa nhà, phí dịch vụ, app cư dân | Không có (chỉ chiều trạng thái Occupancy "đang cho thuê") |
| Hóa đơn điện tử, báo cáo tài chính TT200 dựng sẵn, tờ khai thuế | Không có |
| Ứng dụng di động native (iOS/Android) | Không có – web responsive |
| Tích hợp Facebook Lead Ads / Google Ads / Zalo form trực tiếp | Không có – lead qua API/khóa API đối tác hoặc nhập tay; Zalo chỉ gửi ZNS |
| Email marketing hàng loạt, landing page builder | Không có |
| Khách/đại lý tự giữ chỗ, đặt cọc, tải hợp đồng trên cổng | Chưa (BQ-155/156) |
| Module yêu cầu bảo hành | Roadmap (doc 10 §8.6) |
| AI tự thực hiện thao tác/ghi dữ liệu, đa tác tử điều phối, RAG tài liệu, OCR | Roadmap |
| SSO/SAML, passkey | Không có |
| Đền bù GPMB | Không làm (quyết định DN) |
| Chứng nhận ISO/SOC2, SLA cam kết, số khách hàng, logo khách | Không có dữ liệu – không tuyên bố |
| Gantt/quản lý công việc, BIM, nhật ký thi công, kho vật tư | Không có trong LandBase |
