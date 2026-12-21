import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ChevronDown, CircleDashed, Database, FolderKanban, GraduationCap, Layers, LifeBuoy, Minus, Plug, Server, Sparkles, Users, Wrench, type LucideIcon } from 'lucide-react';
import type { FeatureKey, PageDef } from '../i18n/routes';
import { useLocale } from '../i18n/context';
import { trailFor } from '../seo/head';
import { track } from '../lib/analytics';
import { packageKeys, type Cell, type PackageContent, type PackageKey, type ScopeNote } from '../content/pricing-keys';
import { PageHero } from '../components/PageHero';
import { CatalogLink } from '../components/CatalogLink';
import { Container, Eyebrow, LinkButton, Section, SectionHead } from '../components/ui';
import { PackageQuiz } from '../components/PackageQuiz';
import { CallbackForm } from '../components/CallbackForm';

const factorIcons: LucideIcon[] = [Users, FolderKanban, Layers, Database, Server, Plug, Sparkles, Wrench, GraduationCap, LifeBuoy];

/**
 * Indicative packaging of the real LandCore modules (LANDCORE-FEATURE-INVENTORY.md), in packageKeys order:
 * starter, business, professional, enterprise, onpremise. The page says the final packaging is set in the quote.
 * AI is always an option: the AI Gateway is off by default and needs an approved data policy and a monthly budget.
 */
const Y: Cell = 'yes', O: Cell = 'option', N: Cell = 'no';
const matrix: Record<FeatureKey | 'ai', [Cell, Cell, Cell, Cell, Cell]> = {
  projects: [Y, Y, Y, Y, Y], planning: [Y, Y, Y, Y, Y], inventory: [Y, Y, Y, Y, Y], legal: [O, Y, Y, Y, Y], investment: [N, O, Y, Y, Y],
  pricing: [Y, Y, Y, Y, Y], crm: [Y, Y, Y, Y, Y], sales: [Y, Y, Y, Y, Y], brokers: [O, Y, Y, Y, Y], marketing: [N, Y, Y, Y, Y], contracts: [O, Y, Y, Y, Y],
  finance: [N, Y, Y, Y, Y], accounting: [N, O, Y, Y, Y], operations: [N, N, O, Y, Y], handover: [N, O, Y, Y, Y],
  documents: [O, Y, Y, Y, Y], analytics: [Y, Y, Y, Y, Y], portals: [N, O, Y, Y, Y], administration: [Y, Y, Y, Y, Y], ai: [N, O, O, O, O],
};

function NoteBadge({ note, label, dark = false }: { note: ScopeNote; label: string; dark?: boolean }) {
  const cls = dark
    ? (note === 'service' ? 'bg-white/5 text-white/75 ring-white/20' : 'bg-amber-300/10 text-amber-100 ring-amber-200/30')
    : (note === 'service' ? 'bg-cloud-100 text-ink-muted ring-line-strong' : 'bg-caution-50 text-caution-800 ring-caution-600/30');
  return <span className={`ml-1.5 inline-flex shrink-0 items-center rounded-full px-2 py-0.5 align-middle text-[11.5px] font-semibold ring-1 ring-inset ${cls}`}>{label}</span>;
}

function CellMark({ cell, label }: { cell: Cell; label: string }) {
  if (cell === 'yes') return <><Check className="mx-auto h-5 w-5 text-navy" aria-hidden="true" /><span className="sr-only">{label}</span></>;
  if (cell === 'option') return <span className="inline-flex items-center gap-1 whitespace-nowrap text-[12.5px] font-semibold text-gold-700" title={label}><CircleDashed className="h-4 w-4" aria-hidden="true" /><span className="sr-only xl:not-sr-only">{label}</span></span>;
  return <><Minus className="mx-auto h-4 w-4 text-cloud-400" aria-hidden="true" /><span className="sr-only">{label}</span></>;
}

