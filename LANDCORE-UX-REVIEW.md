# LandCore website – Independent UX/UI review

Reviewer: independent principal product designer (did not build the site). Date: 2026-12-20.
Build reviewed: a copy of `web/` at review time, built with `vite build` + SSR prerender (315 pages). The article validator failed because figure and OG images had not been rendered yet. Served with `scripts/serve.mjs` and tested in Playwright Chromium at 1440×900, 1920×1080, 768×1024 and 390×844.
Evidence folder: `/tmp/claude-0/s/088516918166/scratchpad/ux/`. It holds `shots/` (full pages and interaction states), `crops/` and `sheets/` (page segments placed side by side for reading), and `scripts/` (`shots.cjs`, `inter.cjs` and `ov.cjs` re-run everything).

> Context: `public/images/modules/**` is still empty, so **every** screenshot frame shows the placeholder "Ảnh giao diện đang được cập nhật". I judged the frames, where they sit and how they compose, not the images inside them. The articles are still being completed.

---

## 1. Verdict

**Not yet impressive enough for a premium international enterprise brand.** The structure is right: clear information architecture, a disciplined design system, honest status badges, strong security and AI-governance content, working mega menus, a good mobile drawer and CLS = 0. That puts it on a par with a solid Series-A SaaS site. Four things keep it from the Stripe, Linear or Procore tier:

1. **There is no imagery.** The brand board's signature (aerial land photography with glowing gold parcel lines, plus a dark dashboard) appears nowhere. Even once the screenshots arrive, the page is navy grid → text cards → screenshot frames, with no emotional or editorial visual layer.
2. **Systemic broken states.** Secondary CTAs and hero bullet points are invisible on dark heroes on 6+ pages. Blog covers and article figures are broken.
3. **Too much sameness.** Long pages are built from the same 3- or 4-column white-card grid. Typical page lengths: home 11.9k px, AI page 15.9k px, CRM 7.9k px.
4. **No single voice in the CTAs and conversion path.** There are 8 different labels for 2 actions. A CtaBand and a footer CTA row sit back to back on every page.

### Scores (0–10)

| Dimension | Score | Note |
|---|---|---|
| First impression / hero "wow" | 5 | Navy plus gold headline is on-brand, but the hero visual is the screenshot itself. With no image it is a grey box bleeding off the right edge. No photographic or 3D brand moment. |
| Visual hierarchy | 6.5 | Clear eyebrow → h2 → lead. Inner-page h1s are too large for long VI titles (4–5 lines at 1440). |
| Typography | 7 | Lexend for VI renders diacritics well. Inconsistent weights: LeadForm h1 is `font-extrabold`, others `semibold`. AI page h1 and Pricing final band are ALL CAPS (stacked VI diacritics, shouty). |
| Spacing rhythm | 7 | Consistent section padding. Orphan cards: home "Why" item 7, Features AI pillar, Solutions shots. |
| Colour (gold restraint, AA) | 6 | Gold is used with restraint. Serious contrast failures: ink-on-navy hero bullets and outline CTAs on dark heroes; `text-cloud-300` 40px numerals; 10.5px browser-bar captions. |
| Section variety | 5 | Card grid → card grid → card grid. The Home showcase tabs, Solutions process, Platform hub diagram and Compare table are the good exceptions. |
| Imagery / visual storytelling | 2.5 | Zero marketing imagery (`public/images/hero`, `marketing`, `mobile` are empty). ConBase ships ~1,580 images, including company and product photos. |
| Consistency across agents | 5.5 | Hero tone (dark vs light), CTA naming, section heading style ("Giá trị", "Chức năng" vs editorial headlines) and uppercase usage all vary by owner. |
| CTA clarity & placement | 5.5 | The primary CTA is always visible (header plus mobile bar). The secondary is often invisible. Labels are inconsistent. Double CTA at page end. |
| Navigation / IA | 8 | Excellent mega menus (Nền tảng with a promo card, Tính năng in 4 pillar columns), breadcrumbs, a feature sub-nav on module pages, and a full footer. |
| Mobile | 6.5 | Clean drawer and sticky CTA bar. Pricing has horizontal page overflow (725px scroll width). 35 tap targets under 40px on home. Hero screenshot shrinks to a thumbnail. |
| Accessibility | 6.5 | Skip link, visible teal focus ring, logical tab order, `aria-invalid` and `role=alert` on forms, honours reduced motion. Contrast bugs remain. Focus is not moved to the first invalid field. |
| Performance signals | 7 | CLS 0. Prerendered. Initial transfer ~675 KB / 28 requests on `/vi`. `shared` 243 KB (78 KB gz) + `content-vi-core` 133 KB (33 KB gz) + `icons` 52 KB on every page. 130 running animations on Home (decorative SVG). |
| Copy scannability | 6 | Strong, honest copy, but dense. Feature/AI pages are walls of 13–15px grey text in boxes. The AI page alone has 7 capability blocks × (description + use case + how it works + value + related). |
| Credibility / honesty | 8.5 | Status badges (Đã có / Một phần / Lộ trình), "what we don't do yet" lists, no fake logos, an honest pilot-customer programme. Two risks: the "Ảnh chụp thật…" caption under a placeholder, and the "Câu chuyện khách hàng – 0 bài viết" tile. |
| **Overall** | **6.0** | |

