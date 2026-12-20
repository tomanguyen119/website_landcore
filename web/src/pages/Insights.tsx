import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, Clock, ListTree, UserRound } from 'lucide-react';
import { articleKeys, pathOf, topicKeys, type ArticleKey, type FeatureKey, type Locale, type PageDef, type TopicKey } from '../i18n/routes';
import { formatDate, useLocale } from '../i18n/context';
import type { Crumb } from '../seo/head';
import type { Content } from '../content';
import { headingId, useArticleBody, type ArticleBlock } from '../content/articles';
import figureSizes from '../content/article-figures.json';
import { shotSize, shotSrc, shotSrcSet } from '../content/shots';
import { figureImagePath } from '../components/diagrams/types';
import { Container, LinkButton, Section, SectionHead } from '../components/ui';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { PageHero } from '../components/PageHero';
import { ShotFrame } from '../components/Shot';
import { CtaBand } from '../components/CtaBand';

/**
 * Resource centre – blog listing, topic pages and the article page.
 * Texts: content/{vi,en}/resources.ts (section "resources") + the article list content/{vi,en}/articles.ts.
 * Breadcrumb hierarchy (keep JSON-LD in seo/head.ts in step): Home › Resources › Blog › <Topic> › <Article>;
 * topic pages: Home › Resources › <Topic>; blog and downloads: Home › Resources › <page>.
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

export function ArticleTile({ k, headingLevel = 3 }: { k: ArticleKey; headingLevel?: 2 | 3 }) {
  const { c, locale, path } = useLocale();
  const a = c.articles[k];
  const { width, height } = shotSize(a.cover);
  const H = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <Link to={path(`article:${k}`)} data-testid="article-card"
      className="group flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:ring-accent/60">
      <div className="relative aspect-[16/9] overflow-hidden bg-navy">
        <img src={shotSrc(a.cover, true)} srcSet={shotSrcSet(a.cover)} sizes="(min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw" width={width} height={height}
          alt="" loading="lazy" decoding="async" className="h-full w-full object-cover object-left-top opacity-95 transition group-hover:scale-[1.02]" />
        <span className="absolute left-3 top-3 rounded-full bg-navy/90 px-3 py-1 text-[11.5px] font-semibold uppercase tracking-wider text-accent">{a.category}</span>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <H className="font-display text-lg font-bold leading-snug text-ink group-hover:text-brand">{a.title}</H>
        <p className="mt-2 line-clamp-3 flex-1 text-[14.5px] leading-relaxed text-ink-muted">{a.description}</p>
        <p className="mt-4 text-[13px] text-ink-soft">{formatDate(a.published, locale)} · {a.readingMinutes} {c.resources.article.minutes}</p>
      </div>
    </Link>
  );
}

const chip = (on: boolean) => `inline-flex items-center rounded-full px-4 py-2 text-sm font-semibold transition ${on ? 'bg-navy text-white' : 'bg-white text-ink ring-1 ring-slate-200 hover:ring-accent'}`;

/** /resources/blog – every article, filtered by topic chips (all cards stay in the prerendered HTML for crawlers). */
export function BlogPage({ page }: { page: PageDef }) {
  const { c, locale } = useLocale();
  const r = c.resources;
  const [topic, setTopic] = useState<TopicKey | null>(null);
  const counts = useMemo(() => Object.fromEntries(topicKeys.map(t => [t, articlesOf(c, t).length])) as Record<TopicKey, number>, [c]);
  const all = articlesOf(c);
  const list = topic ? all.filter(k => c.articles[k].topic === topic) : all;
  return (
    <>
      <PageHero trail={resourceTrail(page, locale, c)} eyebrow={r.blog.eyebrow} title={r.blog.title} lead={r.blog.lead} />
      <Section tone="canvas" className="!pt-10">
        <div role="group" aria-label={r.blog.filter} className="mb-8 flex flex-wrap gap-2" data-testid="topic-filter">
          <button type="button" aria-pressed={topic === null} onClick={() => setTopic(null)} className={chip(topic === null)}>{r.blog.all} ({all.length})</button>
          {topicKeys.filter(t => counts[t] > 0).map(t => (
            <button key={t} type="button" aria-pressed={topic === t} onClick={() => setTopic(t)} className={chip(topic === t)}>{r.topics[t].name} ({counts[t]})</button>
          ))}
        </div>
        <p className="mb-5 text-sm text-ink-muted" aria-live="polite" data-testid="article-count">{r.blog.showing.replace('{n}', String(list.length))}</p>
        <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {all.map(k => <li key={k} hidden={!list.includes(k)}><ArticleTile k={k} /></li>)}
        </ul>
      </Section>
      <CtaBand />
    </>
  );
}

