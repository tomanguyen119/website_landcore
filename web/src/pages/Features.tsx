import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Info, Sparkles } from 'lucide-react';
import { featureKeys, type FeatureKey, type PageDef } from '../i18n/routes';
import { useLocale } from '../i18n/context';
import { trailFor } from '../seo/head';
import { isMobileShot } from '../content/shots';
import type { FeatureContent, FeaturePillar, FeaturesIndexContent, FeatureStatus } from '../content/types';
import { ArrowLink, Eyebrow, LinkButton, Section, SectionHead, StatusBadge } from '../components/ui';
import { BrowserFrame, Gallery, ShotFrame, ShotImage, useLightbox } from '../components/Shot';
import { PageHero } from '../components/PageHero';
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

function FeatureShotCard({ k }: { k: FeatureKey }) {
  const { ft, path, c } = useFeatureTexts();
  const f = ft.features[k];
  return (
    <Link to={path(`feature:${k}`)} className="lc-card lc-card-hover group flex h-full flex-col overflow-hidden" data-testid={`feature-card-${k}`}>
      <span className="block overflow-hidden border-b border-line bg-offwhite px-4 pt-4">
        <BrowserFrame className="!rounded-b-none !shadow-none transition duration-500 group-hover:-translate-y-0.5">
          <span className="block aspect-[16/9] overflow-hidden">
            <ShotImage id={cardShot(f)} sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw" className="object-cover object-left-top" />
          </span>
        </BrowserFrame>
      </span>
      <span className="flex flex-1 flex-col p-6">
        <span className="flex items-center gap-3">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy text-gold-300"><FeatureIcon k={k} className="h-[18px] w-[18px]" /></span>
          <span className="text-[11.5px] font-semibold uppercase tracking-[0.14em] text-gold-700">{f.product}</span>
        </span>
        <span className="mt-4 font-display text-[19px] font-semibold leading-snug text-navy">{f.name}</span>
        <span className="mt-2 flex-1 text-[14.5px] leading-relaxed text-ink-muted">{f.short}</span>
        <span className="mt-5 inline-flex items-center gap-1.5 text-[14px] font-semibold text-navy group-hover:text-gold-700">
          {c.ui.cta.details}<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </span>
      </span>
    </Link>
  );
}

export function FeaturesIndexPage({ page }: { page: PageDef }) {
  const { ft, locale, path } = useFeatureTexts();
  const ix = ft.featuresIndex;
  const byPillar = (p: FeaturePillar) => featureKeys.filter(k => ft.features[k].pillar === p);
  return (
    <>
      <PageHero trail={trailFor(page, locale)} eyebrow={ix.eyebrow} title={ix.title} lead={ix.lead}>
        <nav aria-label={ix.labels.onThisPage} className="mt-8 flex flex-wrap gap-2.5">
          {ix.pillarOrder.map(p => (
            <a key={p} href={`#pillar-${p}`} className="inline-flex items-center gap-2 rounded-full bg-white/[0.06] px-4 py-2 text-[14px] font-medium text-white/85 ring-1 ring-inset ring-white/15 transition hover:bg-white/10 hover:text-white">
              <PillarIcon k={p} className="h-4 w-4 text-gold-300" />{ix.pillars[p].name}
              <span className="text-white/45">{byPillar(p).length}</span>
            </a>
          ))}
        </nav>
      </PageHero>

      {ix.pillarOrder.map((p, i) => (
        <Section key={p} id={`pillar-${p}`} labelledBy={`h-pillar-${p}`} tone={i % 2 ? 'offwhite' : 'white'}>
          <div className="mb-10 flex flex-col gap-6 sm:mb-12 md:flex-row md:items-end md:justify-between">
            <div className="max-w-3xl">
              <Eyebrow>{ix.labels.pillar} {String(i + 1).padStart(2, '0')} · {byPillar(p).length} {ix.labels.modules}</Eyebrow>
              <h2 id={`h-pillar-${p}`} className="flex items-center gap-3 font-display text-display-md font-semibold text-navy">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-navy text-gold-300"><PillarIcon k={p} className="h-5 w-5" /></span>
                {ix.pillars[p].name}
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-ink-muted">{ix.pillars[p].text}</p>
            </div>
          </div>
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {byPillar(p).map(k => <li key={k}><FeatureShotCard k={k} /></li>)}
            {p === 'ai' && (
              <li>
                <Link to={path('ai')} className="on-dark group relative flex h-full flex-col overflow-hidden rounded-xl bg-navy-deep p-7 text-white ring-1 ring-white/10 transition hover:ring-gold/50" data-testid="feature-card-ai">
                  <span className="lc-grid-dark lc-fade-mask pointer-events-none absolute inset-0" aria-hidden="true" />
                  <span className="relative inline-flex h-11 w-11 items-center justify-center rounded-lg bg-white/[0.06] text-gold-300 ring-1 ring-inset ring-white/10"><Sparkles className="h-5 w-5" aria-hidden="true" /></span>
                  <span className="relative mt-6 font-display text-[22px] font-semibold">{ix.aiCard.title}</span>
                  <span className="relative mt-3 flex-1 text-[15px] leading-relaxed text-white/75">{ix.aiCard.text}</span>
                  <span className="relative mt-6 inline-flex items-center gap-1.5 text-[14px] font-semibold text-gold-300 group-hover:text-gold-200">
                    {ix.aiCard.cta}<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            )}
          </ul>
        </Section>
      ))}
      <CtaBand />
    </>
  );
}

