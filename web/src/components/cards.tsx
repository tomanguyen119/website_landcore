import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import type { ArticleKey, FeatureKey, IndustryKey, SolutionKey } from '../i18n/routes';
import { formatDate, useLocale } from '../i18n/context';
import type { Content } from '../content';
import { shotFiles, shotSize, shotSrc, shotSrcSet, type ShotId } from '../content/shots';
import type { FeatureStatus } from '../content/types';
import { FeatureIcon, IndustryIcon, SolutionIcon } from './icons';
import { StatusBadge } from './ui';
import { MasterPlanLines } from './motifs';
import { useShotStatus } from './Shot';

/* ---------- Data access against the shared contracts (features are added by A2 / the integrator) ---------- */

export interface FeatureLite {
  key: FeatureKey; product?: string; name: string; short: string; pillar?: 'land' | 'ai' | 'enterprise' | 'development';
  shots?: ShotId[]; related?: FeatureKey[]; status?: FeatureStatus;
}
/** content(locale).features, typed loosely so this file compiles before/after the features bundle lands. */
export const featuresOf = (c: Content): Partial<Record<FeatureKey, FeatureLite>> =>
  ((c as unknown as { features?: Partial<Record<FeatureKey, FeatureLite>> }).features) ?? {};

interface ArticleLite { key: string; title: string; description: string; cover?: string; topic?: string; category?: string; published: string; readingMinutes?: number }
const coverOf = (cover?: string): { src: string; srcSet?: string; width: number; height: number } | undefined => {
  if (!cover) return undefined;
  if (cover in shotFiles) { const id = cover as ShotId; return { src: shotSrc(id, true), srcSet: shotSrcSet(id), ...shotSize(id) }; }
  if (cover.startsWith('/')) return { src: cover, width: 1200, height: 675 };
  return undefined;
};

/* ---------- Cards ---------- */

export function FeatureCard({ k, compact = false }: { k: FeatureKey; compact?: boolean }) {
  const { c, path } = useLocale();
  const f = featuresOf(c)[k];
  if (!f) return null;
  return (
    <Link to={path(`feature:${k}`)} className="lc-card lc-card-hover group flex h-full flex-col p-6">
      <span className="flex items-start justify-between gap-3">
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-navy text-gold-300"><FeatureIcon k={k} className="h-5 w-5" /></span>
        {f.status && f.status !== 'live' && <StatusBadge status={f.status} />}
      </span>
      <span className="mt-5 font-display text-[18px] font-semibold leading-snug text-navy">{f.name}</span>
      {!compact && <span className="mt-2 flex-1 text-[14.5px] leading-relaxed text-ink-muted">{f.short}</span>}
      <span className="mt-5 inline-flex items-center gap-1.5 text-[14px] font-semibold text-navy group-hover:text-gold-700">{c.ui.cta.details}<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" /></span>
    </Link>
  );
}

export function SolutionCard({ k }: { k: SolutionKey }) {
  const { c, path } = useLocale();
  const s = c.solutions[k] as { name: string; short: string; product?: string };
  return (
    <Link to={path(`solution:${k}`)} className="lc-card lc-card-hover group flex h-full flex-col p-6">
      <span className="inline-flex h-12 w-12 items-center justify-center rounded-lg bg-navy text-gold-300"><SolutionIcon k={k} /></span>
      {s.product && <span className="mt-5 text-[11.5px] font-semibold uppercase tracking-[0.14em] text-gold-700">{s.product}</span>}
      <span className="mt-1.5 font-display text-xl font-semibold text-navy">{s.name}</span>
      <span className="mt-2 flex-1 text-[15px] leading-relaxed text-ink-muted">{s.short}</span>
      <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-navy group-hover:text-gold-700">{c.ui.cta.details}<ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" /></span>
    </Link>
  );
}

