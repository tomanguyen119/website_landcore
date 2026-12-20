# LandCore website – Kiến trúc

Website giới thiệu **LandCore – The Real Estate Operating System** (landcore.vn), song ngữ VI/EN, kèm hệ thống tiếp nhận & quản lý lead.
Kiến trúc kế thừa website ConBase (cùng chủ sở hữu, đã vận hành), đổi nhận diện và nội dung theo LandCore.
**Hoàn toàn tách biệt** với ứng dụng LandCore/LandBase: repo riêng, CSDL riêng, không gọi API, không dùng chung cookie/phiên.

```
                       ┌───────────────────────────────────────────────┐
  Trình duyệt ────────▶│ Reverse proxy (nginx / IIS) – HTTPS, HSTS, br  │
                       │  /          → web/dist (HTML tĩnh prerender)   │
                       │  /admin     → web/dist/admin (SPA, noindex)    │
                       │  /api/*     → LandcoreWeb.Api (Kestrel :5090)  │
                       └──────────────┬────────────────────────────────┘
                                      │
                       ┌──────────────▼──────────────┐      ┌──────────────┐
                       │ LandcoreWeb.Api (ASP.NET 8) │─────▶│ SMTP (tùy chọn)│
                       │ Dapper, SQL tham số hóa      │      └──────────────┘
                       └──────────────┬──────────────┘
                       ┌──────────────▼──────────────┐
                       │ SQL Server – schema `web`    │  Lead, LeadActivity, AdminUser, EmailOutbox, SchemaVersion
                       └─────────────────────────────┘

  app.landcore.vn (ứng dụng LandCore, hệ thống LandBase) ◀── chỉ là liên kết “Đăng nhập” (VITE_APP_URL), không tích hợp phiên.
```

## 1. Frontend – `web/`
| Hạng mục | Lựa chọn |
|---|---|
| Framework | React 18 + TypeScript strict + Tailwind 3 + Vite 6 (giữ nguyên phiên bản của ConBase) |
| Render | Prerender toàn bộ trang lúc build (`vite build --ssr src/entry-server.tsx` → `scripts/prerender.mjs`), React hydrate sau khi trang đã vẽ. Bot nhận HTML đầy đủ |
| Định tuyến | `src/i18n/routes.ts` – **bảng định tuyến duy nhất**: mỗi trang có `id`, `kind`, đường dẫn VI và EN |
| Nội dung | `src/content/vi/*.ts`, `src/content/en/*.ts` (EN kiểu hóa theo VI → thiếu khóa là lỗi build); bài viết `src/content/articles/<key>.json` (cả hai ngôn ngữ) |
| Tải theo trang | Nội dung tách “core” + các nhóm (`features`, `solutions`, `industries`, `agents`, `pricing`, `compare`, `resources`, `tech`, `legal`), mã trang nạp lười (`src/pages/registry.ts`). Build kiểm tra mỗi trang render giống nhau với toàn bộ nội dung và với phần trình duyệt sẽ tải |
| Font | Sora (tiêu đề) + Inter (nội dung), tự host woff2, đủ ký tự tiếng Việt, `font-display: swap` |
| Ảnh | Ảnh chụp thật từ hệ thống (WebP 1600 + 800 `srcset`, mobile 780×1688), kích thước cố định (CLS = 0), lazy trừ hero |
| Icon | lucide-react (tree-shaken) + bộ glyph thương hiệu |

### Cấu trúc URL (song ngữ)
| Trang | VI | EN |
|---|---|---|
| Trang chủ | `/vi` (và `/`) | `/en` |
| Nền tảng / Bảo mật / Kiến trúc | `/vi/platform`, `/vi/platform/security`, `/vi/platform/architecture` | `/en/...` |
| Tính năng (19 phân hệ) | `/vi/features`, `/vi/features/<slug>` (vd. `/vi/features/crm`) | `/en/features/<slug>` |
| Giải pháp (6) | `/vi/solutions/<slug>` (real-estate-developers, real-estate-investment, real-estate-agencies, brokerage-management, property-management, enterprise-real-estate) | `/en/...` |
| Ngành nghề (8) | `/vi/industries/<slug>` | `/en/...` |
| AI Intelligence + 12 tác tử | `/vi/ai-intelligence`, `/vi/ai-intelligence/<agent>-agent` | `/en/...` |
| Bảng giá / Nhận báo giá | `/vi/pricing`, `/vi/pricing/request-a-quote` | `/en/...` |
| So sánh | `/vi/compare/landcore-vs-spreadsheets` | `/en/...` |
| Tài nguyên | `/vi/resources`, `/vi/resources/blog`, `/vi/resources/<chủ đề>`, `/vi/resources/downloads` | `/en/...` |
| Bài viết | `/vi/resources/blog/<slug-tiếng-việt>` | `/en/resources/blog/<english-slug>` |
| Liên hệ / Demo / Cảm ơn | `/vi/contact`, `/vi/demo`, `/vi/thank-you` (noindex) | `/en/...` |
| Giới thiệu / Bảo mật DLCN / Điều khoản | `/vi/about`, `/vi/privacy-policy`, `/vi/terms-of-use` | `/en/...` |

