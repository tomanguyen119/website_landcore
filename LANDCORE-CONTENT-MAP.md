# LandCore website – Content map

Bản đồ nội dung của website (đối chiếu mã nguồn ngày 21/12/2026). Nguồn sự thật cho URL là `web/src/i18n/routes.ts`; nội dung chữ nằm trong `web/src/content/{vi,en}/*.ts` (EN được kiểu hóa theo VI, thiếu khóa = lỗi `tsc`); bài viết trong `web/src/content/articles/<key>.json` (một file chứa cả VI và EN).

## 1. Tổng quan

| Hạng mục | Số lượng |
|---|---|
| Trang prerender | 549 file HTML = 273 trang × 2 ngôn ngữ (gồm `/vi/thank-you`, `/en/thank-you`) + `/` + `404.html` + `en/404.html` |
| URL trong `sitemap.xml` | 542 (không gồm trang cảm ơn và chủ đề chưa có bài – `noindex`) |
| Tính năng (feature) | 19, nhóm thành 4 trụ cột `land` / `development` / `enterprise` / `ai` |
| Giải pháp (solution) | 6 |
| Ngành nghề (industry) | 8 |
| AI Agent | 14 (12 tác tử theo vai trò + `PROCUREMENT`, `HANDOVER`), mã khớp `Agents.cs` của hệ thống |
| Bài viết | 200 (mỗi bài VI + EN, slug riêng theo ngôn ngữ) |
| Tài liệu tải về (PDF có form) | 3 × 2 ngôn ngữ: `sales-launch-checklist`, `erp-migration-checklist`, `kpi-framework` |
| Ảnh chụp sản phẩm thật | 115 id trong `web/src/content/shots.ts` (desktop 1600×1000 WebP + bản `-800`; mobile 780×1688) |

Quy ước URL: `/vi/...` và `/en/...` dùng **cùng slug tiếng Anh**; riêng bài viết có slug theo từng ngôn ngữ. `/` hiển thị trang chủ VI (canonical `/vi`). Không có dấu `/` cuối URL.

Nội dung được tách theo trang lúc build (`web/src/content/split.ts`, `pageSections` trong `web/src/content/index.ts`): mọi trang tải phần **core** (`ui`, `pages`, `shots`, danh sách bài…) + các nhóm riêng ghi ở cột “Nhóm nội dung”.

## 2. Các loại trang

