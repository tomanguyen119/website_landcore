import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CalendarDays, ChevronDown, Clock, ListTree, Search, UserRound, X } from 'lucide-react';
import { articleKeys, pathOf, topicKeys, type ArticleKey, type FeatureKey, type Locale, type PageDef, type TopicKey } from '../i18n/routes';
import { formatDate, useLocale } from '../i18n/context';
import type { Crumb } from '../seo/head';
import type { Content } from '../content';
import { articleCover, articleCoverSize, headingId, useArticleBody, type ArticleBlock } from '../content/articles';
import figureSizes from '../content/article-figures.json';
import { figureImagePath } from '../components/diagrams/types';
import { Container, LinkButton, Section, SectionHead } from '../components/ui';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { PageHero } from '../components/PageHero';
import { CtaBand } from '../components/CtaBand';
import { FeatureIcon } from '../components/icons';
import { MasterPlanLines } from '../components/motifs';

/**
 * Resource centre – blog listing, topic pages and the article page.
 * Texts: content/{vi,en}/resources.ts (section "resources") + the article list content/{vi,en}/articles.ts.
 * Breadcrumb hierarchy (keep JSON-LD in seo/head.ts in step): Home › Resources › Blog › <Topic> › <Article>;
 * topic pages: Home › Resources › <Topic>; blog and downloads: Home › Resources › <page>.
 * Covers: the editorial Open Graph images (content/articles articleCover) with a branded parcel motif underneath,
 * so a missing file never shows a broken-image glyph.
 */

/** Breadcrumb trail for every resource-centre page (exported so seo/head.ts can reuse it for BreadcrumbList). */
export function resourceTrail(page: PageDef, locale: Locale, c: Content): Crumb[] {
  const r = c.resources;
  const t: Crumb[] = [{ name: c.ui.breadcrumbHome, path: pathOf('home', locale) }];
  if (page.kind === 'resources') return [...t, { name: r.nav.hub, path: page.paths[locale] }];
  t.push({ name: r.nav.hub, path: pathOf('resources', locale) });
  if (page.kind === 'blog') return [...t, { name: r.nav.blog, path: page.paths[locale] }];
  if (page.kind === 'downloads') return [...t, { name: r.nav.downloads, path: page.paths[locale] }];
  if (page.kind === 'topic') return [...t, { name: r.topics[page.param as TopicKey].name, path: page.paths[locale] }];
  const a = c.articles[page.param as ArticleKey];
  return [...t, { name: r.nav.blog, path: pathOf('blog', locale) }, { name: r.topics[a.topic].name, path: pathOf(`topic:${a.topic}`, locale) },
    { name: a.title, path: page.paths[locale] }];
}

/** Articles of one topic, newest first (articleKeys is already sorted). */
export const articlesOf = (c: Content, topic?: TopicKey | null) => articleKeys.filter(k => c.articles[k] && (!topic || c.articles[k].topic === topic));

/** Topics that have at least one published article (empty topics are never listed as tiles or chips). */
export const liveTopics = (c: Content) => topicKeys.filter(t => articlesOf(c, t).length > 0);

/** One accent per topic (dot / rule colour only – text stays navy or gold-700 for contrast). */
export const topicAccent: Record<TopicKey, string> = {
  'real-estate-management': '#D4AF6B', 'real-estate-technology': '#5EC8E5', 'business-intelligence': '#7C9CF5',
  'ai-in-real-estate': '#38BDA8', 'case-studies': '#94A3B8', guides: '#E39A5B',
};

/* ------------------------------------------------------------------ covers ------------------------------------------------------------------ */

/** Deterministic parcel motif (navy, gold + teal parcels) shown under every cover; visible when the image is missing. */
function CoverMotif({ seed, accent }: { seed: string; accent: string }) {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const cells: JSX.Element[] = [];
  for (let y = 0; y < 6; y++) for (let x = 0; x < 11; x++) {
    h = (h * 1103515245 + 12345) >>> 0;
    const r = (h >>> 16) % 100;
    const fill = r < 7 ? accent : r < 12 ? '#5EC8E5' : r < 26 ? 'rgba(255,255,255,.09)' : 'rgba(255,255,255,.03)';
    cells.push(<rect key={`${x}-${y}`} x={x * 46} y={y * 46} width="40" height="40" rx="5" fill={fill} />);
  }
  return (
    <svg viewBox="-40 -30 560 330" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden="true" focusable="false">
      <rect x="-40" y="-30" width="560" height="330" fill="#0B1F3B" />
      <g transform="rotate(-6 240 140)">{cells}</g>
    </svg>
  );
}