/** Industry card with a numbered parcel header; `dark` for navy sections. */
export function IndustryCard({ k, index, dark = false }: { k: IndustryKey; index?: number; dark?: boolean }) {
  const { c, path } = useLocale();
  const s = c.industries[k] as { name: string; short: string };
  return (
    <Link to={path(`industry:${k}`)} className={`group relative flex h-full flex-col overflow-hidden p-6 ${dark ? 'lc-card-dark hover:bg-white/[0.07] hover:ring-gold/40' : 'lc-card lc-card-hover'}`}>
      <span className="flex items-center justify-between">
        <span className={`inline-flex h-11 w-11 items-center justify-center rounded-lg ${dark ? 'bg-white/[0.06] text-gold-300 ring-1 ring-inset ring-white/10' : 'bg-navy-50 text-navy'}`}><IndustryIcon k={k} /></span>
        {index !== undefined && <span className={`font-sora text-[12px] font-semibold tabular ${dark ? 'text-white/35' : 'text-ink-soft'}`}>{String(index + 1).padStart(2, '0')}</span>}
      </span>
      <span className={`mt-5 font-display text-[17px] font-semibold leading-snug ${dark ? 'text-white' : 'text-navy'}`}>{s.name}</span>
      <span className={`mt-2 flex-1 text-[14px] leading-relaxed ${dark ? 'text-white/65' : 'text-ink-muted'}`}>{s.short}</span>
      <ArrowUpRight className={`absolute right-5 top-[4.6rem] h-4 w-4 opacity-0 transition group-hover:opacity-100 ${dark ? 'text-gold-300' : 'text-gold-700'}`} aria-hidden="true" />
    </Link>
  );
}

/** Article card. Cover = the editorial OG cover rendered for every article (`/images/og/<key>-<locale>.jpg`), falling back to
 * the article's own cover; a missing file leaves the branded navy panel (error checked after hydration too). */
export function ArticleCard({ k, compact = false }: { k: ArticleKey; compact?: boolean }) {
  const { c, locale, path } = useLocale();
  const a = (c.articles as unknown as Record<string, ArticleLite | undefined>)[k];
  const status = useShotStatus();
  if (!a) return null;
  const cover = { src: `/images/og/${k}-${locale}.jpg`, width: 1200, height: 630 } as { src: string; srcSet?: string; width: number; height: number };
  const fallback = coverOf(a.cover);
  const topicLabel = (a.topic && (c.ui.topics as Record<string, string>)[a.topic]) || a.category;
  const date = `${formatDate(a.published, locale)}${a.readingMinutes ? ` · ${a.readingMinutes} ${c.ui.article.minutes}` : ''}`;
  const img = (
    <span className="on-dark relative isolate block aspect-[1200/630] overflow-hidden bg-navy-deep">
      <span className="lc-grid-dark absolute inset-0 -z-10" aria-hidden="true" />
      <MasterPlanLines className="absolute inset-0 -z-10 h-full w-full opacity-60" />
      {!status.missing
        ? <img ref={status.ref} onError={status.onError} src={cover.src} width={cover.width} height={cover.height} alt="" loading="lazy" decoding="async" className="relative h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]" />
        : fallback && <img src={fallback.src} srcSet={fallback.srcSet} sizes="(min-width: 768px) 400px, 100vw" width={fallback.width} height={fallback.height} alt="" loading="lazy" decoding="async" onError={e => { e.currentTarget.style.display = 'none'; }} className="relative h-full w-full object-cover object-left-top" />}
    </span>
  );
  if (compact) {
    // Dense variant (Home): full cover (the OG covers carry their own typography, so they are never cropped), topic, title, date.
    return (
      <Link to={path(`article:${k}`)} className="lc-card lc-card-hover group flex h-full flex-col overflow-hidden">
        {img}
        <span className="flex flex-1 flex-col px-5 pb-5 pt-4">
          {topicLabel && <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-700">{topicLabel}</span>}
          <span className="mt-1.5 line-clamp-2 font-display text-[16px] font-semibold leading-snug text-navy group-hover:text-navy-700">{a.title}</span>
          <span className="mt-auto pt-3 text-[12.5px] text-ink-soft">{date}</span>
        </span>
      </Link>
    );
  }
  return (
    <Link to={path(`article:${k}`)} className="lc-card lc-card-hover group flex h-full flex-col overflow-hidden">
      {img}
      <span className="flex flex-1 flex-col p-6">
        {topicLabel && <span className="text-[11.5px] font-semibold uppercase tracking-[0.14em] text-gold-700">{topicLabel}</span>}
        <span className="mt-2 font-display text-[17px] font-semibold leading-snug text-navy group-hover:text-navy-700">{a.title}</span>
        <span className="mt-2 line-clamp-3 flex-1 text-[14.5px] leading-relaxed text-ink-muted">{a.description}</span>
        <span className="mt-4 text-[13px] text-ink-soft">{date}</span>
      </span>
    </Link>
  );
}
