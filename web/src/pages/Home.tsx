import { useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Check, CheckCircle2, Sparkles } from 'lucide-react';
import { featuredArticleKeys, industryKeys, articleKeys } from '../i18n/routes';
import { useLocale } from '../i18n/context';
import { shotFiles, shotSrc, type ShotId } from '../content/shots';
import { ArrowLink, Container, Eyebrow, LinkButton, Section, SectionHead, StatusBadge } from '../components/ui';
import { BrowserFrame, PhoneFrame, ShotFrame, ShotImage, useLightbox, useShotStatus, useShotsAvailable } from '../components/Shot';
import { FeatureIcon, IndustryIcon, PillarIcon } from '../components/icons';
import { ArticleCard, featuresOf } from '../components/cards';
import { CtaBand } from '../components/CtaBand';
import { LandGrid, MasterPlanLines, ParcelModules } from '../components/motifs';
import { AerialScene } from '../components/brandVisuals';
import { MobileShowcase } from '../components/MobileShowcase';
import { stagger, useScrollReveal } from '../components/Reveal';

const has = (id: ShotId) => id in shotFiles;

/** Roving-tabindex keyboard handler for tab lists (←/→ or ↑/↓, Home, End). */
function useTabs(n: number, vertical = false) {
  const [tab, setTab] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const fwd = vertical ? ['ArrowDown', 'ArrowRight'] : ['ArrowRight'];
    const back = vertical ? ['ArrowUp', 'ArrowLeft'] : ['ArrowLeft'];
    const next = fwd.includes(e.key) ? (tab + 1) % n : back.includes(e.key) ? (tab + n - 1) % n : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : -1;
    if (next < 0) return;
    e.preventDefault(); setTab(next); refs.current[next]?.focus();
  };
  return { tab, setTab, refs, onKey };
}

/* ───────── Hero visual: aerial master plan + real dashboard + phone / detail crop ───────── */

/** A real crop of the inventory dashboard (donut "inventory by status"), floated over the hero frame when no phone capture exists. */
function DetailCrop({ id, label }: { id: ShotId; label: string }) {
  // Crop window in the 1600 × 1000 capture: x 1140–1600, y 330–640 (status donut card).
  const W = 1600, cx = 1140, cy = 330, cw = 460, ch = 310;
  return (
    <figure className="w-[210px] overflow-hidden rounded-xl bg-white shadow-shot ring-1 ring-navy/10 xl:w-[236px]">
      <div className="relative w-full overflow-hidden" style={{ aspectRatio: `${cw} / ${ch}` }}>
        <img src={shotSrc(id)} alt="" width={1600} height={1000} loading="eager" decoding="async" className="absolute max-w-none"
          style={{ width: `${(W / cw) * 100}%`, left: `${(-cx / cw) * 100}%`, top: `${(-cy / ch) * 100}%` }} />
      </div>
      <figcaption className="flex items-center gap-2 border-t border-line px-3.5 py-2 text-[12px] font-semibold text-navy">
        <span className="h-1.5 w-1.5 rounded-full bg-teal-600" aria-hidden="true" />{label}
      </figcaption>
    </figure>
  );
}

