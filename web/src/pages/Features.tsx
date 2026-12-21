import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, ChevronDown, Info, Sparkles } from 'lucide-react';
import { featureKeys, type FeatureKey, type Locale, type PageDef } from '../i18n/routes';
import { useLocale } from '../i18n/context';
import { trailFor } from '../seo/head';
import { isMobileShot, type ShotId } from '../content/shots';
import type { FeatureContent, FeaturePillar, FeaturesIndexContent, FeatureStatus } from '../content/types';
import { ArrowLink, Eyebrow, LinkButton, Section, SectionHead, StatusBadge } from '../components/ui';
import { BrowserFrame, ShotFrame, ShotImage, useLightbox } from '../components/Shot';
import { PageHero } from '../components/PageHero';
import { PillarMosaic } from '../components/HeroVisuals';
import { CtaBand } from '../components/CtaBand';
import { FeatureCard } from '../components/cards';
import { FeatureIcon, PillarIcon } from '../components/icons';

/**
 * Features ("Tính năng"): index grouped by the four brand pillars + one page per product module (19).
 * Texts: content/<locale>/features.ts (features, featuresIndex). Capabilities and statuses follow LANDCORE-FEATURE-INVENTORY.md.
 */
type FeatureTexts = { features: Record<FeatureKey, FeatureContent>; featuresIndex: FeaturesIndexContent };
function useFeatureTexts() {
  const ctx = useLocale();
  // content(locale).features / .featuresIndex – typed via the A2 interfaces so this works before and after the bundle types include them.
  return { ...ctx, ft: ctx.c as unknown as FeatureTexts };
}

const itemOf = (it: string | { text: string; status: FeatureStatus }) => (typeof it === 'string' ? { text: it, status: undefined } : it);
const cardShot = (f: FeatureContent) => f.shots.find(id => !isMobileShot(id)) ?? f.shots[0];

/* ---------------------------------------------------------------- index ---------------------------------------------------------------- */

/** One real screen per pillar for the index hero mosaic (different from the Home / Solutions / Industries hero screens). */
const pillarShot: Record<FeaturePillar, ShotId> = { land: 'parcels', development: 'transactions', enterprise: 'receivables', ai: 'aiAdmin' };

/** Accent per brand pillar (rules, icon tiles, chips) – colour is never the only carrier of meaning. */
export const pillarAccent: Record<FeaturePillar, { color: string; tile: string; text: string }> = {
  land: { color: '#D4AF6B', tile: 'bg-gold/15 text-gold-700 ring-gold/35', text: 'text-gold-700' },
  development: { color: '#5EC8E5', tile: 'bg-teal/15 text-teal-700 ring-teal/40', text: 'text-teal-700' },
  enterprise: { color: '#6E8BD8', tile: 'bg-navy-50 text-navy-600 ring-navy-300/60', text: 'text-navy-600' },
  ai: { color: '#5EC8E5', tile: 'bg-navy text-teal-300 ring-white/10', text: 'text-teal-700' },
};

