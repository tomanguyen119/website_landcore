import { Link } from 'react-router-dom';
import { Check, CircleDashed, Database, FolderKanban, GraduationCap, Layers, LifeBuoy, Minus, Plug, Server, Sparkles, Users, Wrench, type LucideIcon } from 'lucide-react';
import type { FeatureKey, PageDef } from '../i18n/routes';
import { useLocale } from '../i18n/context';
import { trailFor } from '../seo/head';
import { track } from '../lib/analytics';
import { packageKeys, type Cell, type PackageKey, type ScopeNote } from '../content/pricing-keys';
import { PageHero } from '../components/PageHero';
import { Container, LinkButton, Section, SectionHead } from '../components/ui';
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

function NoteBadge({ note, label }: { note: ScopeNote; label: string }) {
  const cls = note === 'service' ? 'bg-cloud-100 text-ink-muted ring-line-strong' : 'bg-caution-50 text-caution-800 ring-caution-600/30';
  return <span className={`ml-1.5 inline-flex shrink-0 items-center rounded-full px-2 py-0.5 align-middle text-[11.5px] font-semibold ring-1 ring-inset ${cls}`}>{label}</span>;
}

function CellMark({ cell, label }: { cell: Cell; label: string }) {
  if (cell === 'yes') return <><Check className="mx-auto h-5 w-5 text-navy" aria-hidden="true" /><span className="sr-only">{label}</span></>;
  if (cell === 'option') return <span className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-gold-700"><CircleDashed className="h-4 w-4" aria-hidden="true" />{label}</span>;
  return <><Minus className="mx-auto h-4 w-4 text-cloud-400" aria-hidden="true" /><span className="sr-only">{label}</span></>;
}

