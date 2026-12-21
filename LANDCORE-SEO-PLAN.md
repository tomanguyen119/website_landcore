# LandCore website – SEO plan

Kế hoạch SEO cho landcore.vn, viết theo đúng những gì mã nguồn đang làm (21/12/2026). Thực thi kỹ thuật nằm ở `web/src/seo/head.ts` (meta, JSON-LD), `web/scripts/prerender.mjs` (HTML tĩnh, sitemap, robots) và `web/src/i18n/routes.ts` (URL).

## 1. Mục tiêu và đối tượng

- Đối tượng: chủ đầu tư, doanh nghiệp đầu tư, sàn/đại lý phân phối, công ty môi giới, đơn vị bàn giao – CSKH, tập đoàn nhiều pháp nhân; người tìm là CEO/CFO, giám đốc kinh doanh, kế toán trưởng, IT.
- Mục tiêu: xếp hạng cho nhóm từ khóa “phần mềm quản lý bất động sản / ERP bất động sản / CRM bất động sản” và các từ khóa chức năng (bảng hàng, giữ chỗ, hợp đồng mua bán, thu tiền theo tiến độ, hoa hồng đại lý, bàn giao…), chuyển đổi sang Demo / Liên hệ / Báo giá.
- Nguyên tắc nội dung: chỉ nói chức năng có thật (trạng thái live / partial / roadmap theo `LANDCORE-FEATURE-INVENTORY.md`), không số liệu khách hàng, không giá cố định, ảnh là ảnh chụp thật.

## 2. Cụm từ khóa (keyword clusters) theo trang

| Cụm | Trang đích (VI) | Từ khóa chính VI | Từ khóa chính EN |
|---|---|---|---|
| Thương hiệu + danh mục | `/vi` | LandCore, phần mềm quản lý bất động sản, hệ điều hành doanh nghiệp bất động sản, phần mềm quản lý BĐS có AI | real estate operating system, real estate management software |
| Nền tảng / ERP | `/vi/platform`, `/vi/solutions/enterprise-real-estate` | ERP bất động sản, nền tảng quản trị doanh nghiệp BĐS, phần mềm ERP cho tập đoàn BĐS | real estate ERP, enterprise real estate platform |
| Bảo mật / kiến trúc | `/vi/platform/security`, `/vi/platform/architecture` | bảo mật phần mềm bất động sản, phân quyền, nhật ký thao tác, triển khai on-premise | real estate software security, on-premise real estate ERP |
| Dự án & quy hoạch | features `project-management`, `master-planning` | phần mềm quản lý dự án bất động sản, giai đoạn, phân khu, cấu trúc dự án | real estate project management software |
| Quỹ hàng | `land-inventory` | phần mềm quản lý giỏ hàng, bảng hàng bất động sản, quỹ đất | real estate inventory management |
| Pháp lý mở bán | `legal-sales-gate` | pháp lý dự án, điều kiện mở bán, hồ sơ pháp lý BĐS | real estate sales readiness, legal documents |
| Giá & chính sách | `pricing-policies` | bảng giá bất động sản, chính sách bán hàng, khuyến mãi, phương thức thanh toán | real estate price list, sales policy |
| CRM | `crm`, `/vi/solutions/brokerage-management`, `/vi/industries/brokerage-companies` | CRM bất động sản, quản lý lead BĐS, quản lý khách hàng, trùng khách | real estate CRM, lead management |
| Bán hàng | `sales-management`, `/vi/industries/residential-real-estate`, `.../commercial-real-estate` | phần mềm quản lý bán hàng bất động sản, giữ chỗ, đặt cọc, giao dịch | real estate sales management, reservation, deposit |
| Đại lý & hoa hồng | `broker-management`, `/vi/solutions/real-estate-agencies`, `/vi/industries/real-estate-agencies` | quản lý sàn giao dịch, đại lý phân phối, hoa hồng môi giới | broker commission management, agency portal |
| Marketing | `marketing` | marketing bất động sản, chiến dịch, CPL, SMS Zalo | real estate marketing automation |
| Hợp đồng | `contract-management` | phần mềm quản lý hợp đồng mua bán bất động sản, phụ lục, mẫu hợp đồng | sale and purchase agreement management |
| Thu tiền & dòng tiền | `finance-payments` | thu tiền theo tiến độ, công nợ khách hàng, phạt chậm thanh toán, dòng tiền dự án | real estate collections, receivables, cash flow |
| Kế toán | `accounting` | kế toán doanh nghiệp bất động sản, bút toán tự động, cân đối thử | real estate accounting |
| Đầu tư | `investment-analysis`, `/vi/solutions/real-estate-investment`, `/vi/industries/real-estate-investment-companies` | phân tích hiệu quả đầu tư dự án BĐS, NPV, IRR, quỹ đất | real estate investment analysis, feasibility |
| Bàn giao & CSKH | `handover-customer-care`, `/vi/solutions/property-management`, `/vi/industries/property-management-companies` | phần mềm quản lý bàn giao căn hộ, chăm sóc khách hàng, ticket | apartment handover software, customer care |
| Phê duyệt & tài liệu | `documents-workflow` | quy trình phê duyệt, quản lý tài liệu doanh nghiệp BĐS | approval workflow |
| BI & báo cáo | `analytics-reporting`, chủ đề `business-intelligence` | dashboard bất động sản, báo cáo BI, KPI kinh doanh BĐS | real estate dashboard, BI, KPI |
| Mua sắm & tài sản | `procurement-budget-assets` | ngân sách dự án, mua sắm, quản lý tài sản | project budget, procurement |
| Cổng thông tin | `customer-agency-portals` | cổng khách hàng, cổng đại lý | customer portal, agency portal |
| Quản trị hệ thống | `administration-security` | phân quyền, bảo mật phần mềm BĐS, API key | roles and permissions |
| AI | `/vi/ai-intelligence` + 14 trang agent, chủ đề `ai-in-real-estate` | AI trong bất động sản, AI agent bất động sản, trợ lý AI | AI for real estate, real estate AI agents |
| Chủ đầu tư | `/vi/solutions/real-estate-developers`, `/vi/industries/real-estate-developers` | phần mềm cho chủ đầu tư bất động sản | software for real estate developers |
| BĐS công nghiệp | `/vi/industries/industrial-real-estate` | quản lý dự án khu công nghiệp, cho thuê đất công nghiệp | industrial real estate software |
| Thương mại (giá) | `/vi/pricing`, `/vi/pricing/request-a-quote` | bảng giá phần mềm quản lý bất động sản, báo giá ERP BĐS | real estate software pricing |
| So sánh | `/vi/compare/landcore-vs-spreadsheets` | quản lý bất động sản bằng Excel, thay Excel | real estate software vs spreadsheets |
| Catalog sản phẩm | `/vi/catalog`, `/en/catalog` | catalog phần mềm quản lý bất động sản, tài liệu giới thiệu LandCore PDF | real estate software brochure, LandCore product catalog |
| Thông tin (top-funnel) | 200 bài trong 5 chủ đề | xem §6 | |