/** Cover image with the motif underneath; hides the <img> when it fails (also before hydration, via a mount check). */
export function ArticleCover({ k, sizes, priority = false, className = '', fill = false, imgClass = '', motifOnly = false }: {
  k: ArticleKey; sizes: string; priority?: boolean; className?: string; fill?: boolean; imgClass?: string; motifOnly?: boolean;
}) {
  const { c, locale } = useLocale();
  const ref = useRef<HTMLImageElement>(null);
  const [missing, setMissing] = useState(false);
  useEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth === 0) setMissing(true);
  }, []);
  const a = c.articles[k];
  return (
    <span className={`relative block overflow-hidden bg-navy ${fill ? '' : 'aspect-[1200/630]'} ${className}`}>
      {/* The 66-cell motif only when there is no cover to show: under a loaded cover it is invisible, and on the blog page
          (every card is prerendered for crawlers) it made up ~13,700 of ~16,700 DOM nodes. Plain navy while the cover loads. */}
      {(missing || motifOnly) && <CoverMotif seed={k} accent={topicAccent[a.topic] ?? '#D4AF6B'} />}
      {!missing && !motifOnly && (
        <img ref={ref} src={articleCover(k, locale)} width={articleCoverSize.width} height={articleCoverSize.height} sizes={sizes} alt=""
          loading={priority ? 'eager' : 'lazy'} decoding="async" {...(priority ? { fetchpriority: 'high' } : {})} onError={() => setMissing(true)}
          className={`${fill ? 'absolute inset-0' : 'relative'} h-full w-full object-cover transition duration-500 ease-brand group-hover:scale-[1.025] ${imgClass}`} />
      )}
    </span>
  );
}

function TopicLabel({ topic, className = '' }: { topic: TopicKey; className?: string }) {
  const { c } = useLocale();
  return (
    <span className={`inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.12em] text-gold-700 ${className}`}>
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: topicAccent[topic] }} aria-hidden="true" />{c.resources.topics[topic].name}
    </span>
  );
}

const Meta = ({ k, className = '' }: { k: ArticleKey; className?: string }) => {
  const { c, locale } = useLocale();
  const a = c.articles[k];
  return <span className={`text-[13px] text-ink-soft ${className}`}><time dateTime={a.published}>{formatDate(a.published, locale)}</time> · {a.readingMinutes} {c.resources.article.minutes}</span>;
};

/** Standard article card (grids). */
export function ArticleTile({ k, headingLevel = 3 }: { k: ArticleKey; headingLevel?: 2 | 3 }) {
  const { c, path } = useLocale();
  const a = c.articles[k];
  const H = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <Link to={path(`article:${k}`)} data-testid="article-card" className="lc-card lc-card-hover group flex h-full flex-col overflow-hidden">
      <ArticleCover k={k} sizes="(min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw" className="border-b border-line" />
      <span className="flex flex-1 flex-col p-6">
        <TopicLabel topic={a.topic} />
        <H className="mt-3 font-display text-[18px] font-semibold leading-snug text-navy transition-colors group-hover:text-navy-700">{a.title}</H>
        <span className="mt-2 line-clamp-2 flex-1 text-[14.5px] leading-relaxed text-ink-muted">{a.description}</span>
        <Meta k={k} className="mt-5 border-t border-line pt-4" />
      </span>
    </Link>
  );
}

/* ------------------------------------------------------------- hero visuals ------------------------------------------------------------- */