| Loại (`kind`) | URL VI / EN | Nguồn nội dung | Nhóm nội dung | Component |
|---|---|---|---|---|
| `home` | `/vi` · `/en` (+ `/`) | `pages.ts` → `pages.home` | core | `pages/Home.tsx` |
| `platform` | `/vi/platform` · `/en/platform` | `pages.ts` → `pages.platform` | `tech` | `pages/Company.tsx` (`Platform`) |
| `security` | `/{vi,en}/platform/security` | `tech.ts` → `security` | `tech` | `pages/Technology.tsx` |
| `architecture` | `/{vi,en}/platform/architecture` | `tech.ts` → `architecture` | `tech` | `pages/Technology.tsx` |
| `features` | `/{vi,en}/features` | `features.ts` → `featuresIndex` | `features` | `pages/Features.tsx` (`FeaturesIndexPage`) |
| `feature` ×19 | `/{vi,en}/features/<slug>` | `features.ts` → `features[key]` | `features` | `pages/Features.tsx` (`FeaturePage`) |
| `solutions` | `/{vi,en}/solutions` | `pages.ts` → `pages.solutionsIndex` (SEO) + `solutions.ts` | `solutions` | `pages/Solutions.tsx` |
| `solution` ×6 | `/{vi,en}/solutions/<slug>` | `solutions.ts` → `solutions[key]` | `solutions` | `pages/Solutions.tsx` |
| `industries` | `/{vi,en}/industries` | `pages.ts` → `pages.industriesIndex` + `industries.ts` | `industries` | `pages/Industries.tsx` |
| `industry` ×8 | `/{vi,en}/industries/<slug>` | `industries.ts` → `industries[key]` | `industries` | `pages/Industries.tsx` |
| `ai` | `/{vi,en}/ai-intelligence` | `agents.ts` | `agents` | `pages/Agents.tsx` (`AiPage`) |
| `agent` ×14 | `/{vi,en}/ai-intelligence/<code>-agent` | `agents.ts` + `agentDetails.ts` (`agents.details[CODE]`) | `agents` | `pages/Agents.tsx` (`AgentPage`) |
| `pricing` | `/{vi,en}/pricing` | `pricing.ts` | `pricing` | `pages/Pricing.tsx` (+ `PackageQuiz`, `CallbackForm`) |
| `quote` | `/{vi,en}/pricing/request-a-quote` | `pricing.ts` → `leadPages.quote` + `leadForm.ts` | `pricing` | `pages/LeadForm.tsx` |
| `compare` | `/{vi,en}/compare/landcore-vs-spreadsheets` | `compare.ts` | `compare` | `pages/Compare.tsx` |
| `resources` | `/{vi,en}/resources` | `resources.ts` → `hub` | `resources` | `pages/Resources.tsx` (`ResourcesPage`) |
| `blog` | `/{vi,en}/resources/blog` | `resources.ts` → `blog` + danh sách bài | `resources` | `pages/Insights.tsx` (`BlogPage`) |
| `topic` ×6 | `/{vi,en}/resources/<topic>` | `resources.ts` → `topics[key]` | `resources` | `pages/Insights.tsx` (`TopicPage`) |
| `article` ×200 | `/vi/resources/blog/<slug-vi>` · `/en/resources/blog/<slug-en>` | `content/articles/<key>.json` | `resources` | `pages/Insights.tsx` (`ArticlePage`) |
| `downloads` | `/{vi,en}/resources/downloads` | `resources.ts` → `downloads`, `items` | `resources` | `pages/Resources.tsx` (`DownloadsPage`) |
| `catalog` | `/{vi,en}/catalog` | `pages.ts` → `pages.catalog` (+ `ui.ts` → `ui.catalog` cho CTA); tệp PDF, số trang, dung lượng: `web/src/config/catalog.ts` | core | `pages/Catalog.tsx` (`CatalogPage`); CTA `components/CatalogLink.tsx` – xem `LANDCORE-CATALOG-DEPLOYMENT.md` |
| `about` | `/{vi,en}/about` | `pages.ts` → `pages.about` | core | `pages/Company.tsx` |
| `contact` | `/{vi,en}/contact` | `pricing.ts` → `leadPages.contact` + `leadForm.ts` | `pricing` | `pages/LeadForm.tsx` |
| `demo` | `/{vi,en}/demo` | `pricing.ts` → `leadPages.demo` + `leadForm.ts` | `pricing` | `pages/LeadForm.tsx` |
| `thanks` (noindex) | `/{vi,en}/thank-you` | `leadForm.ts` → `ui.thanks` | `pricing` | `pages/Thanks.tsx` |
| `privacy` / `terms` | `/{vi,en}/privacy-policy` · `/{vi,en}/terms-of-use` | `legal.ts` | `legal` | `pages/Company.tsx` |
| 404 | `404.html`, `en/404.html` (noindex) | `ui.ts` → `ui.notFound` | core | `pages/Company.tsx` (`NotFound`) |

Tham số CTA → form: `?module=<featureKey>` (chọn sẵn phân hệ), `?segment=<solution|industry key>` (chọn sẵn ngành), `?plan=` / `?package=` (`starter|business|professional|enterprise|onpremise`), `?source=pricing` (nguồn lead `PRICING_PAGE`).

## 3. Các mục (sections) và ảnh chụp theo trang

