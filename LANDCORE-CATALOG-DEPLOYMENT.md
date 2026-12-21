# LandCore – Triển khai & cập nhật catalog sản phẩm trên website

Tài liệu này mô tả cách catalog sản phẩm LandCore (PDF tiếng Việt / tiếng Anh) được tích hợp vào landcore.vn và cách thay tệp mới.
Cách **dựng** catalog (nguồn thiết kế, xuất PDF, ảnh bìa) nằm ở `catalog/README.md`; nội dung và quy chuẩn thiết kế ở
`LANDCORE-CATALOG-CONTENT-VI.md`, `LANDCORE-CATALOG-CONTENT-EN.md`, `LANDCORE-CATALOG-DESIGN-SPEC.md`.

## 1. Trang catalog

| URL | Nội dung |
|---|---|
| `/vi/catalog` | Khám phá nền tảng LandCore – thẻ Catalog tiếng Việt (đứng trước) và Catalog tiếng Anh |
| `/en/catalog` | Explore the LandCore platform – English catalog first, then the Vietnamese catalog |

Mỗi thẻ gồm: ảnh bìa, mô tả ngắn, số trang, ngày cập nhật,
- **Xem trực tuyến / View online**: mở bản *Digital* trong thẻ mới (trình xem PDF của trình duyệt);
- **Tải PDF / Download PDF**: tải bản *Digital* (thuộc tính `download`), kèm dung lượng;
- liên kết phụ **Bản in chất lượng cao / High-quality print edition**: tải bản *Print* (dành cho in ấn), kèm dung lượng.

Trang **không bao giờ tự tải PDF**: không có chuyển hướng hay script tải tệp; PDF chỉ tải khi người dùng bấm nút (E2E `catalog` kiểm tra).
Cuối trang là khối CTA tư vấn (`CtaBand`: Đặt lịch Demo / Đăng ký tư vấn, form gọi lại; liên kết mang `?source=catalog`).

SEO: title/description riêng mỗi ngôn ngữ, canonical, hreflang `vi`/`en`/`x-default`, có trong `sitemap.xml`,
og:image/twitter:image = ảnh bìa catalog của đúng ngôn ngữ, JSON-LD `CollectionPage` + 2 `DigitalDocument` (PDF). Breadcrumb: Trang chủ › Tài nguyên › Catalog sản phẩm.

### CTA dẫn tới trang catalog
Liên kết nhỏ “Tải catalog sản phẩm / Download product catalog” (`web/src/components/CatalogLink.tsx`) – luôn dẫn tới `/{lang}/catalog`, không tải tệp trực tiếp:

| Vị trí | `placement` |
|---|---|
| Trang chủ – dưới nút hero | `home_hero` |
| Footer – dưới tagline (mọi trang) | `footer` |
| Nền tảng (`/platform`) – dưới nút hero | `platform_hero` |
| Giải pháp (`/solutions`) – dưới nút hero | `solutions_hero` |
| Bảng giá (`/pricing`) – dưới nút hero | `pricing_hero` |
| Liên hệ (`/contact`) – cột bên của form | `contact_aside` |

Ngoài ra: mục “Catalog sản phẩm / Product catalog” trong menu **Tài nguyên** của header (desktop và mobile).

## 2. Tệp nằm ở đâu

| Tệp | Đường dẫn trong repo | URL |
|---|---|---|
| Catalog VI – bản in | `web/public/documents/LandCore-Product-Catalog-VI.pdf` | `/documents/LandCore-Product-Catalog-VI.pdf` |
| Catalog EN – bản in | `web/public/documents/LandCore-Product-Catalog-EN.pdf` | `/documents/LandCore-Product-Catalog-EN.pdf` |
| Catalog VI – bản digital | `web/public/documents/LandCore-Product-Catalog-VI-Digital.pdf` | `/documents/LandCore-Product-Catalog-VI-Digital.pdf` |
| Catalog EN – bản digital | `web/public/documents/LandCore-Product-Catalog-EN-Digital.pdf` | `/documents/LandCore-Product-Catalog-EN-Digital.pdf` |
| Ảnh bìa VI / EN (~1200 px, A4 dọc) | `web/public/images/catalog/catalog-cover-{vi,en}.webp` | dùng cho thẻ (srcset) và og:image |
| Ảnh bìa thu nhỏ (~600 px) | `web/public/images/catalog/catalog-cover-{vi,en}-600.webp` | ảnh mặc định của thẻ |

