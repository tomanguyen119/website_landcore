# LandCore website – Triển khai (deployment)

Tài liệu tóm tắt cách build, cấu hình, triển khai và rollback website `landcore.vn` (web tĩnh SSG + Lead API).
Hướng dẫn từng bước chi tiết: `docs/DEPLOYMENT.md` (Ubuntu + nginx + systemd) và `docs/DEPLOYMENT_WINDOWS.md` (Windows Server + IIS).
Tất cả file cấu hình mẫu nằm trong `deploy/`. **Không ghi bí mật (mật khẩu, salt, SMTP) vào tài liệu hay repo** – chỉ để trong `/etc/landcore/*.env` (chmod 600) hoặc `appsettings.Production.json` trên máy chủ.

## 1. Kiến trúc

| Thành phần | Công nghệ | Vị trí khi chạy |
|---|---|---|
| Website | React 18 + TS + Tailwind + Vite, prerender SSG (549 trang HTML, 542 URL trong sitemap) | `/srv/landcore/current` (symlink tới `releases/<thời điểm>-<commit>`, chứa nội dung `web/dist`) do nginx/IIS phục vụ |
| Lead API | ASP.NET Core 8 (`api/src/LandcoreWeb.Api`) | `127.0.0.1:5090`, service `landcore-api` |
| CSDL | SQL Server 2022 (Express đủ dùng), database riêng `LandcoreWebsite` | `127.0.0.1:1433` (docker) |
| Admin | SPA `/admin` (trong bundle web) gọi `/api/admin/*` | cùng domain |

nginx proxy `/api/` → `127.0.0.1:5090`. Cùng origin nên không cần CORS.

## 2. Build website

```bash
cd web
npm ci
cp /srv/landcore/shared/web.env.production .env.production   # publish.sh tự làm bước này
npm run build      # validate-articles → tsc -b → vite build (client) → vite build --ssr → prerender
npm run preview    # scripts/serve.mjs (PORT, mặc định 4173; API_URL, mặc định http://127.0.0.1:5090) – giả lập header production
```

- Kết quả: `web/dist/` gồm `vi/**/index.html`, `en/**/index.html`, `sitemap.xml`, `robots.txt`, `assets/*` (hash, cache immutable), `images/**`, `resources/*.pdf`.
- `PUBLISH_DATE=YYYY-MM-DD` (tuỳ chọn): chỉ prerender bài viết có `published ≤ PUBLISH_DATE` (lịch đăng bài tự động; publish.sh đặt theo giờ Việt Nam).
- `npm run articles:sql` tạo script seed bảng `web.Article` (publish.sh chạy bằng `sqlcmd`).
- Không có client chunk nào > 500 kB (chunk chung lớn nhất ~278 kB).

## 3. Biến môi trường website (VITE_*, công khai – được biên dịch vào JS/HTML)

File: `/srv/landcore/shared/web.env.production` (mẫu `deploy/web.env.production.example`). Để trống = ẩn phần tương ứng.

| Biến | Mục đích |
|---|---|
| `VITE_SITE_URL` | URL gốc production (`https://landcore.vn`). Dùng cho canonical, hreflang, sitemap, robots, OG, JSON-LD. **Bắt buộc** đúng domain. |
| `VITE_APP_URL` | URL ứng dụng LandCore (nút "Đăng nhập" ở header). Trống → ẩn nút. |
| `VITE_SIGNUP_URL` | URL đăng ký dùng thử (đã khai báo trong `config/site.ts`, hiện giao diện chưa dùng). |
| `VITE_API_BASE` | Tiền tố URL của Lead API. Trống = cùng origin (`/api`) – khuyến nghị. |
| `VITE_CONTACT_PHONE` / `VITE_CONTACT_EMAIL` / `VITE_CONTACT_ZALO` / `VITE_CONTACT_ADDRESS` | Thông tin liên hệ thật hiển thị ở footer, trang Liên hệ, JSON-LD Organization. Không điền số/địa chỉ giả. |
| `VITE_GTM_ID` | Google Tag Manager container (`GTM-XXXX`). Khi có, `lib/analytics.ts` đẩy sự kiện vào `dataLayer`. |
| `VITE_GA4_ID` | GA4 measurement id (`G-XXXX`) nếu không dùng GTM. |
| `VITE_META_PIXEL_ID` | Meta Pixel id. |

