import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen } from 'lucide-react';
import { useLocale } from '../i18n/context';
import { track } from '../lib/analytics';

/**
 * Small "Download product catalog" link to /{lang}/catalog, used under the hero buttons (home, platform, solutions, pricing),
 * on the contact page and in the footer. It never downloads anything itself: the catalog page offers the PDFs.
 * Tracks `click_catalog` with the placement (e.g. "home_hero", "footer").
 * `light`: on a dark (navy) surface.
 */
export function CatalogLink({ placement, light = false, className = '' }: { placement: string; light?: boolean; className?: string }) {
  const { c, path, locale } = useLocale();
  const t = c.ui.catalog;
  return (
    <Link to={path('catalog')} data-testid={`catalog-cta-${placement}`} onClick={() => track('click_catalog', { placement, language: locale })}
      className={`group inline-flex items-center gap-2.5 text-[14.5px] font-semibold ${light ? 'text-white/85 hover:text-white' : 'text-navy hover:text-gold-700'} ${className}`}>
      <span className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset ${light ? 'bg-gold/10 text-gold-300 ring-gold/30' : 'bg-navy text-gold-300 ring-navy'}`}>
        <BookOpen className="h-4 w-4" aria-hidden="true" />
      </span>
      <span>
        {t.cta}
        <span className={`ml-2 text-[12.5px] font-medium ${light ? 'text-white/60' : 'text-ink-soft'}`}>{t.hint}</span>
      </span>
      <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
    </Link>
  );
}