function HeroVisual() {
  const { c } = useLocale();
  const h = c.pages.home;
  const status = useShotStatus();
  const extras = useShotsAvailable(['mobileHome', 'dashInventory']);
  const phone = has('mobileHome') && extras?.has('mobileHome');
  const crop = !phone && extras?.has('dashInventory');
  return (
    <div className="relative">
      {/* brand layer: tilted aerial master plan with gold parcel light, behind the product */}
      <AerialScene animate className="absolute -bottom-[30%] -left-[35%] -right-[45%] -top-[30%] -z-10 opacity-95" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[70%] w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-teal/15 blur-[100px]" aria-hidden="true" />
      <div className="relative lg:pl-6 xl:pl-10">
        <div className="relative lc-ticks rounded-xl">
          <BrowserFrame dark className="ring-gold/25">
            <ShotImage id="dashExecutive" priority sizes="(min-width: 1280px) 700px, (min-width: 1024px) 55vw, 100vw" status={status} />
          </BrowserFrame>
          {!status.missing && (
            <span className="absolute -top-3 right-4 hidden items-center sm:inline-flex gap-1.5 rounded-full bg-navy-950/90 px-3 py-1 text-[11.5px] font-medium text-white/80 ring-1 ring-white/15 backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-teal" aria-hidden="true" />{h.heroNote}
            </span>
          )}
        </div>
        {phone && (
          <div className="lc-rise absolute -bottom-14 -right-2 hidden w-[150px] sm:block lg:-right-6 xl:-right-10 xl:w-[168px]" style={{ '--rise-delay': '300ms' } as CSSProperties}>
            <PhoneFrame className="!max-w-none !rounded-[1.8rem] !p-[6px]"><ShotImage id="mobileHome" sizes="168px" /></PhoneFrame>
          </div>
        )}
        {crop && (
          <div className="lc-rise absolute -bottom-16 left-0 hidden lg:block" style={{ '--rise-delay': '300ms' } as CSSProperties}>
            <DetailCrop id="dashInventory" label={h.heroOverlay} />
          </div>
        )}
      </div>
    </div>
  );
}