Sự kiện analytics (đã kiểm E2E với build `VITE_GTM_ID=GTM-E2ETEST`): `page_view` (cả điều hướng SPA), `view_feature`, `view_pricing`, `click_pricing`, `click_demo`, `click_login`, `switch_language`, `submit_lead` (không chứa PII – chỉ loại lead, gói, nguồn).

Biến chỉ dành cho script: `PORT`, `API_URL` (serve.mjs), `PUBLISH_DATE` (prerender), `BASE`/`SERVE_BASE`/`ADMIN_EMAIL`/`ADMIN_PASSWORD`/`ONLY` (E2E).

## 4. Lead API + SQL Server

### 4.1 Cấu hình (`/etc/landcore/api.env`, mẫu `deploy/api.env.example`; `__` = khóa lồng nhau)

| Khóa | Mặc định | Mục đích |
|---|---|---|
| `Database__ConnectionString` | – | Chuỗi kết nối SQL Server (user riêng `landcore_web`, `Encrypt=true`). **Bí mật.** |
| `Database__RunMigrations` | `true` | Tự chạy migration khi khởi động. |
| `Security__IpHashSalt` | – | Salt băm IP khách (không lưu IP thô). **Bí mật, không đổi sau khi chạy.** |
| `Security__KnownProxies` | – | IP reverse proxy tin cậy (đọc `X-Forwarded-For`). nginx cùng máy: `127.0.0.1`. |
| `Security__AdminSessionMaxHours` | `12` | Thời gian tối đa một phiên admin. |
| `Admin__SeedEmail` / `Admin__SeedPassword` / `Admin__SeedName` | – | Tạo admin đầu tiên khi chưa có admin nào. Xóa sau lần chạy đầu. |
| `Email__Mode` | `Disabled` | `Disabled` \| `Pickup` (ghi file .eml, dùng cho dev/test) \| `Smtp`. |
| `Email__From` / `Email__FromName` | – / `LandCore` | Người gửi. |
| `Email__SalesRecipients__0..n` | `danh.nguyen@hronline.vn` | Hộp thư phòng kinh doanh nhận thông báo lead (mặc định trong appsettings.json; đặt biến này để thay). Email chỉ gửi khi `Email__Mode=Smtp` và đã cấu hình `Email__From` + SMTP. |
| `Email__SmtpHost/Port/Ssl/User/Password` | – | Máy chủ SMTP. Mật khẩu là **bí mật**. |
| `Email__PickupDirectory` | `.mail-pickup` | Thư mục khi `Mode=Pickup`. |
| `Email__AdminUrl` | – | Link `/admin` chèn vào email gửi sales. |
| `Email__PollSeconds` | `10` | Chu kỳ worker gửi email. |
| `Email__MaxAttempts` | `5` | Số lần thử trước khi đánh dấu `FAILED`. |
| `Email__CustomerPerAddressPerDay` | `3` | Giới hạn email xác nhận gửi cho một địa chỉ khách/ngày (chống spam). |
| `RateLimit__LeadPerWindow` / `RateLimit__LeadWindowMinutes` | `5` / `10` | Giới hạn gửi form theo IP. |
| `RateLimit__LoginPerWindow` | `10` | Giới hạn đăng nhập admin. |
| `RateLimit__GlobalPerMinute` | `300` | Giới hạn chung theo IP. |

Production: API tự gửi security headers và `UseHsts`. Service systemd `deploy/systemd/landcore-api.service` đọc `EnvironmentFile=/etc/landcore/api.env`, lắng nghe `127.0.0.1:5090`. Windows: `appsettings.Production.json` (mẫu `deploy/windows/appsettings.Production.example.json`).

### 4.2 Migration

Nhúng trong assembly, chạy khi khởi động trong transaction, lưu phiên bản ở `web.SchemaVersion`. Chỉ bổ sung, không xóa dữ liệu.

| File | Nội dung |
|---|---|
| `0001_initial.sql` | schema `web`: `AdminUser`, `Lead`, `LeadActivity`, `EmailOutbox` |
| `0002_articles.sql` | `web.Article` (seed từ `npm run articles:sql`) |