Mỗi URL nhắm một cụm chính; trang giải pháp (theo mô hình kinh doanh) và trang ngành (theo phân khúc) dùng góc khác nhau để tránh ăn thịt từ khóa (cannibalization) với trang tính năng.

## 3. Quy tắc on-page (đang được kiểm tra tự động)

| Quy tắc | Cách thực hiện | Kiểm tra |
|---|---|---|
| Một `<h1>` mỗi trang | component trang | E2E `pages` (547 URL) + `runtime` sau hydrate |
| `<title>` ≤ ~65 ký tự hiển thị, dạng `<Từ khóa – lợi ích> \| LandCore` | `metaTitle` trong content | E2E (≤ 110), `validate-articles` cảnh báo > 65 cho bài |
| Meta description 140–160 ký tự | `metaDescription` | E2E (50–320), `validate-articles` cảnh báo ngoài 140–160 |
| `lang` đúng (`vi` / `en`) | prerender thay `<html lang>` | E2E |
| Không trộn ngôn ngữ giao diện | content tách VI/EN | E2E `runtime` |
| Ảnh có `alt`; ảnh chụp có `width/height` | `Shot.tsx`, `ArticleCover` | E2E + Lighthouse (CLS = 0) |
| Heading theo thứ tự, landmark, tên truy cập | component | axe (0 lỗi serious/critical trên 25 trang × 2 viewport) |
| HTML đầy đủ không cần JS | prerender toàn bộ, mọi link là `<a href>` | E2E `links` |
| Không có “LandBase” trong HTML công khai | quy tắc thương hiệu | E2E `pages` + `seo` |
| Trang mỏng không index | `noindex` cho trang cảm ơn, 404, chủ đề chưa có bài | `head.ts` + prerender bỏ khỏi sitemap |

Bài viết: H2 4–7 mục, mục lục tự sinh, hình đánh số có `alt`, FAQ 3–5, CTA cuối bài tới phân hệ đầu tiên trong `modules`, 3 bài liên quan.

