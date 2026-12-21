import { Check, Download, ExternalLink, FileText, Printer } from 'lucide-react';
import type { Locale, PageDef } from '../i18n/routes';
import { formatDate, useLocale } from '../i18n/context';
import { trailFor } from '../seo/head';
import { track } from '../lib/analytics';
import { catalog, catalogFileName, catalogHref, formatSize, type CatalogEdition } from '../config/catalog';
import { PageHero } from '../components/PageHero';
import { Section, SectionHead } from '../components/ui';
import { CtaBand } from '../components/CtaBand';

/**
 * /vi/catalog, /en/catalog – the LandCore product catalog (PDF), one card per language edition.
 * "View online" opens the Digital edition in a new tab (the browser's PDF viewer); "Download PDF" uses the download
 * attribute (Digital edition), with a secondary link to the high-quality Print edition. Nothing is downloaded on page load.
 * Files, page counts and sizes: src/config/catalog.ts. Events: catalog_view, catalog_download (lib/analytics.ts).
 */
function CatalogCard({ lang }: { lang: Locale }) {
  const { c, locale } = useLocale();
  const t = c.pages.catalog;
  const card = t.cards[lang];
  const ed = catalog.editions[lang];
  const placement = 'catalog_page';
  const onView = () => track('catalog_view', { lang, edition: 'digital', placement, language: locale });
  const onDownload = (edition: CatalogEdition) => () => track('catalog_download', { lang, edition, placement, language: locale });
  const pdfAttrs = { type: 'application/pdf', hrefLang: lang } as const;
  const id = `catalog-${lang}`;
  return (
    <article className="lc-card relative flex flex-col overflow-hidden sm:flex-row" aria-labelledby={`${id}-title`} data-testid={id}>
      <span className="absolute inset-x-0 top-0 z-10 h-1 bg-gold-sheen" aria-hidden="true" />
      {/* Cover: also opens the online edition (duplicate of the button, so hidden from assistive tech and the tab order). */}
      <a href={catalogHref(lang, 'digital')} {...pdfAttrs} target="_blank" rel="noopener" tabIndex={-1} aria-hidden="true" onClick={onView}
        className="group relative flex shrink-0 items-center justify-center bg-navy-deep px-10 py-9 sm:w-[40%] sm:px-6 lg:px-7">
        <div className="lc-grid-dark pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
        <img src={ed.coverSmall} srcSet={`${ed.coverSmall} 600w, ${ed.cover} ${ed.coverSize[0]}w`} sizes="(min-width: 1024px) 240px, (min-width: 640px) 40vw, 70vw"
          width={ed.coverSize[0]} height={ed.coverSize[1]} alt="" loading="lazy" decoding="async"
          className="relative w-full max-w-[180px] rounded-[3px] sm:max-w-[250px] shadow-[0_24px_48px_-12px_rgba(0,0,0,0.6)] ring-1 ring-white/10 transition-transform duration-300 ease-brand group-hover:-translate-y-1" />
      </a>
      <div className="flex flex-1 flex-col p-6 sm:p-7 lg:p-8">
        <p><span lang={lang} className="inline-flex items-center rounded-full bg-gold/10 px-2.5 py-0.5 text-[12px] font-semibold uppercase tracking-wider text-gold-700 ring-1 ring-inset ring-gold/30">{card.badge}</span></p>
        <h3 id={`${id}-title`} className="mt-3 font-display text-[22px] font-semibold leading-snug text-navy">{card.title}</h3>
        <p className="mt-3 text-[15px] leading-relaxed text-ink-muted">{card.text}</p>
        <ul className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[13.5px] text-ink-muted">
          <li className="flex items-center gap-1.5 font-semibold text-ink"><FileText className="h-4 w-4 text-navy" aria-hidden="true" /><span className="tabular" data-testid={`${id}-pages`}>{t.pages.replace('{n}', String(ed.pages))}</span></li>
          <li>{t.format}</li>
          <li>{t.updated}: <span className="tabular">{formatDate(catalog.updated, locale)}</span></li>
        </ul>
        <div className="mt-6 flex flex-col gap-3 sm:mt-auto sm:pt-6">
          <a href={catalogHref(lang, 'digital')} {...pdfAttrs} target="_blank" rel="noopener" onClick={onView} data-testid={`${id}-view`}
            className="inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-navy px-5 text-[15px] font-semibold text-white shadow-sm transition hover:bg-navy-800">
            <ExternalLink className="h-4 w-4" aria-hidden="true" />{t.view}<span className="sr-only"> {t.newTab}</span>
          </a>
          <a href={catalogHref(lang, 'digital')} {...pdfAttrs} download={catalogFileName(lang, 'digital')} onClick={onDownload('digital')} data-testid={`${id}-download`}
            className="inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-gold-sheen px-5 text-[15px] font-semibold text-navy shadow-gold transition hover:brightness-[1.06]">
            <Download className="h-4 w-4" aria-hidden="true" />{t.download}<span className="text-[13px] font-medium text-navy/75">({formatSize(ed.digital.sizeMB, locale)})</span>
          </a>
        </div>
        <a href={catalogHref(lang, 'print')} {...pdfAttrs} download={catalogFileName(lang, 'print')} onClick={onDownload('print')} data-testid={`${id}-download-print`}
          className="mt-4 inline-flex items-start gap-2 self-start text-[14px] font-semibold text-navy underline-offset-4 hover:text-gold-700 hover:underline">
          <Printer className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{t.print} <span className="font-normal text-ink-muted">· {t.printHint} · PDF {formatSize(ed.print.sizeMB, locale)}</span></span>
        </a>
      </div>
    </article>
  );
}