### 4.3 Email outbox

Mỗi lead hợp lệ được lưu trước, sau đó xếp 2 email vào `web.EmailOutbox`: `CUSTOMER` (xác nhận cho khách) và `SALES` (thông báo nội bộ). Worker gửi mỗi `PollSeconds`, lỗi thì thử lại với backoff `30·n²` giây, sau `MaxAttempts` lần → `FAILED`. Email tắt hoặc SMTP lỗi **không** làm mất lead.

### 4.4 Admin (`/admin`)

- Cookie `lcw_admin` (HttpOnly, Secure, SameSite=Strict, path `/api/admin`, trượt 8h, tối đa `AdminSessionMaxHours`).
- Mọi request ghi cần header CSRF `X-Requested-With: landcore-admin`; body form-encoded bị từ chối.
- Khóa tài khoản 15 phút sau 5 lần sai. Vai trò `ADMIN` / `SALES`; xuất CSV chỉ `ADMIN`.
- `/admin` gắn `X-Robots-Tag: noindex` (nginx/IIS) và bị chặn trong robots.txt.

## 5. Web server (nginx / IIS)

- nginx: `deploy/nginx/landcore.vn.conf` + `deploy/nginx/landcore-security-headers.conf`.
- IIS: `deploy/windows/web.config` (URL Rewrite + ARR), cài bằng `deploy/windows/setup-iis.ps1`.

Hành vi (giống nhau trên cả hai):

