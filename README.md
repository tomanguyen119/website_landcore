# LandCore website (www.landcore.vn)

Website giới thiệu **LandCore – The Real Estate Operating System**, song ngữ VI/EN.

| Thư mục | Nội dung |
|---|---|
| `web/` | React 18 + TypeScript + Tailwind + Vite, prerender SSG (`npm run build` → `web/dist`) |
| `api/` | Lead API ASP.NET Core 8 + SQL Server (form liên hệ/demo/báo giá, trang `/admin`) |
| `deploy/` | nginx, IIS, systemd, script phát hành/cập nhật/sao lưu |
| `docs/` | Hướng dẫn triển khai chi tiết, cấu hình |

```bash
cd web && npm ci && npm run dev          # :5175, /api → :5090
cd web && npm run build && npm run preview -- --port 4192
cd web && npm run test:e2e               # mặc định BASE=http://localhost:4192
```

Tài liệu: `LANDCORE-WEBSITE-ARCHITECTURE.md`, `LANDCORE-CONTENT-MAP.md`, `LANDCORE-SEO-PLAN.md`, `LANDCORE-DEPLOYMENT.md`, `LANDCORE-DESIGN-SYSTEM.md`, `LANDCORE-PROGRESS.md`.
