import { ArrowDown, ArrowLeftRight, ArrowRight, Bot, Building2, Check, ChevronDown, Database, DatabaseBackup, Eye, Fingerprint, FlaskConical, Info, KeyRound, Layers, ListChecks, Lock, LockKeyhole, MonitorSmartphone, Radar, ScrollText, ServerCog, ShieldCheck, type LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { PageDef } from '../i18n/routes';
import { useLocale } from '../i18n/context';
import { trailFor } from '../seo/head';
import { PageHero } from '../components/PageHero';
import { CtaBand } from '../components/CtaBand';
import { LinkButton, Section, SectionHead } from '../components/ui';
import type { ArchIcon, Faq, LayerIcon } from '../content/vi/tech';

const layerIcons: Record<LayerIcon, LucideIcon> = {
  identity: Fingerprint, access: Lock, workflow: ListChecks, data: ShieldCheck, app: Layers, monitor: Radar, ai: Bot, ops: ServerCog,
};

function FaqList({ title, faq, id }: { title: string; faq: Faq[]; id: string }) {
  return (
    <div>
      <h2 id={id} className="font-display text-display-sm font-semibold text-navy">{title}</h2>
      <div className="mt-5 divide-y divide-line rounded-2xl border border-line">
        {faq.map(f => (
          <details key={f.q} className="group p-5">
            <summary className="flex cursor-pointer list-none items-start justify-between gap-4 font-semibold text-navy marker:hidden">{f.q}<ChevronDown className="mt-0.5 h-5 w-5 shrink-0 text-ink-soft transition group-open:rotate-180" aria-hidden="true" /></summary>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-muted">{f.a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}

export function SecurityPage({ page }: { page: PageDef }) {
  const { c, locale, path } = useLocale();
  const s = c.security;
  return (
    <>
      <PageHero trail={trailFor(page, locale)} eyebrow={s.eyebrow} title={s.title} lead={s.lead}
        aside={
          <ol className="space-y-2" aria-label={s.layersTitle} data-testid="security-layers-summary">
            {s.layers.map((l, i) => {
              const Icon = layerIcons[l.icon];
              return (
                <li key={l.title} style={{ marginInline: `${(s.layers.length - 1 - i) * 0.6}rem` }}>
                  <a href={`#layer-${i + 1}`} className="flex items-center gap-3 rounded-xl bg-white/[0.06] px-4 py-3 ring-1 ring-inset ring-white/12 backdrop-blur-sm transition hover:bg-white/[0.1] hover:ring-gold/40">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10"><Icon className="h-5 w-5 text-gold-300" aria-hidden="true" /></span>
                    <span className="text-[15px] font-semibold text-white">{l.title}</span>
                    <span className="ml-auto font-mono text-xs font-semibold text-white/55">{String(i + 1).padStart(2, '0')}</span>
                  </a>
                </li>
              );
            })}
          </ol>
        }>
        <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <LinkButton to={`${path('contact')}?source=security`} variant="primary" size="lg" event="click_consultation" arrow>{c.ui.cta.consult}</LinkButton>
          <LinkButton to={path('architecture')} variant="white" size="lg">{s.architectureLink}</LinkButton>
        </div>
      </PageHero>

      <Section labelledBy="h-sec-principles">
        <SectionHead title={s.principlesTitle} id="h-sec-principles" />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {s.principles.map(p => <li key={p.title} className="rounded-2xl border border-line p-6"><h3 className="font-display text-[17px] font-semibold text-navy">{p.title}</h3><p className="mt-2 text-[15px] leading-relaxed text-ink-muted">{p.text}</p></li>)}
        </ul>
      </Section>

      <Section tone="offwhite" labelledBy="h-sec-layers">
        <SectionHead eyebrow={s.layersEyebrow} title={s.layersTitle} lead={s.layersLead} id="h-sec-layers" />
        <ol className="grid gap-6 lg:grid-cols-2" data-testid="security-layers">
          {s.layers.map((l, i) => {
            const Icon = layerIcons[l.icon];
            return (
              <li key={l.title} id={`layer-${i + 1}`} className="scroll-mt-24 rounded-2xl bg-white p-6 shadow-card ring-1 ring-line">
                <div className="flex items-start gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy text-white"><Icon className="h-6 w-6" aria-hidden="true" /></span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-gold-700">{String(i + 1).padStart(2, '0')}</p>
                    <h3 className="font-display text-lg font-semibold text-navy">{l.title}</h3>
                    <p className="mt-1 text-[15px] text-ink-muted">{l.summary}</p>
                  </div>
                </div>
                <p className="mt-4 flex gap-2.5 rounded-xl bg-navy-50 p-4 text-[15.5px] font-medium leading-relaxed text-ink"><ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-navy" aria-hidden="true" />{l.plain}</p>
                <details className="group mt-4" data-testid="security-tech-details">
                  <summary className="cursor-pointer list-none text-sm font-semibold text-navy marker:hidden"><span className="inline-flex items-center gap-1.5"><ChevronDown className="h-4 w-4 transition group-open:rotate-180" aria-hidden="true" />{s.techDetails}</span></summary>
                  <ul className="mt-3 space-y-2.5">
                    {l.items.map(it => <li key={it} className="flex gap-2.5 text-[14.5px] leading-relaxed text-ink-muted"><Check className="mt-1 h-4 w-4 shrink-0 text-navy" aria-hidden="true" />{it}</li>)}
                  </ul>
                </details>
              </li>
            );
          })}
        </ol>
      </Section>

      <Section tone="navy" labelledBy="h-sec-verify">
        <SectionHead title={s.verifyTitle} lead={s.verifyLead} id="h-sec-verify" light />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {s.verifyStats.map(x => <li key={x.label} className="rounded-2xl bg-white/5 p-6 ring-1 ring-white/15"><p className="font-display text-4xl font-semibold text-gold-300">{x.value}</p><p className="mt-2 text-[15px] leading-relaxed text-white/80">{x.label}</p></li>)}
        </ul>
        <ul className="mt-10 grid gap-3 lg:grid-cols-2">
          {s.verifyItems.map(x => <li key={x} className="flex gap-2.5 text-[15.5px] leading-relaxed text-white/85"><Check className="mt-1 h-4 w-4 shrink-0 text-gold-300" aria-hidden="true" />{x}</li>)}
        </ul>
        <p className="mt-8 flex gap-2 text-sm leading-relaxed text-white/70"><Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />{s.verifyNote}</p>
      </Section>

      <Section labelledBy="h-sec-open">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <h2 id="h-sec-open" className="font-display text-display-sm font-semibold text-navy">{s.openTitle}</h2>
            <ul className="mt-5 space-y-3">{s.open.map(n => <li key={n} className="flex gap-2.5 rounded-xl bg-caution-50 p-4 text-[15px] leading-relaxed text-ink ring-1 ring-caution-600/25"><Info className="mt-0.5 h-5 w-5 shrink-0 text-caution-600" aria-hidden="true" />{n}</li>)}</ul>
          </div>
          <div>
            <h2 className="font-display text-display-sm font-semibold text-navy">{s.sharedTitle}</h2>
            <p className="mt-3 text-[15.5px] leading-relaxed text-ink-muted">{s.sharedLead}</p>
            <ul className="mt-5 space-y-3">{s.shared.map(n => <li key={n} className="flex gap-2.5 text-[15.5px] text-ink"><ServerCog className="mt-0.5 h-5 w-5 shrink-0 text-navy" aria-hidden="true" />{n}</li>)}</ul>
            <p className="mt-6"><Link to={path('privacy')} className="font-semibold text-navy underline-offset-4 hover:underline">{s.privacyLink}</Link></p>
          </div>
        </div>
      </Section>

      <Section tone="offwhite" labelledBy="h-sec-faq">
        <FaqList title={s.faqTitle} faq={s.faq} id="h-sec-faq" />
      </Section>
      <CtaBand callback={false} />
    </>
  );
}

const archIcons: Record<ArchIcon, LucideIcon> = {
  users: MonitorSmartphone, gate: LockKeyhole, server: ServerCog, database: Database, log: ScrollText, radar: Radar,
  backup: DatabaseBackup, test: FlaskConical, home: Building2, eye: Eye, key: KeyRound, ai: Bot,
};

export function ArchitecturePage({ page }: { page: PageDef }) {
  const { c, locale, path } = useLocale();
  const a = c.architecture;
  return (
    <>
      <PageHero trail={trailFor(page, locale)} eyebrow={a.eyebrow} title={a.title} lead={a.lead}>
        <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <LinkButton to={`${path('demo')}?source=architecture`} variant="primary" size="lg" event="click_demo" arrow>{c.ui.cta.demo}</LinkButton>
          <LinkButton to={path('security')} variant="white" size="lg">{a.securityLink}</LinkButton>
        </div>
      </PageHero>

      <Section labelledBy="h-arch-diagram">
        <SectionHead title={a.diagramTitle} lead={a.diagramLead} id="h-arch-diagram" />
        <figure aria-label={a.diagramAria} data-testid="arch-diagram" className="rounded-3xl border-2 border-dashed border-navy/20 bg-navy-50/50 p-4 sm:p-8">
          <ol className="grid gap-3 lg:grid-cols-4 lg:gap-0">
            {a.blocks.map((b, i) => {
              const Icon = archIcons[b.icon];
              const last = i === a.blocks.length - 1;
              return (
                <li key={b.title} data-testid="arch-block" className="flex flex-col items-center lg:flex-row lg:items-stretch">
                  <div className={`flex w-full flex-1 flex-col rounded-2xl p-5 shadow-card ring-1 ${last ? 'bg-navy text-white ring-navy' : 'bg-white ring-line'}`}>
                    <div className="flex items-center gap-3">
                      <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${last ? 'bg-white/10' : 'bg-navy-50'}`}><Icon className={`h-7 w-7 ${last ? 'text-gold-300' : 'text-navy'}`} aria-hidden="true" /></span>
                      <span className={`font-display text-sm font-semibold ${last ? 'text-white/70' : 'text-ink-soft'}`}>{b.step}</span>
                    </div>
                    <h3 className={`mt-3 font-display text-lg font-semibold ${last ? 'text-white' : 'text-ink'}`}>{b.title}</h3>
                    <p className={`mt-1.5 flex-1 text-[15px] leading-relaxed ${last ? 'text-white/85' : 'text-ink-muted'}`}>{b.text}</p>
                    <p className={`mt-3 text-xs font-semibold uppercase tracking-wide ${last ? 'text-gold-300' : 'text-navy'}`}>{b.tech}</p>
                  </div>
                  {!last && <><ArrowDown className="my-1 h-5 w-5 text-navy lg:hidden" aria-hidden="true" /><ArrowRight className="mx-1 hidden h-5 w-5 shrink-0 self-center text-navy lg:block" aria-hidden="true" /></>}
                </li>
              );
            })}
          </ol>
          <div className="mt-6 rounded-2xl bg-white p-5 ring-1 ring-line">
            <p className="flex items-center gap-2 font-display text-[16px] font-semibold text-navy"><ShieldCheck className="h-5 w-5 text-gold-700" aria-hidden="true" />{a.shieldTitle}</p>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {a.shield.map(x => { const Icon = archIcons[x.icon]; return <li key={x.text} className="flex gap-2.5 text-[14.5px] leading-relaxed text-ink"><Icon className="mt-0.5 h-5 w-5 shrink-0 text-navy" aria-hidden="true" />{x.text}</li>; })}
            </ul>
          </div>
          <div className="mt-4">
            <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ink-soft"><ArrowLeftRight className="h-4 w-4" aria-hidden="true" />{a.connectTitle}</p>
            <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {a.connects.map(x => <li key={x.title} className="rounded-xl bg-white px-4 py-3 ring-1 ring-line"><p className="text-[14.5px] font-semibold text-ink">{x.title}</p><p className="text-[13.5px] text-ink-muted">{x.text}</p></li>)}
            </ul>
          </div>
        </figure>
      </Section>

      <Section tone="offwhite" labelledBy="h-arch-assure">
        <SectionHead title={a.assurancesTitle} lead={a.assurancesLead} id="h-arch-assure" />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" data-testid="arch-assurances">
          {a.assurances.map(x => { const Icon = archIcons[x.icon]; return (
            <li key={x.title} className="rounded-2xl bg-white p-6 shadow-card ring-1 ring-line">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy text-white"><Icon className="h-6 w-6" aria-hidden="true" /></span>
              <h3 className="mt-4 font-display text-lg font-semibold text-navy">{x.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-muted">{x.text}</p>
            </li>
          ); })}
        </ul>
      </Section>

      <Section tone="navy" labelledBy="h-arch-numbers">
        <SectionHead title={a.numbersTitle} lead={a.numbersNote} id="h-arch-numbers" light />
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {a.numbers.map(x => <li key={x.label}><p className="font-display text-4xl font-semibold text-gold-300">{x.value}</p><p className="mt-1 text-[15px] leading-snug text-white/80">{x.label}</p></li>)}
        </ul>
      </Section>

      <Section labelledBy="h-arch-stack">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <h2 id="h-arch-stack" className="font-display text-display-sm font-semibold text-navy">{a.stackTitle}</h2>
            <p className="mt-3 text-[15.5px] leading-relaxed text-ink-muted">{a.stackLead}</p>
            <dl className="mt-5 divide-y divide-line rounded-2xl border border-line">
              {a.stack.map(x => <div key={x.label} className="grid gap-1 p-4 sm:grid-cols-[180px_1fr]"><dt className="text-sm font-semibold text-ink-soft">{x.label}</dt><dd className="text-[15px] text-ink">{x.items}</dd></div>)}
            </dl>
            <h2 className="mt-10 font-display text-display-sm font-semibold text-navy">{a.notesTitle}</h2>
            <ul className="mt-4 space-y-3">{a.notes.map(n => <li key={n} className="flex gap-2.5 rounded-xl bg-caution-50 p-4 text-[15px] leading-relaxed text-ink ring-1 ring-caution-600/25"><Info className="mt-0.5 h-5 w-5 shrink-0 text-caution-600" aria-hidden="true" />{n}</li>)}</ul>
            <p className="mt-6"><Link to={path('security')} className="inline-flex items-center gap-1.5 font-semibold text-navy underline-offset-4 hover:underline">{a.securityLink}<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></p>
          </div>
          <FaqList title={a.faqTitle} faq={a.faq} id="h-arch-faq" />
        </div>
      </Section>
      <CtaBand callback={false} />
    </>
  );
}

/** Old names, kept until App.tsx imports SecurityPage / ArchitecturePage. */
export { SecurityPage as Security, ArchitecturePage as Architecture };