function PackageCard({ k, pk, dark = false, quoteUrl }: { k: PackageKey; pk: PackageContent; dark?: boolean; quoteUrl: string }) {
  const { c } = useLocale();
  const p = c.pricing;
  const rec = !!pk.recommended;
  return (
    <article data-testid={`package-${k}`} aria-labelledby={`pk-${k}`}
      className={`relative flex h-full flex-col rounded-2xl p-6 sm:p-7 ${dark ? 'on-dark bg-navy text-white ring-1 ring-white/10' : `bg-white shadow-card ${rec ? 'ring-2 ring-gold' : 'ring-1 ring-line'}`}`}>
      {rec && <span className="absolute -top-3 left-6 rounded-full bg-gold px-3 py-1 text-[12px] font-semibold text-navy">{p.recommended}</span>}
      <h3 id={`pk-${k}`} className={`font-display ${dark ? 'text-white' : 'text-navy'}`}>
        <span className={`block text-[13px] font-medium ${dark ? 'text-white/60' : 'text-ink-soft'}`}>LandCore</span>
        <span className="block text-[26px] font-semibold leading-tight tracking-[-0.02em]">{pk.name}</span>
      </h3>
      <p className={`mt-1.5 text-[14.5px] font-semibold leading-snug ${dark ? 'text-gold-300' : 'text-gold-700'}`}>{pk.tagline}</p>
      <p className={`mt-4 text-[14.5px] leading-relaxed ${dark ? 'text-white/75' : 'text-ink-muted'}`}><span className={`font-semibold ${dark ? 'text-white' : 'text-ink'}`}>{p.audienceLabel}: </span>{pk.audience}</p>
      <p className={`mt-5 border-t pt-4 font-display text-[17px] font-semibold ${dark ? 'border-white/10 text-white' : 'border-line text-navy'}`}>{p.priceLabel}</p>
      {pk.includesPrev && <p className={`mt-5 text-[14px] font-semibold ${dark ? 'text-white' : 'text-ink'}`}>{pk.includesPrev}</p>}
      <ul className={`${pk.includesPrev ? 'mt-3' : 'mt-5'} flex-1 space-y-2.5`}>
        {pk.items.map(it => (
          <li key={it.text} className={`flex gap-2.5 text-[14.5px] leading-snug ${dark ? 'text-white/85' : 'text-ink'}`}>
            <Check className={`mt-0.5 h-4 w-4 shrink-0 ${dark ? 'text-gold-300' : 'text-gold-600'}`} aria-hidden="true" />
            <span>{it.text}{it.note && it.note !== 'live' && <NoteBadge note={it.note} label={p.scopeNotes[it.note]} dark={dark} />}</span>
          </li>
        ))}
      </ul>
      <Link to={quoteUrl} onClick={() => track('click_pricing', { package: k, placement: 'pricing_card' })}
        className={`mt-7 inline-flex min-h-[46px] items-center justify-center rounded-lg px-4 py-2 text-center text-[14.5px] font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${rec || dark ? 'bg-gold-sheen text-navy hover:brightness-[1.06]' : 'bg-navy text-white hover:bg-navy-800'}`}>
        {pk.cta}
      </Link>
    </article>
  );
}