## 4. Structured data (JSON-LD)

| Schema | Trang | Ghi chú |
|---|---|---|
| `Organization` (+ `parentOrganization` pháp nhân xFlow, `PostalAddress`, `taxID`; `ContactPoint` chỉ khi có `VITE_CONTACT_*`) | mọi trang | `@id` = `<site>/#organization` |
| `WebSite` | trang chủ (`/`, `/vi`, `/en`) | |
| `BreadcrumbList` | mọi trang có thể index | theo `trailFor()` |
| `SoftwareApplication` (`BusinessApplication`, “Real Estate ERP”) | 45 trang: tính năng, giải pháp… | không có `offers`/`aggregateRating` (không bịa giá, đánh giá) |
| `FAQPage` | tính năng, giải pháp, ngành, AI, bảng giá, so sánh, bảo mật, kiến trúc, bài viết | câu hỏi lấy từ nội dung hiển thị trên trang |
| `CollectionPage` + `DigitalDocument` ×2 (PDF VI/EN, `encodingFormat: application/pdf`, `thumbnailUrl` = ảnh bìa) | `/vi/catalog`, `/en/catalog` | og:image = ảnh bìa catalog của đúng ngôn ngữ (1200×1698, `config/catalog.ts`) |
| `Article` | 400 trang bài viết | `headline`, `datePublished`, `dateModified`, `author` (Organization “Đội ngũ LandCore”), `image` (ảnh OG 1200×630 trước, rồi ảnh chụp, hình minh họa), `wordCount`, `articleSection`, `inLanguage` |

Mọi khối JSON-LD được parse trong E2E (`pages`). Nên kiểm tra thêm bằng Rich Results Test sau khi lên production.

## 5. hreflang, canonical, sitemap, robots

- **Canonical**: tuyệt đối, một thẻ mỗi trang, `= VITE_SITE_URL + path` (không dấu `/` cuối; `/` → `/vi`). Trang `noindex` không có canonical.
- **hreflang**: `vi`, `en` và `x-default` (= bản VI) trên mọi trang index và trong sitemap (`xhtml:link`). Bài viết trỏ chéo theo slug từng ngôn ngữ.
- **Nút đổi ngôn ngữ** giữ đúng trang tương đương và query string (`alternatePath`).
- **Sitemap** `/sitemap.xml`: 544 URL (gồm `/vi/catalog`, `/en/catalog`), mỗi URL có 3 alternate; `lastmod` của bài = `updated` hoặc `published`, trang khác = ngày build. Trang `noindex` tự bị loại (prerender đọc thẻ robots của từng trang).
- **robots.txt**: `Allow: /`, chặn `/admin`, `/api/`, `/vi/thank-you`, `/en/thank-you`; dòng `Sitemap:`.
- Origin của canonical/hreflang/sitemap/OG đều lấy từ `VITE_SITE_URL` (một nguồn, kể cả sitemap/robots từ 21/12/2026).
- Máy chủ: `http` và `landcore.vn` → 301 `https://www.landcore.vn`; URL có `/` cuối → 301 bản không có; 404 thật (VI/EN) có `noindex`.

## 6. Liên kết nội bộ (internal linking)

- Mega menu + footer: mọi trang tính năng, giải pháp, ngành, AI, bảng giá, tài nguyên.
- Trang tính năng ↔ `related` (tính năng liên quan); trang giải pháp → phân hệ dùng (`modules`) + ngành; trang ngành → giải pháp (`solution`) + ma trận ngành × phân hệ.
- Trang AI ↔ 14 trang agent ↔ phân hệ liên quan.
- Bài viết → phân hệ (CTA theo `modules[0]`), → 3 bài `related`, → chủ đề; chủ đề/blog → mọi bài (đều có trong HTML, “Xem thêm” chỉ ẩn bằng giao diện).
- Breadcrumb trên mọi trang (Trang chủ › Tài nguyên › Blog › Bài).
- CTA mang ngữ cảnh: `/demo?module=crm`, `/contact?segment=developers`, `/pricing/request-a-quote?plan=enterprise` (không tạo URL index mới – canonical vẫn là trang form).
- Kiểm tra: E2E `links` quét 549 file HTML, mọi href/src/srcset nội bộ (≈2.600 URL) đều tồn tại.

## 7. Bài viết: 200 bài và nhịp xuất bản

