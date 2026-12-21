import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { App } from './App';
import { headFor, renderHeadHtml } from './seo/head';
import { articleRecords, registerArticleBodies, type ArticleRecord } from './content/articles';
import { site } from './config/site';
import { registerContent, sectionsFor, withContent, type Content } from './content';
import { assemble } from './content/split';
import { localeOfPath, matchPath } from './i18n/routes';
import parts from 'virtual:content/parts';
import { pageModuleFor, registerPageModules } from './pages/registry';
import * as Home from './pages/Home';
import * as Features from './pages/Features';
import * as Solutions from './pages/Solutions';
import * as Industries from './pages/Industries';
import * as Insights from './pages/Insights';
import * as Company from './pages/Company';
import * as LeadForm from './pages/LeadForm';
import * as Thanks from './pages/Thanks';
import * as Pricing from './pages/Pricing';
import * as Compare from './pages/Compare';
import * as Resources from './pages/Resources';
import * as Technology from './pages/Technology';
import * as Agents from './pages/Agents';
import * as Catalog from './pages/Catalog';
import vi from './content/vi';
import en from './content/en';

registerContent('vi', vi);
registerContent('en', en);
registerPageModules({ Home, Features, Solutions, Industries, Insights, Company, LeadForm, Thanks, Pricing, Compare, Resources, Technology, Agents, Catalog });

// The prerender has every article body available synchronously (the browser loads them per article).
registerArticleBodies(Object.values(import.meta.glob<ArticleRecord>('./content/articles/*.json', { eager: true, import: 'default' })));
export { pages, locales } from './i18n/routes';
/** Canonical origin compiled into the pages (VITE_SITE_URL from .env.production): the sitemap and robots.txt must use the same. */
export const siteUrl = site.url;
/** Last-modified date (yyyy-mm-dd) of an article page for the sitemap; undefined for other pages. */
const articleDates = new Map(articleRecords.map(a => [a.key, a.updated || a.published]));
export const lastmodOf = (page: { kind: string; param?: string }) => (page.kind === 'article' && page.param ? articleDates.get(page.param) : undefined);
/** The text sections the browser loads for a URL beyond the core (used by the prerender for modulepreload). */
export const sectionsOf = (url: string) => sectionsFor(matchPath(url)?.page.kind);
/** The page code module the browser loads for a URL (used by the prerender for modulepreload). */
export const pageModuleOf = (url: string) => pageModuleFor(matchPath(url)?.page.kind);

const renderApp = (url: string) => renderToString(
  <StrictMode>
    <StaticRouter location={url}>
      <App />
    </StaticRouter>
  </StrictMode>,
);

/**
 * Renders one URL to { html, head, lang } for the static prerender step (scripts/prerender.mjs), and checks that the page
 * renders exactly the same with only the texts the browser will load for it (core + sectionsFor(kind)).
 * `partialError` is set when it does not, and the prerender then fails the build.
 */
export function render(url: string) {
  const html = renderApp(url);
  const h = headFor(url);
  const m = matchPath(url);
  const locale = m?.locale ?? localeOfPath(url);
  const p = parts[locale];
  const partial = structuredClone(p.core);
  partial.articles = p.core.articles;
  for (const s of sectionsFor(m?.page.kind)) assemble(partial, structuredClone(p.sections[s]));
  let partialError: string | undefined;
  try {
    const [pHtml, pHead] = withContent(locale, partial as unknown as Content, () => [renderApp(url), renderHeadHtml(headFor(url))]);
    if (pHtml !== html) {
      let i = 0; while (i < html.length && html[i] === pHtml[i]) i++;
      partialError = `page differs with only [core, ${sectionsFor(m?.page.kind).join(', ')}]: full "…${html.slice(Math.max(0, i - 80), i + 80)}…" vs partial "…${pHtml.slice(Math.max(0, i - 80), i + 80)}…"`;
    } else if (pHead !== renderHeadHtml(h)) partialError = 'head tags differ with only the loaded sections';
  } catch (e) {
    partialError = `page fails with only [core, ${sectionsFor(m?.page.kind).join(', ')}]: ${(e as Error).message}`;
  }
  return { html, head: renderHeadHtml(h), lang: h.lang, partialError };
}