/** Module × package matrix: full table from md, one package at a time on phones (no horizontal page scroll). */
function Matrix() {
  const { c, path } = useLocale();
  const p = c.pricing;
  const [pick, setPick] = useState<number>(Math.max(0, packageKeys.findIndex(k => p.packages[k].recommended)));
  const rowLink = (row: FeatureKey | 'ai') => (row === 'ai' ? path('ai') : path(`feature:${row}`));
  return (
    <>
      <div className="relative hidden min-w-0 max-w-full overflow-x-auto rounded-2xl bg-white shadow-card ring-1 ring-line md:block" role="region" aria-labelledby="h-compare" tabIndex={0}>
        <table className="w-full min-w-[720px] border-collapse text-left text-[14.5px]">
          <caption className="sr-only">{p.tableTitle}</caption>
          <thead>
            <tr className="bg-navy text-white">
              <th scope="col" className="sticky left-0 z-10 bg-navy px-5 py-4 font-semibold">{p.tableModule}</th>
              {packageKeys.map(k => <th key={k} scope="col" className={`px-3 py-4 text-center font-display text-[15px] font-semibold ${p.packages[k].recommended ? 'bg-navy-700 text-gold-300' : ''}`}>{p.packages[k].name}</th>)}
            </tr>
          </thead>
          {p.tableGroups.map(g => (
            <tbody key={g.title}>
              <tr><th scope="colgroup" colSpan={packageKeys.length + 1} className="sticky left-0 bg-offwhite px-5 py-2.5 text-[13px] font-semibold text-gold-700">{g.title}</th></tr>
              {g.rows.map(row => (
                <tr key={row} className="border-t border-line transition-colors hover:bg-offwhite/60">
                  <th scope="row" className="sticky left-0 z-10 bg-white px-5 py-3 font-medium text-ink">
                    <Link to={rowLink(row)} className="hover:text-navy-600 hover:underline">{p.moduleNames[row]}</Link>
                  </th>
                  {matrix[row].map((cell, j) => (
                    <td key={j} className={`px-3 py-3 text-center ${p.packages[packageKeys[j]].recommended ? 'bg-gold-50/70' : ''}`}><CellMark cell={cell} label={p.cells[cell]} /></td>
                  ))}
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>

      <div className="md:hidden">
        <p className="mb-2 text-[13.5px] font-semibold text-ink-soft">{p.tablePick}</p>
        <div className="relative -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]" role="group" aria-label={p.tablePick}>
          {packageKeys.map((k, i) => (
            <button key={k} type="button" aria-pressed={pick === i} onClick={() => setPick(i)}
              className={`inline-flex h-10 shrink-0 items-center rounded-full px-4 text-[14px] font-semibold ring-1 ring-inset transition ${pick === i ? 'bg-navy text-white ring-navy' : 'bg-white text-ink-muted ring-line'}`}>{p.packages[k].name}</button>
          ))}
        </div>
        <div className="mt-4 overflow-hidden rounded-2xl bg-white ring-1 ring-line" aria-live="polite">
          {p.tableGroups.map(g => (
            <div key={g.title}>
              <p className="bg-offwhite px-4 py-2 text-[13px] font-semibold text-gold-700">{g.title}</p>
              <ul className="divide-y divide-line">
                {g.rows.map(row => {
                  const cell = matrix[row][pick];
                  return (
                    <li key={row} className="flex items-center justify-between gap-3 px-4 py-3">
                      <Link to={rowLink(row)} className={`text-[14.5px] ${cell === 'no' ? 'text-ink-soft' : 'font-medium text-ink'}`}>{p.moduleNames[row]}</Link>
                      <span className="shrink-0 text-[13px]">{cell === 'option'
                        ? <span className="inline-flex items-center gap-1 font-semibold text-gold-700"><CircleDashed className="h-4 w-4" aria-hidden="true" />{p.cells[cell]}</span>
                        : <CellMark cell={cell} label={p.cells[cell]} />}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

export function Pricing({ page }: { page: PageDef }) {
  const { c, locale, path } = useLocale();
  const p = c.pricing;
  const quoteUrl = (k?: PackageKey) => `${path('quote')}${k ? `?plan=${k}` : '?source=pricing'}`;
  const contactUrl = `${path('contact')}?source=pricing`;
  const demoUrl = `${path('demo')}?source=pricing`;
  const main: PackageKey[] = ['starter', 'business', 'professional'];
  const large: PackageKey[] = ['enterprise', 'onpremise'];

  return (
    <>
      <PageHero trail={trailFor(page, locale)} eyebrow={p.eyebrow} title={p.title} lead={p.lead}>
        <ul className="mt-7 flex flex-wrap gap-2">
          {p.heroPoints.map(h => (
            <li key={h} className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.08] px-3.5 py-1.5 text-[14px] font-medium text-white ring-1 ring-inset ring-white/15">
              <Check className="h-4 w-4 text-gold-300" aria-hidden="true" />{h}
            </li>
          ))}
        </ul>
        <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <LinkButton to={quoteUrl()} variant="primary" size="lg" event="click_pricing" arrow>{p.ctaQuote}</LinkButton>
          <LinkButton to={demoUrl} variant="white" size="lg" event="click_demo">{c.ui.cta.demo}</LinkButton>
        </div>
        <CatalogLink placement="pricing_hero" light className="mt-6" />
      </PageHero>

      <Section tone="offwhite" labelledBy="h-packages">
        <SectionHead eyebrow={p.packagesEyebrow} title={p.packagesTitle} lead={p.packagesLead} id="h-packages" />
        <div id="packages" className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {main.map(k => <PackageCard key={k} k={k} pk={p.packages[k]} quoteUrl={quoteUrl(k)} />)}
        </div>
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {large.map(k => <PackageCard key={k} k={k} pk={p.packages[k]} dark quoteUrl={quoteUrl(k)} />)}
        </div>
        <p className="mt-8 max-w-4xl text-[14px] leading-relaxed text-ink-muted">{p.scopeLegend}</p>
      </Section>

      <Section labelledBy="h-factors">
        <SectionHead eyebrow={p.factorsEyebrow} title={p.factorsTitle} lead={p.factorsLead} id="h-factors" />
        <ol className="grid grid-cols-2 gap-x-5 gap-y-7 sm:gap-x-8 lg:grid-cols-5">
          {p.factors.map((f, i) => {
            const Icon = factorIcons[i] ?? Check;
            return (
              <li key={f.title} className="border-t border-line pt-5">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy text-gold-300"><Icon className="h-5 w-5" aria-hidden="true" /></span>
                  <span className="font-display text-[13px] font-semibold text-ink-soft" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                </div>
                <h3 className="mt-4 font-display text-[16.5px] font-semibold leading-snug text-navy">{f.title}</h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-ink-muted">{f.text}</p>
              </li>
            );
          })}
        </ol>
      </Section>

      <Section tone="offwhite" labelledBy="h-compare">
        <SectionHead eyebrow={p.tableEyebrow} title={p.tableTitle} lead={p.tableLead} id="h-compare" />
        <Matrix />
        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-[13.5px] text-ink-muted" aria-hidden="true">
          <span className="inline-flex items-center gap-1.5"><Check className="h-4 w-4 text-navy" />{p.cells.yes}</span>
          <span className="inline-flex items-center gap-1.5"><CircleDashed className="h-4 w-4 text-gold-700" />{p.cells.option}</span>
          <span className="inline-flex items-center gap-1.5"><Minus className="h-4 w-4 text-cloud-400" />{p.cells.no}</span>
        </div>
        <p className="mt-4 rounded-xl bg-white p-4 text-[14.5px] leading-relaxed text-ink ring-1 ring-line">{p.tableNote}</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <LinkButton to={quoteUrl()} variant="primary" event="click_pricing" arrow>{p.ctaQuote}</LinkButton>
          <LinkButton to={contactUrl} variant="outline" event="click_consultation">{c.ui.cta.consult}</LinkButton>
        </div>
      </Section>

      <Section labelledBy="h-quiz">
        <SectionHead eyebrow={p.quiz.eyebrow} title={p.quiz.title} lead={p.quiz.lead} id="h-quiz" />
        <PackageQuiz />
      </Section>

      <Section tone="offwhite" labelledBy="h-pricing-faq">
        <div className="grid gap-10 lg:grid-cols-[1fr_2fr]">
          <h2 id="h-pricing-faq" className="font-display text-display-md font-semibold text-navy">{p.faqTitle}</h2>
          <div className="divide-y divide-line rounded-2xl bg-white ring-1 ring-line">
            {p.faq.map((f, i) => (
              <details key={f.q} className="group px-5 py-4" open={i === 0}>
                <summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-[15.5px] font-semibold text-navy marker:hidden">{f.q}<ChevronDown className="mt-0.5 h-5 w-5 shrink-0 text-ink-soft transition group-open:rotate-180" aria-hidden="true" /></summary>
                <p className="mt-3 text-[15px] leading-relaxed text-ink-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </Section>

      <section className="on-dark relative isolate overflow-hidden bg-navy-deep py-20 text-white sm:py-24" aria-labelledby="h-pricing-final">
        <div className="lc-grid-dark lc-fade-mask pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_85%_10%,rgba(212,175,107,0.18),transparent_45%)]" aria-hidden="true" />
        <Container>
          <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:items-center">
            <div>
              <Eyebrow light>{p.eyebrow}</Eyebrow>
              <h2 id="h-pricing-final" className="font-display text-display-md font-semibold">{p.finalTitle}</h2>
              <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/75">{p.finalText}</p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <LinkButton to={quoteUrl()} variant="primary" size="lg" event="click_pricing" arrow>{p.ctaQuote}</LinkButton>
                <LinkButton to={demoUrl} variant="white" size="lg" event="click_demo">{c.ui.cta.demo}</LinkButton>
              </div>
              <p className="mt-6 max-w-2xl text-[14px] text-white/65">{p.finalNote}</p>
            </div>
            <CallbackForm placement="pricing" />
          </div>
        </Container>
      </section>
    </>
  );
}