Vite chép nguyên `web/public/` vào `dist/`, nên các tệp trên có trong mỗi bản build và được `publish.sh` / `publish.ps1` đưa lên máy chủ cùng website.

## 3. Cấu hình – một chỗ duy nhất: `web/src/config/catalog.ts`

```ts
export const catalog = {
  version: '2026-12-21',   // tăng mỗi lần thay PDF cùng tên → link có ?v=<version>, trình duyệt/CDN lấy tệp mới
  updated: '2026-12-21',   // ngày “Cập nhật” hiển thị trên thẻ và dateModified trong JSON-LD
  editions: {
    vi: { pages: 24, cover: '…-vi.webp', coverSmall: '…-vi-600.webp', coverSize: [1200, 1697],
          digital: { file: '/documents/LandCore-Product-Catalog-VI-Digital.pdf', sizeMB: … },
          print:   { file: '/documents/LandCore-Product-Catalog-VI.pdf',         sizeMB: … } },
    en: { … },
  },
};
```

| Trường | Ý nghĩa |
|---|---|
| `version` | Chuỗi bất kỳ, đổi mỗi khi thay PDF (gợi ý: ngày phát hành). Bắt buộc đổi vì `/documents/` được cache 1 ngày. |
| `updated` | Ngày phát hành catalog (yyyy-mm-dd). |
| `editions.<lang>.pages` | Số trang của catalog ngôn ngữ đó (bản in và digital cùng số trang). Kiểm tra: `pdfinfo <file> \| grep Pages`. |
| `editions.<lang>.digital.sizeMB` / `print.sizeMB` | Dung lượng (MB, 1 chữ số thập phân) hiển thị cạnh nút tải. Tính: `stat -c %s <file>` ÷ 1 048 576. |
| `editions.<lang>.coverSize` | Kích thước thật (px) của ảnh bìa lớn: `[rộng, cao]` – dùng cho `width/height` của ảnh và `og:image:width/height`. |

Văn bản trên trang (tiêu đề, mô tả thẻ, mục “Bên trong catalog”): `web/src/content/vi/pages.ts` và `web/src/content/en/pages.ts` → `pages.catalog`;
nhãn CTA: `web/src/content/{vi,en}/ui.ts` → `ui.catalog`.

## 4. Thay PDF / ảnh bìa (quy trình)

1. Dựng catalog mới theo `catalog/README.md`.
2. Ghi đè 4 PDF trong `web/public/documents/` – **giữ nguyên tên tệp** – và 4 ảnh bìa trong `web/public/images/catalog/` (WebP, tỉ lệ A4 dọc).
3. Cập nhật `web/src/config/catalog.ts`: `version`, `updated`, `pages`, `sizeMB` (và `coverSize` nếu ảnh bìa đổi kích thước). Lệnh hỗ trợ:
   ```bash
   cd web/public/documents
   for f in *.pdf; do printf '%s  %s trang  %.1f MB\n' "$f" "$(pdfinfo "$f" | awk '/^Pages/{print $2}')" "$(echo "$(stat -c %s "$f") / 1048576" | bc -l)"; done
   python3 -c "from PIL import Image; print(Image.open('../images/catalog/catalog-cover-vi.webp').size)"
   ```
4. `cd web && npm run build` rồi chạy E2E (mục 6). Commit và triển khai như mọi bản phát hành (`LANDCORE-DEPLOYMENT.md`).

Gợi ý dung lượng: bản *Digital* nên nhỏ (vài MB) để gửi email/Zalo và mở nhanh trên điện thoại; bản *Print* có thể lớn hơn.

## 5. Đo lường (tracking)

Dùng `track()` trong `web/src/lib/analytics.ts` (GTM `dataLayer` / GA4 / Meta Pixel `trackCustom`; không gửi gì khi chưa cấu hình mã; không gửi dữ liệu cá nhân). Không cần đăng ký sự kiện trong mã; trong GTM/GA4 tạo trigger theo tên sự kiện nếu cần báo cáo riêng.

