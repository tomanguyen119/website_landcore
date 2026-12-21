import { useEffect, useRef, useState, type ReactElement } from 'react';
import { isContentLoaded, loadAllContent, loadContent, sectionsFor } from './content';
import { useLocation } from 'react-router-dom';
import { localeOfPath, matchPath, type PageDef } from './i18n/routes';
import { LocaleProvider } from './i18n/context';
import { applyHead, headFor } from './seo/head';
import { track } from './lib/analytics';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { MobileCtaBar } from './components/MobileCtaBar';
import { isPageLoaded, loadPage, pageModule as mod } from './pages/registry';

function PageView({ page }: { page?: PageDef }) {
  if (!page) { const { NotFound } = mod('Company'); return <NotFound />; }
  switch (page.kind) {
    case 'home': { const { Home } = mod('Home'); return <Home />; }
    case 'platform': { const { Platform } = mod('Company'); return <Platform page={page} />; }
    case 'about': { const { About } = mod('Company'); return <About page={page} />; }
    case 'privacy': { const { Privacy } = mod('Company'); return <Privacy page={page} />; }
    case 'terms': { const { Terms } = mod('Company'); return <Terms page={page} />; }
    case 'security': { const { SecurityPage } = mod('Technology'); return <SecurityPage page={page} />; }
    case 'architecture': { const { ArchitecturePage } = mod('Technology'); return <ArchitecturePage page={page} />; }
    case 'features': { const { FeaturesIndexPage } = mod('Features'); return <FeaturesIndexPage page={page} />; }
    case 'feature': { const { FeaturePage } = mod('Features'); return <FeaturePage page={page} />; }
    case 'solutions': { const { SolutionsIndexPage } = mod('Solutions'); return <SolutionsIndexPage page={page} />; }
    case 'solution': { const { SolutionPage } = mod('Solutions'); return <SolutionPage page={page} />; }
    case 'industries': { const { IndustriesIndexPage } = mod('Industries'); return <IndustriesIndexPage page={page} />; }
    case 'industry': { const { IndustryPage } = mod('Industries'); return <IndustryPage page={page} />; }
    case 'ai': { const { AiPage } = mod('Agents'); return <AiPage page={page} />; }
    case 'agent': { const { AgentPage } = mod('Agents'); return <AgentPage page={page} />; }
    case 'pricing': { const { Pricing } = mod('Pricing'); return <Pricing page={page} />; }
    case 'compare': { const { Compare } = mod('Compare'); return <Compare page={page} />; }
    case 'contact': case 'demo': case 'quote': { const { LeadForm } = mod('LeadForm'); return <LeadForm page={page} />; }
    case 'thanks': { const { Thanks } = mod('Thanks'); return <Thanks />; }
    case 'resources': { const { ResourcesPage } = mod('Resources'); return <ResourcesPage page={page} />; }
    case 'downloads': { const { DownloadsPage } = mod('Resources'); return <DownloadsPage page={page} />; }
    case 'catalog': { const { CatalogPage } = mod('Catalog'); return <CatalogPage page={page} />; }
    case 'blog': { const { BlogPage } = mod('Insights'); return <BlogPage page={page} />; }
    case 'topic': { const { TopicPage } = mod('Insights'); return <TopicPage page={page} />; }
    case 'article': { const { ArticlePage } = mod('Insights'); return <ArticlePage page={page} />; }
  }
}

export function App() {
  const { pathname } = useLocation();
  const m = matchPath(pathname);
  const locale = m?.locale ?? localeOfPath(pathname);
  const first = useRef(true);
  // Texts are loaded per language and per page (content/split.ts). While a page's texts load, the previous page stays on
  // screen; once the first page is interactive, the rest of the language loads on idle so later navigation does not wait.
  const [, setLoaded] = useState(0);
  const secs = sectionsFor(m?.page.kind);
  const ready = isContentLoaded(locale, secs) && isPageLoaded(m?.page.kind);
  const last = useRef<ReactElement | null>(null);
  useEffect(() => {
    if (!ready) void Promise.all([loadContent(locale, secs), loadPage(m?.page.kind)]).then(() => setLoaded(n => n + 1));
  }, [locale, ready, pathname]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const idle = (f: () => void) => ('requestIdleCallback' in window ? window.requestIdleCallback(f, { timeout: 4000 }) : setTimeout(f, 2000));
    const start = () => idle(() => void loadAllContent(locale).catch(() => { /* loaded again on navigation */ }));
    if (document.readyState === 'complete') start(); else window.addEventListener('load', start, { once: true });
  }, [locale]);

  useEffect(() => {
    if (!ready) return;
    if (first.current) first.current = false;
    else { applyHead(headFor(pathname)); window.scrollTo(0, 0); document.getElementById('main')?.focus({ preventScroll: true }); }
    track('page_view', { page_path: pathname, page_location: window.location.href, page_title: document.title, language: locale });
    const k = m?.page.kind;
    if (k === 'feature') track('view_feature', { feature: m!.page.param, language: locale });
    if (k === 'features' || k === 'platform') track('view_product', { page: k, language: locale });
    if (k === 'solution') track('view_solution', { solution: m!.page.param, language: locale });
    if (k === 'pricing') track('view_pricing', { language: locale });
  }, [pathname, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!ready) return last.current;
  const isForm = m?.page.kind === 'contact' || m?.page.kind === 'demo' || m?.page.kind === 'quote';
  return (last.current = (
    <LocaleProvider locale={locale} pathname={pathname}>
      <Header />
      <main id="main" tabIndex={-1} className="outline-none">
        <PageView page={m?.page} />
      </main>
      <Footer />
      <MobileCtaBar hidden={isForm} />
    </LocaleProvider>
  ));
}
