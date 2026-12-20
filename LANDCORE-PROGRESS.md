# LandCore website – Tiến độ & phân công

Repo: `tomanguyen119/website_landcore`, nhánh `claude/landcore-website`. Kiến trúc fork từ `website_conbase` (React 18 + TS + Tailwind + Vite, prerender SSG, Lead API ASP.NET 8 + SQL Server).
Nguồn sự thật về sản phẩm: mã nguồn LandBase (`/home/user/tomanguyen119/landbase`, nhánh `main`, CHỈ ĐỌC – không commit, không push).
Bộ nhận diện: `docs/brand/landcore-brand-identity-board.png`.

## Nguyên tắc chung (bắt buộc với mọi agent)
1. Thương hiệu trên website là **LandCore** (“The Real Estate Operating System”, “Plan. Develop. Operate. With AI.”, “Powered by xFlow AI”). Không dùng “LandBase” làm thương hiệu; được nhắc LandBase chỉ trong tài liệu kỹ thuật nội bộ.
2. Chỉ quảng bá chức năng có trong mã nguồn LandBase. Chức năng một phần / chưa có → gắn `status: 'partial' | 'roadmap'`. Không bịa khách hàng, logo, số liệu thành tích, giá, SLA, chứng nhận, số điện thoại/email.
3. Ảnh giao diện chỉ là ảnh chụp thật (`content/shots.ts`). Không vẽ dashboard rồi gọi là ảnh hệ thống.
4. Song ngữ thực sự: mọi chuỗi trong `content/vi/*` và `content/en/*`; tiếng Việt doanh nghiệp tự nhiên, tiếng Anh chuẩn Enterprise SaaS.
5. URL: `/vi/...` và `/en/...` cùng slug tiếng Anh (bảng `web/src/i18n/routes.ts` – chỉ integrator sửa). Bài viết có slug riêng theo ngôn ngữ.
6. Màu: Deep Navy `#0B1F3B`, Refined Gold `#D4AF6B`, Tech Teal `#5EC8E5`, Cool Gray `#E5EAF1`, Off White `#F8FAFC`. Font: Sora (tiêu đề), Inter (nội dung).
7. Chỉ sửa file thuộc quyền của mình (bảng dưới). Cần thay đổi ở file người khác → ghi vào mục “Yêu cầu liên agent” cuối file này.
8. Không `git commit`/`git push` – integrator commit.

## Bảng quyền sở hữu file
| Agent | Phạm vi | File sở hữu |
|---|---|---|
| A1 Screenshots | Chạy LandBase local + dữ liệu demo + chụp 50–100 ảnh | `web/scripts/capture-screenshots.cjs`, `web/scripts/demo-data/**`, `web/public/images/modules/**`, `web/public/images/mobile/**`, `LANDCORE-SCREENSHOT-INVENTORY.md`, `content/shots.ts` (chỉ xóa id không chụp được / thêm id mới) |
| A2 Features | Kiểm kê chức năng + 19 trang Tính năng | `LANDCORE-FEATURE-INVENTORY.md`, `content/{vi,en}/features.ts`, `pages/Features.tsx`, interface `FeatureContent` trong `content/types.ts` |
| A3 Design & Home & Platform | Design system, khung trang, trang chủ, Nền tảng, Giới thiệu | `tailwind.config.js`, `src/index.css`, `src/assets/fonts/**`, `components/{Logo,Header,Footer,MobileCtaBar,ui,cards,PageHero,CtaBand,Shot,Breadcrumbs,icons,brandGlyphs}.tsx` + component mới cho hero/motif, `pages/Home.tsx`, `pages/Company.tsx`, `content/{vi,en}/{ui,pages}.ts`, `public/images/{brand,hero,marketing}/**`, favicon, `LANDCORE-DESIGN-SYSTEM.md` |
| A4 Solutions & Industries | 6 trang Giải pháp + 8 trang Ngành nghề | `content/{vi,en}/{solutions,industries}.ts`, `pages/{Solutions,Industries}.tsx`, interface `SolutionContent`/`IndustryContent` trong `types.ts` |
| A5 AI, Pricing, Contact, Tech | AI Intelligence + 12 agent, Bảng giá, Liên hệ/Demo/Báo giá + Lead API, So sánh, Bảo mật, Kiến trúc | `content/{vi,en}/{agents,agentDetails,pricing,compare,tech}.ts`, `content/{agentCard,pricing-keys}.ts`, `pages/{Agents,Pricing,LeadForm,Thanks,Compare,Technology}.tsx`, `components/{PackageQuiz,CallbackForm,CostAxes,agentIcons}.tsx`, `lib/api.ts`, `src/admin/**`, `api/**` |
| A6 Articles 1–50 | 50 bài quản trị/vận hành BĐS | `content/articles/<key>.json` cho danh sách A6 |
| A7 Articles 51–100 + Resources | 50 bài công nghệ/BI/AI/hướng dẫn + trung tâm tài nguyên | `content/articles/<key>.json` cho danh sách A7, `content/articles/index.ts`, `content/{vi,en}/{articles,resources}.ts`, `pages/{Insights,Resources}.tsx`, `scripts/{validate-articles,render-og,render-article-figures,build-resources,export-articles-sql}.mjs`, `public/images/{og,articles}/**`, `public/resources/**` |
| Integrator (agent chính) | Định tuyến, tải nội dung, SEO, prerender, kiểm thử, tài liệu | `i18n/**`, `content/{index,split,types(phần chung)}.ts`, `content/{vi,en}/{index,legal}.ts`, `pages/registry.ts`, `App.tsx`, `main.tsx`, `entry-server.tsx`, `seo/**`, `lib/{analytics,attribution}.ts`, `config/**`, `vite.config.ts`, `scripts/{prerender,serve}.mjs`, `e2e/**`, `deploy/**`, `docs/**`, các tài liệu `LANDCORE-*.md` còn lại |

## Yêu cầu liên agent
(ghi dạng `- [Ax → Ay] nội dung`)
