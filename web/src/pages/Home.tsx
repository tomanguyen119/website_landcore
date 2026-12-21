import { useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Check, CheckCircle2, ChevronDown, MoveHorizontal, Sparkles } from 'lucide-react';
import { featuredArticleKeys, industryKeys, articleKeys } from '../i18n/routes';
import { useLocale } from '../i18n/context';
import { shotFiles, shotSrc, type ShotId } from '../content/shots';
import { ArrowLink, Container, Eyebrow, LinkButton, Section, SectionHead, StatusBadge } from '../components/ui';
import { BrowserFrame, PhoneFrame, ShotFrame, ShotImage, useLightbox, useShotStatus, useShotsAvailable } from '../components/Shot';
import { FeatureIcon, IndustryIcon, PillarIcon } from '../components/icons';
import { ArticleCard, featuresOf } from '../components/cards';
import { CtaBand } from '../components/CtaBand';
import { CatalogLink } from '../components/CatalogLink';
import { LandGrid, ParcelModules } from '../components/motifs';
import { AerialScene } from '../components/brandVisuals';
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

/** Mobile: horizontal snap carousel (one card + a peek of the next); sm+: a normal grid. */
const snapRow = (cols: string) => `lc-scroll-x -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 px-5 pb-1 sm:mx-0 sm:grid sm:snap-none sm:overflow-visible sm:px-0 sm:pb-0 ${cols}`;
const snapItem = 'w-[84%] shrink-0 snap-start sm:w-auto';

function SwipeHint({ light = false }: { light?: boolean }) {
  const { c } = useLocale();
  return (
    <p className={`mt-3 flex items-center gap-1.5 text-[12.5px] font-medium sm:hidden ${light ? 'text-white/55' : 'text-ink-soft'}`} aria-hidden="true">
      <MoveHorizontal className="h-3.5 w-3.5" />{c.pages.home.swipeHint}
    </p>
  );
}

/* ───────── Product viewer: one frame, two groups (executive dashboards | business screens) ───────── */

type ViewerItem = { key: string; label: string; title: string; text: string; shot: ShotId; link?: { to: string; label: string } };