| Trang | Mục chính (theo thứ tự) | Ảnh chụp dùng |
|---|---|---|
| Trang chủ | Hero (tiêu đề, 3 điểm, CTA) · dải năng lực (proof) · thách thức · 4 trụ cột · showcase tab ảnh thật · dashboard · BI/KPI · AI · ngành nghề · vì sao LandCore · triển khai thành công · bài viết nổi bật (3 bài trụ cột) · CTA cuối | `dashExecutive` (hero) + `mobileHome` (điện thoại), `inventoryGrid`, `projectDetail`, `approvals`, `dashSales`, `inventoryProject`, `leadDetail`, `transactions`, `customerDetail`, `contractDetail`, `receivables`, `reportStudio`, `aiAdmin`, `dashInventory`, `dashCollection`, `dashCashflow`, `dashAgency`, `dashMarketing` |
| Nền tảng | Hero · kiến trúc lõi + phân hệ · các lớp · triển khai (cloud / on-premise / Windows) · tích hợp · tour ảnh thật · liên kết Bảo mật / Kiến trúc | `home` (hero), tour: `dashboardList`, `approvals`, `inventoryGrid`, `customerDetail`, `salesPolicies`, `dashCashflow` |
| Bảo mật | Nguyên tắc · 8 lớp bảo mật (chi tiết kỹ thuật thu gọn) · số liệu kiểm chứng · dữ liệu mở · FAQ | `auditLog` (OG) |
| Kiến trúc | Sơ đồ 4 khối · lớp bảo vệ · kết nối · 6 cam kết · con số · stack · ghi chú · FAQ | `security` (OG) |
| Tính năng (index) | Hero + mosaic 4 trụ cột · mỗi trụ cột 1 module nổi bật + danh sách gọn · thẻ AI | `parcels`, `transactions`, `receivables`, `aiAdmin` (mosaic) + ảnh đầu tiên của mỗi tính năng |
| Trang tính năng | Hero (+ trạng thái live/partial/roadmap) · tổng quan · nhóm chức năng (≤5 mục/nhóm) · use case · giá trị · quy trình · gallery ảnh lớn + điện thoại · phạm vi & lưu ý · liên quan · FAQ · CTA `?module=` | xem §4 |
| Giải pháp (index) | Hero + collage dashboard · thẻ 6 giải pháp | `dashAgency`, `dashSales`, `dashCollection` + `shot` của từng giải pháp |
| Trang giải pháp | Hero · đối tượng · vấn đề ↔ lời giải xen ảnh · quy trình · phân hệ dùng · “Bắt đầu từ đâu” · lợi ích · phạm vi · FAQ · CTA `?segment=` | xem §4 |
| Ngành nghề (index) | Hero (web + mobile) · thẻ 8 ngành · ma trận ngành × phân hệ | `inventoryGrid` + `mobileInventory` |
| Trang ngành | Bối cảnh · thách thức ↔ trả lời · quy trình · phân hệ áp dụng · lợi ích · câu hỏi quản trị · phạm vi · giải pháp liên quan · FAQ | xem §4 |
| AI Intelligence | Hero · khối năng lực · luồng làm việc · quản trị AI theo giai đoạn · mức tự chủ (READ / SUGGEST / DRAFT) · nhóm agent · agent bổ sung · giới hạn · gallery · FAQ | `aiAdmin` (hero), `auditLog`, `automations` + ảnh từng khối |
| Trang agent | Vai trò · dữ liệu được đọc · kết quả · ví dụ · không bao giờ làm · mức tự chủ · phân hệ liên quan | `agents.details[CODE].shot` (§4) |
| Bảng giá | Hero · 5 gói (không có giá cố định) · yếu tố ảnh hưởng chi phí · bảng so sánh phân hệ theo gói · quiz chọn gói · gọi lại · FAQ · CTA | `dashExecutive` (OG) |
| So sánh | Bảng LandCore vs Excel · chi phí ẩn · dấu hiệu cần chuyển · khi nào Excel vẫn ổn · lộ trình chuyển đổi · giới hạn · tour ảnh · FAQ | `inventoryGrid`, `holds`, `salesGate`, `receivables`, `commission`, `dashExecutive`, `approvals`, `auditLog` |
| Tài nguyên (hub) | Hero (collage bìa) · chủ đề · bài nổi bật · mới nhất · tài liệu tải về | bìa OG bài viết |
| Blog | Bài nổi bật · chip chủ đề + tìm kiếm · lưới bài (12 bài/lượt “Xem thêm”, mọi thẻ có trong HTML) | bìa OG bài viết |
| Chủ đề | Hero · danh sách bài của chủ đề | bìa OG bài viết |
| Bài viết | Header navy · mục lục sticky · thân bài (H2/H3, danh sách, hình đánh số) · FAQ accordion · CTA theo phân hệ đầu tiên · bài liên quan (3) | `/images/og/<key>-<locale>.jpg`, hình minh họa `/images/articles/<key>-<id>-<locale>.webp` (+`-880`) |
| Tài liệu tải về | 3 checklist PDF, mỗi cái có form (tên, email, công ty, đồng ý) → mở link PDF | – |
| Giới thiệu | Hero (minh họa thương hiệu `BrandPanel`, không phải ảnh chụp) · sứ mệnh · tầm nhìn · giá trị · pháp nhân (Công ty TNHH Công nghệ xFlow, MST 0319263941) và văn phòng | – (OG: `dashExecutive`) |
| Liên hệ / Demo / Báo giá | Hero · form 3 nhóm (liên hệ, công ty, nhu cầu + phân hệ theo 4 trụ cột) · đồng ý xử lý dữ liệu · các bước tiếp theo | Demo: `dashCashflow` + `mobileDashSales`; Liên hệ: khối `ContactPanel` |
| Cảm ơn | Mã lead · các bước tiếp theo · liên kết AI / Bảng giá / So sánh / Bảo mật | – |