### Per-page scores (1440 unless noted)

| Page | Score | One-line reason | Evidence |
|---|---|---|---|
| `/vi` Home | 6 | Good narrative order. Hero lacks a visual moment. Orphan "Why" card. Article covers broken. CtaBand and footer CTA duplicated. | `sheets` and `crops/d1440_vi_0*.png`, `crops/z_1920_hero.png`, `crops/z_768_hero.png` |
| `/en` Home | 6 | Same as VI. Sora headings look sharper. | `crops/d1440_en_*.png` |
| `/vi/platform` | 6.5 | Hub diagram ("LandCore ở trung tâm") is the most distinctive visual on the site. Then a 2×3 wall of 6 empty frames. | `sheets/d1440_vi_platform_p0/p1.png` |
| `/vi/features` | 5.5 | 19 identical cards with a screenshot on top. The AI pillar is an orphan pair. Very long. | `sheets/d1440_vi_features_p0/p1.png` |
| `/vi/features/crm` | 6 | Good sub-nav and process box. 5-line h1. Generic section titles ("Chức năng", "Giá trị", "Giao diện"). Phone frame alone on a row. | `sheets/d1440_vi_features_crm_p0/p1.png` |
| `/vi/features/land-inventory` | 6 | Same template as CRM. | `crops/d1440_vi_features_land-inventory_*.png` |
| `/vi/solutions` | 5.5 | Index cards have a grey empty image area with an icon in the corner (looks unfinished). Then a second card grid of the same 8 items. | `sheets/d1440_vi_solutions_p0.png` |
| `/vi/solutions/real-estate-developers` | 7 | Best inner page: role chips, 9-step navy process, problem → solution pairs, scope list with badges. | `sheets/d1440_vi_solutions_real-estate-developers_p0/p1.png` |
| `/vi/industries` | 6 | Same as Solutions index. | `crops/d1440_vi_industries_*.png` |
| `/vi/industries/industrial-real-estate` | 6.5 | Good "challenge → LandCore" rows and exec-question chips. Hero h1 is 4 lines. | `sheets/d1440_vi_industries_industrial-real-estate_p0.png` |
| `/vi/ai-intelligence` | 5 | Invisible hero bullets and secondary CTA. ALL-CAPS h1. 15.9k px long. Dense 7-block mega-section. The governance navy block and the agent directory are good. | `sheets/d1440_vi_ai-intelligence_p0–p3.png`, `crops/z_ai_hero.png` |
| `/vi/ai-intelligence/executive-agent` | 6 | Hero card (READ / SUGGEST / DRAFT) is a nice product-y touch. Secondary CTA invisible. | `sheets/d1440_vi_ai-intelligence_executive-agent_p0.png` |
| `/vi/pricing` | 6 | Clear packages and an honest "no public price". Invisible "Đặt lịch Demo". All-caps final band. Mobile page overflow. Starter/Business/Professional cards misalign (5-card 3+2 grid). | `sheets/d1440_vi_pricing_p0/p1.png`, `crops/z_pricing_hero.png`, `sheets/m390_vi_pricing_m0.png` |
| `/vi/contact`, `/vi/demo` | 6.5 | Solid form, good validation states. Light hero breaks the site pattern. Heavier h1. 22 module checkboxes form a wall. Native selects. | `sheets/d1440_vi_contact_p0.png`, `shots/form_invalid.png` |
| `/vi/resources` | 5.5 | Topic tiles, then article cards with broken covers. The "Câu chuyện khách hàng · 0 bài viết" tile is shown. Invisible secondary hero CTA. | `sheets/d1440_vi_resources_p0.png` |
| `/vi/resources/blog` | 5 | 83 identical navy rectangles with a broken-image glyph. No featured or lead article, no search. 15k px long with no pagination. | `sheets/d1440_vi_resources_blog_p0.png` |
| Article (`ai-trong-doanh-nghiep-bat-dong-san`) | 6.5 | Good reading measure, ToC, FAQ and in-article CTA. Hero image is an app frame. Figures are broken (alt text visible) in the current build. Body text 15px is slightly small for long-form. | `sheets/d1440_vi_resources_blog_ai-…_p0/p1.png` |
| `/vi/platform/security` | 7.5 | Strong: layered hero list, ASVS stats band, honest limitations. Secondary CTA invisible. | `sheets/d1440_vi_platform_security_p0.png` |
| `/vi/compare/landcore-vs-spreadsheets` | 7 | Real comparison table, signals, migration steps. Hero has no visual, and "Bảng giá" CTA is invisible. | `sheets/d1440_vi_compare_landcore-vs-spreadsheets_p0.png` |
| `/vi/about` | 6 | Mission/vision pair is nice. No people, office, photos or timeline: thin for "who is behind this". | `sheets/d1440_vi_about_p0.png` |
| 404 | 8 | On-brand, gold "0", quick links. | `sheets/d1440_vi_khong-ton-tai_p0.png` |