Nút chuyển ngôn ngữ dùng `alternatePath()` → luôn tới **trang tương đương**, giữ nguyên query string và hash.

## 2. Lead API – `api/`
ASP.NET Core 8 minimal API + Dapper + SQL Server (schema `web`), migration SQL nhúng chạy khi khởi động (chỉ thêm, ghi `web.SchemaVersion`).
Loại yêu cầu: `CONSULTATION`, `DEMO`, `QUOTE`, `CALLBACK`, `RESOURCE`. Chống spam: honeypot, thời gian điền ≥ 2 s, giới hạn 5 lần/10 phút/IP, IP chỉ lưu dạng HMAC.
Email qua `web.EmailOutbox` (cùng transaction với lead) + worker gửi SMTP có thử lại. Trang quản trị `/admin`: đăng nhập cookie HttpOnly/Secure/SameSite=Strict, PBKDF2, khóa sau 5 lần sai, CSRF header, xuất CSV chỉ ADMIN.
Chi tiết endpoint và trường dữ liệu: `api/README` và `docs/CONFIGURATION.md`.

## 3. Luồng chuyển đổi
1. CTA (hero, sau showcase, sau giải pháp, sau AI, bảng giá, chân trang, thanh liên hệ nhanh mobile) → `/contact` hoặc `/demo` kèm ngữ cảnh `?segment=` / `?module=` / `?plan=`.
2. Kiểm tra phía client (song ngữ, `aria-invalid`, `role=alert`) → `POST /api/leads` → kiểm tra lại phía server → lưu lead + email outbox.
3. Chuyển tới `/thank-you` hiển thị mã lead; sự kiện `submit_lead` (không chứa dữ liệu cá nhân).

## 4. Analytics
`src/lib/analytics.ts` chỉ chèn GTM / GA4 / Meta Pixel khi có `VITE_GTM_ID` / `VITE_GA4_ID` / `VITE_META_PIXEL_ID`.
Sự kiện: `page_view`, `view_product`, `view_feature`, `view_solution`, `view_pricing`, `click_pricing`, `click_demo`, `click_consultation`, `click_login`, `click_phone`, `click_email`, `click_zalo`, `switch_language`, `submit_lead`.

## 5. Kết nối với hệ thống LandBase
| Điểm kết nối | Cách làm | An toàn |
|---|---|---|
| Đăng nhập hệ thống | Liên kết tới `VITE_APP_URL` (ẩn khi chưa cấu hình) | Chỉ là link HTTPS, không chia sẻ cookie/phiên, không SSO ngầm |
| Đăng ký tài khoản | `VITE_SIGNUP_URL` – để trống vì LandBase chưa có tự đăng ký (tài khoản do quản trị doanh nghiệp cấp) | — |
| Yêu cầu demo / tư vấn | Lead API riêng của website | Không ghi vào CSDL LandBase |
| Ảnh sản phẩm | Chụp một lần từ môi trường demo cục bộ bằng `scripts/capture-screenshots.cjs` + `scripts/demo-data/` | Chỉ dữ liệu demo hư cấu; không chụp môi trường production |

Website **không** chứa khóa API, không gọi API LandBase, không hiển thị dữ liệu nội bộ.

## 6. Những gì website không làm
- Không công bố khách hàng, logo, case study, số liệu thành tích, chứng nhận, giá hay SLA chưa được phê duyệt.
- Không có số điện thoại / email / Zalo / mã tracking giả: mọi giá trị đến từ biến môi trường, thiếu thì ẩn.
- Không quảng cáo chức năng LandBase chưa có: mỗi chức năng mang trạng thái `live` / `partial` / `roadmap` theo `LANDCORE-FEATURE-INVENTORY.md`.
