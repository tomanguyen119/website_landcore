# LandCore Design System (website)

Owner: A3. Sources: `web/tailwind.config.js`, `web/src/index.css`, `web/src/components/{ui,cards,Shot,motifs,Logo,Reveal}.tsx`.
Brand: **LandCore – The Real Estate Operating System**, slogan "Plan. Develop. Operate. With AI.", "Powered by xFlow AI".

## 1. Colour tokens

| Token | Hex | Use |
|---|---|---|
| `navy` (DEFAULT) | `#0B1F3B` | Primary brand, dark sections, headings |
| `navy-950` | ~`#06122A` | Footer, deepest backgrounds (`bg-navy-deep` gradient) |
| `gold` (DEFAULT) | `#D4AF6B` | Primary CTA (`bg-gold-sheen`), accents, overline rule |
| `gold-700` | `#7F5F2B` | Gold **text** on light backgrounds (AA) |
| `teal` (DEFAULT) | `#5EC8E5` | Tech/AI accent, logo core, focus ring on dark |
| `teal-700` | `#176F89` | Teal text / focus ring on light |
| `offwhite` / `canvas` | `#F8FAFC` | Light alternate sections |
| `cloud` | light grey-blue | Tertiary section tone |
| `ink` | `#0F1E33` | Body text |
| `ink-muted` | `#44546B` | Secondary text |
| `ink-soft` | `#5F6E84` | Meta text (minimum for small text on white) |
| `line` | light | Borders/dividers |
| `success` / `caution` | – | Status badges |

Aliases kept for other agents' code: `brand = navy`, `accent = gold`.

### Contrast (WCAG 2.1, on white unless noted)
| Pair | Ratio | Allowed |
|---|---|---|
| ink `#0F1E33` | ~16.9 | all text |
| ink-muted `#44546B` | ~7.9 | all text |
| ink-soft `#5F6E84` | 5.19 | all text (AA) |
| gold-700 `#7F5F2B` | 5.88 | all text (AA) |
| gold-600 | 3.67 | large text / graphics only |
| gold `#D4AF6B` | <3 | never as text on white; OK as fill behind navy text (navy on gold ≈ 8.6) |
| white on navy `#0B1F3B` | ~16 | all text; `white/75` and above for body, `white/50` only for ≥12.5px meta |
| gold-300 on navy | >8 | overlines/links on dark |

## 2. Typography

- **Display (headings):** `font-display` = CSS var `--font-display`.
  - `Sora Variable` by default (EN) – geometric, matches the wordmark.
  - **Sora has no Vietnamese glyphs**, so `html[lang='vi']` switches `--font-display` to **`Lexend Variable`** (full Vietnamese subset, similar geometric feel). Do not hard-code `font-sora` for Vietnamese text; `font-sora` is reserved for the wordmark / Latin-only labels.
- **Body:** `Inter Variable` (Vietnamese subset).
- All fonts self-hosted in `web/src/assets/fonts` (OFL licences included), `font-display: swap`.
- Scale (Tailwind `fontSize`): `text-display-xl` (hero h1), `text-display-lg` (page h1), `text-display-md` (section h2), `text-display-sm` (card/sub heads), `text-overline` (uppercase tracking label). Body 16–19px, meta 12.5–14px.
- Use `.tabular` for numbers in KPI strips.

## 3. Layout

- `Container` – `max-w-site` (1280px) + responsive padding.
- `Section tone="white|offwhite|canvas|cloud|navy" size="sm|md|lg" texture` – navy sections get `lc-grid-dark` texture and class `on-dark`.
- `SectionHead eyebrow title lead center light` – standard section header (overline + h2 + lead).
- Rhythm: alternate light / offwhite / navy sections; never two navy sections adjacent except CTA → footer.
- Section variety (Home is the reference): editorial numbered list (challenges), screenshot-led cards (pillars), full-bleed aerial band with big statement (why), vertical-tab dashboard viewer with large frame (BI), pill-tab showcase (navy), split heading + link list (industries), split sticky heading + cards (AI). Avoid more than one plain card grid in a row.
- Headings are sentence case – no `uppercase` on headings ≥ 24px (uppercase only for overlines / small labels).

## 4. Components

- **Buttons** (`buttonClass`, `LinkButton`, variants):
  - `primary` / `accent`: gold sheen fill, navy text, gold shadow – one primary per view (Demo / Explore).
  - `navy`: solid navy (secondary on light).
  - `outline`: bordered. **Context-aware**: inside any `.on-dark` surface (dark PageHero, navy Section, CtaBand, footer) it turns white text + white/40 ring automatically (`.lc-btn-ctx` / `.lc-btn-outline` in index.css). Wrap a light card in `.on-light` (or use `.lc-card` / `bg-white`) to opt out.
  - `white`: outline/white for dark sections (explicit).
  - `ghost`, `link` (`ArrowLink`) – also context-aware.
- **Dark-context guards** (index.css): inside `.on-dark`, `text-ink` → white/85, `text-ink-muted|soft` → white/72, `text-gold-700|accent-700|teal-700` → gold-300, `ring-line` → white/15 (not inside/at `.on-light`, `.lc-card`, `bg-white`, gold buttons). Copy written for light pages stays readable on navy heroes.
- **CTA labels (exactly two, in `content/{vi,en}/ui.ts` `cta`)**: demo = "Đặt lịch Demo" / "Request a Demo"; consult = "Đăng ký tư vấn" / "Talk to an Expert". Mobile bar and article CTA use the same strings. Do not invent other labels for these two actions.
  - Sizes `sm | md | lg`; `arrow` prop adds animated arrow; `event` prop tracks analytics.