| Sự kiện | Khi nào | Tham số |
|---|---|---|
| `click_catalog` | bấm CTA catalog ở trang chủ, footer, nền tảng, giải pháp, bảng giá, liên hệ | `placement` (bảng mục 1), `language` |
| `catalog_view` | bấm **Xem trực tuyến** hoặc ảnh bìa | `lang` (`vi`/`en` – ngôn ngữ catalog), `edition` (`digital`), `placement` (`catalog_page`), `language` (ngôn ngữ trang) |
| `catalog_download` | bấm **Tải PDF** hoặc **Bản in chất lượng cao** | `lang`, `edition` (`digital` / `print`), `placement` (`catalog_page`), `language` |

Lượt xem trang catalog được đo bằng `page_view` (`page_path` = `/vi/catalog` hoặc `/en/catalog`). Nên đánh dấu `catalog_download` là sự kiện chính (key event) trong GA4.
Lưu ý: tracking đo lượt bấm trên website; lượt mở PDF từ link chia sẻ trực tiếp (Zalo, email) không đi qua trang nên không được đếm – xem log máy chủ cho `/documents/`.

## 6. Kiểm thử

```bash
cd web && npm run build
node scripts/serve.mjs --port 4198 &
BASE=http://localhost:4198 SERVE_BASE=http://localhost:4198 node e2e/run-all.mjs     # hoặc ONLY=catalog,server,pages,links
```

Suite `catalog` kiểm tra cả hai trang: 2 thẻ (ngôn ngữ của trang đứng trước), số trang, “Xem trực tuyến” mở bản Digital ở thẻ mới,
nút tải có `download` với đúng tên tệp (Digital và Print), PDF trả `200 application/pdf` và bắt đầu bằng `%PDF`, không có lượt tải nào khi mở trang,
và CTA catalog có ở 6 vị trí. `/vi/catalog`, `/en/catalog` cũng nằm trong các suite `runtime`, `responsive` (360–1920 px) và `a11y` (axe, 1440 và 390 px).
Suite `server` kiểm tra header của PDF trên `scripts/serve.mjs`.

## 7. Máy chủ: nginx / IIS

PDF phải được trả với `Content-Type: application/pdf` và **không** mang các header chặn trình xem PDF. Header bảo mật của HTML
(`Content-Security-Policy … object-src 'none'; frame-ancestors 'none'`, `X-Frame-Options: DENY`) không phù hợp cho PDF: một số trình duyệt
áp CSP của phản hồi PDF lên trình xem PDF tích hợp. Vì vậy `/documents/` có bộ header riêng:

| Header | `/documents/*.pdf` |
|---|---|
| `Content-Type` | `application/pdf` |
| `Cache-Control` | `public, max-age=86400` (1 ngày; link mang `?v=<version>` nên thay tệp là có hiệu lực ngay) |
| `X-Frame-Options` | `SAMEORIGIN` |
| `Content-Security-Policy` | `frame-ancestors 'self'` |
| `X-Content-Type-Options`, `Referrer-Policy`, `Strict-Transport-Security` | giữ như phần còn lại của site |
| `Accept-Ranges: bytes` | có (trình xem PDF tải theo đoạn) |

Đã cấu hình tại:
- **nginx** – `deploy/nginx/landcore.vn.conf`: `location /documents/ { … }` (khai báo header đầy đủ ngay trong location vì nginx bỏ `add_header` cấp server khi location có `add_header` riêng; **không** include `snippets/landcore-security-headers.conf` ở đây để tránh header CSP/X-Frame-Options trùng). Sau khi cập nhật: `sudo nginx -t && sudo systemctl reload nginx`.
- **IIS** – `deploy/windows/web.config`: `mimeMap .pdf → application/pdf` và `<location path="documents">` (cache 1 ngày, thay `X-Frame-Options` và `Content-Security-Policy`). `publish.ps1` chép web.config vào mỗi bản phát hành.
- **Máy chủ thử** – `web/scripts/serve.mjs`: `.pdf` → `application/pdf`, `pdfHeaders`, hỗ trợ Range.

Kiểm tra trên production:
```bash
curl -sI "https://www.landcore.vn/documents/LandCore-Product-Catalog-VI-Digital.pdf?v=<version>" | grep -iE 'content-type|cache-control|x-frame|content-security|accept-ranges'
```
Không gzip PDF (nginx `gzip_types` và IIS static compression không gồm PDF – PDF đã nén sẵn).

## 8. Trạng thái tệp

Tất cả tệp đã là bản chính thức (21/12/2026): 4 PDF 24 trang (Digital VI 6,1 MB / EN 6,0 MB; Print VI 7,2 MB / EN 7,1 MB) và ảnh bìa thật. Không còn placeholder.