| Hạng mục | Cấu hình |
|---|---|
| HTTPS | HTTP → HTTPS 301; `www.landcore.vn` → `landcore.vn` 301 (địa chỉ chính là landcore.vn); chứng chỉ Let's Encrypt (`certbot --nginx`) hoặc win-acme trên IIS. |
| Clean URL | `/vi/pricing` → `/vi/pricing/index.html`; bỏ dấu `/` cuối bằng 301. `/` phục vụ `index.html` gốc (trang chủ tiếng Việt). |
| 404 | `/en/*` → `en/404/index.html`, còn lại → `vi/404/index.html`, trả mã 404. |
| Cache | `/assets/*` (tên có hash): `public, max-age=31536000, immutable`. `/images/*`, fonts, PDF: 30 ngày. HTML, `sitemap.xml`, `robots.txt`: `no-cache`. |
| API | `/api/` proxy → `127.0.0.1:5090`, chuyển `X-Forwarded-For/Proto`. |
| Security headers | `Strict-Transport-Security: max-age=31536000; includeSubDomains`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Permissions-Policy`, `Cross-Origin-Opener-Policy: same-origin`, `Content-Security-Policy` (bên dưới). |

CSP (cho phép đúng GTM/GA4/Meta Pixel; không có `unsafe-eval`):

```
default-src 'self'; script-src 'self' https://www.googletagmanager.com https://connect.facebook.net;
img-src 'self' data: https://*.google-analytics.com https://*.googletagmanager.com https://www.facebook.com;
style-src 'self' 'unsafe-inline'; font-src 'self';
connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://www.facebook.com;
object-src 'none'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'
```

Nếu GTM được cấu hình thêm tag của bên thứ ba khác, phải bổ sung domain vào CSP ở **cả 3 nơi**: nginx conf, `web.config`, `web/scripts/serve.mjs`.

## 6. Quy trình phát hành

| Việc | Lệnh | Ghi chú |
|---|---|---|
| Phát hành web | `sudo -u landcore landcore-publish` (= `deploy/publish.sh` cài vào `/usr/local/bin`) | `git pull` → copy env → `npm ci` → build → `articles:sql` → release mới `/srv/landcore/releases/<thời điểm>-<commit>` (kiểm tra đủ file bắt buộc) → đổi symlink `current` (atomic) → seed `web.Article` → giữ 5 release. |
| Đăng bài tự động | `landcore-publish.timer` 06:05 hằng ngày (Asia/Ho_Chi_Minh) | Build lại với `PUBLISH_DATE` = hôm nay. |
| Cập nhật API | `sudo /srv/landcore/repo/deploy/update-api.sh` | Backup DB → `dotnet publish` → dừng service → đổi `api/current` ↔ `api/previous` → start → health check `/api/health` → tự rollback nếu lỗi. |
| Sao lưu DB | `landcore-backup.timer` 02:15 (`landcore-backup-db` = `deploy/backup-db.sh`) | `BACKUP DATABASE` vào `SQL_BACKUP_DIR`, giữ `BACKUP_KEEP_DAYS` (14) ngày. Cấu hình `/etc/landcore/publish.env`. |
| Windows | `deploy/windows/publish.ps1`, `update-api.ps1`, `backup-db.ps1` | Cùng logic, xem `docs/DEPLOYMENT_WINDOWS.md`. |

## 7. Rollback

1. **Web**: trỏ symlink về release trước, không cần build lại:
   ```bash
   ls -1dt /srv/landcore/releases/*            # chọn release trước
   ln -sfn /srv/landcore/releases/<thư-mục> /srv/landcore/current.new && mv -T /srv/landcore/current.new /srv/landcore/current
   ```
   Tạm dừng `landcore-publish.timer` nếu lỗi nằm ở nội dung sẽ đăng tiếp.
2. **API**: `update-api.sh` tự rollback khi health check lỗi. Rollback tay: dừng `landcore-api`, đổi tên `api/current` ↔ `api/previous`, start lại, `curl -fsS http://127.0.0.1:5090/api/health`.
3. **CSDL**: migration chỉ thêm, nên API cũ vẫn chạy được trên schema mới. Chỉ khi dữ liệu hỏng mới restore từ bản backup gần nhất (`RESTORE DATABASE ... WITH REPLACE` sau khi dừng API) – sẽ mất lead phát sinh sau thời điểm backup; xuất CSV lead trước khi restore.

## 8. Checklist sau triển khai

```bash
D=https://landcore.vn
curl -sI http://landcore.vn | grep -i location                         # → https://landcore.vn/
curl -sI $D/vi | grep -iE "^HTTP|content-security|strict-transport|x-content-type|referrer"
curl -sI $D/vi/pricing/ | grep -iE "^HTTP|location"                     # 301 → /vi/pricing
curl -s  $D/vi/pricing | grep -o '<link rel="canonical"[^>]*>'           # canonical đúng domain
curl -sI $D/assets/$(curl -s $D/vi | grep -o 'assets/[^"]*\.js' | head -1 | cut -d/ -f2) | grep -i cache-control   # immutable
curl -s  $D/sitemap.xml | grep -c "<loc>"                                # ≈ 542
curl -s  $D/robots.txt                                                   # Sitemap: + Disallow /admin, /vi/thank-you, /en/thank-you
curl -s -o /dev/null -w "%{http_code}\n" $D/vi/khong-ton-tai              # 404
curl -fsS $D/api/health
```

- [ ] Gửi thử 1 form Liên hệ → chuyển tới `/vi/thank-you` có mã lead; sales nhận email; khách nhận email xác nhận.
- [ ] Đăng nhập `/admin`, thấy lead vừa gửi (UTM, consent). Đổi/xóa `Admin__Seed*` khỏi env.
- [ ] Nếu bật GTM/GA4: kiểm tra Realtime / Tag Assistant thấy `page_view`, `submit_lead`; Console không có lỗi CSP.
- [ ] Google Search Console: thêm property, gửi `sitemap.xml`; kiểm tra Rich Results cho 1 trang tính năng và 1 bài viết.
- [ ] Chạy bộ E2E từ máy có Node + Playwright (không gửi form thật lên production – chỉ chạy các suite đọc):
  ```bash
  cd web
  BASE=https://landcore.vn ONLY=pages,links,runtime,i18n,seo,responsive,a11y node e2e/run-all.mjs
  SERVE_BASE=https://landcore.vn BASE=https://landcore.vn ONLY=server node e2e/run-all.mjs
  ```
  Kiểm thử đầy đủ (gồm forms/admin) chạy trên staging hoặc local: `npm run build && npm run preview` (PORT=4192) + API local, `BASE=http://localhost:4192 SERVE_BASE=http://localhost:4192 ADMIN_EMAIL=... ADMIN_PASSWORD=... npm run test:e2e`.