Interaction evidence: `shots/mega_0.png`–`mega_4.png` (mega menus), `shots/sticky_header.png`, `shots/m_header.png`, `shots/m_drawer.png`, `shots/form_invalid.png`, `shots/focus_1.png`, `shots/focus_6.png`, `shots/hover_card.png`.

---

## 2. Top 10 issues hurting the "premium international enterprise" impression

1. **Invisible secondary CTAs and hero bullets on dark heroes (6+ pages).** `PageHero` defaults to `tone="dark"`, but pages pass light-context classes:
   - `variant="outline"` (`text-navy`), on AI, Pricing, Security, Compare, Resources and the agent detail page.
   - `text-ink` bullets on the AI hero.

   The result is navy text on navy. This is the most visible defect on the site (`crops/z_ai_hero.png`, `crops/z_pricing_hero.png`).
2. **No brand imagery at all.** The brand board promises aerial land and master-plan photography with gold parcel overlays, plus a dark product UI. The site has only SVG motifs. When screenshots land, the site will become "a list of app screenshots", which reads as a product catalogue, not a premium brand.
3. **The home hero has no designed visual moment.**
   - The browser frame bleeds off the right edge at 1440. With a placeholder or a light-theme screenshot it reads as a white slab.
   - The phone overlaps at an arbitrary point.
   - The caption "Ảnh chụp thật…" floats under nothing.
   - At 1920 the composition is fine. At 768 the phone covers the screenshot. On mobile the screenshot becomes a thumbnail below the fold.
4. **Monotonous card grids and very long pages.** Home has 9 problem cells → 4 pillar cards → 6 KPI cards → 6 AI cards → 8 industry cards → 7 why cards → 3 article cards. Features index has 19 identical cards. AI page is 15.9k px. There is little scale contrast: no full-bleed visual, no large-number moment, no quote, no split-screen story.
5. **Broken blog and resources visuals.**
   - `ArticleCard` uses module screenshots as covers, and they are missing. `onError` is not attached in time on prerendered HTML, so a broken-image glyph shows in the corner of a navy box.
   - Article inline figures show raw alt text.
   - Even once fixed, 83 cropped app screenshots as covers will look repetitive. Use the editorial OG covers (`public/images/og/*.jpg` already exist).
6. **CTA naming chaos and a double ending.**
   - Demo is labelled "Đăng ký Demo", "Đặt lịch demo" or "Đặt lịch Demo AI".
   - Consultation is labelled "Đăng ký tư vấn", "Trao đổi với chuyên gia", "Nhận tư vấn giải pháp", "Nhận tư vấn" or "Tư vấn".
   - Every page ends with a CtaBand (2 CTAs + callback form), immediately followed by a footer CTA row with the same 2 buttons.
7. **Inconsistent hero and heading styles between owners.**
   - Contact/Demo use a light hero with an extrabold h1.
   - AI uses an ALL-CAPS h1.
   - Pricing uses uppercase package names, an uppercase final band and an uppercase CTA.
   - Features use generic one-word h2s ("Chức năng", "Giá trị", "Giao diện").
   - Solutions and Home use editorial h2s.

   It reads as several sites stitched together.