/* ---------------------------------------------------------------- detail ---------------------------------------------------------------- */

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
          <LinkButton to={demoTo} variant="primary" size="lg" event="click_demo" arrow>{L.ctaDemo}</LinkButton>
          <LinkButton to={contactTo} variant="white" size="lg" event="click_consultation">{L.ctaContact}</LinkButton>
        </div>
      </PageHero>

      {/* Sticky in-page navigation */}
      <nav aria-label={L.onThisPage} className="sticky z-40 border-b border-line bg-white/95 backdrop-blur-md" style={{ top: 'var(--lc-header-h, 72px)' }}>
        <div className="mx-auto flex w-full max-w-site items-center gap-6 overflow-x-auto px-5 sm:px-8">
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
          <LinkButton to={contactTo} variant="navy" size="sm" className="ml-auto hidden shrink-0 md:inline-flex" event="click_consultation">{L.ctaContact}</LinkButton>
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
        <SectionHead eyebrow={f.product} title={L.capabilities} id="h-capabilities" />
        <div className="grid gap-6 lg:grid-cols-2">
          {f.groups.map(g => (
            <div key={g.title} className="lc-card p-7">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-display text-[18px] font-semibold text-navy">{g.title}</h3>
                {g.status && <StatusBadge status={g.status} />}
              </div>
              <ul className="mt-5 space-y-3">
                {g.items.map(raw => {
                  const it = itemOf(raw);
                  return (
                    <li key={it.text} className="flex gap-3 text-[15px] leading-relaxed text-ink">
                      <Check className={`mt-1 h-4 w-4 shrink-0 ${it.status === 'roadmap' ? 'text-ink-soft' : 'text-gold-700'}`} aria-hidden="true" />
                      <span className={it.status === 'roadmap' ? 'text-ink-muted' : undefined}>{it.text}{it.status && <> <StatusBadge status={it.status} className="ml-1 align-middle" /></>}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-6 flex items-center gap-2 text-sm text-ink-soft"><Info className="h-4 w-4" aria-hidden="true" />{c.ui.statusLegend}</p>
      </Section>

      {/* Use cases */}
      <Section id="use-cases" labelledBy="h-use-cases">
        <SectionHead eyebrow={f.name} title={L.useCases} id="h-use-cases" />
        <ol className="grid gap-6 md:grid-cols-3">
          {f.useCases.map((u, i) => (
            <li key={u.title} className="lc-card relative overflow-hidden p-7">
              <span className="font-sora text-[40px] font-semibold leading-none text-cloud-300" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="mt-4 font-display text-[18px] font-semibold text-navy">{u.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-muted">{u.text}</p>
            </li>
          ))}
        </ol>
      </Section>

      {/* Real screens */}
      <Section id="screens" labelledBy="h-screens" tone="navy">
        <SectionHead eyebrow={f.product} title={L.screens} lead={L.screensNote} id="h-screens" light />
        <Gallery ids={gallery} dark />
      </Section>

      {/* Value */}
      <Section id="value" labelledBy="h-value">
        <SectionHead eyebrow={f.product} title={L.value} id="h-value" />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {f.value.map(v => (
            <li key={v.title} className="rounded-xl border-t-2 border-gold bg-offwhite p-6 ring-1 ring-inset ring-line">
              <h3 className="font-display text-[17px] font-semibold text-navy">{v.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-muted">{v.text}</p>
            </li>
          ))}
        </ul>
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
            <LinkButton to={demoTo} variant="primary" size="lg" event="click_demo" arrow>{L.ctaDemo}</LinkButton>
            <LinkButton to={contactTo} variant="white" size="lg" event="click_consultation">{L.ctaContact}</LinkButton>
          </div>
        </div>
      </section>
    </>
  );
}