## 4. Ảnh theo tính năng, giải pháp, ngành, agent

**19 tính năng** (`features[key].shots`, ảnh đầu là hero):

| Key | Slug | Tên VI | Ảnh |
|---|---|---|---|
| projects | project-management | Quản lý dự án | projectDetail, projects, inventoryProject, milestones |
| inventory | land-inventory | Quỹ đất & giỏ hàng | inventoryGrid, inventoryProject, properties, propertyDetail, propertyStatus, parcels, mobileInventory |
| planning | master-planning | Cấu trúc & quy hoạch dự án | inventoryProject, propertyTypes, adminUnits, inventoryGrid |
| legal | legal-sales-gate | Pháp lý & cổng mở bán | salesGate, legalDocuments, legalDocTypes |
| pricing | pricing-policies | Bảng giá & chính sách bán hàng | priceLists, priceListVersion, salesPolicies, promotions, paymentPlans, formulas |
| crm | crm | CRM bất động sản | leads, leadDetail, customers, customerDetail, crmDuplicates, mobileCustomer |
| sales | sales-management | Quản lý bán hàng | transactionDetail, holds, transactions, contracts |
| brokers | broker-management | Quản lý đại lý & môi giới | commission, agencies, agencyContract, agencyPortal |
| marketing | marketing | Marketing & chăm sóc tự động | campaignDetail, campaigns, automations |
| contracts | contract-management | Quản lý hợp đồng mua bán | contractDetail, contracts, contractTemplates, signingAuthorities |
| finance | finance-payments | Thu tiền, công nợ & dòng tiền | receivables, receipts, reminders, latePenalties, payables, cash, refunds, planActual, cashFlow |
| accounting | accounting | Kế toán | autoPosting, journals, trialBalance, accounts |
| investment | investment-analysis | Phân tích đầu tư | investmentAnalytics, investmentCases, parcels |
| handover | handover-customer-care | Bàn giao & chăm sóc khách hàng | handoverDetail, handoverPlans, checklistTemplates, tickets, customerPortal |
| documents | documents-workflow | Tài liệu & quy trình phê duyệt | approvals, documents, workflows, delegations, mobileApprovals |
| analytics | analytics-reporting | Dashboard, BI & báo cáo | dashExecutive, dashSales, dashboardList, reportStudio, targets, mobileHome |
| operations | procurement-budget-assets | Mua sắm, ngân sách & tài sản | budgets, purchaseRequests, suppliers, assets |
| portals | customer-agency-portals | Cổng khách hàng, đại lý, nhà cung cấp | customerPortal, agencyPortal |
| administration | administration-security | Quản trị hệ thống & bảo mật | roles, users, auditLog, rules, orgChart, apiKeys, security |

**6 giải pháp** (`shot` hero + `gallery`):