/** /resources/<topic> – intro text + the topic's articles; case studies show an honest empty state. */
export function TopicPage({ page }: { page: PageDef }) {
  const { c, locale, path } = useLocale();
  const r = c.resources;
  const key = page.param as TopicKey;
  const t = r.topics[key];
  const list = articlesOf(c, key);
  return (
    <>
      <PageHero trail={resourceTrail(page, locale, c)} eyebrow={r.topicPage.eyebrow} title={t.name} lead={t.short}>
        <div className="mt-5 space-y-3 text-[16px] leading-relaxed text-ink-muted">{t.intro.map(p => <p key={p}>{p}</p>)}</div>
      </PageHero>
      <Section tone="canvas" className="!pt-10" labelledBy="h-topic-articles">
        <h2 id="h-topic-articles" className="sr-only">{r.topicPage.articles}</h2>
        {list.length ? (
          <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{list.map(k => <li key={k}><ArticleTile k={k} /></li>)}</ul>
        ) : (
          <div className="mx-auto max-w-2xl rounded-2xl bg-white p-8 text-center shadow-card ring-1 ring-slate-200" data-testid="topic-empty">
            <p className="font-display text-xl font-bold text-ink">{t.empty ?? r.blog.showing.replace('{n}', '0')}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <LinkButton to={`${path('demo')}?source=topic&topic=${key}`} event="click_demo" arrow>{r.topicPage.demo}</LinkButton>
              <LinkButton to={path('blog')} variant="ghost">{r.hub.allArticles}</LinkButton>
            </div>
          </div>
        )}
      </Section>
      <Section labelledBy="h-other-topics">
        <SectionHead title={r.topicPage.otherTopics} id="h-other-topics" />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {topicKeys.filter(x => x !== key).map(x => (
            <li key={x}>
              <Link to={path(`topic:${x}`)} className="group flex h-full flex-col rounded-xl bg-canvas p-5 ring-1 ring-slate-200 hover:ring-accent">
                <span className="font-display font-bold text-ink group-hover:text-brand">{r.topics[x].name}</span>
                <span className="mt-1 text-[14px] leading-relaxed text-ink-muted">{r.topics[x].short}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>
      <CtaBand />
    </>
  );
}

function Figure({ b, articleKey, locale }: { b: ArticleBlock; articleKey: string; locale: string }) {
  const f = b.figure!;
  const src = figureImagePath(articleKey, f.id, locale);
  const [w, h] = (figureSizes as Record<string, number[]>)[src] ?? [1760, 990];
  return (
    <figure className="my-10">
      <img src={src} srcSet={`${figureImagePath(articleKey, f.id, locale, true)} 880w, ${src} 1760w`} sizes="(min-width: 860px) 760px, 100vw"
        width={w} height={h} alt={f.alt} loading="lazy" decoding="async" className="h-auto w-full rounded-2xl ring-1 ring-slate-200" />
      <figcaption className="mt-3 text-center text-[14px] leading-relaxed text-ink-muted">{f.caption}</figcaption>
    </figure>
  );
}

function Block({ b, articleKey, locale, id }: { b: ArticleBlock; articleKey: string; locale: string; id?: string }) {
  switch (b.type) {
    case 'figure': return b.figure ? <Figure b={b} articleKey={articleKey} locale={locale} /> : null;
    case 'h2': return <h2 id={id} className="mt-12 scroll-mt-28 font-display text-2xl font-bold text-ink sm:text-[28px]">{b.text}</h2>;
    case 'h3': return <h3 className="mt-8 font-display text-xl font-bold text-ink">{b.text}</h3>;
    case 'ul': return <ul className="mt-5 list-disc space-y-2 pl-6 text-[17px] leading-relaxed text-ink marker:text-accent">{b.items?.map(i => <li key={i}>{i}</li>)}</ul>;
    case 'ol': return <ol className="mt-5 list-decimal space-y-2 pl-6 text-[17px] leading-relaxed text-ink marker:font-semibold marker:text-brand">{b.items?.map(i => <li key={i}>{i}</li>)}</ol>;
    case 'quote': return <blockquote className="mt-10 border-l-4 border-accent bg-canvas px-6 py-5 font-display text-xl font-semibold leading-relaxed text-navy">{b.text}</blockquote>;
    default: return <p className="mt-5 text-[17px] leading-[1.75] text-ink">{b.text}</p>;
  }
}

/** Contextual CTA after the body: the article's first LandCore feature + demo + quote. */
function ArticleCta({ module, articleKey }: { module: FeatureKey; articleKey: string }) {
  const { c, path } = useLocale();
  const t = c.resources.article.cta;
  return (
    <aside className="relative mt-12 overflow-hidden rounded-2xl bg-navy p-6 text-white sm:p-8" data-testid="article-cta" aria-label={t.eyebrow}>
      <div className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:28px_28px]" aria-hidden="true" />
      <p className="relative text-[13px] font-semibold uppercase tracking-[0.14em] text-accent">{t.eyebrow}</p>
      <p className="relative mt-2 font-display text-xl font-bold leading-snug">{t.text.replace('{module}', c.resources.features[module])}</p>
      <div className="relative mt-5 flex flex-wrap gap-3">
        <LinkButton to={path(`feature:${module}`)} variant="accent" event="click_article_cta" arrow>{t.module}</LinkButton>
        <LinkButton to={`${path('demo')}?source=article&article=${encodeURIComponent(articleKey)}`} variant="white" event="click_demo">{t.demo}</LinkButton>
        <LinkButton to={path('quote')} variant="white" event="click_quote">{t.quote}</LinkButton>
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

/** /resources/blog/<slug> – one article. Article + FAQPage JSON-LD come from seo/head.ts (getArticleBody). */
export function ArticlePage({ page }: { page: PageDef }) {
  const { c, locale, path } = useLocale();
  const r = c.resources;
  const u = r.article;
  const a = c.articles[page.param as ArticleKey];
  const body = useArticleBody(a.key, locale);
  const toc = body ? tocOf(body.body) : [];
  const heads = toc.filter((x): x is { id: string; text: string } => !!x);
  const related = a.related.filter(k => k in c.articles).slice(0, 3);
  return (
    <>
      <article>
        <header className="relative overflow-hidden bg-gradient-to-b from-brand-50 to-white pb-10 pt-8 sm:pt-10">
          <Container className="max-w-[1120px]">
            <Breadcrumbs trail={resourceTrail(page, locale, c)} label={c.ui.breadcrumbHome} />
            <div className="max-w-[820px]">
              <Link to={path(`topic:${a.topic}`)} className="text-[13px] font-semibold uppercase tracking-[0.14em] text-accent-700 hover:underline">{a.category}</Link>
              <h1 className="mt-3 font-display text-[30px] font-extrabold leading-[1.18] tracking-tight text-ink sm:text-[42px]">{a.title}</h1>
              <p className="mt-5 text-lg leading-relaxed text-ink-muted">{a.description}</p>
              <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-muted">
                <li className="inline-flex items-center gap-1.5"><UserRound className="h-4 w-4" aria-hidden="true" /><span className="sr-only">{u.by}: </span>{a.author}</li>
                <li className="inline-flex items-center gap-1.5"><CalendarDays className="h-4 w-4" aria-hidden="true" /><span className="sr-only">{u.published}: </span><time dateTime={a.published}>{formatDate(a.published, locale)}</time></li>
                {a.updated && <li>{u.updated}: <time dateTime={a.updated}>{formatDate(a.updated, locale)}</time></li>}
                <li className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4" aria-hidden="true" />{a.readingMinutes} {u.minutes}</li>
              </ul>
            </div>
          </Container>
        </header>
        <Container className="max-w-[1120px] pb-16">
          <div className="max-w-[820px]">
            <ShotFrame id={a.cover} priority caption sizes="(min-width: 860px) 820px, 100vw" />
          </div>
          <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,820px)_1fr]">
            <div>
              {heads.length > 0 && (
                <nav aria-labelledby="h-toc" className="mt-6 rounded-2xl bg-canvas p-5 ring-1 ring-slate-200 lg:hidden" data-testid="article-toc">
                  <p id="h-toc" className="flex items-center gap-2 font-display font-bold text-ink"><ListTree className="h-4 w-4 text-accent-700" aria-hidden="true" />{u.toc}</p>
                  <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-[15px]">{heads.map(h => <li key={h.id}><a href={`#${h.id}`} className="text-brand hover:underline">{h.text}</a></li>)}</ol>
                </nav>
              )}
              {body
                ? <div>{body.body.map((b, i) => <Block key={i} b={b} articleKey={a.key} locale={locale} id={toc[i]?.id} />)}</div>
                : <div className="mt-10 space-y-4" aria-busy="true">{[0, 1, 2, 3].map(i => <div key={i} className="h-4 animate-pulse rounded bg-slate-200" />)}</div>}
              {a.modules[0] && <ArticleCta module={a.modules[0]} articleKey={a.key} />}
              {body && body.faq.length > 0 && (
                <section aria-labelledby="h-faq" className="mt-14">
                  <h2 id="h-faq" className="font-display text-2xl font-bold text-ink sm:text-[28px]">{u.faq}</h2>
                  <dl className="mt-6 divide-y divide-slate-200 rounded-2xl bg-canvas px-6 ring-1 ring-slate-200">
                    {body.faq.map(f => (
                      <div key={f.q} className="py-5">
                        <dt className="font-display text-lg font-semibold text-ink">{f.q}</dt>
                        <dd className="mt-2 text-[16px] leading-relaxed text-ink-muted">{f.a}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
              )}
            </div>
            {heads.length > 0 && (
              <aside className="hidden lg:block">
                <nav aria-label={u.toc} className="sticky top-28 mt-12 rounded-2xl border-l-4 border-accent bg-canvas p-5">
                  <p className="font-display text-sm font-bold uppercase tracking-wider text-ink">{u.toc}</p>
                  <ol className="mt-3 space-y-2 text-[14px] leading-snug">{heads.map(h => <li key={h.id}><a href={`#${h.id}`} className="text-ink-muted hover:text-brand">{h.text}</a></li>)}</ol>
                </nav>
              </aside>
            )}
          </div>
        </Container>
      </article>
      <Section tone="canvas" labelledBy="h-modules">
        <SectionHead title={u.modules} id="h-modules" />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" data-testid="article-modules">
          {a.modules.map(m => (
            <li key={m}>
              <Link to={path(`feature:${m}`)} className="group flex h-full items-center justify-between gap-3 rounded-xl bg-white p-5 shadow-card ring-1 ring-slate-200 hover:ring-accent">
                <span className="font-display font-bold text-ink group-hover:text-brand">{r.features[m]}</span>
                <span className="inline-flex shrink-0 items-center gap-1 text-[13px] font-semibold text-brand">{u.moduleLink}<ArrowRight className="h-4 w-4" aria-hidden="true" /></span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>
      {related.length > 0 && (
        <Section labelledBy="h-related">
          <SectionHead title={u.related} id="h-related" />
          <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{related.map(k => <li key={k}><ArticleTile k={k} /></li>)}</ul>
        </Section>
      )}
      <CtaBand />
    </>
  );
}

/** Old names kept until the router is switched to the new exports. */
export { BlogPage as InsightsIndex, ArticlePage as Article };
