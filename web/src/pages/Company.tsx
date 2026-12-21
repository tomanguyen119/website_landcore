import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Building2, Cpu, Database, Home as HomeIcon, Layers, Search, ShieldCheck, Sparkles } from 'lucide-react';
import type { PageDef } from '../i18n/routes';
import { useLocale } from '../i18n/context';
import { trailFor } from '../seo/head';
import { site } from '../config/site';
import { shotFiles, type ShotId } from '../content/shots';
import { ArrowLink, Chip, Container, Eyebrow, LinkButton, Section, SectionHead, StatusBadge } from '../components/ui';
import { PageHero } from '../components/PageHero';
import { FeatureGallery, ShotFrame, useLightbox } from '../components/Shot';
import { AerialScene, BrandPanel } from '../components/brandVisuals';
import { MobileShowcase } from '../components/MobileShowcase';
import { CtaBand } from '../components/CtaBand';
import { CatalogLink } from '../components/CatalogLink';
import { FeatureIcon } from '../components/icons';
import { LogoMark } from '../components/Logo';
import { LandGrid, MasterPlanLines, ParcelBullet } from '../components/motifs';
import { stagger, useScrollReveal } from '../components/Reveal';

const has = (id: ShotId) => id in shotFiles;

/* ═════════════════════════ Platform ═════════════════════════ */

/** Perimeter cells of a 4 × 4 grid, clockwise from top-left: the 12 business blocks around the 2 × 2 LandCore core. */
const RING: [col: number, row: number][] = [[1, 1], [2, 1], [3, 1], [4, 1], [4, 2], [4, 3], [4, 4], [3, 4], [2, 4], [1, 4], [1, 3], [1, 2]];

