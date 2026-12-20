import { useRef, useState, type KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, CheckCircle2, Sparkles } from 'lucide-react';
import { featuredArticleKeys, industryKeys, articleKeys } from '../i18n/routes';
import { useLocale } from '../i18n/context';
import { shotFiles, type ShotId } from '../content/shots';
import { ArrowLink, Container, Eyebrow, LinkButton, Section, SectionHead, StatusBadge } from '../components/ui';
import { BrowserFrame, PhoneFrame, ShotFrame, ShotImage, useLightbox } from '../components/Shot';
import { FeatureIcon, PillarIcon } from '../components/icons';
import { ArticleCard, IndustryCard, featuresOf } from '../components/cards';
import { CtaBand } from '../components/CtaBand';
import { LandGrid, MasterPlanLines, ParcelBullet, ParcelModules } from '../components/motifs';
import { stagger, useScrollReveal } from '../components/Reveal';

const has = (id: ShotId) => id in shotFiles;

export function Home() {
  const { c, path, locale } = useLocale();
  const h = c.pages.home;
  const features = featuresOf(c);
  useScrollReveal(locale);

  // Showcase: a tab is skipped honestly when its screenshot is not available.
  const tabs = h.showcase.filter(t => has(t.shot));
  const [tab, setTab] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const lb = useLightbox(tabs.map(t => t.shot));
  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const n = tabs.length;
    const next = e.key === 'ArrowRight' ? (tab + 1) % n : e.key === 'ArrowLeft' ? (tab + n - 1) % n : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : -1;
    if (next < 0) return;
    e.preventDefault(); setTab(next); tabRefs.current[next]?.focus();
  };
  const featured = featuredArticleKeys.filter(k => articleKeys.includes(k));
  const titleParts = h.heroTitle.split(h.heroTitleAccent);

  return (
    <>
      {/* ───────── Hero ───────── */}
      <section className="on-dark relative isolate overflow-hidden bg-navy-deep text-white" aria-labelledby="hero-title">
        <LandGrid className="lc-fade-mask pointer-events-none absolute inset-0 -z-10 opacity-90" cell={56} highlights={false} />
        <MasterPlanLines animate className="pointer-events-none absolute -right-[20%] top-[-10%] -z-10 h-[130%] w-[90%] max-w-none opacity-80" />
        <div className="pointer-events-none absolute -left-40 top-1/3 -z-10 h-[420px] w-[420px] rounded-full bg-teal/10 blur-[120px]" aria-hidden="true" />
        <Container className="relative pb-14 pt-14 sm:pt-20 lg:pb-20">
          <div className="grid items-center gap-14 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-10">
            <div>
              <p className="lc-overline text-gold-300" lang={locale === 'vi' ? 'en' : 'vi'}>{h.overline}</p>
              <h1 id="hero-title" className="mt-6 font-display text-display-xl font-semibold">
                {titleParts.length === 2 ? <>{titleParts[0]}<span className="lc-gold-text">{h.heroTitleAccent}</span>{titleParts[1]}</> : h.heroTitle}
              </h1>
              <p className="mt-7 max-w-xl text-lg leading-relaxed text-white/75 sm:text-[19px]">{h.heroLead}</p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <LinkButton to={path('platform')} variant="primary" size="lg" event="click_explore_platform" arrow>{c.ui.cta.explore}</LinkButton>
                <LinkButton to={path('demo')} variant="white" size="lg" event="click_demo">{c.ui.cta.demo}</LinkButton>
              </div>
              <ul className="mt-9 grid gap-2.5 text-[14.5px] text-white/75">
                {h.heroPoints.map(p => <li key={p} className="flex items-center gap-2.5"><span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-gold/15 text-gold-300"><Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" /></span>{p}</li>)}
              </ul>
            </div>

            {/* Visual: parcel/master-plan motif + REAL dashboard screenshot + phone */}
            <div className="relative lg:-mr-24 xl:-mr-40">
              <ParcelModules animate className="pointer-events-none absolute -bottom-28 -right-10 -z-10 hidden w-[520px] opacity-50 lg:block" />
              <div className="relative">
                <BrowserFrame dark className="lc-ticks">
                  <ShotImage id="dashExecutive" priority sizes="(min-width: 1024px) 760px, 100vw" />
                </BrowserFrame>
                {has('mobileHome') && (
                  <div className="absolute -bottom-10 -left-4 hidden w-[150px] animate-lc-float-slow sm:block lg:-left-14 lg:w-[172px]">
                    <PhoneFrame className="!max-w-none !rounded-[1.8rem] !p-[6px]"><ShotImage id="mobileHome" sizes="172px" /></PhoneFrame>
                  </div>
                )}
              </div>
              <p className="mt-14 text-[12.5px] text-white/50 sm:pl-[180px] lg:pl-[150px]">{h.heroNote}</p>
            </div>
          </div>

          <dl className="mt-16 grid grid-cols-2 gap-px overflow-hidden rounded-xl bg-white/10 ring-1 ring-white/10 lg:grid-cols-4">
            {h.proof.map(p => (
              <div key={p.label} className="flex flex-col bg-navy-900/80 px-5 py-5 backdrop-blur sm:px-7">
                <dt className="order-2 mt-1 text-[13.5px] leading-snug text-white/65">{p.label}</dt>
                <dd className="order-1 font-sora text-[32px] font-semibold tracking-tight text-gold-300 tabular">{p.value}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      {/* ───────── Business challenges (9) ───────── */}
      <Section labelledBy="h-challenges">
        <div data-reveal=""><SectionHead eyebrow={h.challengesEyebrow} title={h.challengesTitle} lead={h.challengesLead} id="h-challenges" /></div>
        <ol className="grid gap-px overflow-hidden rounded-xl bg-line ring-1 ring-line sm:grid-cols-2 lg:grid-cols-3">
          {h.challenges.map((ch, i) => (
            <li key={ch.title} data-reveal="" style={stagger(i % 3)} className="group relative bg-white p-7 transition-colors hover:bg-offwhite">
              <span className="font-sora text-[13px] font-semibold text-gold-700 tabular">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="mt-3 font-display text-[18px] font-semibold text-navy">{ch.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-muted">{ch.text}</p>
              <span className="absolute inset-x-7 bottom-0 h-px origin-left scale-x-0 bg-gold transition-transform duration-500 group-hover:scale-x-100" aria-hidden="true" />
            </li>
          ))}
        </ol>
      </Section>

      {/* ───────── Unified platform: 4 pillars ───────── */}
      <Section tone="offwhite" labelledBy="h-pillars" className="relative overflow-hidden">
        <div data-reveal=""><SectionHead eyebrow={h.pillarsEyebrow} title={h.pillarsTitle} lead={h.pillarsLead} id="h-pillars" /></div>
        <div className="grid gap-6 lg:grid-cols-2">
          {h.pillars.map((p, i) => (
            <article key={p.key} data-reveal="" style={stagger(i % 2)} className="lc-card flex flex-col overflow-hidden">
              <div className="flex flex-1 flex-col p-7 sm:p-8">
                <div className="flex items-center gap-4">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-lg bg-navy text-gold-300"><PillarIcon k={p.key} /></span>
                  <div>
                    <p className="font-sora text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-700">{String(i + 1).padStart(2, '0')} / 04</p>
                    <h3 className="font-display text-[22px] font-semibold text-navy">{c.ui.pillars[p.key].name}</h3>
                  </div>
                </div>
                <p className="mt-5 text-[15.5px] leading-relaxed text-ink-muted">{p.intro}</p>
                <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
                  {p.functions.map(f => <li key={f} className="flex gap-2.5 text-[14px] leading-snug text-ink"><ParcelBullet className="mt-0.5 h-4 w-4 shrink-0" />{f}</li>)}
                </ul>
                <ul className="mt-6 flex flex-wrap gap-2">
                  {p.features.map(k => (
                    <li key={k}><Link to={path(`feature:${k}`)} className="inline-flex items-center gap-1.5 rounded-full bg-offwhite px-3 py-1.5 text-[13px] font-medium text-navy ring-1 ring-inset ring-line transition hover:bg-white hover:ring-gold/60">
                      <FeatureIcon k={k} className="h-3.5 w-3.5" />{features[k]?.name ?? c.ui.featureNames[k]}
                    </Link></li>
                  ))}
                </ul>
              </div>
              {has(p.shot) && (
                <div className="relative mt-auto overflow-hidden border-t border-line bg-navy-50 px-7 pt-7 sm:px-8">
                  <div className="lc-grid-light absolute inset-0" aria-hidden="true" />
                  <div className="relative aspect-[16/7] overflow-hidden rounded-t-lg shadow-shot ring-1 ring-navy/10">
                    <ShotImage id={p.shot} sizes="(min-width: 1024px) 560px, 100vw" className="object-cover object-left-top" />
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
        <div className="mt-10 flex justify-center" data-reveal=""><LinkButton to={path('features')} variant="navy" arrow>{c.ui.cta.allFeatures}</LinkButton></div>
      </Section>

      {/* ───────── Product showcase (interactive tabs) ───────── */}
      {tabs.length > 0 && (
        <Section tone="navy" labelledBy="h-showcase" size="lg">
          <div data-reveal=""><SectionHead eyebrow={h.showcaseEyebrow} title={h.showcaseTitle} lead={h.showcaseLead} id="h-showcase" light /></div>
          <div role="tablist" aria-labelledby="h-showcase" className="lc-scroll-x -mx-5 flex gap-2 px-5 pb-2 sm:mx-0 sm:flex-wrap sm:px-0" data-testid="home-showcase-tabs">
            {tabs.map((t, i) => (
              <button key={t.label} ref={el => { tabRefs.current[i] = el; }} type="button" role="tab" id={`sc-tab-${i}`} aria-selected={i === tab} aria-controls={`sc-panel-${i}`} tabIndex={i === tab ? 0 : -1}
                onClick={() => setTab(i)} onKeyDown={onTabKey}
                className={`shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-[13.5px] font-semibold transition duration-200 ${i === tab ? 'bg-gold text-navy shadow-gold' : 'bg-white/[0.06] text-white/75 ring-1 ring-inset ring-white/10 hover:bg-white/10 hover:text-white'}`}>
                {t.label}
              </button>
            ))}
          </div>
          {tabs.map((t, i) => (
            <div key={t.label} id={`sc-panel-${i}`} role="tabpanel" aria-labelledby={`sc-tab-${i}`} hidden={i !== tab} tabIndex={0} className="mt-8 outline-none">
              <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.6fr)]">
                <div className="lg:pt-6">
                  <p className="font-sora text-[12px] font-semibold text-gold-300 tabular">{String(i + 1).padStart(2, '0')} / {String(tabs.length).padStart(2, '0')}</p>
                  <h3 className="mt-3 font-display text-display-sm font-semibold text-white">{t.title}</h3>
                  <p className="mt-4 text-[16px] leading-relaxed text-white/75">{t.text}</p>
                  <ArrowLink to={path(`feature:${t.feature}`)} light className="mt-6">{features[t.feature]?.name ?? c.ui.featureNames[t.feature]}</ArrowLink>
                </div>
                <ShotFrame id={t.shot} dark caption onOpen={() => lb.openAt(i)} sizes="(min-width: 1280px) 820px, 100vw" />
              </div>
            </div>
          ))}
          {lb.node}
        </Section>
      )}

      {/* ───────── Business intelligence (real KPIs only) ───────── */}
      <Section labelledBy="h-bi">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.5fr)]">
          <div data-reveal="" className="lg:sticky lg:top-28 lg:self-start">
            <SectionHead eyebrow={h.biEyebrow} title={h.biTitle} lead={h.biLead} id="h-bi" className="!mb-6" />
            <p className="border-l-2 border-gold pl-4 text-[13.5px] leading-relaxed text-ink-soft">{h.biNote}</p>
            <ArrowLink to={path('feature:analytics')} className="mt-7">{h.biCta}</ArrowLink>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2">
            {h.biGroups.map((g, i) => (
              <li key={g.title} data-reveal="" style={stagger(i)} className="lc-card p-6">
                <p className="flex items-center justify-between">
                  <span className="font-display text-[17px] font-semibold text-navy">{g.title}</span>
                  <span className="h-2 w-2 rounded-full bg-teal" aria-hidden="true" />
                </p>
                <div className="lc-rule mt-3" aria-hidden="true" />
                <ul className="mt-4 grid gap-2.5">
                  {g.kpis.map(k => <li key={k} className="flex gap-2.5 text-[14px] leading-snug text-ink-muted"><span className="mt-[7px] h-1 w-3 shrink-0 rounded-full bg-gold" aria-hidden="true" />{k}</li>)}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {/* ───────── AI-first ───────── */}
      <Section tone="navy" labelledBy="h-ai" className="relative">
        <ParcelModules className="pointer-events-none absolute -right-32 -top-20 -z-10 hidden w-[640px] opacity-40 lg:block" />
        <div data-reveal=""><SectionHead eyebrow={h.aiEyebrow} title={h.aiTitle} lead={h.aiLead} id="h-ai" light /></div>
        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {h.aiCapabilities.map((a, i) => (
            <li key={a.title} data-reveal="" style={stagger(i)} className={`lc-card-dark flex flex-col p-6 ${a.status === 'roadmap' ? 'border border-dashed border-white/15 !ring-0' : ''}`}>
              <div className="flex items-start justify-between gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-teal/10 text-teal-300 ring-1 ring-inset ring-teal/25"><Sparkles className="h-[18px] w-[18px]" aria-hidden="true" /></span>
                <StatusBadge status={a.status} light />
              </div>
              <h3 className="mt-5 font-display text-[18px] font-semibold text-white">{a.title}</h3>
              <p className="mt-2 text-[14.5px] leading-relaxed text-white/70">{a.text}</p>
            </li>
          ))}
        </ul>
        <div className="mt-10 flex flex-col items-start justify-between gap-5 border-t border-white/10 pt-8 sm:flex-row sm:items-center">
          <p className="max-w-2xl text-[13.5px] text-white/55">{c.ui.statusLegend}</p>
          <LinkButton to={path('ai')} variant="primary" arrow>{h.aiCta}</LinkButton>
        </div>
      </Section>

      {/* ───────── Industries (8) ───────── */}
      <Section tone="offwhite" labelledBy="h-industries">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end" data-reveal="">
          <SectionHead eyebrow={h.industriesEyebrow} title={h.industriesTitle} lead={h.industriesLead} id="h-industries" />
          <ArrowLink to={path('industries')} className="mb-10 shrink-0 sm:mb-14">{c.ui.nav.allIndustries}</ArrowLink>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {industryKeys.map((k, i) => <li key={k} data-reveal="" style={stagger(i % 4)}><IndustryCard k={k} index={i} /></li>)}
        </ul>
      </Section>

      {/* ───────── Why LandCore (7) ───────── */}
      <Section labelledBy="h-why">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <li className="on-dark relative isolate flex flex-col justify-between overflow-hidden rounded-xl bg-navy-deep p-7 text-white sm:col-span-2 lg:col-span-1 lg:row-span-2" data-reveal="">
            <MasterPlanLines className="pointer-events-none absolute inset-0 -z-10 h-full w-full opacity-70" />
            <div>
              <Eyebrow light>{h.whyEyebrow}</Eyebrow>
              <h2 id="h-why" className="font-display text-[28px] font-semibold leading-tight">{h.whyTitle}</h2>
            </div>
            <LinkButton to={path('platform')} variant="primary" className="mt-8 self-start" arrow>{c.ui.cta.explore}</LinkButton>
          </li>
          {h.why.map((w, i) => (
            <li key={w.title} data-reveal="" style={stagger(i % 4)} className="lc-card flex flex-col p-6">
              <span className="flex items-center gap-3">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-gold/15 font-sora text-[13px] font-semibold text-gold-800 tabular">{i + 1}</span>
                <span className="h-px flex-1 bg-gradient-to-r from-line to-transparent" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-display text-[17px] font-semibold leading-snug text-navy">{w.title}</h3>
              <p className="mt-2 text-[14px] leading-relaxed text-ink-muted">{w.text}</p>
            </li>
          ))}
        </ul>
      </Section>

      {/* ───────── Customer success: honest early-adopter invitation (no fake logos / numbers) ───────── */}
      <Section tone="cloud" labelledBy="h-success" className="relative overflow-hidden">
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
          <div data-reveal="">
            <SectionHead eyebrow={h.successEyebrow} title={h.successTitle} lead={h.successText} id="h-success" className="!mb-8" />
            <div className="flex flex-col gap-3 sm:flex-row">
              <LinkButton to={path('contact')} variant="navy" event="click_pilot" arrow>{c.ui.cta.pilot}</LinkButton>
              <LinkButton to={path('demo')} variant="outline" event="click_demo">{c.ui.cta.demo}</LinkButton>
            </div>
          </div>
          <div data-reveal="" className="lc-card lc-ticks relative p-7 sm:p-9">
            <ul className="grid gap-4">
              {h.successPoints.map(p => (
                <li key={p} className="flex gap-3.5 text-[15.5px] leading-snug text-ink">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-teal-700" aria-hidden="true" />{p}
                </li>
              ))}
            </ul>
            <p className="mt-7 border-t border-line pt-5 text-[13px] text-ink-soft">{h.successNote}</p>
          </div>
        </div>
      </Section>

      {/* ───────── Featured articles ───────── */}
      {featured.length > 0 && (
        <Section labelledBy="h-articles">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end" data-reveal="">
            <SectionHead eyebrow={h.articlesEyebrow} title={h.articlesTitle} lead={h.articlesLead} id="h-articles" />
            <Link to={path('blog')} className="mb-10 inline-flex shrink-0 items-center gap-1.5 text-[14.5px] font-semibold text-navy hover:text-gold-700 sm:mb-14">{c.ui.cta.allArticles}<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
          </div>
          <ul className="grid gap-6 md:grid-cols-3">{featured.map((k, i) => <li key={k} data-reveal="" style={stagger(i)}><ArticleCard k={k} /></li>)}</ul>
        </Section>
      )}

      <CtaBand title={h.finalTitle} text={h.finalText} />
    </>
  );
}