/** Featured module of a pillar: wide split card, real screenshot on one side (alternating). */
function FeatureSpotlight({ k, flip }: { k: FeatureKey; flip: boolean }) {
  const { ft, path, c } = useFeatureTexts();
  const f = ft.features[k];
  const a = pillarAccent[f.pillar];
  return (
    <Link to={path(`feature:${k}`)} className="lc-card lc-card-hover group grid overflow-hidden lg:grid-cols-12" data-testid={`feature-card-${k}`}>
      <span className={`relative block overflow-hidden bg-navy-deep p-5 sm:p-8 lg:col-span-7 ${flip ? 'lg:order-2' : ''}`}>
        <span className="lc-grid-dark pointer-events-none absolute inset-0 opacity-80" aria-hidden="true" />
        <span className="absolute inset-x-0 top-0 h-1" style={{ background: a.color }} aria-hidden="true" />
        <BrowserFrame dark className="relative transition duration-500 ease-brand group-hover:-translate-y-1">
          <ShotImage id={cardShot(f)} sizes="(min-width: 1024px) 680px, 100vw" />
        </BrowserFrame>
      </span>
      <span className="flex flex-col justify-center p-7 sm:p-10 lg:col-span-5">
        <span className="flex items-center gap-3">
          <span className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset ${a.tile}`}><FeatureIcon k={k} className="h-5 w-5" /></span>
          <span className={`text-[12px] font-semibold uppercase tracking-[0.14em] ${a.text}`}>{f.product}</span>
        </span>
        <span className="mt-5 font-display text-display-sm font-semibold text-navy">{f.name}</span>
        <span className="mt-3 text-[16px] leading-relaxed text-ink-muted">{f.short}</span>
        <span className="mt-6 space-y-2.5">
          {f.highlights.slice(0, 3).map(h => (
            <span key={h} className="flex gap-2.5 text-[15px] leading-snug text-ink"><Check className={`mt-0.5 h-4 w-4 shrink-0 ${a.text}`} aria-hidden="true" />{h}</span>
          ))}
        </span>
        <span className="mt-7 inline-flex items-center gap-1.5 text-[15px] font-semibold text-navy group-hover:text-gold-700">
          {c.ui.cta.details}<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </span>
      </span>
    </Link>
  );
}

/** Compact module row (text-led; the screenshot lives on the module page). */
function FeatureRow({ k }: { k: FeatureKey }) {
  const { ft, path } = useFeatureTexts();
  const f = ft.features[k];
  const a = pillarAccent[f.pillar];
  return (
    <Link to={path(`feature:${k}`)} className="group flex h-full gap-4 rounded-xl bg-white p-5 ring-1 ring-inset ring-line transition duration-200 ease-brand hover:shadow-card hover:ring-navy/25 sm:p-6" data-testid={`feature-card-${k}`}>
      <span className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset ${a.tile}`}><FeatureIcon k={k} className="h-5 w-5" /></span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-display text-[17px] font-semibold leading-snug text-navy group-hover:text-navy-700">{f.name}</span>
        </span>
        <span className="mt-0.5 block text-[12px] font-semibold uppercase tracking-[0.12em] text-ink-soft">{f.product}</span>
        <span className="mt-2 block text-[14.5px] leading-relaxed text-ink-muted">{f.short}</span>
      </span>
      <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-gold-700 opacity-60 transition group-hover:translate-x-0.5 group-hover:opacity-100" aria-hidden="true" />
    </Link>
  );
}