const HeroGlow = () => <div className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[80%] w-[80%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-teal/15 blur-[90px]" aria-hidden="true" />;

/** Resources hub hero: one REAL article cover per live topic, offset 2 × 2 like parcels on a plan (each links to its article). */
export function TopicCoverMosaic() {
  const { c, path } = useLocale();
  const picks = liveTopics(c).slice(0, 4).map(t => articlesOf(c, t)[0]).filter(Boolean) as ArticleKey[];
  if (picks.length < 2) return null;
  return (
    <div className="relative mx-auto hidden w-full max-w-[600px] pb-8 lg:mr-0 lg:block" data-testid="hero-visual-covers">
      <HeroGlow />
      <ul className="grid grid-cols-2 gap-4">
        {picks.map((k, i) => {
          const a = c.articles[k];
          return (
            <li key={k} className={i % 2 ? 'translate-y-8' : ''}>
              <Link to={path(`article:${k}`)} className="on-light group block overflow-hidden rounded-xl bg-white shadow-shot ring-1 ring-white/10 transition hover:-translate-y-0.5">
                <ArticleCover k={k} sizes="290px" />{/* lazy: this collage is display:none below lg, where eager images would still download */}
                <span className="block px-3.5 pb-3.5 pt-3">
                  <TopicLabel topic={a.topic} className="!text-[10.5px]" />
                  <span className="mt-1 line-clamp-2 font-display text-[13.5px] font-semibold leading-snug text-navy">{a.title}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Blog hero: the three newest articles (other than the lead) as a fanned stack of their REAL covers; the front one is the newest. */
export function LatestCoverStack({ keys }: { keys: ArticleKey[] }) {
  const { c, path, locale } = useLocale();
  const [front, left, right] = keys;
  if (!front) return null;
  const card = (k: ArticleKey, cls: string, main = false) => {
    const a = c.articles[k];
    return (
      <Link key={k} to={path(`article:${k}`)} className={`on-light group absolute block overflow-hidden rounded-xl bg-white shadow-shot ring-1 ring-white/10 transition duration-300 hover:z-30 hover:-translate-y-1 ${cls}`}>
        <ArticleCover k={k} priority={main} sizes={main ? '400px' : '320px'} />
        <span className={`block ${main ? 'px-4 pb-4 pt-3.5' : 'px-3.5 py-3'}`}>
          {main && <span className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-gold/15 px-2.5 py-0.5 text-[11px] font-semibold text-gold-700 ring-1 ring-inset ring-gold/40">{c.ui.heroVisual.latest}</span>}
          <span className={`line-clamp-2 font-display font-semibold leading-snug text-navy ${main ? 'text-[15.5px]' : 'text-[13px]'}`}>{a.title}</span>
          {main && <span className="mt-1.5 block text-[12.5px] text-ink-soft"><time dateTime={a.published}>{formatDate(a.published, locale)}</time> · {a.readingMinutes} {c.resources.article.minutes}</span>}
        </span>
      </Link>
    );
  };
  return (
    <div className="relative mx-auto hidden aspect-[16/11.5] w-full max-w-[600px] lg:mr-0 lg:block" data-testid="hero-visual-stack">
      <HeroGlow />
      {left && card(left, 'left-0 top-[4%] z-0 w-[54%] -rotate-[6deg] opacity-90')}
      {right && card(right, 'right-0 top-0 z-10 w-[54%] rotate-[5deg] opacity-95')}
      {card(front, 'bottom-0 left-1/2 z-20 w-[64%] -translate-x-1/2', true)}
    </div>
  );
}

/** Large lead article (blog / hub hero): cover left, text right. */
export function FeaturedArticle({ k, eyebrow }: { k: ArticleKey; eyebrow?: string }) {
  const { c, path } = useLocale();
  const a = c.articles[k];
  return (
    <Link to={path(`article:${k}`)} data-testid="featured-article"
      className="lc-card lc-card-hover group grid overflow-hidden lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
      <ArticleCover k={k} priority fill sizes="(min-width: 1024px) 720px, 100vw" className="aspect-[1200/630] lg:aspect-auto lg:h-full lg:min-h-[360px]" imgClass="object-left" />
      <span className="flex flex-col justify-center p-7 sm:p-10">
        {eyebrow && <span className="mb-4 inline-flex w-fit items-center rounded-full bg-gold/15 px-3 py-1 text-[12px] font-semibold text-gold-700 ring-1 ring-inset ring-gold/40">{eyebrow}</span>}
        <TopicLabel topic={a.topic} />
        <span className="mt-3 font-display text-display-sm font-semibold text-navy">{a.title}</span>
        <span className="mt-4 line-clamp-3 text-[16px] leading-relaxed text-ink-muted">{a.description}</span>
        <span className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <Meta k={k} />
          <span className="inline-flex items-center gap-1.5 text-[14.5px] font-semibold text-navy group-hover:text-gold-700">
            {c.resources.hub.readArticle}<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </span>
        </span>
      </span>
    </Link>
  );
}

/** Compact horizontal card (side column of the hub's featured block). */
export function ArticleRow({ k }: { k: ArticleKey }) {
  const { c, path } = useLocale();
  const a = c.articles[k];
  return (
    <Link to={path(`article:${k}`)} data-testid="article-card" className="lc-card lc-card-hover group grid grid-cols-[132px_minmax(0,1fr)] items-stretch overflow-hidden sm:grid-cols-[180px_minmax(0,1fr)]">
      <ArticleCover k={k} sizes="360px" fill motifOnly className="h-full min-h-[120px]" />
      <span className="flex flex-col p-4 sm:p-5">
        <TopicLabel topic={a.topic} className="!text-[11px]" />
        <span className="mt-2 line-clamp-3 font-display text-[15.5px] font-semibold leading-snug text-navy group-hover:text-navy-700">{a.title}</span>
        <Meta k={k} className="mt-auto pt-3 !text-[12.5px]" />
      </span>
    </Link>
  );
}

/* ------------------------------------------------------------------ blog ------------------------------------------------------------------ */

/** Articles per "load more" step. All tiles stay in the HTML (crawlable links); extra ones are hidden until requested. */
const PAGE_SIZE = 12;

const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();

const chip = (on: boolean) => `inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-[14px] font-semibold transition ${on ? 'bg-navy text-white shadow-sm' : 'bg-white text-ink ring-1 ring-inset ring-line hover:ring-navy/30'}`;

/** /resources/blog – featured article, sticky topic chips + search, paged grid. */
export function BlogPage({ page }: { page: PageDef }) {
  const { c, locale } = useLocale();
  const r = c.resources;
  const [topic, setTopic] = useState<TopicKey | null>(null);
  const [q, setQ] = useState('');
  const [shown, setShown] = useState(PAGE_SIZE);
  const all = articlesOf(c);
  const topics = liveTopics(c);
  const counts = useMemo(() => Object.fromEntries(topicKeys.map(t => [t, articlesOf(c, t).length])) as Record<TopicKey, number>, [c]);
  const lead = ((r.featured as string[]).find(k => k in c.articles) as ArticleKey | undefined) ?? all[0];
  const query = norm(q.trim());
  const filtering = !!topic || !!query;
  const list = all.filter(k => (!topic || c.articles[k].topic === topic)
    && (!query || norm(`${c.articles[k].title} ${c.articles[k].description}`).includes(query))
    && (filtering || k !== lead));
  const pick = (t: TopicKey | null) => { setTopic(t); setShown(PAGE_SIZE); };
  return (
    <>
      <PageHero size="md" trail={resourceTrail(page, locale, c)} eyebrow={r.blog.eyebrow} title={r.blog.title} lead={r.blog.lead}
        aside={<LatestCoverStack keys={all.filter(k => k !== lead).slice(0, 3)} />} />
      <div className="relative z-30 border-b border-line bg-white/95 backdrop-blur-md md:sticky" style={{ top: 'var(--lc-header-h, 72px)' }}>
        <Container className="flex flex-col gap-3 py-3 md:flex-row md:items-center md:justify-between">
          <div role="group" aria-label={r.blog.filter} data-testid="topic-filter"
            className="relative -mx-5 flex gap-2 overflow-x-auto px-5 pb-0.5 [scrollbar-width:none] sm:-mx-8 sm:px-8 md:mx-0 md:flex-wrap md:px-0">
            <button type="button" aria-pressed={topic === null} onClick={() => pick(null)} className={chip(topic === null)}>
              {r.blog.all} <span className={topic === null ? 'text-white/60' : 'text-ink-soft'}>{all.length}</span>
            </button>
            {topics.map(t => (
              <button key={t} type="button" aria-pressed={topic === t} onClick={() => pick(t)} className={chip(topic === t)}>
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: topicAccent[t] }} aria-hidden="true" />
                {c.ui.topics[t] ?? r.topics[t].name} <span className={topic === t ? 'text-white/60' : 'text-ink-soft'}>{counts[t]}</span>
              </button>
            ))}
          </div>
          <label className="relative block md:w-72 md:shrink-0">
            <span className="sr-only">{r.blog.search}</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" aria-hidden="true" />
            <input type="search" value={q} onChange={e => { setQ(e.target.value); setShown(PAGE_SIZE); }} placeholder={r.blog.searchPlaceholder} data-testid="blog-search"
              className="h-11 w-full rounded-full bg-offwhite pl-10 pr-10 text-[14.5px] text-ink ring-1 ring-inset ring-line placeholder:text-ink-soft focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-700/50" />
            {q && <button type="button" onClick={() => setQ('')} className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-ink-soft hover:bg-cloud-100 hover:text-navy" aria-label={r.blog.clear}><X className="h-4 w-4" aria-hidden="true" /></button>}
          </label>
        </Container>
      </div>
      <Section tone="offwhite" className="!pt-10 sm:!pt-12">
        {!filtering && lead && <div className="mb-12"><FeaturedArticle k={lead} eyebrow={r.blog.featured} /></div>}
        {list.length
          ? <PagedTiles list={list} shown={shown} onMore={() => setShown(n => n + PAGE_SIZE)} total={filtering ? list.length : list.length + 1} heading={filtering ? undefined : r.blog.latest} />
          : <p className="mx-auto max-w-xl rounded-xl bg-white p-8 text-center text-[16px] text-ink-muted ring-1 ring-line" role="status">{r.blog.noResults}</p>}
      </Section>
      <CtaBand />
    </>
  );
}

function PagedTiles({ list, shown, onMore, total, heading }: { list: ArticleKey[]; shown: number; onMore: () => void; total?: number; heading?: string }) {
  const { c } = useLocale();
  const r = c.resources;
  const visible = Math.min(shown, list.length);
  const n = total ?? list.length;
  // After "load more", move focus to the first newly revealed card (keyboard / screen-reader users keep their place).
  const ul = useRef<HTMLUListElement>(null);
  const prev = useRef(shown);
  useEffect(() => {
    if (shown > prev.current) ul.current?.querySelectorAll<HTMLAnchorElement>(':scope > li > a')[prev.current]?.focus({ preventScroll: false });
    prev.current = shown;
  }, [shown]);
  const done = (total ?? list.length) - list.length + visible;
  return (
    <>
      <div className="mb-6 flex items-end justify-between gap-4">
        {heading ? <h2 className="font-display text-[22px] font-semibold text-navy">{heading}</h2> : <span />}
        <p className="text-[14px] text-ink-muted" aria-live="polite" data-testid="article-count">
          {visible < list.length ? r.blog.shown.replace('{shown}', String(done)).replace('{n}', String(n)) : r.blog.showing.replace('{n}', String(n))}
        </p>
      </div>
      <ul ref={ul} id="article-list" className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-7">
        {list.map((k, i) => <li key={k} hidden={i >= shown}><ArticleTile k={k} /></li>)}
      </ul>
      {visible < list.length && (
        <div className="mt-12 flex flex-col items-center gap-3">
          <div className="h-1 w-48 overflow-hidden rounded-full bg-cloud-200" aria-hidden="true"><div className="h-full rounded-full bg-gold" style={{ width: `${Math.round((done / n) * 100)}%` }} /></div>
          <button type="button" onClick={onMore} data-testid="load-more" aria-controls="article-list"
            className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-7 text-[15px] font-semibold text-navy shadow-card ring-1 ring-inset ring-line transition hover:ring-navy/40">
            {r.blog.loadMore} <span className="text-ink-soft">+{Math.min(PAGE_SIZE, list.length - visible)}</span>
          </button>
        </div>
      )}
    </>
  );
}

/* ------------------------------------------------------------------ topic ------------------------------------------------------------------ */

/** /resources/<topic> – intro text + the topic's articles; a topic without articles (case studies) shows an honest "coming soon" note. */
export function TopicPage({ page }: { page: PageDef }) {
  const { c, locale, path } = useLocale();
  const r = c.resources;
  const key = page.param as TopicKey;
  const t = r.topics[key];
  const list = articlesOf(c, key);
  const [shown, setShown] = useState(PAGE_SIZE);
  const others = liveTopics(c).filter(x => x !== key);
  return (
    <>
      <PageHero size="md" trail={resourceTrail(page, locale, c)} eyebrow={list.length ? r.topicPage.eyebrow : r.topicPage.comingSoonEyebrow} title={t.name} lead={t.short}>
        <div className="mt-5 max-w-2xl space-y-3 text-[16px] leading-relaxed text-white/70">{t.intro.map(p => <p key={p}>{p}</p>)}</div>
      </PageHero>
      <Section tone="offwhite" className="!pt-10 sm:!pt-12" labelledBy="h-topic-articles">
        <h2 id="h-topic-articles" className="sr-only">{r.topicPage.articles}</h2>
        {list.length ? (
          <>
            {list.length > 4 && <div className="mb-12"><FeaturedArticle k={list[0]} /></div>}
            <PagedTiles list={list.length > 4 ? list.slice(1) : list} total={list.length} shown={shown} onMore={() => setShown(n => n + PAGE_SIZE)} />
          </>
        ) : (
          <div className="relative mx-auto max-w-3xl overflow-hidden rounded-2xl bg-white p-8 text-center shadow-card ring-1 ring-line sm:p-12" data-testid="topic-empty">
            <span className="inline-flex items-center rounded-full bg-navy-50 px-3 py-1 text-[12.5px] font-semibold text-navy-600 ring-1 ring-inset ring-navy-300/60">{r.topicPage.comingSoonEyebrow}</span>
            <p className="mx-auto mt-5 max-w-xl font-display text-[22px] font-semibold leading-snug text-navy">{t.empty ?? r.hub.comingSoon}</p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <LinkButton to={`${path('demo')}?source=topic&topic=${key}`} event="click_demo" arrow>{c.ui.cta.demo}</LinkButton>
              <LinkButton to={path('blog')} variant="outline">{r.hub.allArticles}</LinkButton>
            </div>
          </div>
        )}
      </Section>
      {others.length > 0 && (
        <Section labelledBy="h-other-topics" size="sm">
          <SectionHead title={r.topicPage.otherTopics} id="h-other-topics" />
          <TopicGrid topics={others} />
        </Section>
      )}
      <CtaBand />
    </>
  );
}

/** Topic tiles with an accent rule, count and the newest titles. Exported for the hub. */
export function TopicGrid({ topics, withLatest = false }: { topics: TopicKey[]; withLatest?: boolean }) {
  const { c, path } = useLocale();
  const r = c.resources;
  return (
    <ul className={`grid gap-5 sm:grid-cols-2 ${!withLatest && topics.length === 5 ? 'lg:grid-cols-6' : !withLatest && topics.length === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`} data-testid="topic-list">
      {topics.map((x, i) => {
        const list = articlesOf(c, x);
        const big = withLatest && i === 0 && topics.length % 3 === 2;
        const span = !withLatest && topics.length === 5 ? (i < 3 ? 'lg:col-span-2' : 'lg:col-span-3') : '';
        return (
          <li key={x} className={`lc-card relative flex flex-col overflow-hidden p-6 ${big ? 'lg:row-span-2 lg:p-8' : ''} ${span}`}>
            <span className="absolute inset-x-0 top-0 h-1" style={{ background: topicAccent[x] }} aria-hidden="true" />
            <Link to={path(`topic:${x}`)} className="group">
              <span className="flex items-center justify-between gap-3">
                <span className="font-display text-[18px] font-semibold leading-snug text-navy group-hover:text-gold-700">{r.topics[x].name}</span>
                <span className="shrink-0 rounded-full bg-offwhite px-2.5 py-0.5 text-[12.5px] font-semibold text-ink-muted ring-1 ring-inset ring-line">{r.hub.articlesCount.replace('{n}', String(list.length))}</span>
              </span>
              <span className="mt-2 block text-[14.5px] leading-relaxed text-ink-muted">{r.topics[x].short}</span>
            </Link>
            {withLatest && (
              <ul className="mt-5 hidden space-y-2.5 border-t border-line pt-4 md:block">
                {list.slice(0, big ? 7 : 3).map(k => (
                  <li key={k}><Link to={path(`article:${k}`)} className="line-clamp-2 text-[14px] font-medium leading-snug text-ink hover:text-navy hover:underline">{c.articles[k].title}</Link></li>
                ))}
              </ul>
            )}
            <Link to={path(`topic:${x}`)} className="group mt-auto inline-flex items-center gap-1.5 pt-5 text-[14px] font-semibold text-navy hover:text-gold-700">
              {r.hub.viewTopic}<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/* ------------------------------------------------------------------ article ------------------------------------------------------------------ */

function Figure({ b, articleKey, locale, n, label }: { b: ArticleBlock; articleKey: string; locale: string; n: number; label: string }) {
  const f = b.figure!;
  const src = figureImagePath(articleKey, f.id, locale);
  const [w, h] = (figureSizes as Record<string, number[]>)[src] ?? [1760, 990];
  const ref = useRef<HTMLImageElement>(null);
  const [missing, setMissing] = useState(false);
  useEffect(() => { const i = ref.current; if (i && i.complete && i.naturalWidth === 0) setMissing(true); }, []);
  return (
    <figure className="my-12 rounded-2xl bg-offwhite p-2 ring-1 ring-inset ring-line sm:p-3">
      {missing
        ? <div className="flex items-center justify-center rounded-xl bg-white p-8 text-center text-[15px] font-medium text-navy ring-1 ring-line" style={{ aspectRatio: `${w} / ${h}` }}>{f.title ?? f.alt}</div>
        : <img ref={ref} src={src} srcSet={`${figureImagePath(articleKey, f.id, locale, true)} 880w, ${src} 1760w`} sizes="(min-width: 860px) 720px, 100vw"
            width={w} height={h} alt={f.alt} loading="lazy" decoding="async" onError={() => setMissing(true)} className="h-auto w-full rounded-xl bg-white" />}
      <figcaption className="px-2 pb-1 pt-3 text-[14px] leading-relaxed text-ink-muted sm:px-3">
        <span className="mr-2 font-semibold text-navy">{label} {n}.</span>{f.caption}
      </figcaption>
    </figure>
  );
}

const prose = 'text-[17px] leading-[1.8] text-ink sm:text-[18px]';

function Block({ b, articleKey, locale, id, fig, figLabel }: { b: ArticleBlock; articleKey: string; locale: string; id?: string; fig: number; figLabel: string }) {
  switch (b.type) {
    case 'figure': return b.figure ? <Figure b={b} articleKey={articleKey} locale={locale} n={fig} label={figLabel} /> : null;
    case 'h2': return <h2 id={id} className="mt-14 scroll-mt-32 font-display text-[26px] font-semibold leading-tight tracking-[-0.015em] text-navy sm:text-[30px]">{b.text}</h2>;
    case 'h3': return <h3 className="mt-9 font-display text-[20px] font-semibold leading-snug text-navy">{b.text}</h3>;
    case 'ul': return <ul className={`mt-5 space-y-2.5 pl-6 ${prose} list-disc marker:text-gold`}>{b.items?.map(i => <li key={i} className="pl-1">{i}</li>)}</ul>;
    case 'ol': return <ol className={`mt-5 space-y-2.5 pl-6 ${prose} list-decimal marker:font-semibold marker:text-gold-700`}>{b.items?.map(i => <li key={i} className="pl-1">{i}</li>)}</ol>;
    case 'quote': return (
      <blockquote className="relative my-10 rounded-r-2xl border-l-4 border-gold bg-offwhite py-6 pl-7 pr-6 font-display text-[21px] font-medium leading-relaxed text-navy">{b.text}</blockquote>
    );
    default: return <p className={`mt-5 ${prose}`}>{b.text}</p>;
  }
}

/** Contextual CTA after the body: the article's first LandCore feature + demo + quote. */
function ArticleCta({ module, articleKey }: { module: FeatureKey; articleKey: string }) {
  const { c, path } = useLocale();
  const t = c.resources.article.cta;
  return (
    <aside className="on-dark relative mt-14 overflow-hidden rounded-2xl bg-navy-deep p-7 text-white sm:p-9" data-testid="article-cta" aria-label={t.eyebrow}>
      <div className="lc-grid-dark pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
      <div className="relative flex items-start gap-4">
        <span className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/[0.06] text-gold-300 ring-1 ring-inset ring-white/10 sm:inline-flex"><FeatureIcon k={module} className="h-6 w-6" /></span>
        <div>
          <p className="text-[12.5px] font-semibold uppercase tracking-[0.14em] text-gold-300">{t.eyebrow}</p>
          <p className="mt-2 font-display text-[20px] font-semibold leading-snug">{t.text.replace('{module}', c.resources.features[module])}</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <LinkButton to={`${path('demo')}?source=article&article=${encodeURIComponent(articleKey)}&module=${module}`} variant="primary" event="click_demo" arrow>{c.ui.cta.demo}</LinkButton>
            <LinkButton to={path(`feature:${module}`)} variant="white" event="click_article_cta">{t.module}</LinkButton>
          </div>
        </div>
      </div>
    </aside>
  );
}

/** H2 anchors: slug of the heading text, suffixed when two headings would collide. */
function tocOf(body: ArticleBlock[]) {
  const seen = new Map<string, number>();
  return body.map(b => {
    if (b.type !== 'h2' || !b.text) return undefined;
    const base = headingId(b.text, 0);
    const n = seen.get(base) ?? 0;
    seen.set(base, n + 1);
    return { id: n ? `${base}-${n}` : base, text: b.text };
  });
}

/** Highlights the heading currently being read (client only). */
function useActiveHeading(ids: string[]) {
  const [active, setActive] = useState<string | undefined>(ids[0]);
  const key = ids.join('|');
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined' || !ids.length) return;
    const io = new IntersectionObserver(entries => {
      const hit = entries.filter(e => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (hit) setActive(hit.target.id);
    }, { rootMargin: '-15% 0px -70% 0px' });
    ids.forEach(id => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return active;
}

/** /resources/blog/<slug> – one article. Article + FAQPage JSON-LD come from seo/head.ts (getArticleBody). */
export function ArticlePage({ page }: { page: PageDef }) {
  const { c, locale, path } = useLocale();
  const r = c.resources;
  const u = r.article;
  const a = c.articles[page.param as ArticleKey];
  const body = useArticleBody(a.key, locale);
  const toc = body ? tocOf(body.body) : [];
  const heads = toc.filter((x): x is { id: string; text: string } => !!x);
  const active = useActiveHeading(heads.map(h => h.id));
  const related = a.related.filter(k => k in c.articles).slice(0, 3) as ArticleKey[];
  let fig = 0;
  const figNo = (body?.body ?? []).map(b => (b.type === 'figure' ? ++fig : 0));
  return (
    <>
      <article>
        <header className="on-dark relative isolate overflow-hidden bg-navy-deep pb-14 pt-8 text-white sm:pb-16 sm:pt-10">
          <div className="lc-grid-dark lc-fade-mask pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
          <MasterPlanLines className="pointer-events-none absolute -right-40 top-0 -z-10 h-full w-[900px] max-w-none opacity-70" />
          <Container>
            <Breadcrumbs trail={resourceTrail(page, locale, c)} label={c.ui.breadcrumbHome} light />
            <div className="max-w-[860px]">
              <Link to={path(`topic:${a.topic}`)} className="inline-flex items-center gap-2 rounded-full bg-white/[0.06] px-3 py-1 text-[12.5px] font-semibold uppercase tracking-[0.12em] text-gold-300 ring-1 ring-inset ring-white/15 hover:bg-white/10">
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: topicAccent[a.topic] }} aria-hidden="true" />{a.category}
              </Link>
              <h1 className="mt-5 font-display text-[clamp(1.875rem,1.4rem+1.9vw,3rem)] font-semibold leading-[1.12] tracking-[-0.02em] text-white">{a.title}</h1>
              <p className="mt-5 max-w-[68ch] text-[17px] leading-relaxed text-white/75 sm:text-lg">{a.description}</p>
              <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-[14px] text-white/70">
                <li className="inline-flex items-center gap-1.5"><UserRound className="h-4 w-4 text-gold-300" aria-hidden="true" /><span className="sr-only">{u.by}: </span>{a.author}</li>
                <li className="inline-flex items-center gap-1.5"><CalendarDays className="h-4 w-4 text-gold-300" aria-hidden="true" /><span className="sr-only">{u.published}: </span><time dateTime={a.published}>{formatDate(a.published, locale)}</time></li>
                {a.updated && <li>{u.updated}: <time dateTime={a.updated}>{formatDate(a.updated, locale)}</time></li>}
                <li className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4 text-gold-300" aria-hidden="true" />{a.readingMinutes} {u.minutes}</li>
              </ul>
            </div>
          </Container>
        </header>
        <Container className="pb-20 pt-10 sm:pt-14">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_280px] xl:grid-cols-[minmax(0,1fr)_300px] xl:gap-20">
            <div className="mx-auto w-full max-w-[720px] lg:mx-0">
              {heads.length > 0 && (
                <details className="group mb-8 rounded-xl bg-offwhite ring-1 ring-inset ring-line lg:hidden [&_summary::-webkit-details-marker]:hidden" data-testid="article-toc">
                  <summary id="h-toc" className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 font-display text-[16px] font-semibold text-navy">
                    <span className="inline-flex items-center gap-2"><ListTree className="h-4 w-4 text-gold-700" aria-hidden="true" />{u.toc}</span>
                    <ChevronDown className="h-5 w-5 text-gold-700 transition group-open:rotate-180" aria-hidden="true" />
                  </summary>
                  <nav aria-labelledby="h-toc" className="border-t border-line px-5 pb-5 pt-3">
                    <ol className="list-decimal space-y-2 pl-5 text-[15px] marker:text-ink-soft">{heads.map(h => <li key={h.id}><a href={`#${h.id}`} className="text-navy hover:underline">{h.text}</a></li>)}</ol>
                  </nav>
                </details>
              )}
              {body
                ? <div className="[&>*:first-child]:mt-0 [&>p:first-child]:text-[19px] [&>p:first-child]:leading-[1.75] [&>p:first-child]:text-navy">
                    {body.body.map((b, i) => <Block key={i} b={b} articleKey={a.key} locale={locale} id={toc[i]?.id} fig={figNo[i]} figLabel={u.figure} />)}
                  </div>
                : <div className="space-y-4" aria-busy="true">{[0, 1, 2, 3, 4].map(i => <div key={i} className="h-4 animate-pulse rounded bg-cloud-200" />)}</div>}
              {a.modules[0] && <ArticleCta module={a.modules[0]} articleKey={a.key} />}
              {body && body.faq.length > 0 && (
                <section aria-labelledby="h-faq" className="mt-16">
                  <h2 id="h-faq" className="font-display text-[26px] font-semibold text-navy sm:text-[30px]">{u.faq}</h2>
                  <div className="mt-6 divide-y divide-line rounded-2xl bg-white ring-1 ring-line">
                    {body.faq.map((f, i) => (
                      <details key={f.q} open={i === 0} className="group px-6 py-5 [&_summary::-webkit-details-marker]:hidden">
                        <summary className="flex cursor-pointer list-none items-start justify-between gap-4 font-display text-[17px] font-semibold leading-snug text-navy">
                          {f.q}<ChevronDown className="mt-0.5 h-5 w-5 shrink-0 text-gold-700 transition group-open:rotate-180" aria-hidden="true" />
                        </summary>
                        <p className="mt-3 text-[16px] leading-relaxed text-ink-muted">{f.a}</p>
                      </details>
                    ))}
                  </div>
                </section>
              )}
              <p className="mt-12 border-t border-line pt-6">
                <Link to={path('blog')} className="group inline-flex items-center gap-2 text-[15px] font-semibold text-navy hover:text-gold-700">
                  <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" aria-hidden="true" />{u.back}
                </Link>
              </p>
            </div>
            {heads.length > 0 && (
              <aside className="hidden lg:block">
                <nav aria-label={u.toc} className="sticky top-[calc(var(--lc-header-h,72px)+32px)]">
                  <p className="lc-overline text-gold-700">{u.toc}</p>
                  <ol className="mt-4 space-y-1 border-l border-line text-[14px] leading-snug">
                    {heads.map(h => (
                      <li key={h.id}>
                        <a href={`#${h.id}`} aria-current={active === h.id ? 'location' : undefined}
                          className={`-ml-px block border-l-2 py-1.5 pl-4 transition-colors ${active === h.id ? 'border-gold font-semibold text-navy' : 'border-transparent text-ink-muted hover:border-line-strong hover:text-navy'}`}>{h.text}</a>
                      </li>
                    ))}
                  </ol>
                  {a.modules[0] && (
                    <div className="mt-8 rounded-xl bg-offwhite p-5 ring-1 ring-inset ring-line">
                      <p className="text-[13px] font-semibold text-navy">{u.cta.eyebrow}</p>
                      <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-muted">{c.resources.features[a.modules[0]]}</p>
                      <LinkButton to={`${path('demo')}?source=article&article=${encodeURIComponent(a.key)}`} size="sm" className="mt-4 w-full" event="click_demo">{c.ui.cta.demo}</LinkButton>
                    </div>
                  )}
                </nav>
              </aside>
            )}
          </div>
        </Container>
      </article>
      {related.length > 0 && (
        <Section tone="offwhite" labelledBy="h-related">
          <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <h2 id="h-related" className="font-display text-display-sm font-semibold text-navy">{u.related}</h2>
            <Link to={path(`topic:${a.topic}`)} className="group inline-flex items-center gap-1.5 text-[14.5px] font-semibold text-navy hover:text-gold-700">{r.topics[a.topic].name}<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" /></Link>
          </div>
          <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{related.map(k => <li key={k}><ArticleTile k={k} /></li>)}</ul>
        </Section>
      )}
      <Section labelledBy="h-modules" size="sm">
        <h2 id="h-modules" className="mb-6 font-display text-[22px] font-semibold text-navy">{u.modules}</h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" data-testid="article-modules">
          {a.modules.map(m => (
            <li key={m}>
              <Link to={path(`feature:${m}`)} className="lc-card lc-card-hover group flex h-full items-center gap-4 p-5">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-navy text-gold-300"><FeatureIcon k={m} className="h-5 w-5" /></span>
                <span className="flex-1 font-display text-[16px] font-semibold text-navy">{r.features[m]}</span>
                <ArrowRight className="h-4 w-4 shrink-0 text-gold-700 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </Section>
      <CtaBand query={a.modules[0] ? `?module=${a.modules[0]}` : ''} />
    </>
  );
}

/** Old names kept until the router is switched to the new exports. */
export { BlogPage as InsightsIndex, ArticlePage as Article };