| Chủ đề | Số bài | Vai trò |
|---|---|---|
| Quản trị doanh nghiệp bất động sản | 102 | quy trình bán hàng, quỹ hàng, pháp lý, hợp đồng, thu tiền, đại lý, bàn giao |
| Công nghệ bất động sản | 40 | ERP, CRM, tích hợp, chuyển đổi số, bảo mật |
| AI trong bất động sản | 23 | ứng dụng AI có kiểm soát, agent theo vai trò |
| Phân tích kinh doanh | 22 | KPI, dashboard, phân tích đầu tư |
| Hướng dẫn thực hành | 13 | checklist, hướng dẫn từng bước |
| Câu chuyện khách hàng | 0 | chỉ đăng khi khách hàng đồng ý; trang chủ đề `noindex` đến khi có bài |

- 200 bài đã có ngày đăng từ 02/06 đến 20/12/2026 (đã xuất bản hết tại ngày build 21/12/2026). Bài trụ cột: ERP bất động sản, quản lý bảng hàng, AI trong doanh nghiệp BĐS (hiện trên trang chủ).
- **Hẹn giờ**: bài có `published` sau ngày build không vào website, sitemap, SQL (`PUBLISH_DATE`); máy chủ build lại lúc 06:05 mỗi sáng (`landcore-publish.timer`) nên bài lên đúng ngày.
- **Nhịp đề xuất từ 2027**: 2 bài/tuần (thứ Ba, thứ Năm); mỗi tháng 1 bài trụ cột ≥ 2.000 từ + bài vệ tinh trỏ về; ưu tiên cụm còn mỏng: hướng dẫn thực hành, BI, BĐS công nghiệp / thương mại, câu chuyện khách hàng (khi có đồng ý).
- Quy trình mỗi bài: viết JSON → `npm run articles:figures -- <key>` → `npm run articles:og -- <key>` → `npm run articles:check` → commit → build. Bài cũ: cập nhật `updated` khi sửa nội dung để `dateModified` và `lastmod` thay đổi.

## 8. Hiệu năng và Core Web Vitals (yếu tố xếp hạng)

Lighthouse 12 (Chromium headless, `scripts/serve.mjs`), 21/12/2026, sau các sửa của đợt QA:

| Trang | Mobile Perf / A11y / BP / SEO | Desktop Perf / A11y / BP / SEO |
|---|---|---|
| `/vi` | 89 / 100 / 100 / 100 (CLS 0) | 100 / 100 / 100 / 100 |
| `/vi/features/crm` | 95 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/vi/pricing` | 95 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/vi/resources/blog` | 84 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| bài viết | 96 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |

Giữ: HTML prerender + CSS inline, hydrate sau lần vẽ đầu, ảnh có kích thước + `srcset`, font fallback cùng số đo (không nhảy dòng khi font tải xong).

## 9. Đo lường (measurement)

- **Search Console** (property Domain `landcore.vn`): gửi `sitemap.xml`; theo dõi Coverage (544 URL hợp lệ, gồm `/vi/catalog` và `/en/catalog`, trang `noindex` đúng chủ đích), hiệu suất theo cụm từ khóa ở §2, Core Web Vitals, Rich results (FAQ, Breadcrumb, Article).
- **GA4 / GTM** (bật khi đặt `VITE_GA4_ID` / `VITE_GTM_ID`): sự kiện trong `web/src/lib/analytics.ts` – `page_view` (cả điều hướng SPA), `view_feature`, `view_product`, `view_solution`, `view_pricing`, `click_pricing`, `click_demo`, `click_consultation`, `click_login`, `click_phone`, `click_email`, `click_zalo`, `switch_language`, `play_video`, `download_resource`, `click_catalog` (`placement`), `catalog_view` / `catalog_download` (`lang`, `edition`, `placement` – xem `LANDCORE-CATALOG-DEPLOYMENT.md`), `submit_lead` (`form_type`, `modules`, `package`, `industry`, `lead_source` – không gửi dữ liệu cá nhân). Đánh dấu `submit_lead` là conversion.
- **Lead API**: mỗi lead lưu UTM (`utm_*`), landing page, referrer, nguồn (`WEBSITE` / `PRICING_PAGE`), trang gửi form – xem trong `/admin`, xuất CSV.
- **KPI hàng tháng**: số URL được index; click/impression organic theo cụm; CTR title; lead organic theo loại (Demo/Liên hệ/Báo giá/Gọi lại/Tài liệu); tỷ lệ chuyển đổi trang tính năng → form; bài có traffic nhưng không chuyển đổi (cần CTA tốt hơn).
- **Hồi quy kỹ thuật** trước mỗi release: `npm run build` + `node e2e/run-all.mjs` (pages, links, seo, a11y…) – xem `LANDCORE-DEPLOYMENT.md`.
