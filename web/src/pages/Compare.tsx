import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, Check, ChevronDown, CircleCheck, Info, X } from 'lucide-react';
import type { PageDef } from '../i18n/routes';
import { useLocale } from '../i18n/context';
import { trailFor } from '../seo/head';
import type { ShotId } from '../content/shots';
import { PageHero } from '../components/PageHero';
import { Gallery } from '../components/Shot';
import { LinkButton, Section, SectionHead } from '../components/ui';
import { CtaBand } from '../components/CtaBand';

/** Real screenshots only (see content/shots.ts) – the "product tour" in place of a video. */
const tourShots: ShotId[] = ['inventoryGrid', 'holds', 'salesGate', 'receivables', 'commission', 'approvals', 'dashExecutive', 'auditLog'];

export function Compare({ page }: { page: PageDef }) {
  const { c, locale, path } = useLocale();
  const p = c.compare;
  return (
    <>
      <PageHero trail={trailFor(page, locale)} eyebrow={p.eyebrow} title={p.title} lead={p.lead}
        aside={
          <div className="mx-auto hidden w-full max-w-lg overflow-hidden rounded-2xl bg-white/[0.04] lg:block ring-1 ring-white/12 backdrop-blur-sm lg:ml-auto lg:mr-0" aria-hidden="true">
            <div className="grid grid-cols-[1.25fr_1fr_1fr] border-b border-white/10 text-[12.5px] font-semibold">
              <span className="px-4 py-3 text-white/55">{p.colTopic}</span>
              <span className="px-3 py-3 text-center text-white/60">{p.colSheets.split(' / ')[0]}</span>
              <span className="bg-gold/10 px-3 py-3 text-center text-gold-300">{p.colLandcore}</span>
            </div>
            {p.rows.slice(0, 7).map(r => (
              <div key={r.topic} className="grid grid-cols-[1.25fr_1fr_1fr] border-b border-white/[0.06] last:border-0">
                <span className="px-4 py-2.5 text-[13.5px] text-white/85">{r.topic}</span>
                <span className="flex items-center justify-center"><X className="h-4 w-4 text-white/35" /></span>
                <span className="flex items-center justify-center bg-gold/10"><Check className="h-4 w-4 text-gold-300" /></span>
              </div>
            ))}
          </div>
        }>
        <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <LinkButton to={`${path('demo')}?source=compare`} variant="primary" size="lg" event="click_demo" arrow>{c.ui.cta.demo}</LinkButton>
          <LinkButton to={path('pricing')} variant="white" size="lg" event="click_pricing">{c.ui.nav.pricing}</LinkButton>
        </div>
      </PageHero>

      <Section labelledBy="h-cmp-table">
        <SectionHead title={p.tableTitle} id="h-cmp-table" />
        <div className="relative hidden min-w-0 max-w-full overflow-x-auto rounded-2xl shadow-card ring-1 ring-line md:block">
          <table className="w-full min-w-[720px] border-collapse text-left text-[14.5px]" data-testid="compare-table">
            <caption className="sr-only">{p.tableTitle}</caption>
            <thead>
              <tr className="bg-navy text-white">
                <th scope="col" className="w-[18%] px-4 py-3.5 font-semibold">{p.colTopic}</th>
                <th scope="col" className="w-[41%] px-4 py-3.5 font-semibold">{p.colSheets}</th>
                <th scope="col" className="w-[41%] bg-navy-700 px-4 py-3.5 font-semibold text-gold-300">{p.colLandcore}</th>
              </tr>
            </thead>
            <tbody>
              {p.rows.map((r, i) => (
                <tr key={r.topic} className={i % 2 ? 'bg-offwhite' : 'bg-white'}>
                  <th scope="row" className="px-4 py-3 align-top font-semibold text-ink">{r.topic}</th>
                  <td className="px-4 py-3 align-top text-ink-muted">{r.sheets}</td>
                  <td className="bg-gold-50/60 px-4 py-3 align-top text-ink">{r.landcore}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ul className="space-y-3 md:hidden">
          {p.rows.map((r, i) => (
            <li key={r.topic}><details className="group overflow-hidden rounded-2xl bg-white ring-1 ring-line" open={i < 2}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 bg-navy px-4 py-3 font-display text-[15px] font-semibold text-white marker:hidden">{r.topic}<ChevronDown className="h-4 w-4 shrink-0 text-gold-300 transition group-open:rotate-180" aria-hidden="true" /></summary>
              <div className="px-4 py-3">
                <p className="text-[12.5px] font-semibold text-ink-soft">{p.colSheets}</p>
                <p className="mt-1 text-[14.5px] leading-relaxed text-ink-muted">{r.sheets}</p>
              </div>
              <div className="border-t border-gold/30 bg-gold-50/70 px-4 py-3">
                <p className="text-[12.5px] font-semibold text-gold-700">{p.colLandcore}</p>
                <p className="mt-1 text-[14.5px] leading-relaxed text-ink">{r.landcore}</p>
              </div>
            </details></li>
          ))}
        </ul>
      </Section>

      <Section tone="offwhite" labelledBy="h-cmp-hidden">
        <SectionHead title={p.hiddenTitle} id="h-cmp-hidden" />
        <ul className="grid gap-5 sm:grid-cols-2">
          {p.hidden.map(h => (
            <li key={h.title} className="rounded-2xl bg-white p-6 ring-1 ring-line">
              <h3 className="flex items-center gap-2 font-display text-[17px] font-semibold text-navy"><AlertTriangle className="h-5 w-5 text-gold-700" aria-hidden="true" />{h.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-muted">{h.text}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section labelledBy="h-cmp-signs">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <h2 id="h-cmp-signs" className="font-display text-display-sm font-semibold text-navy">{p.signsTitle}</h2>
            <ol className="mt-5 space-y-3">
              {p.signs.map((s, i) => (
                <li key={s} className="flex gap-3 text-[15.5px] leading-relaxed text-ink">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-navy text-[13px] font-semibold text-white" aria-hidden="true">{i + 1}</span>{s}
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h2 className="font-display text-display-sm font-semibold text-navy">{p.stillFineTitle}</h2>
            <ul className="mt-5 space-y-3">
              {p.stillFine.map(s => <li key={s} className="flex gap-2.5 rounded-xl bg-success-50 p-4 text-[15px] leading-relaxed text-ink ring-1 ring-success-600/20"><CircleCheck className="mt-0.5 h-5 w-5 shrink-0 text-success-700" aria-hidden="true" />{s}</li>)}
            </ul>
          </div>
        </div>
      </Section>

      <Section tone="offwhite" labelledBy="h-cmp-migration">
        <SectionHead title={p.migrationTitle} id="h-cmp-migration" />
        <ol className="grid gap-5 md:grid-cols-2 lg:grid-cols-5">
          {p.migration.map((m, i) => (
            <li key={m.title} className="rounded-2xl bg-white p-5 ring-1 ring-line">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy font-display text-[16px] font-semibold text-gold-300" aria-hidden="true">{i + 1}</span>
              <h3 className="mt-4 font-display text-[16.5px] font-semibold leading-snug text-navy">{m.title}</h3>
              <p className="mt-2 text-[14.5px] leading-relaxed text-ink-muted">{m.text}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section labelledBy="h-tour" id="product-tour">
        <SectionHead eyebrow={c.ui.tour.eyebrow} title={p.galleryTitle} lead={p.galleryLead} id="h-tour" />
        <Gallery ids={tourShots} />
      </Section>

      <Section tone="offwhite" labelledBy="h-cmp-limits">
        <SectionHead title={p.limitsTitle} id="h-cmp-limits" />
        <ul className="grid gap-4 md:grid-cols-2">
          {p.limits.map(l => <li key={l} className="flex gap-2.5 rounded-xl bg-caution-50 p-4 text-[15px] leading-relaxed text-ink ring-1 ring-caution-600/25"><Info className="mt-0.5 h-5 w-5 shrink-0 text-caution-600" aria-hidden="true" />{l}</li>)}
        </ul>
      </Section>

      <Section labelledBy="h-cmp-faq">
        <SectionHead title={p.faqTitle} id="h-cmp-faq" />
        <dl className="grid gap-4 lg:grid-cols-2">
          {p.faq.map(f => (
            <div key={f.q} className="rounded-2xl bg-offwhite p-6 ring-1 ring-line">
              <dt className="font-display text-[17px] font-semibold text-navy">{f.q}</dt>
              <dd className="mt-2 text-[15px] leading-relaxed text-ink-muted">{f.a}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[15px] font-semibold">
          <Link to={path('resources')} className="inline-flex items-center gap-1.5 text-navy hover:underline"><Check className="h-4 w-4" aria-hidden="true" />{c.ui.resourcesNav}<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
        </p>
      </Section>

      <CtaBand title={p.ctaTitle} text={p.ctaText} query="?source=compare" callback={false} />
    </>
  );
}