export function Platform({ page }: { page: PageDef }) {
  const { c, locale, path } = useLocale();
  const p = c.pages.platform;
  useScrollReveal(page.id + locale);
  const heroShot: ShotId = has('home') ? 'home' : 'dashExecutive';
  const lb = useLightbox([heroShot]);
  const tour = p.tourIds.filter(has);
  const layerIcon = { data: Database, ai: Cpu, security: ShieldCheck } as const;
  const layerAccent = { data: 'text-gold-300 ring-gold/30 bg-gold/10', ai: 'text-teal-300 ring-teal/30 bg-teal/10', security: 'text-white ring-white/25 bg-white/10' } as const;
  const moduleIcon = (k: string) => (k === 'ai' ? <Sparkles className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" /> : <FeatureIcon k={k as Parameters<typeof FeatureIcon>[0]['k']} className="h-5 w-5" />);

  return (
    <>
      <PageHero trail={trailFor(page, locale)} eyebrow={p.eyebrow} title={p.title} lead={p.lead}
        aside={<div className="relative"><ShotFrame id={heroShot} priority dark onOpen={() => lb.openAt(0)} sizes="(min-width: 1024px) 640px, 100vw" />{lb.node}</div>}>
        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
          <LinkButton to={path('demo')} variant="primary" size="lg" event="click_demo" arrow>{c.ui.cta.demo}</LinkButton>
          <LinkButton to={path('features')} variant="white" size="lg">{c.ui.cta.allFeatures}</LinkButton>
        </div>
        <CatalogLink placement="platform_hero" light className="mt-6" />
      </PageHero>

      <section className="border-b border-line bg-white" aria-label={p.eyebrow}>
        <Container>
          <dl className="grid grid-cols-2 lg:grid-cols-4" data-testid="platform-proof">
            {p.proof.map((x, i) => (
              <div key={x.label} className={`flex flex-col px-2 py-8 lg:px-8 ${i > 0 ? 'lg:border-l lg:border-line' : ''}`}>
                <dt className="order-2 mt-1 text-[14px] leading-snug text-ink-muted">{x.label}</dt>
                <dd className="order-1 font-sora text-[36px] font-semibold tracking-tight text-navy tabular">{x.value}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      {/* Architecture infographic */}
      <Section tone="offwhite" labelledBy="h-arch" size="lg" className="relative overflow-hidden">
        <div data-reveal=""><SectionHead eyebrow={p.archEyebrow} title={p.archTitle} lead={p.archLead} id="h-arch" center /></div>

        {/* Desktop: 4 × 4 ring around the core */}
        <div className="relative mx-auto hidden max-w-5xl lg:block" data-reveal="">
          <svg viewBox="0 0 400 400" className="pointer-events-none absolute inset-0 h-full w-full" preserveAspectRatio="none" aria-hidden="true">
            {RING.map(([col, row], i) => (
              <line key={i} x1="200" y1="200" x2={(col - 0.5) * 100} y2={(row - 0.5) * 100} stroke="#D4AF6B" strokeOpacity=".55" strokeWidth="1" strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />
            ))}
          </svg>
          <ol className="relative grid grid-cols-4 grid-rows-4 gap-5" data-testid="platform-architecture">
            <li className="on-dark relative isolate col-start-2 col-end-4 row-start-2 row-end-4 flex flex-col items-center justify-center overflow-hidden rounded-2xl bg-navy-deep p-8 text-center text-white shadow-lift ring-1 ring-gold/30">
              <LandGrid className="pointer-events-none absolute inset-0 -z-10 opacity-70" cell={32} highlights={false} />
              <MasterPlanLines className="pointer-events-none absolute inset-0 -z-10 h-full w-full opacity-60" />
              <LogoMark className="h-16 w-auto" />
              <p className="mt-5 font-sora text-[30px] font-semibold tracking-tight text-white" lang="en">{p.core}</p>
              <p className="mt-1 font-sora text-[10.5px] font-semibold uppercase tracking-[0.28em] text-gold-300" lang="en">{p.coreSub}</p>
              <ul className="mt-6 flex flex-wrap justify-center gap-2">
                {p.layers.map(l => <li key={l.key}><Chip light>{l.title}</Chip></li>)}
              </ul>
            </li>
            {p.modules.map((m, i) => {
              const [col, row] = RING[i];
              return (
                <li key={m.label} style={{ gridColumnStart: col, gridRowStart: row }}>
                  <Link to={path(m.to)} className="group flex h-full min-h-[118px] flex-col justify-between rounded-xl bg-white p-5 shadow-card ring-1 ring-line transition duration-300 hover:-translate-y-0.5 hover:shadow-lift hover:ring-gold/60">
                    <span className="flex items-center justify-between">
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-navy text-gold-300">{moduleIcon(m.icon)}</span>
                      <ArrowUpRight className="h-4 w-4 text-ink-soft transition group-hover:text-gold-700" aria-hidden="true" />
                    </span>
                    <span className="mt-4 font-display text-[15.5px] font-semibold leading-snug text-navy">{m.label}</span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Mobile / tablet: core then list */}
        <div className="lg:hidden">
          <div className="on-dark relative isolate mb-5 flex flex-col items-center overflow-hidden rounded-2xl bg-navy-deep p-8 text-center text-white">
            <LandGrid className="pointer-events-none absolute inset-0 -z-10 opacity-70" cell={32} highlights={false} />
            <LogoMark className="h-12 w-auto" />
            <p className="mt-4 font-sora text-[24px] font-semibold tracking-tight" lang="en">{p.core}</p>
            <p className="mt-1 font-sora text-[10px] font-semibold uppercase tracking-[0.26em] text-gold-300" lang="en">{p.coreSub}</p>
          </div>
          <ol className="grid gap-3 sm:grid-cols-2">
            {p.modules.map(m => (
              <li key={m.label}><Link to={path(m.to)} className="flex items-center gap-3 rounded-xl bg-white p-4 shadow-card ring-1 ring-line">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-navy text-gold-300">{moduleIcon(m.icon)}</span>
                <span className="flex-1 font-display text-[15px] font-semibold text-navy">{m.label}</span>
                <ArrowRight className="h-4 w-4 text-ink-soft" aria-hidden="true" />
              </Link></li>
            ))}
          </ol>
        </div>
      </Section>

      {/* Data / AI / security layers */}
      <Section tone="navy" labelledBy="h-layers" className="relative">
        <AerialScene animate tilt="left" className="absolute -right-[15%] -top-[10%] -z-10 hidden h-[80%] w-[70%] opacity-60 lg:block" />
        <div data-reveal=""><SectionHead eyebrow={p.layersEyebrow} title={p.layersTitle} id="h-layers" light /></div>
        <ol className="grid gap-5 lg:grid-cols-3">
          {p.layers.map((l, i) => {
            const I = layerIcon[l.key as keyof typeof layerIcon] ?? Layers;
            return (
              <li key={l.key} data-reveal="" style={stagger(i)} className="lc-card-dark relative overflow-hidden p-7">
                <span className="absolute right-6 top-6 font-sora text-[44px] font-semibold leading-none text-white/[0.06] tabular" aria-hidden="true">0{i + 1}</span>
                <span className={`inline-flex h-11 w-11 items-center justify-center rounded-lg ring-1 ring-inset ${layerAccent[l.key as keyof typeof layerAccent] ?? ''}`}><I className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" /></span>
                <h3 className="mt-5 font-display text-[20px] font-semibold text-white">{l.title}</h3>
                <ul className="mt-4 grid gap-3">
                  {l.items.map(it => <li key={it} className="flex gap-2.5 text-[14.5px] leading-snug text-white/75"><ParcelBullet className="mt-0.5 h-4 w-4 shrink-0" />{it}</li>)}
                </ul>
              </li>
            );
          })}
        </ol>
        <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3" data-reveal="">
          <ArrowLink to={path('architecture')} light>{c.ui.nav.architecture}</ArrowLink>
          <ArrowLink to={path('security')} light>{c.ui.nav.security}</ArrowLink>
          <ArrowLink to={path('ai')} light>{c.ui.nav.ai}</ArrowLink>
        </div>
      </Section>

      {/* Deployment */}
      <Section labelledBy="h-deploy">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.5fr)]">
          <div data-reveal="">
            <SectionHead eyebrow={p.deployEyebrow} title={p.deployTitle} lead={p.deployLead} id="h-deploy" className="!mb-6" />
            <p className="border-l-2 border-gold pl-4 text-[13.5px] leading-relaxed text-ink-soft">{p.deployNote}</p>
            <h3 className="mt-10 font-display text-[17px] font-semibold text-navy">{p.integrationsTitle}</h3>
            <ul className="mt-4 flex flex-wrap gap-2">{p.integrations.map(x => <li key={x}><Chip>{x}</Chip></li>)}</ul>
          </div>
          <ul className="grid gap-4">
            {p.deploy.map((d, i) => (
              <li key={d.title} data-reveal="" style={stagger(i)} className="lc-card flex gap-5 p-6">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-navy-50 text-navy">{i === 2 ? <Database className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" /> : <Building2 className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />}</span>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-[18px] font-semibold text-navy">{d.title}</h3>
                    <StatusBadge status={d.status} />
                  </div>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-ink-muted">{d.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {tour.length > 0 && (
        <Section tone="offwhite" labelledBy="h-tour">
          <div data-reveal=""><SectionHead eyebrow={p.tourEyebrow} title={p.tourTitle} lead={c.ui.solution.galleryNote} id="h-tour" /></div>
          <FeatureGallery ids={tour} />
        </Section>
      )}

      <MobileShowcase id="h-platform-mobile" />

      <CtaBand />
    </>
  );
}

/* ═════════════════════════ About ═════════════════════════ */

export function About({ page }: { page: PageDef }) {
  const { c, locale } = useLocale();
  const a = c.pages.about;
  useScrollReveal(page.id + locale);
  return (
    <>
      <PageHero trail={trailFor(page, locale)} eyebrow={a.eyebrow} title={a.title} lead={a.lead}
        aside={<BrandPanel kind="aerial" animate className="hidden aspect-[4/3] lg:block" />} />

      <Section labelledBy="h-mission">
        <h2 id="h-mission" className="sr-only">{a.missionEyebrow} · {a.visionEyebrow}</h2>
        <div className="grid gap-6 lg:grid-cols-2">
          {[{ k: a.missionEyebrow, t: a.mission }, { k: a.visionEyebrow, t: a.vision }].map((x, i) => (
            <div key={x.k} data-reveal="" style={stagger(i)} className={`relative overflow-hidden rounded-xl p-8 sm:p-10 ${i === 0 ? 'lc-card lc-ticks' : 'on-dark bg-navy-deep text-white'}`}>
              {i === 1 && <MasterPlanLines className="pointer-events-none absolute inset-0 h-full w-full opacity-60" />}
              <Eyebrow light={i === 1} className="relative">{x.k}</Eyebrow>
              <p className={`relative font-display text-[22px] font-medium leading-snug sm:text-[26px] ${i === 0 ? 'text-navy' : 'text-white'}`}>{x.t}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section tone="offwhite" labelledBy="h-values">
        <div data-reveal=""><SectionHead eyebrow={a.valuesEyebrow} title={a.valuesTitle} id="h-values" /></div>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {a.values.map((v, i) => (
            <li key={v.title} data-reveal="" style={stagger(i)} className="lc-card p-7">
              <span className="font-sora text-[13px] font-semibold text-gold-700 tabular">0{i + 1}</span>
              <div className="lc-rule mt-3" aria-hidden="true" />
              <h3 className="mt-4 font-display text-[18px] font-semibold text-navy">{v.title}</h3>
              <p className="mt-2 text-[14.5px] leading-relaxed text-ink-muted">{v.text}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section labelledBy="h-company">
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div data-reveal="">
            <SectionHead eyebrow={a.companyEyebrow} title={a.companyTitle} lead={a.companyText} id="h-company" className="!mb-0" />
            <p className="mt-8 inline-flex items-center gap-2 font-sora text-[15px]" lang="en"><span className="text-ink-soft">Powered by</span><span className="font-semibold text-navy">xFlow <span className="text-teal-700">AI</span></span></p>
          </div>
          <dl className="lc-card divide-y divide-line" data-reveal="">
            {a.companyFacts.map(f => (
              <div key={f.label} className="grid gap-1 px-7 py-5 sm:grid-cols-[160px_1fr] sm:gap-6">
                <dt className="text-[13px] font-semibold uppercase tracking-[0.12em] text-ink-soft">{f.label}</dt>
                <dd className="text-[15px] text-navy">{f.value}</dd>
              </div>
            ))}
            {site.contact.email && (
              <div className="grid gap-1 px-7 py-5 sm:grid-cols-[160px_1fr] sm:gap-6">
                <dt className="text-[13px] font-semibold uppercase tracking-[0.12em] text-ink-soft">Email</dt>
                <dd className="text-[15px]"><a className="text-navy underline-offset-4 hover:underline" href={`mailto:${site.contact.email}`}>{site.contact.email}</a></dd>
              </div>
            )}
          </dl>
        </div>
      </Section>

      <CtaBand />
    </>
  );
}

/* ═════════════════════════ Legal (privacy / terms) ═════════════════════════ */

interface LegalDoc { title: string; intro?: string; updatedLabel?: string; sections: { title: string; paragraphs?: string[]; items?: string[] }[] }

function LegalPage({ page, doc }: { page: PageDef; doc: LegalDoc }) {
  const { c, locale } = useLocale();
  const version = (c.legal as { version?: string }).version ?? site.consentVersion;
  const anchor = (i: number) => `s-${i + 1}`;
  return (
    <>
      <PageHero trail={trailFor(page, locale)} title={doc.title} lead={doc.intro} tone="light">
        <p className="mt-5 text-sm text-ink-soft">{doc.updatedLabel ?? c.pages.legal.updated}: <span className="tabular">{version}</span></p>
      </PageHero>
      <Container className="pb-24 pt-12">
        <div className="grid gap-12 lg:grid-cols-[240px_minmax(0,1fr)]">
          <nav aria-label={c.pages.legal.contents} className="hidden lg:block">
            <div className="sticky top-28">
              <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-soft">{c.pages.legal.contents}</p>
              <ol className="grid gap-1 border-l border-line">
                {doc.sections.map((s, i) => <li key={s.title}><a href={`#${anchor(i)}`} className="-ml-px block border-l border-transparent py-1 pl-4 text-[13.5px] leading-snug text-ink-muted hover:border-gold hover:text-navy">{s.title}</a></li>)}
              </ol>
            </div>
          </nav>
          <article className="max-w-prose">
            {doc.sections.map((s, i) => (
              <section key={s.title} id={anchor(i)} className={i ? 'mt-12' : ''}>
                <h2 className="font-display text-[22px] font-semibold text-navy">{s.title}</h2>
                {s.paragraphs?.map(p => <p key={p} className="mt-4 text-[16px] leading-[1.75] text-ink">{p}</p>)}
                {s.items && <ul className="mt-4 grid gap-2.5">{s.items.map(it => <li key={it} className="flex gap-3 text-[16px] leading-[1.7] text-ink"><span className="mt-[11px] h-1 w-3 shrink-0 rounded-full bg-gold" aria-hidden="true" />{it}</li>)}</ul>}
              </section>
            ))}
          </article>
        </div>
      </Container>
    </>
  );
}

export function Privacy({ page }: { page: PageDef }) {
  const { c } = useLocale();
  return <LegalPage page={page} doc={c.legal.privacy as LegalDoc} />;
}
export function Terms({ page }: { page: PageDef }) {
  const { c } = useLocale();
  return <LegalPage page={page} doc={c.legal.terms as LegalDoc} />;
}

/* ═════════════════════════ 404 ═════════════════════════ */

export function NotFound() {
  const { c, path } = useLocale();
  const n = c.ui.nav;
  const links = [
    { to: path('platform'), label: n.platformOverview, icon: Layers },
    { to: path('features'), label: n.allFeatures, icon: Search },
    { to: path('solutions'), label: n.allSolutions, icon: Building2 },
    { to: path('ai'), label: n.ai, icon: Sparkles },
  ];
  return (
    <section className="on-dark relative isolate overflow-hidden bg-navy-deep py-24 text-white sm:py-32">
      <LandGrid className="lc-fade-mask pointer-events-none absolute inset-0 -z-10" highlights={false} />
      <MasterPlanLines className="pointer-events-none absolute inset-0 -z-10 h-full w-full opacity-70" />
      <Container className="text-center">
        <p className="lc-overline justify-center text-gold-300">{c.ui.notFound.code}</p>
        <p className="mt-6 font-sora text-[96px] font-semibold leading-none tracking-tight text-white/90 sm:text-[140px]" aria-hidden="true">4<span className="lc-gold-text">0</span>4</p>
        <h1 className="mt-6 font-display text-display-md font-semibold">{c.ui.notFound.title}</h1>
        <p className="mx-auto mt-4 max-w-xl text-lg text-white/70">{c.ui.notFound.text}</p>
        <div className="mt-9 flex justify-center"><LinkButton to={path('home')} variant="primary" size="lg"><HomeIcon className="h-4 w-4" aria-hidden="true" />{c.ui.cta.backHome}</LinkButton></div>
        <ul className="mx-auto mt-12 grid max-w-3xl gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {links.map(l => (
            <li key={l.to}><Link to={l.to} className="lc-card-dark flex items-center gap-3 p-4 text-left text-[14px] font-semibold text-white hover:bg-white/[0.08] hover:ring-gold/40">
              <l.icon className="h-4 w-4 shrink-0 text-gold-300" strokeWidth={1.6} aria-hidden="true" />{l.label}
            </Link></li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

/* Aliases (registry may import either name). */
export { Platform as PlatformPage, About as AboutPage, Privacy as PrivacyPage, Terms as TermsPage, NotFound as NotFoundPage };