export function Home() {
  const { c, path, locale } = useLocale();
  const h = c.pages.home;
  const features = featuresOf(c);
  useScrollReveal(locale);

  // Showcase: a tab is skipped honestly when its screenshot is not registered.
  const tabs = h.showcase.filter(t => has(t.shot));
  const sc = useTabs(tabs.length);
  const lb = useLightbox(tabs.map(t => t.shot));
  const dashes = h.dashboards.filter(d => has(d.shot));
  const ds = useTabs(dashes.length, true);
  const dlb = useLightbox(dashes.map(d => d.shot));
  const featured = featuredArticleKeys.filter(k => articleKeys.includes(k));
  const titleParts = h.heroTitle.split(h.heroTitleAccent);

  return (
    <>
      {/* ───────── Hero ───────── */}
      <section className="on-dark relative isolate overflow-hidden bg-navy-deep text-white" aria-labelledby="hero-title">
        <LandGrid className="lc-fade-mask pointer-events-none absolute inset-0 -z-20 opacity-70" cell={56} highlights={false} />
        <div className="pointer-events-none absolute inset-y-0 left-0 -z-[5] hidden w-[58%] bg-gradient-to-r from-navy-950 via-navy-950/80 to-transparent lg:block" aria-hidden="true" />
        <Container className="relative pb-14 pt-12 sm:pt-16 lg:pb-16 lg:pt-20">
          <div className="grid items-center gap-16 lg:grid-cols-[minmax(0,0.86fr)_minmax(0,1.14fr)] lg:gap-6">
            <div className="relative">
              <p className="lc-overline text-gold-300" lang="en">{h.overline}</p>
              <h1 id="hero-title" className="mt-6 font-display text-display-xl font-semibold">
                {titleParts.length === 2 ? <>{titleParts[0]}<span className="lc-gold-text">{h.heroTitleAccent}</span>{titleParts[1]}</> : h.heroTitle}
              </h1>
              <p className="mt-7 max-w-xl text-lg leading-relaxed text-white/80 sm:text-[19px]">{h.heroLead}</p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <LinkButton to={path('demo')} variant="primary" size="lg" event="click_demo" arrow>{c.ui.cta.demo}</LinkButton>
                <LinkButton to={path('platform')} variant="white" size="lg" event="click_explore_platform">{c.ui.cta.explore}</LinkButton>
              </div>
              <ul className="mt-9 grid gap-2.5 text-[14.5px] text-white/80">
                {h.heroPoints.map(p => <li key={p} className="flex items-center gap-2.5"><span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-gold/15 text-gold-300 ring-1 ring-inset ring-gold/30"><Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" /></span>{p}</li>)}
              </ul>
            </div>
            <HeroVisual />
          </div>

          <dl className="relative mt-20 grid grid-cols-2 gap-px overflow-hidden rounded-xl bg-white/10 ring-1 ring-white/10 lg:mt-24 lg:grid-cols-4">
            {h.proof.map(p => (
              <div key={p.label} className="flex flex-col bg-navy-950/85 px-5 py-5 backdrop-blur sm:px-7">
                <dt className="order-2 mt-1 text-[13.5px] leading-snug text-white/70">{p.label}</dt>
                <dd className="order-1 font-sora text-[34px] font-semibold tracking-tight text-gold-300 tabular">{p.value}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      {/* ───────── Business challenges: editorial split, numbered rows ───────── */}
      <Section labelledBy="h-challenges">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-20">
          <div data-reveal="" className="lg:sticky lg:top-28 lg:self-start">
            <SectionHead eyebrow={h.challengesEyebrow} title={h.challengesTitle} lead={h.challengesLead} id="h-challenges" className="!mb-8" />
            <div className="on-dark relative isolate hidden h-44 overflow-hidden rounded-xl bg-navy-deep lg:block" aria-hidden="true">
              <LandGrid className="absolute inset-0 -z-10 opacity-80" cell={30} />
              <MasterPlanLines className="absolute inset-0 -z-10 h-full w-full" />
            </div>
          </div>
          <ol className="divide-y divide-line border-y border-line">
            {h.challenges.map((ch, i) => (
              <li key={ch.title} data-reveal="" style={stagger(i % 3)} className="group grid grid-cols-[3.25rem_1fr] gap-x-5 py-7 sm:grid-cols-[4.5rem_1fr]">
                <span className="font-display text-[34px] font-semibold leading-none text-gold-600 tabular transition-colors group-hover:text-gold-700 sm:text-[44px]" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <h3 className="font-display text-[19px] font-semibold leading-snug text-navy">{ch.title}</h3>
                  <p className="mt-2 text-[15.5px] leading-relaxed text-ink-muted">{ch.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      {/* ───────── Unified platform: 4 pillars, screenshot-led ───────── */}
      <Section tone="offwhite" labelledBy="h-pillars" className="relative overflow-hidden">
        <div data-reveal=""><SectionHead eyebrow={h.pillarsEyebrow} title={h.pillarsTitle} lead={h.pillarsLead} id="h-pillars" /></div>
        <div className="grid gap-6 lg:grid-cols-2">
          {h.pillars.map((p, i) => (
            <article key={p.key} data-reveal="" style={stagger(i % 2)} className="lc-card flex flex-col overflow-hidden">
              <div className="flex flex-1 flex-col p-7 sm:p-8">
                <div className="flex items-center gap-4">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-lg bg-navy text-gold-300"><PillarIcon k={p.key} /></span>
                  <div>
                    <p className="font-sora text-[11px] font-semibold tracking-[0.18em] text-gold-700">{String(i + 1).padStart(2, '0')} / 04</p>
                    <h3 className="font-display text-[22px] font-semibold text-navy">{c.ui.pillars[p.key].name}</h3>
                  </div>
                </div>
                <p className="mt-5 text-[15.5px] leading-relaxed text-ink-muted">{p.intro}</p>
                <ul className="mt-6 flex flex-wrap gap-2">
                  {p.features.map(k => (
                    <li key={k}><Link to={path(`feature:${k}`)} className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-offwhite px-3 py-1.5 text-[13px] font-medium text-navy ring-1 ring-inset ring-line transition hover:bg-white hover:ring-gold/60">
                      <FeatureIcon k={k} className="h-3.5 w-3.5" />{features[k]?.name ?? c.ui.featureNames[k]}
                    </Link></li>
                  ))}
                </ul>
              </div>
              {has(p.shot) && (
                <div className="on-dark relative isolate mt-auto overflow-hidden bg-navy-deep px-7 pt-7 sm:px-8">
                  <LandGrid className="absolute inset-0 -z-10 opacity-70" cell={32} highlights={false} />
                  <MasterPlanLines className="absolute inset-0 -z-10 h-full w-full opacity-60" />
                  <div className="relative aspect-[16/6.5] overflow-hidden rounded-t-lg shadow-shot ring-1 ring-white/15">
                    <ShotImage id={p.shot} sizes="(min-width: 1024px) 560px, 100vw" className="object-cover object-left-top" />
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
        <div className="mt-10 flex justify-center" data-reveal=""><LinkButton to={path('features')} variant="navy" arrow>{c.ui.cta.allFeatures}</LinkButton></div>
      </Section>

      {/* ───────── Full-bleed brand moment: aerial master plan + six reasons ───────── */}
      <section className="on-dark relative isolate overflow-hidden bg-navy-950 py-20 text-white sm:py-28" aria-labelledby="h-why">
        <AerialScene animate tilt="left" className="absolute -bottom-[20%] -right-[10%] -top-[20%] left-[25%] -z-10 opacity-90" />
        <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-navy-950 via-navy-950/85 to-navy-950/10" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-gradient-to-t from-navy-950 to-transparent" aria-hidden="true" />
        <Container>
          <div className="max-w-2xl" data-reveal="">
            <Eyebrow light>{h.whyEyebrow}</Eyebrow>
            <h2 id="h-why" className="font-display text-display-md font-semibold">{h.whyTitle}</h2>
            <p className="mt-5 text-lg leading-relaxed text-white/75">{h.whyLead}</p>
            <p className="mt-8 font-sora text-[clamp(1.35rem,1rem+1.4vw,2.1rem)] font-semibold tracking-tight" lang="en">
              Plan. Develop. Operate. <span className="lc-gold-text">With AI.</span>
            </p>
          </div>
          <ol className="mt-14 grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:mt-20 lg:grid-cols-3">
            {h.why.map((w, i) => (
              <li key={w.title} data-reveal="" style={stagger(i % 3)} className="border-t border-white/15 pt-6">
                <span className="font-sora text-[13px] font-semibold text-gold-300 tabular">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="mt-3 font-display text-[19px] font-semibold leading-snug text-white">{w.title}</h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-white/70">{w.text}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* ───────── Business intelligence: real dashboards, vertical tabs ───────── */}
      {dashes.length > 0 && (
        <Section labelledBy="h-bi" className="relative overflow-hidden">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end" data-reveal="">
            <SectionHead eyebrow={h.dashEyebrow} title={h.dashTitle} lead={h.dashLead} id="h-bi" className="!mb-0" />
            <ArrowLink to={path('feature:analytics')} className="shrink-0">{h.biCta}</ArrowLink>
          </div>
          <div className="mt-10 grid gap-8 lg:mt-14 lg:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] lg:gap-10">
            <div role="tablist" aria-orientation="vertical" aria-labelledby="h-bi" className="lc-scroll-x -mx-5 flex gap-2 px-5 lg:mx-0 lg:flex-col lg:gap-1 lg:px-0">
              {dashes.map((d, i) => (
                <button key={d.shot} ref={el => { ds.refs.current[i] = el; }} type="button" role="tab" id={`bi-tab-${i}`} aria-selected={i === ds.tab} aria-controls={`bi-panel-${i}`} tabIndex={i === ds.tab ? 0 : -1}
                  onClick={() => ds.setTab(i)} onKeyDown={ds.onKey}
                  className={`group relative shrink-0 rounded-lg px-4 py-2.5 text-left transition duration-200 lg:py-3.5 lg:pl-5 ${i === ds.tab ? 'bg-navy text-white shadow-card' : 'text-ink-muted ring-1 ring-inset ring-line hover:bg-offwhite hover:text-navy lg:ring-0'}`}>
                  {i === ds.tab && <span className="absolute inset-y-2 left-0 hidden w-[3px] rounded-full bg-gold lg:block" aria-hidden="true" />}
                  <span className="block whitespace-nowrap text-[14px] font-semibold lg:whitespace-normal">{d.title}</span>
                  <span className={`mt-1 hidden text-[13px] leading-snug lg:block ${i === ds.tab ? 'text-white/70' : 'text-ink-soft'}`}>{d.text}</span>
                </button>
              ))}
            </div>
            <div className="relative">
              <div className="pointer-events-none absolute -inset-x-6 -bottom-6 top-10 -z-10 rounded-3xl bg-navy-50" aria-hidden="true">
                <LandGrid tone="light" className="h-full w-full" cell={40} highlights={false} />
              </div>
              {dashes.map((d, i) => (
                <div key={d.shot} id={`bi-panel-${i}`} role="tabpanel" aria-labelledby={`bi-tab-${i}`} hidden={i !== ds.tab}>
                  <ShotFrame id={d.shot} caption onOpen={() => dlb.openAt(i)} sizes="(min-width: 1280px) 940px, 100vw" />
                </div>
              ))}
              {dlb.node}
            </div>
          </div>
          <div className="mt-16 border-t border-line pt-10" data-reveal="">
            <div className="grid gap-8 lg:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] lg:gap-10">
              <div>
                <h3 className="font-display text-[20px] font-semibold text-navy">{h.dashKpiTitle}</h3>
                <p className="mt-3 text-[14px] leading-relaxed text-ink-soft">{h.biNote}</p>
              </div>
              <dl className="grid gap-x-8 gap-y-6 sm:grid-cols-2 xl:grid-cols-3">
                {h.biGroups.map(g => (
                  <div key={g.title}>
                    <dt className="flex items-center gap-2 font-display text-[15.5px] font-semibold text-navy"><span className="h-2 w-2 rounded-full bg-teal-600" aria-hidden="true" />{g.title}</dt>
                    <dd className="mt-2 text-[14px] leading-relaxed text-ink-muted">{g.kpis.join(' · ')}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </Section>
      )}

      {/* ───────── Product showcase (interactive tabs) ───────── */}
      {tabs.length > 0 && (
        <Section tone="navy" labelledBy="h-showcase" size="lg">
          <div data-reveal=""><SectionHead eyebrow={h.showcaseEyebrow} title={h.showcaseTitle} lead={h.showcaseLead} id="h-showcase" light /></div>
          <div role="tablist" aria-labelledby="h-showcase" className="lc-scroll-x -mx-5 flex gap-2 px-5 pb-2 sm:mx-0 sm:flex-wrap sm:px-0" data-testid="home-showcase-tabs">
            {tabs.map((t, i) => (
              <button key={t.label} ref={el => { sc.refs.current[i] = el; }} type="button" role="tab" id={`sc-tab-${i}`} aria-selected={i === sc.tab} aria-controls={`sc-panel-${i}`} tabIndex={i === sc.tab ? 0 : -1}
                onClick={() => sc.setTab(i)} onKeyDown={sc.onKey}
                className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-[13.5px] font-semibold transition duration-200 ${i === sc.tab ? 'bg-gold text-navy shadow-gold' : 'bg-white/[0.06] text-white/80 ring-1 ring-inset ring-white/10 hover:bg-white/10 hover:text-white'}`}>
                {t.label}
              </button>
            ))}
          </div>
          {tabs.map((t, i) => (
            <div key={t.label} id={`sc-panel-${i}`} role="tabpanel" aria-labelledby={`sc-tab-${i}`} hidden={i !== sc.tab} tabIndex={0} className="mt-8 outline-none">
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

      {/* ───────── Industries: split, compact link list ───────── */}
      <Section tone="offwhite" labelledBy="h-industries">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
          <div data-reveal="" className="flex flex-col">
            <SectionHead eyebrow={h.industriesEyebrow} title={h.industriesTitle} lead={h.industriesLead} id="h-industries" className="!mb-8" />
            <ArrowLink to={path('industries')}>{c.ui.nav.allIndustries}</ArrowLink>
            <div className="on-dark relative isolate mt-10 hidden flex-1 overflow-hidden rounded-2xl bg-navy-deep lg:block" aria-hidden="true">
              <LandGrid className="absolute inset-0 -z-10 opacity-60" cell={36} highlights={false} />
              <ParcelModules animate className="absolute left-1/2 top-1/2 w-[105%] max-w-none -translate-x-1/2 -translate-y-1/2" />
            </div>
          </div>
          <ul className="grid gap-px overflow-hidden rounded-2xl bg-line ring-1 ring-line sm:grid-cols-2">
            {industryKeys.map((k, i) => {
              const s = c.industries[k] as { name: string; short: string };
              return (
                <li key={k} data-reveal="" style={stagger(i % 2)}>
                  <Link to={path(`industry:${k}`)} className="group flex h-full gap-4 bg-white p-6 transition-colors hover:bg-offwhite">
                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-navy text-gold-300"><IndustryIcon k={k} className="h-5 w-5" /></span>
                    <span className="flex-1">
                      <span className="flex items-start justify-between gap-3 font-display text-[16.5px] font-semibold leading-snug text-navy">{s.name}<ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-ink-soft transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gold-700" aria-hidden="true" /></span>
                      <span className="mt-1.5 block text-[14px] leading-relaxed text-ink-muted">{s.short}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </Section>

      {/* ───────── AI-first ───────── */}
      <Section tone="navy" labelledBy="h-ai" className="relative">
        <ParcelModules className="pointer-events-none absolute -bottom-40 -left-40 -z-10 hidden w-[620px] opacity-30 lg:block" />
        <div className="grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.4fr)] lg:gap-16">
          <div data-reveal="" className="lg:sticky lg:top-28 lg:self-start">
            <SectionHead eyebrow={h.aiEyebrow} title={h.aiTitle} lead={h.aiLead} id="h-ai" light className="!mb-8" />
            <LinkButton to={path('ai')} variant="primary" arrow>{h.aiCta}</LinkButton>
            <p className="mt-8 max-w-sm text-[13px] leading-relaxed text-white/60">{c.ui.statusLegend}</p>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2">
            {h.aiCapabilities.map((a, i) => (
              <li key={a.title} data-reveal="" style={stagger(i % 2)} className={`lc-card-dark flex flex-col p-6 ${a.status === 'roadmap' ? 'border border-dashed border-white/20 !ring-0' : ''}`}>
                <div className="flex items-start justify-between gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-teal/10 text-teal-300 ring-1 ring-inset ring-teal/25"><Sparkles className="h-[18px] w-[18px]" aria-hidden="true" /></span>
                  <StatusBadge status={a.status} light />
                </div>
                <h3 className="mt-5 font-display text-[18px] font-semibold text-white">{a.title}</h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-white/70">{a.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {/* ───────── LandCore on mobile (appears only when real mobile captures exist) ───────── */}
      <MobileShowcase id="h-mobile" />

      {/* ───────── Early adopters: honest invitation (no fake logos / numbers) ───────── */}
      <Section tone="cloud" labelledBy="h-success" className="relative overflow-hidden">
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
          <div data-reveal="">
            <SectionHead eyebrow={h.successEyebrow} title={h.successTitle} lead={h.successText} id="h-success" className="!mb-8" />
            <div className="flex flex-col gap-3 sm:flex-row">
              <LinkButton to={path('contact')} variant="navy" event="click_consultation" arrow>{c.ui.cta.consult}</LinkButton>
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