function ProductViewer() {
  const { c, path } = useLocale();
  const h = c.pages.home;
  const features = featuresOf(c);
  const groups: ViewerItem[][] = [
    h.dashboards.filter(d => has(d.shot)).map(d => ({ key: d.shot, label: d.label, title: d.title, text: d.text, shot: d.shot })),
    h.showcase.filter(t => has(t.shot)).map(t => ({ key: t.shot, label: t.label, title: t.title, text: t.text, shot: t.shot,
      link: { to: path(`feature:${t.feature}`), label: features[t.feature]?.name ?? c.ui.featureNames[t.feature] } })),
  ];
  const [g, setG] = useState(0);
  const items = groups[g];
  const it = useTabs(items.length, true);
  const gt = useTabs(2);
  const lb = useLightbox(items.map(x => x.shot));
  const pick = (i: number) => { setG(i); gt.setTab(i); it.setTab(0); };
  if (!groups[0].length && !groups[1].length) return null;
  const active = items[it.tab] ?? items[0];
  return (
    <Section labelledBy="h-bi" className="relative overflow-hidden">
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end" data-reveal="">
        <SectionHead eyebrow={h.showcaseEyebrow} title={h.dashTitle} lead={h.dashLead} id="h-bi" className="!mb-0" />
        <ArrowLink to={path('feature:analytics')} className="shrink-0">{h.biCta}</ArrowLink>
      </div>

      {/* group switcher (tabs of tabs): roving focus, both groups stay in the DOM */}
      <div role="tablist" aria-label={h.dashTitle} className="mt-9 grid w-full grid-cols-2 gap-1 rounded-xl bg-offwhite p-1 ring-1 ring-inset ring-line sm:inline-flex sm:w-auto">
        {groups.map((gr, i) => (
          <button key={i} ref={el => { gt.refs.current[i] = el; }} type="button" role="tab" id={`vw-g-${i}`} aria-selected={i === g} aria-controls={`vw-gp-${i}`} tabIndex={i === g ? 0 : -1}
            onClick={() => pick(i)} onKeyDown={e => { gt.onKey(e); const n = e.key === 'ArrowRight' || e.key === 'ArrowLeft' ? 1 - g : e.key === 'Home' ? 0 : e.key === 'End' ? 1 : -1; if (n >= 0) pick(n); }}
            className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg px-2.5 py-1.5 text-center text-[13px] leading-tight sm:whitespace-nowrap sm:px-5 sm:text-[14px] font-semibold transition sm:px-5 sm:text-[14px] ${i === g ? 'bg-navy text-white shadow-card' : 'text-ink-muted hover:text-navy'}`}>
            {h.viewerGroups[i]}<span className={`tabular text-[12px] ${i === g ? 'text-gold-300' : 'text-ink-soft'}`}>{gr.length}</span>
          </button>
        ))}
      </div>

      {groups.map((gr, gi) => (
        <div key={gi} id={`vw-gp-${gi}`} role="tabpanel" aria-labelledby={`vw-g-${gi}`} hidden={gi !== g} className="mt-6 lg:mt-8">
          {gi === g ? (
            <div className="grid gap-6 lg:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] lg:gap-10">
              <div className="min-w-0">
                <div role="tablist" aria-orientation="vertical" aria-label={h.viewerGroups[gi]} className="lc-scroll-x -mx-5 flex gap-2 px-5 lg:mx-0 lg:flex-col lg:gap-0.5 lg:px-0">
                  {gr.map((d, i) => (
                    <button key={d.key} ref={el => { it.refs.current[i] = el; }} type="button" role="tab" id={`vw-t-${gi}-${i}`} aria-selected={i === it.tab} aria-controls={`vw-p-${gi}-${i}`} tabIndex={i === it.tab ? 0 : -1}
                      onClick={() => it.setTab(i)} onKeyDown={it.onKey}
                      className={`relative shrink-0 rounded-lg px-4 py-2 text-left text-[14px] font-semibold transition duration-200 lg:py-2.5 lg:pl-5 ${i === it.tab ? 'bg-navy text-white shadow-card' : 'text-ink-muted ring-1 ring-inset ring-line hover:bg-offwhite hover:text-navy lg:ring-0'}`}>
                      {i === it.tab && <span className="absolute inset-y-2 left-0 hidden w-[3px] rounded-full bg-gold lg:block" aria-hidden="true" />}
                      <span className="block whitespace-nowrap lg:whitespace-normal">{gi === 0 ? d.title : d.label}</span>
                    </button>
                  ))}
                </div>
                {/* every description is in the DOM (SEO); only the active one is shown */}
                {gr.map((d, i) => (
                  <div key={d.key} hidden={i !== it.tab} className="mt-5 hidden border-l-2 border-gold pl-4 lg:mt-6 lg:block [&[hidden]]:!hidden">
                    <h3 className="font-display text-[17px] font-semibold leading-snug text-navy">{d.title}</h3>
                    <p className="mt-2 text-[14px] leading-relaxed text-ink-muted">{d.text}</p>
                    {d.link && <ArrowLink to={d.link.to} className="mt-3 !text-[13.5px]">{d.link.label}</ArrowLink>}
                  </div>
                ))}
              </div>
              <div className="relative min-w-0">
                <div className="pointer-events-none absolute -inset-x-6 -bottom-6 top-10 -z-10 hidden rounded-3xl bg-navy-50 sm:block" aria-hidden="true">
                  <LandGrid tone="light" className="h-full w-full" cell={40} highlights={false} />
                </div>
                {gr.map((d, i) => (
                  <div key={d.key} id={`vw-p-${gi}-${i}`} role="tabpanel" aria-labelledby={`vw-t-${gi}-${i}`} hidden={i !== it.tab}>
                    <ShotFrame id={d.shot} caption onOpen={() => lb.openAt(i)} sizes="(min-width: 1280px) 900px, 100vw" />
                  </div>
                ))}
                {/* mobile: the active description under the frame */}
                <div className="mt-4 lg:hidden">
                  <p className="font-display text-[16.5px] font-semibold text-navy">{active.title}</p>
                  <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink-muted">{active.text}</p>
                  {active.link && <ArrowLink to={active.link.to} className="mt-2.5 !text-[13.5px]">{active.link.label}</ArrowLink>}
                </div>
              </div>
            </div>
          ) : (
            // inactive group: titles + texts kept as crawlable text (no images loaded)
            <ul>{gr.map(d => <li key={d.key}><h3>{d.title}</h3><p>{d.text}</p>{d.link && <Link to={d.link.to}>{d.link.label}</Link>}</li>)}</ul>
          )}
        </div>
      ))}
      {lb.node}

      <p className="mt-8 flex items-start gap-2 text-[13px] leading-relaxed text-ink-soft lg:mt-10"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-600" aria-hidden="true" />{h.showcaseLead}</p>

      {/* KPI dictionary: unique text kept in the DOM, collapsed by default */}
      <details className="group mt-6 rounded-xl bg-offwhite ring-1 ring-inset ring-line open:bg-white open:shadow-card">
        <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between gap-3 px-5 py-3 marker:hidden">
          <span className="font-display text-[16px] font-semibold text-navy">{h.dashKpiTitle}</span>
          <ChevronDown className="h-5 w-5 shrink-0 text-ink-soft transition group-open:rotate-180" aria-hidden="true" />
        </summary>
        <div className="border-t border-line px-5 pb-6 pt-5">
          <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2 xl:grid-cols-3">
            {h.biGroups.map(gr => (
              <div key={gr.title}>
                <dt className="flex items-center gap-2 font-display text-[15px] font-semibold text-navy"><span className="h-2 w-2 rounded-full bg-teal-600" aria-hidden="true" />{gr.title}</dt>
                <dd className="mt-1.5 text-[14px] leading-relaxed text-ink-muted">{gr.kpis.join(' · ')}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-5 text-[13.5px] leading-relaxed text-ink-soft">{h.biNote}</p>
        </div>
      </details>
    </Section>
  );
}

/* ───────── Story: bottlenecks ↔ why LandCore, one section with two tabs ───────── */

function Story() {
  const { c } = useLocale();
  const h = c.pages.home;
  const st = useTabs(2);
  const lists = [
    { title: h.challengesTitle, lead: h.challengesLead, items: h.challenges },
    { title: h.whyTitle, lead: h.whyLead, items: h.why },
  ];
  return (
    <Section labelledBy="h-story" className="relative overflow-clip">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)] lg:gap-16">
        <div data-reveal="" className="lg:sticky lg:top-28 lg:self-start">
          <SectionHead eyebrow={h.challengesEyebrow} title={h.storyTitle} id="h-story" className="!mb-0" />
          <div className="on-dark relative isolate mt-8 hidden overflow-hidden rounded-2xl bg-navy-950 p-7 text-white lg:block">
            <AerialScene calm tilt="left" className="absolute -bottom-1/3 -right-1/3 -top-1/4 left-0 -z-10 opacity-80" />
            <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-navy-950 via-navy-950/80 to-navy-950/10" aria-hidden="true" />
            <p className="lc-overline text-gold-300">{h.whyEyebrow}</p>
            <p className="mt-3 max-w-[16ch] font-sora text-[26px] font-semibold leading-tight tracking-tight" lang="en">Plan. Develop. Operate. <span className="lc-gold-text">With AI.</span></p>
          </div>
        </div>
        <div className="min-w-0">
          <div role="tablist" aria-labelledby="h-story" className="grid w-full grid-cols-2 gap-1 rounded-xl bg-offwhite p-1 ring-1 ring-inset ring-line sm:inline-flex sm:w-auto">
            {lists.map((_, i) => (
              <button key={i} ref={el => { st.refs.current[i] = el; }} type="button" role="tab" id={`st-t-${i}`} aria-selected={i === st.tab} aria-controls={`st-p-${i}`} tabIndex={i === st.tab ? 0 : -1}
                onClick={() => st.setTab(i)} onKeyDown={st.onKey}
                className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg px-2.5 py-1.5 text-center text-[13px] leading-tight sm:whitespace-nowrap sm:px-5 sm:text-[14px] font-semibold transition sm:px-5 sm:text-[14px] ${i === st.tab ? (i === 0 ? 'bg-white text-navy shadow-card ring-1 ring-line' : 'bg-navy text-white shadow-card') : 'text-ink-muted hover:text-navy'}`}>
                <span className={`tabular text-[12px] ${i === st.tab ? (i === 0 ? 'text-gold-700' : 'text-gold-300') : 'text-ink-soft'}`}>06</span>{h.storyTabs[i]}
              </button>
            ))}
          </div>
          {lists.map((l, i) => (
            <div key={i} id={`st-p-${i}`} role="tabpanel" aria-labelledby={`st-t-${i}`} hidden={i !== st.tab} className="mt-7">
              <h3 className="font-display text-[20px] font-semibold leading-snug text-navy sm:text-[22px]">{l.title}</h3>
              <p className="mt-2 max-w-2xl text-[15.5px] leading-relaxed text-ink-muted">{l.lead}</p>
              <ol className={`mt-6 ${snapRow('sm:grid-cols-2 sm:gap-x-8 sm:gap-y-0')}`} tabIndex={0} aria-label={l.title}>
                {l.items.map((it, j) => (
                  <li key={it.title} className={`${snapItem} rounded-xl p-5 ring-1 ring-inset ring-line sm:rounded-none sm:border-t sm:border-line sm:px-0 sm:py-5 sm:ring-0`}>
                    <div className="flex items-baseline gap-3">
                      <span className={`font-display text-[15px] font-semibold tabular ${i === 0 ? 'text-gold-700' : 'text-teal-700'}`} aria-hidden="true">{String(j + 1).padStart(2, '0')}</span>
                      <h4 className="font-display text-[16.5px] font-semibold leading-snug text-navy">{it.title}</h4>
                    </div>
                    <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink-muted sm:pl-8">{it.text}</p>
                  </li>
                ))}
              </ol>
              <SwipeHint />
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}

export function Home() {
  const { c, path, locale } = useLocale();
  const h = c.pages.home;
  const features = featuresOf(c);
  useScrollReveal(locale);
  const featured = featuredArticleKeys.filter(k => articleKeys.includes(k));
  const titleParts = h.heroTitle.split(h.heroTitleAccent);

  return (
    <>
      {/* ───────── Hero ───────── */}
      <section className="on-dark relative isolate overflow-hidden bg-navy-deep text-white" aria-labelledby="hero-title">
        <LandGrid className="lc-fade-mask pointer-events-none absolute inset-0 -z-20 opacity-70" cell={56} highlights={false} />
        <div className="pointer-events-none absolute inset-y-0 left-0 -z-[5] hidden w-[58%] bg-gradient-to-r from-navy-950 via-navy-950/80 to-transparent lg:block" aria-hidden="true" />
        <Container className="relative pb-12 pt-10 sm:pt-16 lg:pb-16 lg:pt-20">
          <div className="grid items-center gap-14 lg:grid-cols-[minmax(0,0.86fr)_minmax(0,1.14fr)] lg:gap-6">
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
              <CatalogLink placement="home_hero" light className="mt-6" />
              <ul className="mt-9 grid gap-2.5 text-[14.5px] text-white/80">
                {h.heroPoints.map(p => <li key={p} className="flex items-center gap-2.5"><span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-gold/15 text-gold-300 ring-1 ring-inset ring-gold/30"><Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" /></span>{p}</li>)}
              </ul>
            </div>
            <HeroVisual />
          </div>

          <dl className="relative mt-16 grid grid-cols-2 gap-px overflow-hidden rounded-xl bg-white/10 ring-1 ring-white/10 lg:mt-24 lg:grid-cols-4">
            {h.proof.map(p => (
              <div key={p.label} className="flex flex-col bg-navy-950/85 px-4 py-4 backdrop-blur sm:px-7 sm:py-5">
                <dt className="order-2 mt-1 text-[13px] leading-snug text-white/70 sm:text-[13.5px]">{p.label}</dt>
                <dd className="order-1 font-sora text-[28px] font-semibold tracking-tight text-gold-300 tabular sm:text-[34px]">{p.value}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      {/* ───────── Story: six bottlenecks ↔ six reasons (tabs) ───────── */}
      <Story />

      {/* ───────── Unified platform: 4 pillars, compact screenshot-led cards ───────── */}
      <Section tone="offwhite" labelledBy="h-pillars" className="relative overflow-hidden">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end" data-reveal="">
          <SectionHead eyebrow={h.pillarsEyebrow} title={h.pillarsTitle} lead={h.pillarsLead} id="h-pillars" className="!mb-0" />
          <LinkButton to={path('features')} variant="navy" arrow className="shrink-0 self-start lg:self-auto">{c.ui.cta.allFeatures}</LinkButton>
        </div>
        <ul className={`mt-10 lg:mt-12 ${snapRow('sm:grid-cols-2 sm:gap-5 xl:grid-cols-4')}`}>
          {h.pillars.map((p, i) => (
            <li key={p.key} data-reveal="" style={stagger(i)} className={`${snapItem} lc-card flex flex-col overflow-hidden`}>
              {has(p.shot) && (
                <div className="on-dark relative isolate overflow-hidden bg-navy-deep px-5 pt-5">
                  <LandGrid className="absolute inset-0 -z-10 opacity-70" cell={28} highlights={false} />
                  <div className="relative aspect-[16/8.5] overflow-hidden rounded-t-md shadow-shot ring-1 ring-white/15">
                    <ShotImage id={p.shot} sizes="(min-width: 1280px) 290px, (min-width: 640px) 45vw, 84vw" className="object-cover object-left-top" />
                  </div>
                </div>
              )}
              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-navy text-gold-300"><PillarIcon k={p.key} /></span>
                  <div className="min-w-0">
                    <p className="font-sora text-[11px] font-semibold tracking-[0.18em] text-gold-700">{String(i + 1).padStart(2, '0')} / 04</p>
                    <h3 className="font-display text-[18px] font-semibold leading-snug text-navy">{c.ui.pillars[p.key].name}</h3>
                  </div>
                </div>
                <p className="mt-3.5 text-[14.5px] leading-relaxed text-ink-muted">{p.intro}</p>
                <ul className="mt-4 flex flex-wrap gap-x-3 gap-y-1.5 border-t border-line pt-4">
                  {p.features.map(k => (
                    <li key={k}><Link to={path(`feature:${k}`)} className="inline-flex min-h-[28px] items-center gap-1.5 text-[13px] font-medium text-navy underline-offset-4 hover:text-gold-700 hover:underline">
                      <FeatureIcon k={k} className="h-3.5 w-3.5 text-teal-700" />{features[k]?.name ?? c.ui.featureNames[k]}
                    </Link></li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ul>
        <SwipeHint />
      </Section>

      {/* ───────── Real product viewer: dashboards + business screens ───────── */}
      <ProductViewer />

      {/* ───────── AI-first ───────── */}
      {/* overflow-clip (not hidden) so the sticky heading column sticks to the viewport, not to the section */}
      <Section tone="navy" labelledBy="h-ai" className="relative !overflow-clip">
        <ParcelModules className="pointer-events-none absolute -bottom-40 -left-40 -z-10 hidden w-[620px] opacity-30 lg:block" />
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.4fr)] lg:gap-16">
          <div data-reveal="" className="lg:sticky lg:top-28 lg:self-start">
            <SectionHead eyebrow={h.aiEyebrow} title={h.aiTitle} lead={h.aiLead} id="h-ai" light className="!mb-8" />
            <LinkButton to={path('ai')} variant="primary" arrow>{h.aiCta}</LinkButton>
            <p className="mt-8 hidden max-w-sm text-[13px] leading-relaxed text-white/60 sm:block">{c.ui.statusLegend}</p>
          </div>
          <div className="min-w-0">
            <ul className={snapRow('sm:grid-cols-2')} tabIndex={0} aria-label={h.aiTitle}>
              {h.aiCapabilities.map((a, i) => (
                <li key={a.title} data-reveal="" style={stagger(i % 2)} className={`${snapItem} lc-card-dark flex flex-col p-5 sm:p-6 ${a.status === 'roadmap' ? 'border border-dashed border-white/20 !ring-0' : ''}`}>
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-teal/10 text-teal-300 ring-1 ring-inset ring-teal/25"><Sparkles className="h-4 w-4" aria-hidden="true" /></span>
                    <StatusBadge status={a.status} light />
                  </div>
                  <h3 className="mt-4 font-display text-[17px] font-semibold text-white">{a.title}</h3>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-white/70">{a.text}</p>
                </li>
              ))}
            </ul>
            <SwipeHint light />
          </div>
        </div>
      </Section>

      {/* ───────── Industries: compact 4-column grid (mobile: carousel) ───────── */}
      <Section tone="offwhite" labelledBy="h-industries">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end" data-reveal="">
          <SectionHead eyebrow={h.industriesEyebrow} title={h.industriesTitle} lead={h.industriesLead} id="h-industries" className="!mb-0" />
          <ArrowLink to={path('industries')} className="shrink-0">{c.ui.nav.allIndustries}</ArrowLink>
        </div>
        <ul className={`mt-10 ${snapRow('sm:grid-cols-2 sm:gap-4 lg:grid-cols-4')}`}>
          {industryKeys.map((k, i) => {
            const s = c.industries[k] as { name: string; short: string };
            return (
              <li key={k} data-reveal="" style={stagger(i % 4)} className={`${snapItem} !w-[72%] sm:!w-auto`}>
                <Link to={path(`industry:${k}`)} className="lc-card lc-card-hover group flex h-full flex-col p-5">
                  <span className="flex items-center justify-between">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-navy text-gold-300"><IndustryIcon k={k} className="h-5 w-5" /></span>
                    <ArrowUpRight className="h-4 w-4 text-ink-soft transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gold-700" aria-hidden="true" />
                  </span>
                  <span className="mt-4 font-display text-[16px] font-semibold leading-snug text-navy">{s.name}</span>
                  <span className="mt-1.5 text-[13.5px] leading-relaxed text-ink-muted">{s.short}</span>
                </Link>
              </li>
            );
          })}
        </ul>
        <SwipeHint />
      </Section>

      {/* ───────── Featured articles: compact horizontal cards ───────── */}
      {featured.length > 0 && (
        <Section labelledBy="h-articles" size="sm">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end" data-reveal="">
            <div>
              <Eyebrow>{h.articlesEyebrow}</Eyebrow>
              <h2 id="h-articles" className="font-display text-display-sm font-semibold text-navy">{h.articlesTitle}</h2>
              <p className="mt-2 text-[15.5px] text-ink-muted">{h.articlesLead}</p>
            </div>
            <Link to={path('blog')} className="inline-flex shrink-0 items-center gap-1.5 text-[14.5px] font-semibold text-navy hover:text-gold-700">{c.ui.cta.allArticles}<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
          </div>
          <ul className={`mt-8 ${snapRow('sm:grid-cols-3 sm:gap-5')}`}>{featured.map((k, i) => <li key={k} data-reveal="" style={stagger(i)} className={snapItem}><ArticleCard k={k} compact /></li>)}</ul>
        </Section>
      )}

      {/* ───────── One closing CTA band, with the early-adopter offer merged in ───────── */}
      <CtaBand title={h.finalTitle} text={h.finalText} aside={
        <div className="on-light lc-card lc-ticks relative p-6 text-ink sm:p-8">
          <p className="lc-overline text-gold-700">{h.successEyebrow}</p>
          <h3 className="mt-3 font-display text-[20px] font-semibold leading-snug text-navy">{h.successTitle}</h3>
          <p className="mt-3 text-[14.5px] leading-relaxed text-ink-muted">{h.successText}</p>
          <ul className="mt-5 grid gap-3">
            {h.successPoints.map(p => (
              <li key={p} className="flex gap-3 text-[14.5px] leading-snug text-ink"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-teal-700" aria-hidden="true" />{p}</li>
            ))}
          </ul>
          <p className="mt-6 border-t border-line pt-4 text-[13px] text-ink-soft">{h.successNote}</p>
        </div>
      } />
    </>
  );
}