export function FeaturesIndexPage({ page }: { page: PageDef }) {
  const { ft, locale, path } = useFeatureTexts();
  const ix = ft.featuresIndex;
  const byPillar = (p: FeaturePillar) => featureKeys.filter(k => ft.features[k].pillar === p);
  return (
    <>
      <PageHero trail={trailFor(page, locale)} eyebrow={ix.eyebrow} title={ix.title} lead={ix.lead}
        aside={<PillarMosaic items={ix.pillarOrder.map(p => ({ key: p, shot: pillarShot[p], label: ix.pillars[p].name, color: pillarAccent[p].color, href: `#pillar-${p}` }))} />}>
        <nav aria-label={ix.labels.onThisPage} className="mt-8 grid grid-cols-2 gap-2.5 lg:flex lg:flex-wrap">
          {ix.pillarOrder.map(p => (
            <a key={p} href={`#pillar-${p}`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white/[0.06] px-3.5 py-2 text-[13px] font-medium sm:gap-2.5 sm:px-4 sm:text-[14px] text-white/85 ring-1 ring-inset ring-white/15 transition hover:bg-white/10 hover:text-white">
              <span className="h-2 w-2 rounded-full" style={{ background: pillarAccent[p].color }} aria-hidden="true" />
              {ix.pillars[p].name}
              <span className="ml-auto text-white/50 lg:ml-0">{byPillar(p).length}</span>
            </a>
          ))}
        </nav>
      </PageHero>

      {ix.pillarOrder.map((p, i) => {
        const keys = byPillar(p);
        const [lead, ...rest] = keys;
        return (
          <Section key={p} id={`pillar-${p}`} labelledBy={`h-pillar-${p}`} tone={i % 2 ? 'offwhite' : 'white'}>
            <div className="mb-10 sm:mb-12">
              <div className="max-w-3xl">
                <p className={`lc-overline mb-4 ${pillarAccent[p].text}`}>{ix.labels.pillar} {String(i + 1).padStart(2, '0')} · {keys.length} {ix.labels.modules}</p>
                <h2 id={`h-pillar-${p}`} className="flex items-center gap-3.5 font-display text-display-md font-semibold text-navy">
                  <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-navy text-white shadow-sm">
                    <PillarIcon k={p} className="h-6 w-6" />
                  </span>
                  {ix.pillars[p].name}
                </h2>
                <p className="mt-4 text-lg leading-relaxed text-ink-muted">{ix.pillars[p].text}</p>
              </div>
            </div>
            {lead && <FeatureSpotlight k={lead} flip={i % 2 === 1} />}
            {rest.length > 0 && <ul className="mt-6 grid gap-4 md:grid-cols-2">{rest.map((k, j) => <li key={k} className={rest.length % 2 && j === rest.length - 1 ? 'md:col-span-2' : undefined}><FeatureRow k={k} /></li>)}</ul>}
            {p === 'ai' && (
              <Link to={path('ai')} className="on-dark group relative mt-6 flex flex-col gap-6 overflow-hidden rounded-xl bg-navy-deep p-7 text-white ring-1 ring-white/10 transition hover:ring-gold/50 sm:p-10 md:flex-row md:items-center" data-testid="feature-card-ai">
                <span className="lc-grid-dark lc-fade-mask pointer-events-none absolute inset-0" aria-hidden="true" />
                <span className="relative inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white/[0.06] text-gold-300 ring-1 ring-inset ring-white/10"><Sparkles className="h-6 w-6" aria-hidden="true" /></span>
                <span className="relative flex-1">
                  <span className="block font-display text-[24px] font-semibold">{ix.aiCard.title}</span>
                  <span className="mt-2 block max-w-3xl text-[15.5px] leading-relaxed text-white/75">{ix.aiCard.text}</span>
                </span>
                <span className="relative inline-flex shrink-0 items-center gap-1.5 text-[15px] font-semibold text-gold-300 group-hover:text-gold-200">
                  {ix.aiCard.cta}<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </Link>
            )}
          </Section>
        );
      })}
      <CtaBand />
    </>
  );
}

/* ---------------------------------------------------------------- detail ---------------------------------------------------------------- */

/** Benefit-led section headlines (the generic label – "Chức năng", "Giá trị"… – stays as the eyebrow). */
const HEADS: Record<Locale, { capabilities: string; useCases: string; screens: string; value: string; more: string; less: string }> = {
  vi: {
    capabilities: 'Năng lực của {product}, kèm trạng thái rõ ràng', useCases: '{name} trong công việc hằng ngày',
    screens: 'Giao diện thật của {product}', value: 'Điều {product} thay đổi cho doanh nghiệp', more: 'Xem thêm {n} mục', less: 'Thu gọn',
  },
  en: {
    capabilities: 'What {product} does – with honest status labels', useCases: '{name} in day-to-day work',
    screens: '{product}, as it really looks', value: 'What {product} changes for the business', more: 'Show {n} more', less: 'Show less',
  },
};
const fill = (t: string, f: FeatureContent) => t.replace('{product}', f.product).replace('{name}', f.name);

/** Screenshot-led gallery: the first desktop screen large (paired with a phone capture when there is one), the rest in a 2-up grid. */
function FeatureGallery({ ids }: { ids: ShotId[] }) {
  const { openAt, node } = useLightbox(ids);
  const desk = ids.filter(id => !isMobileShot(id));
  const phone = ids.find(id => isMobileShot(id));
  const [first, ...rest] = desk;
  const at = (id: ShotId) => () => openAt(ids.indexOf(id));
  return (
    <>
      {first && (
        <div className={phone ? 'grid items-center gap-8 lg:grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)]' : 'mx-auto max-w-5xl'}>
          <ShotFrame id={first} caption dark onOpen={at(first)} sizes="(min-width: 1024px) 860px, 100vw" />
          {phone && <ShotFrame id={phone} caption dark onOpen={at(phone)} className="mx-auto w-full max-w-[280px]" />}
        </div>
      )}
      {!first && phone && <ShotFrame id={phone} caption dark onOpen={at(phone)} className="mx-auto w-full max-w-[280px]" />}
      {rest.length > 0 && (
        <div className={`mt-10 grid gap-8 md:grid-cols-2 ${rest.length % 3 === 0 ? 'lg:grid-cols-3' : ''}`}>
          {rest.map(id => <ShotFrame key={id} id={id} caption dark onOpen={at(id)} sizes="(min-width: 768px) 600px, 100vw" />)}
        </div>
      )}
      {node}
    </>
  );
}

/** Capability group card: at most 5 items visible, the rest behind a native disclosure (still in the HTML). */
function CapabilityGroup({ g, more }: { g: FeatureContent['groups'][number]; more: string }) {
  const items = g.items.map(itemOf);
  const head = items.slice(0, 5);
  const tail = items.slice(5);
  const li = (it: ReturnType<typeof itemOf>) => (
    <li key={it.text} className="flex gap-3 text-[15.5px] leading-relaxed text-ink">
      <Check className={`mt-1 h-4 w-4 shrink-0 ${it.status === 'roadmap' ? 'text-ink-soft' : 'text-gold-700'}`} aria-hidden="true" />
      <span className={it.status === 'roadmap' ? 'text-ink-muted' : undefined}>{it.text}{it.status && <> <StatusBadge status={it.status} className="ml-1 align-middle" /></>}</span>
    </li>
  );
  return (
    <div className="lc-card flex flex-col p-6 sm:p-7">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-display text-[19px] font-semibold leading-snug text-navy">{g.title}</h3>
        {g.status && <StatusBadge status={g.status} />}
      </div>
      <ul className="mt-5 space-y-3">{head.map(li)}</ul>
      {tail.length > 0 && (
        <details className="group mt-3 [&_summary::-webkit-details-marker]:hidden">
          <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 rounded-md py-1 text-[14px] font-semibold text-navy hover:text-gold-700">
            <ChevronDown className="h-4 w-4 transition group-open:rotate-180" aria-hidden="true" />{more.replace('{n}', String(tail.length))}
          </summary>
          <ul className="mt-3 space-y-3">{tail.map(li)}</ul>
        </details>
      )}
    </div>
  );
}


const anchors = ['overview', 'capabilities', 'use-cases', 'screens', 'value', 'faq'] as const;
type Anchor = (typeof anchors)[number];

/** Highlights the anchor of the section currently in view (client only; SSR renders the first one active). */
function useActiveAnchor(ids: readonly string[]) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(entries => {
      const hit = entries.filter(e => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (hit) setActive(hit.target.id);
    }, { rootMargin: '-40% 0px -55% 0px' });
    ids.forEach(id => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [ids]);
  return active;
}

export function FeaturePage({ page }: { page: PageDef }) {
  const { ft, c, locale, path } = useFeatureTexts();
  const f = ft.features[page.param as FeatureKey];
  const ix = ft.featuresIndex;
  const L = ix.labels;
  const hero = useLightbox([f.shots[0]]);
  const gallery = f.shots.length > 1 ? f.shots.slice(1) : f.shots;
  const shown: Anchor[] = anchors.filter(a => a !== 'faq' || f.faq.length > 0);
  const active = useActiveAnchor(shown);
  const hd = HEADS[locale];
  const label: Record<Anchor, string> = { overview: L.overview, capabilities: L.capabilities, 'use-cases': L.useCases, screens: L.screens, value: L.value, faq: L.faq };
  const contactTo = `${path('contact')}?module=${f.key}`;
  const demoTo = `${path('demo')}?module=${f.key}`;

  return (
    <>
      <PageHero trail={trailFor(page, locale)} eyebrow={f.eyebrow} title={f.heroTitle} lead={f.heroLead}
        aside={<><ShotFrame id={f.shots[0]} priority dark onOpen={() => hero.openAt(0)} sizes="(min-width: 1024px) 680px, 100vw" />{hero.node}</>}>
        <ul className="mt-7 space-y-3">
          {f.highlights.map(h => (
            <li key={h} className="flex gap-3 text-[15.5px] leading-snug text-white/90">
              <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gold/15 ring-1 ring-gold/40"><Check className="h-3.5 w-3.5 text-gold-300" aria-hidden="true" /></span>{h}
            </li>
          ))}
        </ul>
        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
          <LinkButton to={demoTo} variant="primary" size="lg" event="click_demo" arrow>{c.ui.cta.demo}</LinkButton>
          <LinkButton to={contactTo} variant="white" size="lg" event="click_consultation">{c.ui.cta.consult}</LinkButton>
        </div>
      </PageHero>

      {/* Sticky in-page navigation */}
      <nav aria-label={L.onThisPage} className="sticky z-40 border-b border-line bg-white/95 backdrop-blur-md" style={{ top: 'var(--lc-header-h, 72px)' }}>
        <div className="relative mx-auto flex w-full max-w-site items-center gap-6 overflow-x-auto px-5 sm:px-8">
          <span className="hidden shrink-0 py-3.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-ink-soft lg:inline">{f.product}</span>
          <ul className="flex gap-1">
            {shown.map(a => (
              <li key={a}>
                <a href={`#${a}`} aria-current={active === a ? 'true' : undefined}
                  className={`relative inline-flex whitespace-nowrap px-3 py-3.5 text-[14px] font-medium transition-colors ${active === a ? 'text-navy' : 'text-ink-muted hover:text-navy'}`}>
                  {label[a]}
                  {active === a && <span className="absolute inset-x-3 bottom-0 h-[2px] rounded-full bg-gold" aria-hidden="true" />}
                </a>
              </li>
            ))}
          </ul>
          <LinkButton to={contactTo} variant="navy" size="sm" className="ml-auto hidden shrink-0 md:inline-flex" event="click_consultation">{c.ui.cta.consult}</LinkButton>
        </div>
      </nav>

      {/* Overview + workflow */}
      <Section id="overview" labelledBy="h-overview">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
          <div>
            <Eyebrow>{L.overview}</Eyebrow>
            <h2 id="h-overview" className="font-display text-display-md font-semibold text-navy">{f.name}</h2>
            {f.overview.map(t => <p key={t} className="mt-5 text-[17px] leading-relaxed text-ink-muted">{t}</p>)}
            <p className="mt-7 inline-flex items-center gap-2 rounded-full bg-offwhite px-3.5 py-1.5 text-[13px] font-medium text-ink-muted ring-1 ring-inset ring-line">
              <PillarIcon k={f.pillar} className="h-4 w-4 text-gold-700" />{L.pillar}: {ix.pillars[f.pillar].name}
            </p>
          </div>
          <div className="rounded-xl bg-offwhite p-7 ring-1 ring-line">
            <p className="lc-overline text-gold-700">{L.flow}</p>
            <h3 className="mt-2 font-display text-[20px] font-semibold text-navy">{f.flowTitle}</h3>
            <ol className="mt-6 space-y-0">
              {f.flow.map((step, i) => (
                <li key={step} className="relative flex gap-4 pb-5 last:pb-0">
                  {i < f.flow.length - 1 && <span className="absolute left-[15px] top-8 h-[calc(100%-20px)] w-px bg-line-strong" aria-hidden="true" />}
                  <span className="relative inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy font-sora text-[13px] font-semibold text-gold-300">{i + 1}</span>
                  <span className="pt-1 text-[15px] font-medium leading-snug text-ink">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Section>

      {/* Capabilities with statuses */}
      <Section id="capabilities" labelledBy="h-capabilities" tone="offwhite">
        <SectionHead eyebrow={L.capabilities} title={fill(hd.capabilities, f)} id="h-capabilities" />
        <div className="grid gap-6 lg:grid-cols-2">
          {f.groups.map(g => <CapabilityGroup key={g.title} g={g} more={hd.more} />)}
        </div>
        <p className="mt-6 flex items-center gap-2 text-sm text-ink-soft"><Info className="h-4 w-4" aria-hidden="true" />{c.ui.statusLegend}</p>
      </Section>

      {/* Use cases */}
      <Section id="use-cases" labelledBy="h-use-cases">
        <SectionHead eyebrow={L.useCases} title={fill(hd.useCases, f)} id="h-use-cases" />
        <ol className="grid gap-6 md:grid-cols-3">
          {f.useCases.map((u, i) => (
            <li key={u.title} className="relative overflow-hidden rounded-xl bg-offwhite p-7 ring-1 ring-inset ring-line">
              <span className="absolute inset-x-0 top-0 h-1" style={{ background: pillarAccent[f.pillar].color }} aria-hidden="true" />
              <span className="inline-flex h-9 min-w-9 items-center justify-center rounded-full bg-navy px-2 font-sora text-[13px] font-semibold tabular text-gold-300" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="mt-5 font-display text-[18px] font-semibold text-navy">{u.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-muted">{u.text}</p>
            </li>
          ))}
        </ol>
      </Section>

      {/* Real screens */}
      <Section id="screens" labelledBy="h-screens" tone="navy">
        <SectionHead eyebrow={L.screens} title={fill(hd.screens, f)} lead={L.screensNote} id="h-screens" light />
        <FeatureGallery ids={gallery} />
      </Section>

      {/* Value */}
      <Section id="value" labelledBy="h-value">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.4fr)] lg:gap-16">
          <div className="lg:sticky lg:top-[calc(var(--lc-header-h,72px)+80px)] lg:self-start">
            <Eyebrow>{L.value}</Eyebrow>
            <h2 id="h-value" className="font-display text-display-md font-semibold text-navy">{fill(hd.value, f)}</h2>
            <p className="mt-5 text-[17px] leading-relaxed text-ink-muted">{f.heroLead}</p>
          </div>
          <ul className="grid gap-5 sm:grid-cols-2">
            {f.value.map((v, i) => (
              <li key={v.title} className="rounded-xl bg-offwhite p-6 ring-1 ring-inset ring-line">
                <span className="font-sora text-[13px] font-semibold tabular text-gold-700" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="mt-2 font-display text-[18px] font-semibold text-navy">{v.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-ink-muted">{v.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {/* Scope notes + FAQ */}
      <Section id="faq" labelledBy="h-faq" tone="offwhite">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <h2 id="h-scope" className="font-display text-[26px] font-semibold text-navy">{L.scope}</h2>
            <ul className="mt-6 space-y-3">
              {f.notes.map(n => (
                <li key={n} className="flex gap-3 rounded-xl bg-caution-50 p-4 text-[15px] leading-relaxed text-ink ring-1 ring-inset ring-caution-600/25">
                  <Info className="mt-0.5 h-5 w-5 shrink-0 text-caution-600" aria-hidden="true" />{n}
                </li>
              ))}
            </ul>
          </div>
          {f.faq.length > 0 && (
            <div>
              <h2 id="h-faq" className="font-display text-[26px] font-semibold text-navy">{L.faq}</h2>
              <div className="mt-6 divide-y divide-line rounded-xl bg-white ring-1 ring-line">
                {f.faq.map(q => (
                  <details key={q.q} className="group p-5">
                    <summary className="flex cursor-pointer list-none items-start justify-between gap-4 font-semibold text-navy marker:hidden">
                      {q.q}<span className="mt-0.5 text-gold-700 transition-transform group-open:rotate-45" aria-hidden="true">+</span>
                    </summary>
                    <p className="mt-3 text-[15px] leading-relaxed text-ink-muted">{q.a}</p>
                  </details>
                ))}
              </div>
            </div>
          )}
        </div>
      </Section>

      {/* Related modules */}
      <Section labelledBy="h-related">
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <h2 id="h-related" className="font-display text-display-md font-semibold text-navy">{L.related}</h2>
          <ArrowLink to={path('features')}>{L.viewAll}</ArrowLink>
        </div>
        <ul className="grid gap-6 md:grid-cols-3">{f.related.map(k => <li key={k}><FeatureCard k={k} /></li>)}</ul>
      </Section>

      {/* Module CTA (carries ?module=<key> to the contact / demo forms) */}
      <section className="on-dark relative isolate overflow-hidden bg-navy-deep py-16 text-white sm:py-20" aria-labelledby="h-feature-cta" data-testid="feature-cta">
        <div className="lc-grid-dark lc-fade-mask pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
        <div className="mx-auto flex w-full max-w-site flex-col gap-8 px-5 sm:px-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <Eyebrow light>{f.product}</Eyebrow>
            <h2 id="h-feature-cta" className="font-display text-display-md font-semibold">{L.ctaTitle}</h2>
            <p className="mt-4 text-lg leading-relaxed text-white/75">{L.ctaText}</p>
          </div>
          <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
            <LinkButton to={demoTo} variant="primary" size="lg" event="click_demo" arrow>{c.ui.cta.demo}</LinkButton>
            <LinkButton to={contactTo} variant="white" size="lg" event="click_consultation">{c.ui.cta.consult}</LinkButton>
          </div>
        </div>
      </section>
    </>
  );
}