export function Pricing({ page }: { page: PageDef }) {
  const { c, locale, path } = useLocale();
  const p = c.pricing;
  const quoteUrl = (k?: PackageKey) => `${path('quote')}${k ? `?plan=${k}` : '?source=pricing'}`;
  const contactUrl = `${path('contact')}?source=pricing`;
  const demoUrl = `${path('demo')}?source=pricing`;

  return (
    <>
      <PageHero trail={trailFor(page, locale)} eyebrow={p.eyebrow} title={p.title} lead={p.lead}>
        <ul className="mt-6 flex flex-wrap gap-2">
          {p.heroPoints.map(h => (
            <li key={h} className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-[14px] font-medium text-ink ring-1 ring-line">
              <Check className="h-4 w-4 text-gold-600" aria-hidden="true" />{h}
            </li>
          ))}
        </ul>
        <div className="mt-8 flex flex-wrap gap-3">
          <LinkButton to={quoteUrl()} variant="accent" size="lg" event="click_pricing" arrow>{p.ctaQuote}</LinkButton>
          <LinkButton to={demoUrl} variant="outline" size="lg" event="click_demo">{p.ctaDemo}</LinkButton>
        </div>
      </PageHero>

      <Section tone="canvas" labelledBy="h-packages">
        <SectionHead eyebrow={p.packagesEyebrow} title={p.packagesTitle} lead={p.packagesLead} id="h-packages" />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5" id="packages">
          {packageKeys.map(k => {
            const pk = p.packages[k];
            const rec = !!pk.recommended;
            return (
              <article key={k} data-testid={`package-${k}`} aria-labelledby={`pk-${k}`}
                className={`relative flex flex-col rounded-2xl bg-white p-6 shadow-card ${rec ? 'ring-2 ring-gold' : 'ring-1 ring-line'}`}>
                {rec && <span className="absolute -top-3 left-6 rounded-full bg-gold px-3 py-1 text-[12px] font-bold uppercase tracking-wider text-navy">{p.recommended}</span>}
                <h3 id={`pk-${k}`} className="font-display text-navy">
                  <span className="block text-[12px] font-bold uppercase tracking-[0.16em] text-ink-soft">LandCore</span>
                  <span className="block text-[25px] font-extrabold uppercase leading-tight">{pk.name}</span>
                </h3>
                <p className="mt-2 text-[13px] font-semibold uppercase leading-snug tracking-[0.06em] text-gold-700">{pk.tagline}</p>
                <p className="mt-4 text-[12px] font-bold uppercase tracking-wider text-ink-soft">{p.audienceLabel}</p>
                <p className="mt-1 text-[14.5px] leading-relaxed text-ink-muted">{pk.audience}</p>
                <p className="mt-4 border-t border-line pt-4 font-display text-[18px] font-bold text-navy">{p.priceLabel}</p>
                {pk.includesPrev && <p className="mt-5 text-[14px] font-semibold text-ink">{pk.includesPrev}</p>}
                <ul className={`${pk.includesPrev ? 'mt-3' : 'mt-5'} flex-1 space-y-2.5`}>
                  {pk.items.map(it => (
                    <li key={it.text} className="flex gap-2.5 text-[14.5px] leading-snug text-ink">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" aria-hidden="true" />
                      <span>{it.text}{it.note && it.note !== 'live' && <NoteBadge note={it.note} label={p.scopeNotes[it.note]} />}</span>
                    </li>
                  ))}
                </ul>
                <Link to={quoteUrl(k)} onClick={() => track('click_pricing', { package: k, placement: 'pricing_card' })}
                  className={`mt-6 inline-flex min-h-[44px] items-center justify-center rounded-lg px-4 py-2 text-center text-[14.5px] font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${rec ? 'bg-gold text-navy hover:bg-gold-300' : 'bg-navy text-white hover:bg-navy-700'}`}>
                  {pk.cta}
                </Link>
              </article>
            );
          })}
        </div>
        <p className="mt-8 text-[14px] leading-relaxed text-ink-muted">{p.scopeLegend}</p>
      </Section>

      <Section labelledBy="h-factors">
        <SectionHead eyebrow={p.factorsEyebrow} title={p.factorsTitle} lead={p.factorsLead} id="h-factors" />
        <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {p.factors.map((f, i) => {
            const Icon = factorIcons[i] ?? Check;
            return (
              <li key={f.title} className="rounded-2xl bg-offwhite p-5 ring-1 ring-line">
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy text-gold"><Icon className="h-5 w-5" aria-hidden="true" /></span>
                  <span className="font-display text-[13px] font-bold text-ink-soft" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                </div>
                <h3 className="mt-4 font-display text-[16.5px] font-bold leading-snug text-navy">{f.title}</h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-ink-muted">{f.text}</p>
              </li>
            );
          })}
        </ol>
      </Section>

      <Section tone="canvas" labelledBy="h-compare">
        <SectionHead eyebrow={p.tableEyebrow} title={p.tableTitle} lead={p.tableLead} id="h-compare" />
        <div className="overflow-x-auto rounded-2xl bg-white ring-1 ring-line" role="region" aria-labelledby="h-compare" tabIndex={0}>
          <table className="w-full min-w-[760px] border-collapse text-left text-[14.5px]">
            <caption className="sr-only">{p.tableTitle}</caption>
            <thead>
              <tr className="bg-navy text-white">
                <th scope="col" className="sticky left-0 z-10 bg-navy px-4 py-3.5 font-semibold">{p.tableModule}</th>
                {packageKeys.map(k => <th key={k} scope="col" className={`px-3 py-3.5 text-center font-semibold uppercase tracking-wide ${p.packages[k].recommended ? 'bg-navy-700 text-gold' : ''}`}>{p.packages[k].name}</th>)}
              </tr>
            </thead>
            {p.tableGroups.map(g => (
              <tbody key={g.title}>
                <tr><th scope="colgroup" colSpan={packageKeys.length + 1} className="bg-navy-50 px-4 py-2 text-[12.5px] font-bold uppercase tracking-wider text-navy">{g.title}</th></tr>
                {g.rows.map(row => (
                  <tr key={row} className="border-t border-line">
                    <th scope="row" className="sticky left-0 z-10 bg-white px-4 py-3 font-medium text-ink">
                      <Link to={row === 'ai' ? path('ai') : path(`feature:${row}`)} className="hover:text-navy-600 hover:underline">{p.moduleNames[row]}</Link>
                    </th>
                    {matrix[row].map((cell, j) => (
                      <td key={j} className={`px-3 py-3 text-center ${p.packages[packageKeys[j]].recommended ? 'bg-gold-50/60' : ''}`}><CellMark cell={cell} label={p.cells[cell]} /></td>
                    ))}
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </div>
        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-[13.5px] text-ink-muted" aria-hidden="true">
          <span className="inline-flex items-center gap-1.5"><Check className="h-4 w-4 text-navy" />{p.cells.yes}</span>
          <span className="inline-flex items-center gap-1.5"><CircleDashed className="h-4 w-4 text-gold-700" />{p.cells.option}</span>
          <span className="inline-flex items-center gap-1.5"><Minus className="h-4 w-4 text-cloud-400" />{p.cells.no}</span>
        </div>
        <p className="mt-4 rounded-xl bg-white p-4 text-[14.5px] leading-relaxed text-ink ring-1 ring-line">{p.tableNote}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <LinkButton to={quoteUrl()} variant="primary" event="click_pricing" arrow>{p.ctaQuote}</LinkButton>
          <LinkButton to={contactUrl} variant="outline" event="click_consultation">{p.ctaContact}</LinkButton>
        </div>
      </Section>

      <Section labelledBy="h-quiz">
        <SectionHead eyebrow={p.quiz.eyebrow} title={p.quiz.title} lead={p.quiz.lead} id="h-quiz" />
        <PackageQuiz />
      </Section>

      <Section tone="canvas" labelledBy="h-pricing-faq">
        <SectionHead title={p.faqTitle} id="h-pricing-faq" />
        <dl className="grid gap-4 lg:grid-cols-2">
          {p.faq.map(f => (
            <div key={f.q} className="rounded-2xl bg-white p-6 ring-1 ring-line">
              <dt className="font-display text-[17px] font-bold text-navy">{f.q}</dt>
              <dd className="mt-2 text-[15px] leading-relaxed text-ink-muted">{f.a}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <section className="relative overflow-hidden bg-navy py-16 text-white sm:py-20" aria-labelledby="h-pricing-final">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_10%,rgba(212,175,107,0.22),transparent_45%)]" aria-hidden="true" />
        <Container className="relative text-center">
          <h2 id="h-pricing-final" className="mx-auto max-w-3xl font-display text-3xl font-bold uppercase leading-tight sm:text-[36px]">{p.finalTitle}</h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-white/85">{p.finalText}</p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:flex-wrap">
            <LinkButton to={quoteUrl()} variant="accent" size="lg" event="click_pricing" arrow className="uppercase">{p.ctaQuote}</LinkButton>
            <LinkButton to={demoUrl} variant="white" size="lg" event="click_demo">{p.ctaDemo}</LinkButton>
          </div>
          <p className="mx-auto mt-6 max-w-2xl text-[14px] text-white/75">{p.finalNote}</p>
          <div className="mx-auto mt-10 max-w-3xl text-left"><CallbackForm placement="pricing" /></div>
        </Container>
      </section>
    </>
  );
}