- **Cards:** `.lc-card` (white, line border, soft shadow), `.lc-card-hover` (lift), `.lc-card-dark` (on navy). Domain cards in `cards.tsx`: `FeatureCard`, `SolutionCard`, `IndustryCard`, `ArticleCard` (navy grid placeholder if cover missing/fails).
- **Status badges:** `StatusBadge status="live|partial|roadmap" light?` → "Đã có/Available", "Một phần/Partial", "Lộ trình/Roadmap". Any partial/roadmap capability must show one.
- **Chips / IconTile / Eyebrow** in `ui.tsx`.
- **Page hero:** `PageHero tone="dark|light" size="md|lg" motif` with breadcrumbs, land grid + master-plan contours; dark heroes without `aside` show a faint parcel-module motif (xl+). `size="md"` (default) = h1 `clamp(2.05rem…3rem)`, max 21ch beside an aside / 24ch without → 2–3 lines; keep long detail in `lead`. `size="lg"` = previous `text-display-lg`.
- **CtaBand:** final navy CTA with Demo (primary) + Consult (white) + optional callback form. The footer CTA row hides itself automatically when a CtaBand is on the page (`body:has(#cta-band-title) .lc-footer-cta`).
- **Screenshots:** `Shot.tsx` – `BrowserFrame`, `PhoneFrame`, `ShotFrame` (caption + lightbox), `Gallery` (N×2), `FeatureGallery` (one large frame + thumbnail strip – prefer on long pages), `ShotImage`. Only real screenshots from `content/shots.ts`.
  - Missing file → same-ratio **dark branded placeholder** (navy, land grid, contours, LogoMark, "Ảnh giao diện đang được cập nhật"); the caption and the lightbox button are hidden while missing.
  - `useShotStatus()` detects errors that fired before hydration (`img.complete && naturalWidth === 0` on mount) – reuse it for any `<img>` that may 404 (ArticleCard does).
  - `useShotsAvailable(ids)` probes files on the client (null on the server) – use it for elements that should only APPEAR when a capture exists (hero phone, mobile showcase).
  - Every id in `shots.ts` needs alt + caption in `ui.ts` `shotText` (VI + EN) or `tsc` fails.
- **MobileShowcase** (`components/MobileShowcase.tsx`): "LandCore trên di động / LandCore on mobile", up to 3 phone frames from the `mobile*` captures; renders nothing until a capture is confirmed. Strings in `ui.mobileShowcase`. Used on Home and Platform.
- **ArticleCard** covers = editorial OG images `/images/og/<key>-<locale>.jpg` (fallback: article cover).
- **Logo:** `Logo variant="color|on-dark|mono" size tagline`, `LogoMark`. Inline SVG traced from the brand board (gold parcels + teal core).

## 5. Motifs (`motifs.tsx`)
- `MasterPlanLines` – contour rings (master-plan / topography), optional draw animation.
- `LandGrid` – parcel grid; use `highlights={false}` behind text (highlight rectangles are for empty areas only).
- `ParcelModules` – isometric parcel tiles with teal core glow (decorative, `pointer-events-none`, hidden < lg where crowded).
- `ParcelBullet` – list bullet.
All motifs are `aria-hidden`; `MasterPlanLines`/`ParcelModules` accept `style`. Animated motifs pause off-screen (`usePauseOffscreen`, `.lc-paused`).

### Brand visuals (`brandVisuals.tsx`) – the "aerial master plan" layer from the brand board
Hand-built deterministic SVG (no stock/AI photos, no requests; SSR-safe):
- `AerialPlan` – top-down master plan: blocks subdivided into lots, roads, boulevard, river, tree canopy, gold parcel edges, highlighted lots with glow, teal core block, travelling gold light along roads (`animate`), `calm` for behind text.
- `AerialScene tilt="right|left|flat"` – the plan in CSS-3D aerial perspective with a soft closest-side mask. Used: Home hero (behind the real dashboard), Home "Why" full-bleed band, Platform layers band, About hero.
- `BrandPanel kind="aerial|grid|contours|parcels" mark` – dark rounded panel for section backgrounds and **empty image slots** (never as a fake product screen).
Rule: brand visuals are decoration; product claims are only shown with real captures.

## 6. Motion
- Scroll reveal: `useScrollReveal()` + `data-reveal`; only below-the-fold elements are hidden (no CLS, no hidden LCP). `stagger(i)` sets `--reveal-delay`.
- Keyframes: `lc-float`, `lc-float-slow`, `lc-pulse`, `lc-fade-in`, `lc-draw`, `lc-travel` (light along a path, `pathLength=1`), `lc-rise` (fade-up for late-appearing elements); easing `ease-brand`.
- Reveal has a scroll safety net (anything above the viewport bottom is shown), threshold 0.
- `prefers-reduced-motion: reduce` disables reveal transforms, floats and draws.

## 7. Accessibility
- Focus: 2px teal-700 outline + offset; cyan on `.on-dark`.
- Header: mega menus open on hover/click/ArrowDown, Escape closes and returns focus; mobile drawer uses `details/summary`.
- Header height fixed 72px (condensing does not shift layout).
- Language switch keeps query + hash; sign-in link only if `site.appUrl` is set; phone/email only from env.
- Logo visible text is `aria-hidden` with an `sr-only` label.

## 8. Brand assets (`web/public`)
- `favicon.svg`, `favicon.ico` (16/32/48), `favicon-32.png`
- `images/brand/apple-touch-icon.png` (180), `icon-512.png`, `landcore-mark.svg`
- `images/brand/landcore-logo.png`, `landcore-logo-on-dark.png`
- `images/brand/landcore-og.png` – default Open Graph 1200×630
- `index.html`: `theme-color #0B1F3B`.