| Key | Slug | Hero | Gallery |
|---|---|---|---|
| developers | real-estate-developers | dashExecutive | inventoryGrid, transactionDetail, receivables, handoverPlans |
| investment | real-estate-investment | investmentAnalytics | investmentCases, parcels, budgets, cashFlow |
| agencies | real-estate-agencies | agencies | agencyContract, commission, agencyPortal, inventoryProject |
| brokerage | brokerage-management | dashSales | leads, holds, transactions, customerDetail |
| property-management | property-management | handoverPlans | handoverDetail, checklistTemplates, tickets, customerPortal |
| enterprise | enterprise-real-estate | home | approvals, orgChart, reportStudio, auditLog |

**8 ngành nghề**:

| Key | Slug | Hero | Gallery |
|---|---|---|---|
| developers | real-estate-developers | inventoryProject | transactions, contracts, milestones |
| investment-companies | real-estate-investment-companies | investmentCases | investmentAnalytics, investmentCompare, planActual |
| agencies | real-estate-agencies | agencyPortal | agencies, agencyContract, commission |
| brokerages | brokerage-companies | leads | leadDetail, holds, dashSales |
| property-management | property-management-companies | tickets | handoverDetail, customerPortal, propertyStatus |
| industrial | industrial-real-estate | parcels | inventoryProject, legalDocuments, paymentPlans |
| commercial | commercial-real-estate | properties | salesPolicies, promotions, contractDetail |
| residential | residential-real-estate | inventoryGrid | transactionDetail, reminders, customerPortal |

**14 AI Agent** (slug `<code thường, _ → ->-agent`, ví dụ `cfo-agent`, `customer-service-agent`):
EXECUTIVE → dashExecutive · INVESTMENT → investmentAnalytics · LEGAL → salesGate · PROJECT → budgets · PROPERTY → inventoryGrid · CRM → leads · SALES → transactions · CONTRACT → contractDetail · COLLECTION → receivables · CFO → cash · ACCOUNTING → trialBalance · CUSTOMER_SERVICE → tickets · PROCUREMENT → purchaseRequests · HANDOVER → handoverPlans.

## 5. Bài viết (Resources / Blog)

| Chủ đề (`topic`) | Nhãn VI / EN | Số bài | URL chủ đề |
|---|---|---|---|
| real-estate-management | Quản trị doanh nghiệp bất động sản / Real Estate Management | 102 | `/{vi,en}/resources/real-estate-management` |
| real-estate-technology | Công nghệ bất động sản / Real Estate Technology | 40 | `/{vi,en}/resources/real-estate-technology` |
| ai-in-real-estate | AI trong bất động sản / AI in Real Estate | 23 | `/{vi,en}/resources/ai-in-real-estate` |
| business-intelligence | Phân tích kinh doanh / Business Intelligence | 22 | `/{vi,en}/resources/business-intelligence` |
| guides | Hướng dẫn thực hành / Guides | 13 | `/{vi,en}/resources/guides` |
| case-studies | Câu chuyện khách hàng / Case Studies | 0 | trang “Sắp ra mắt”, `noindex, follow`, không có trong sitemap cho đến bài đầu tiên |
| **Tổng** | | **200** | |

- Ngày đăng (`published`) từ 02/06/2026 đến 20/12/2026; bài có ngày sau ngày build không được build (xem `LANDCORE-SEO-PLAN.md` §7).
- Mỗi bài: VI ≥ 900 từ (trung bình ~990 từ đoạn văn), ≥ 1 hình minh họa (sơ đồ khái niệm, không phải ảnh giả màn hình), FAQ 3–5 câu, `modules` (phân hệ liên quan, dùng cho CTA cuối bài), `related` (bài liên quan), `cover` (ShotId cho JSON-LD), ảnh OG riêng 1200×630.
- Phân hệ được gắn nhiều nhất: finance 76, sales 70, analytics 66, administration 55, crm 46, inventory 33, contracts 31.
- Bài trụ cột trên trang chủ: `real-estate-erp-guide`, `sales-inventory-management`, `ai-in-real-estate-business` (`featuredArticleKeys` trong `routes.ts`).
- Kiểm tra: `cd web && node scripts/validate-articles.mjs` (lỗi chặn build; cảnh báo độ dài title/description/số H2 không chặn).