8. **Inner-page h1s are too big and too long.** `text-display-lg` in a ~45% column gives 4–5 line headings (CRM, Solutions detail, Industrial, Security). Premium SaaS heroes keep h1s at 2–3 lines, with the detail in the lead.
9. **Credibility leaks.**
   - The caption "Ảnh chụp thật từ hệ thống…" sits under placeholders.
   - The "Câu chuyện khách hàng · 0 bài viết" topic tile is visible.
   - Grey empty image wells on the Solutions and Industries index cards look unfinished.
10. **Mobile and accessibility polish.**
    - Pricing page has 725px horizontal overflow on a 390 viewport.
    - 35 targets under 40px on Home.
    - axe flags `color-contrast` (serious) on Home ×3, CRM ×8 and AI ×4, including `text-cloud-300` 40px numerals, 10.5px browser-bar text and `text-accent-700` on dark.
    - After an invalid submit, focus stays on the button instead of moving to the first invalid field.
    - Home runs 130 concurrent decorative animations.

---

## 3. Prioritised fix list

P0 = before any launch or screenshot capture for sales. P1 = needed for the "premium" bar. P2 = polish.

### A. Design system / shared components & Home / Platform (A3)

| Pri | File(s) | Fix |
|---|---|---|
| P0 | `web/src/components/ui.tsx` (`buttonClass`) | Make `outline` context-aware: add `[.on-dark_&]:text-white [.on-dark_&]:ring-white/40 [.on-dark_&]:hover:bg-white/10`, or have `PageHero` children default to `white`. This fixes every invisible secondary CTA at once. Also add `.on-dark .text-ink{color:#fff}`-style guards in `index.css` for `text-ink`, `text-ink-muted` and `text-accent-700` inside `.on-dark`. |
| P0 | `components/Shot.tsx` (placeholder) + `content/{vi,en}/pages.ts` `heroNote` | While a shot is missing, render a **branded dark placeholder** (navy gradient + `LandGrid` + logo mark), not a light grey slab. Hide "Ảnh chụp thật…" captions when the image is missing (`ShotFrame caption` only when the file exists). |
| P0 | `components/Footer.tsx` + `components/CtaBand.tsx` | Remove the footer CTA row when a CtaBand precedes it (prop `hideCta`, or detect via context), or turn the footer row into a slim newsletter/resources link. Standardise labels to two only: **"Đăng ký Demo / Book a demo"** and **"Trao đổi với chuyên gia / Talk to an expert"** (constants in `content/{vi,en}/ui.ts` `cta.*`; all agents must reference them). |
| P0 | `pages/Home.tsx` hero (lines ~40–90) | Re-compose the hero: contain the browser frame within the container at ≥1280 (drop `lg:-mr-24 xl:-mr-40`, or bleed only with a dark-UI screenshot plus a `mask-image` fade). Anchor the phone bottom-left over the frame with a consistent `-bottom-10 -left-10`. Add one **brand visual layer** behind it: an aerial land photo (or a rendered 3D parcel scene) at 30–40% under a navy gradient, with gold parcel lines (`ParcelModules`) drawn on top, as on the brand board. On `<lg`, show the screenshot first at full width with the phone hidden. |
| P1 | `public/images/hero/**`, `public/images/marketing/**` (new) | Commission or licence 4–6 aerial master-plan/land photos. Grade them navy, overlay gold lines, export AVIF/WebP at 1600/2400w. Use them in the Home hero, the Platform hero background, the About page, the CtaBand background and the Industries index. This is the biggest gap against the brand board and ConBase. |
| P1 | `pages/Home.tsx` "Why" section (line 234) | 7 items in `lg:grid-cols-4` with a row-span-2 intro leaves item 7 orphaned. Use `lg:grid-cols-4` with the intro `lg:row-span-3`, or cut to 6 items, or move item 7 into the intro card. |
| P1 | `pages/Home.tsx` (overall) | Cut the 9 problem cells to 6. Turn the BI KPI grid into one large live-looking dashboard screenshot plus a KPI list. Add one full-bleed visual band between the pillars and the showcase. Target ≤ 8,500px at 1440. |
| P1 | `components/PageHero.tsx` | Add a `size="md"` variant that uses `text-display-md`/`clamp(2.25rem,3.2vw,3rem)` and `max-w-[18ch]` on h1, and make it the default when `aside` is present, so h1s stay at 2–3 lines. |
| P1 | `index.css` / `tailwind.config.js` | Contrast: `text-cloud-300` large numerals → `text-cloud-500` minimum (or `text-navy/15` with `aria-hidden`). Browser-bar caption 10.5px → 11.5px `text-white/70`. Remove `uppercase` from h1/h2 globally (lint rule: no `uppercase` on `font-display` ≥ 24px). |
| P1 | `components/motifs.tsx` | Pause decorative SVG animations when off-screen (IntersectionObserver toggling `animation-play-state`). Limit `lc-draw` to the hero. Home currently runs 130 animations. |
| P2 | `components/Reveal.tsx` | Content stays hidden until intersecting. Fast scroll or anchor jumps show blank areas (seen while capturing). Add a 1.2s safety timeout that marks all `hidden` as `shown`, and drop `threshold` to 0. |
| P2 | `components/Header.tsx` | Sticky header over dark heroes is white (good). Add a subtle condensed shadow only after scroll. Tap targets in the mobile bar should be ≥44px. |
| P2 | `pages/Company.tsx` Platform | After the hub diagram, replace the 2×3 wall of 6 equal frames with one large frame plus a 3-thumb strip (`Gallery` with feature layout). About: add team, office, company timeline, and an xFlow legal-entity card with a photo. |