export function CatalogPage({ page }: { page: PageDef }) {
  const { c, locale } = useLocale();
  const t = c.pages.catalog;
  const order: Locale[] = locale === 'vi' ? ['vi', 'en'] : ['en', 'vi'];
  return (
    <>
      <PageHero trail={trailFor(page, locale)} eyebrow={t.eyebrow} title={t.title} lead={t.lead}>
        <ul className="mt-7 flex flex-wrap gap-2">
          {t.heroPoints.map(h => (
            <li key={h} className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.08] px-3.5 py-1.5 text-[14px] font-medium text-white ring-1 ring-inset ring-white/15">
              <Check className="h-4 w-4 text-gold-300" aria-hidden="true" />{h}
            </li>
          ))}
        </ul>
      </PageHero>

      <Section tone="offwhite" labelledBy="h-catalog-editions" size="sm">
        <h2 id="h-catalog-editions" className="sr-only">{t.cardsTitle}</h2>
        <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
          {order.map(l => <CatalogCard key={l} lang={l} />)}
        </div>
        <p className="mt-6 text-[13.5px] leading-relaxed text-ink-soft">{t.note}</p>
      </Section>

      <Section labelledBy="h-catalog-inside">
        <SectionHead eyebrow={t.insideEyebrow} title={t.insideTitle} lead={t.insideLead} id="h-catalog-inside" />
        <ol className="grid gap-px overflow-hidden rounded-2xl bg-line ring-1 ring-line sm:grid-cols-2 lg:grid-cols-3">
          {t.inside.map((x, i) => (
            <li key={x.title} className="bg-white p-6 sm:p-7">
              <span className="font-sora text-[13px] font-semibold tracking-[0.18em] text-gold-700 tabular" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="mt-3 font-display text-[18px] font-semibold leading-snug text-navy">{x.title}</h3>
              <p className="mt-2 text-[14.5px] leading-relaxed text-ink-muted">{x.text}</p>
            </li>
          ))}
        </ol>
      </Section>

      <CtaBand title={t.ctaTitle} text={t.ctaText} query="?source=catalog" />
    </>
  );
}