### B. Features pages (A2)

| Pri | File(s) | Fix |
|---|---|---|
| P0 | `pages/Features.tsx` hero | h1 is 5 lines. Shorten the VI `heroTitle` in `content/vi/features.ts` (e.g. "CRM bất động sản bảo vệ dữ liệu khách hàng"), or use PageHero `size="md"`. |
| P1 | `pages/Features.tsx` section heads | Replace generic h2s ("Chức năng", "Giá trị", "Giao diện", "Tình huống sử dụng") with benefit headlines from content (e.g. "Mỗi lead có chủ, có SLA, có dấu vết"), keeping the generic label as the eyebrow. |
| P1 | `pages/Features.tsx` index | 19 identical cards → pillar sections with **one large featured module** (wide card, 2 cols, big screenshot) plus compact text-only rows for the rest. Fix the AI pillar orphan (1 card + promo) with a full-width split card. |
| P1 | `pages/Features.tsx` gallery | When `shots` includes a mobile id, pair the phone frame beside a desktop frame (`grid-cols-[2fr_1fr]`), not alone on its own row. |
| P2 | `pages/Features.tsx` capability boxes | 13px grey bullets inside bordered boxes are dense. Use 15px, `text-ink`, and at most 5 bullets per box, with "Xem thêm" disclosure. |

### C. Solutions / Industries (A4)

| Pri | File(s) | Fix |
|---|---|---|
| P0 | `pages/Solutions.tsx`, `pages/Industries.tsx` index cards | The grey empty image well with an icon in the corner looks broken when a shot is missing. Use a navy `LandGrid` header with a large icon and the product label until real shots exist, or drop the image well on index cards entirely. |
| P1 | same | The index page repeats the same 8 items twice ("Chọn giải pháp phù hợp" then "LandCore cho từng loại hình doanh nghiệp"). Merge into one, or make the second a role × module matrix. |
| P1 | Detail pages | The "Ảnh chụp màn hình hệ thống" 2×2 of equal frames sits right before "Các phân hệ" (9 more cards). Interleave: place each screenshot next to the matching process step (the 9-step navy section is the strongest pattern, so reuse it with images). |
| P2 | Industries detail hero | h1 is 4 lines. Use the PageHero `size="md"` once it exists. |

### D. AI / Pricing / Forms / Tech (A5)

| Pri | File(s) | Fix |
|---|---|---|
| P0 | `pages/Agents.tsx` lines ~167–171 (`AiPage` hero) and `AgentPage` hero (~278–304) | Bullets use `text-ink` with `text-accent-700` icon → change to `text-white/85` and `text-gold-300`. Secondary CTA `variant="outline"` → `variant="white"`. |
| P0 | `pages/Pricing.tsx` lines 50–58 | `variant="outline"` → `variant="white"` on the hero demo CTA. Hero chips `bg-white text-ink` on navy are heavy; use `bg-white/8 text-white ring-white/15`. |
| P0 | `pages/Pricing.tsx` comparison table (line ~120) | The page scrolls horizontally on mobile (scrollWidth 725 @390). Add `min-w-0` to the grid/flex parent and `max-w-full` to the `overflow-x-auto` wrapper. Consider a stacked per-package accordion on `<md`. |
| P0 | `content/vi/agents.ts` line 50 | `title: 'TRÍ TUỆ ĐỨNG SAU…'` → sentence case ("Trí tuệ đứng sau mọi quyết định bất động sản"). Same for EN. |
| P1 | `pages/Pricing.tsx` lines 71–77, 179–182 | Remove `uppercase` and `font-extrabold` on package names, the final h2 and the CTA. Use `font-display font-semibold`. Layout 5 packages as 3 + a 2-wide "Enterprise / On-premise" band, or 5 compact columns at ≥xl, so cards don't misalign. |
| P1 | `pages/Agents.tsx` AI page | 15.9k px. Collapse the 7 capability blocks into tabs (reuse the Home showcase tab pattern) or a sticky left index with one block visible. Keep the "Sơ đồ khái niệm" diagrams; they are good. |
| P1 | `pages/LeadForm.tsx` line 148 + layout | Use the shared `PageHero` (dark) or keep the light layout but `font-semibold` h1 to match. Group the 22 module checkboxes under the 4 pillars with collapsible groups and "Chọn tất cả". Style `<select>` with a custom chevron. On submit error, `focus()` the first `[aria-invalid=true]` field. |
| P1 | `pages/Technology.tsx`, `pages/Compare.tsx` heroes | Secondary CTAs invisible (`outline` on dark) → `white`. Compare hero: add a visual (e.g. a stylised "Excel vs LandCore" split card) to fill the empty right half. |
| P2 | `components/CallbackForm.tsx` | The callback form appears on every page's CtaBand. Keep it on Pricing, Contact and Solutions only; elsewhere it adds noise. |

### E. Resources / Articles (A7, A6)

| Pri | File(s) | Fix |
|---|---|---|
| P0 | `components/cards.tsx` `ArticleCard` (line 89) + `content/articles/index.ts` cover mapping | Use the editorial OG covers (`/images/og/<slug>-vi.jpg` / `-en.jpg`, which exist) as card covers instead of module screenshots. Prerendered `<img>` errors fire before hydration, so `onError` never runs: add `onError` handling via a mount effect that checks `img.complete && img.naturalWidth===0`, or don't render the `<img>` when the asset isn't in the manifest. |
| P0 | `scripts/render-article-figures.mjs`, `render-og.mjs` | Run them before build (the validator reported 426 errors: missing figure and OG images). Make `npm run build` fail loudly or render automatically, so no article ships with raw alt text. |
| P0 | `content/{vi,en}/resources.ts` (customer stories topic) + `pages/Resources.tsx` | Hide topics with 0 articles. "Câu chuyện khách hàng · 0 bài viết" undermines credibility. |
| P1 | `pages/Insights.tsx` blog index | Add a featured lead article (large 2-col card), topic tabs that stay sticky, search, and pagination or "load more" after 12. The current page is 15k px of identical cards. |
| P1 | Article template (`pages/Insights.tsx`) | Body 15px → 17px / 1.75 line-height for long-form VI. Hero image: use the editorial cover, not an app frame. Make the ToC sticky from the first heading (it currently starts mid-article). |
| P2 | `pages/Resources.tsx` hero | Secondary CTA invisible (outline on dark) → `white`. |

---

## 4. Where the missing screenshots hurt most (A1 priority list)

1. Home hero `dashExecutive` + `mobileHome`. Capture `dashExecutive` in a **dark theme** if LandBase supports one; if not, frame the light UI on a navy backdrop with a soft shadow.
2. Home showcase tabs (11 shots, the main product-proof moment).
3. AI page `aiAssistant` with a real conversation (hero + block 01).
4. Platform gallery (6 shots) and the Home pillar cards (4).
5. The 19 feature cards on `/features` and every feature hero.

The article covers should **not** wait for screenshots; switch them to the OG covers (above).

---

## 5. What is already good (keep)

- Information architecture, mega menus (`shots/mega_0.png` has a promo card; `mega_3.png` shows 4 pillar columns), breadcrumbs, feature sub-nav, complete footer.
- Honest status system (Đã có / Một phần / Lộ trình / Ngoài phạm vi) and "what we don't do yet" sections. This is rare and is a real differentiator for enterprise buyers.
- Solutions detail 9-step process, Security layered hero plus the ASVS band, Platform hub diagram, Compare table, 404.
- Accessibility basics: skip link, teal focus ring with offset, logical tab order (`skip → logo → 5 menu triggers → AI → Bảng giá → language → Demo → hero CTAs`), `aria-invalid` and alert summary on forms, `prefers-reduced-motion` respected (0 hidden reveals, 3 animations), language switch keeps `?query` and `#hash` (`Header.tsx` line 62), CLS 0.
