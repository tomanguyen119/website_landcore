import { site } from '../config/site';
import { catalog } from '../config/catalog';
import { content } from '../content';
import type { ShotId } from '../content/shots';
import { shotSrc } from '../content/shots';
import { getArticleBody } from '../content/articles';
import { figureImagePath } from '../components/diagrams/types';
import { locales, matchPath, pageById, localeOfPath, type Locale, type PageDef, type FeatureKey, type SolutionKey, type IndustryKey, type ArticleKey, type AgentCode, type TopicKey } from '../i18n/routes';
import { agentCard, realCode } from '../content/agentCard';

export interface Crumb { name: string; path: string }
export interface HeadData {
  lang: Locale; title: string; description: string; canonical?: string; robots: string;
  alternates: { hreflang: string; href: string }[]; ogType: 'website' | 'article'; ogImage: string; ogImageAlt: string; ogImageSize?: [number, number]; jsonLd: object[];
}

const abs = (p: string) => site.url + (p === '/' ? '/' : p);

/** Page names for breadcrumbs, in the page's language. */
function nameOf(page: PageDef, locale: Locale): string {
  const c = content(locale);
  const n = c.ui.nav;
  switch (page.kind) {
    case 'home': return c.ui.breadcrumbHome;
    case 'platform': return n.platform;
    case 'security': return c.security.eyebrow;
    case 'architecture': return c.architecture.eyebrow;
    case 'features': return n.features;
    case 'feature': return c.features[page.param as FeatureKey].name;
    case 'solutions': return n.solutions;
    case 'solution': return c.solutions[page.param as SolutionKey].name;
    case 'industries': return n.industries;
    case 'industry': return c.industries[page.param as IndustryKey].name;
    case 'ai': return n.ai;
    case 'agent': return agentCard(c, page.param as AgentCode).name;
    case 'pricing': return n.pricing;
    case 'quote': return c.pricing.leadPages.quote.eyebrow;
    case 'compare': return n.compare;
    case 'resources': return n.resources;
    case 'blog': return c.resources.nav.blog;
    case 'topic': return c.resources.topics[page.param as TopicKey].name;
    case 'article': return c.articles[page.param as ArticleKey].title;
    case 'downloads': return c.resources.nav.downloads;
    case 'catalog': return c.pages.catalog.eyebrow;
    case 'about': return n.about;
    case 'contact': return c.pricing.leadPages.contact.eyebrow;
    case 'demo': return c.pricing.leadPages.demo.eyebrow;
    case 'thanks': return c.ui.thanks.metaTitle;
    case 'privacy': return c.legal.privacy.title;
    case 'terms': return c.legal.terms.title;
  }
}

const parentOf: Partial<Record<PageDef['kind'], string>> = {
  security: 'platform', architecture: 'platform', feature: 'features', solution: 'solutions', industry: 'industries', agent: 'ai',
  quote: 'pricing', blog: 'resources', topic: 'resources', downloads: 'resources', catalog: 'resources', article: 'blog',
};

export function trailFor(page: PageDef, locale: Locale): Crumb[] {
  const chain: PageDef[] = [];
  for (let p: PageDef | undefined = page; p && p.kind !== 'home'; p = parentOf[p.kind] ? pageById(parentOf[p.kind]!) : undefined) chain.unshift(p);
  return [pageById('home')!, ...chain].map(p => ({ name: nameOf(p, locale), path: p.paths[locale] }));
}

const DEFAULT_SHOT: ShotId = 'dashExecutive';

function meta(page: PageDef, locale: Locale): { title: string; description: string; shot: ShotId } {
  const c = content(locale);
  const p = c.pages;
  const d = (o: { metaTitle: string; metaDescription: string }, shot: ShotId = DEFAULT_SHOT) => ({ title: o.metaTitle, description: o.metaDescription, shot });
  switch (page.kind) {
    case 'home': return d(p.home);
    case 'platform': return d(p.platform);
    case 'about': return d(p.about);
    case 'security': return d(c.security);
    case 'architecture': return d(c.architecture);
    case 'features': return d(c.featuresIndex);
    case 'feature': { const f = c.features[page.param as FeatureKey]; return d(f, f.shots[0]); }
    case 'solutions': return d(p.solutionsIndex);
    case 'solution': { const s = c.solutions[page.param as SolutionKey]; return d(s, s.shot); }
    case 'industries': return d(p.industriesIndex);
    case 'industry': { const s = c.industries[page.param as IndustryKey]; return d(s, s.shot); }
    case 'ai': return d(c.agents);
    case 'agent': { const code = page.param as AgentCode; const det = c.agents.details[realCode(code)];
      return { title: `${agentCard(c, code).name} | AI Intelligence – LandCore`, description: det.summary, shot: det.shot }; }
    case 'pricing': return d(c.pricing);
    case 'quote': return d(c.pricing.leadPages.quote);
    case 'contact': return d(c.pricing.leadPages.contact);
    case 'demo': return d(c.pricing.leadPages.demo);
    case 'thanks': return { title: c.ui.thanks.metaTitle, description: c.ui.thanks.text, shot: DEFAULT_SHOT };
    case 'compare': return d(c.compare);
    case 'resources': return d(c.resources.hub);
    case 'blog': return d(c.resources.blog);
    case 'topic': return d(c.resources.topics[page.param as TopicKey]);
    case 'downloads': return d(c.resources.downloads);
    case 'catalog': return d(c.pages.catalog);
    case 'article': { const a = c.articles[page.param as ArticleKey]; return { title: `${a.title} | LandCore`, description: a.description, shot: a.cover }; }
    case 'privacy': return d(c.legal.privacy);
    case 'terms': return d(c.legal.terms);
  }
}

const organization = () => ({
  '@type': 'Organization', '@id': `${site.url}/#organization`, name: site.brand, alternateName: site.fullName, url: site.url + '/',
  logo: `${site.url}/images/brand/landcore-logo.png`,
  parentOrganization: { '@type': 'Organization', name: site.legalEntity.name, alternateName: [site.legalEntity.nameEn, site.developer], taxID: site.legalEntity.taxId,
    address: { '@type': 'PostalAddress', streetAddress: site.legalEntity.streetAddress, addressLocality: site.legalEntity.addressLocality, addressCountry: site.legalEntity.addressCountry } },
  ...(site.contact.email || site.contact.phone ? { contactPoint: [{ '@type': 'ContactPoint', contactType: 'sales', ...(site.contact.email ? { email: site.contact.email } : {}), ...(site.contact.phone ? { telephone: site.contact.phone } : {}), availableLanguage: ['vi', 'en'] }] } : {}),
});

const software = (description: string, url: string, name = site.fullName) => ({
  '@type': 'SoftwareApplication', name, applicationCategory: 'BusinessApplication', applicationSubCategory: 'Real Estate ERP',
  operatingSystem: 'Web', inLanguage: 'vi', url, description, publisher: { '@id': `${site.url}/#organization` },
});

export function headFor(pathname: string): HeadData {
  const m = matchPath(pathname);
  if (!m) {
    const locale = localeOfPath(pathname);
    const c = content(locale);
    return { lang: locale, title: c.ui.notFound.meta, description: c.ui.notFound.text, robots: 'noindex, follow', alternates: [], ogType: 'website', ogImage: abs(shotSrc(DEFAULT_SHOT)), ogImageAlt: c.shots[DEFAULT_SHOT].alt, jsonLd: [] };
  }
  const { page, locale } = m;
  const c = content(locale);
  const { title, description, shot } = meta(page, locale);
  const canonical = abs(page.paths[locale]);
  const alternates = page.noindex ? [] : [
    ...locales.map(l => ({ hreflang: l, href: abs(page.paths[l]) })),
    { hreflang: 'x-default', href: abs(page.paths.vi) },
  ];
  const jsonLd: object[] = [organization()];
  if (page.kind === 'home') {
    jsonLd.push({ '@type': 'WebSite', '@id': `${site.url}/#website`, url: site.url + '/', name: site.brand, inLanguage: locale, publisher: { '@id': `${site.url}/#organization` } });
    jsonLd.push(software(description, canonical));
  }
  if (page.kind === 'feature') jsonLd.push(software(description, canonical, c.features[page.param as FeatureKey].product));
  if (page.kind === 'platform' || page.kind === 'features') jsonLd.push(software(description, canonical));
  if (page.kind !== 'home') {
    jsonLd.push({ '@type': 'BreadcrumbList', itemListElement: trailFor(page, locale).map((b, i) => ({ '@type': 'ListItem', position: i + 1, name: b.name, item: abs(b.path) })) });
  }
  const faq = (f?: { q: string; a: string }[]) => { if (f?.length) jsonLd.push({ '@type': 'FAQPage', mainEntity: f.map(x => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } })) }); };
  // Prices are quoted per customer and never published: no Offer markup on purpose.
  switch (page.kind) {
    case 'security': faq(c.security.faq); break;
    case 'architecture': faq(c.architecture.faq); break;
    case 'ai': faq(c.agents.faq); break;
    case 'compare': faq(c.compare.faq); break;
    case 'pricing': faq(c.pricing.faq); break;
    case 'feature': faq(c.features[page.param as FeatureKey].faq); break;
    case 'solution': faq(c.solutions[page.param as SolutionKey].faq); break;
    case 'industry': faq(c.industries[page.param as IndustryKey].faq); break;
    default: break;
  }
  if (page.kind === 'catalog') {
    jsonLd.push({
      '@type': 'CollectionPage', name: title, description, url: canonical, inLanguage: locale, publisher: { '@id': `${site.url}/#organization` },
      hasPart: locales.map(l => ({
        '@type': 'DigitalDocument', name: `${c.pages.catalog.cards[l].title} – LandCore`, inLanguage: l, encodingFormat: 'application/pdf',
        url: abs(catalog.editions[l].digital.file), thumbnailUrl: abs(catalog.editions[l].coverSmall), dateModified: catalog.updated,
      })),
    });
  }
  if (page.kind === 'article') {
    const a = c.articles[page.param as ArticleKey];
    const body = getArticleBody(a.key, locale);
    jsonLd.push({
      '@type': 'Article', headline: a.title, description: a.description, inLanguage: locale, datePublished: a.published, dateModified: a.updated ?? a.published,
      author: { '@type': 'Organization', name: a.author }, publisher: { '@id': `${site.url}/#organization` },
      image: [abs(`/images/og/${a.key}-${locale}.jpg`), abs(shotSrc(a.cover)), ...(body?.body ?? []).filter(b => b.type === 'figure' && b.figure).map(b => abs(figureImagePath(a.key, b.figure!.id, locale)))],
      mainEntityOfPage: canonical, articleSection: a.category,
      ...(body && { wordCount: body.body.reduce((n, b) => n + (b.text ?? b.items?.join(' ') ?? '').split(/\s+/).filter(Boolean).length, 0) }),
    });
    if (body?.faq.length) {
      jsonLd.push({ '@type': 'FAQPage', mainEntity: body.faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });
    }
  }
  return {
    lang: locale, title, description, canonical: page.noindex ? undefined : canonical,
    // A topic without published articles (e.g. customer stories before the first one) is a thin "coming soon" page:
    // kept for navigation, but not indexed and left out of the sitemap (scripts/prerender.mjs reads this tag).
    robots: page.noindex ? 'noindex, nofollow'
      : page.kind === 'topic' && !Object.values(c.articles).some(a => a.topic === page.param) ? 'noindex, follow'
      : 'index, follow, max-image-preview:large',
    alternates, ogType: page.kind === 'article' ? 'article' : 'website', jsonLd,
    // Articles get their own 1200×630 card (scripts/render-og.mjs); other pages use a real screenshot.
    ...(page.kind === 'article'
      ? { ogImage: abs(`/images/og/${page.param}-${locale}.jpg`), ogImageAlt: title, ogImageSize: [1200, 630] as [number, number] }
      // The catalog page shares the cover of its own language's catalog (config/catalog.ts).
      : page.kind === 'catalog'
        ? { ogImage: abs(catalog.editions[locale].cover), ogImageAlt: c.pages.catalog.coverAlt, ogImageSize: catalog.editions[locale].coverSize }
        : { ogImage: abs(shotSrc(shot)), ogImageAlt: c.shots[shot].alt }),
  };
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Head tags as HTML (used by the prerender step). Every tag carries data-head so the client can replace them on navigation. */
export function renderHeadHtml(h: HeadData): string {
  const t: string[] = [
    `<title>${esc(h.title)}</title>`,
    `<meta data-head name="description" content="${esc(h.description)}">`,
    `<meta data-head name="robots" content="${h.robots}">`,
  ];
  if (h.canonical) t.push(`<link data-head rel="canonical" href="${h.canonical}">`);
  for (const a of h.alternates) t.push(`<link data-head rel="alternate" hreflang="${a.hreflang}" href="${a.href}">`);
  const og: [string, string][] = [
    ['og:type', h.ogType], ['og:site_name', site.brand], ['og:title', h.title], ['og:description', h.description], ['og:locale', h.lang === 'vi' ? 'vi_VN' : 'en_US'],
    ['og:image', h.ogImage], ['og:image:width', String(h.ogImageSize?.[0] ?? 1600)], ['og:image:height', String(h.ogImageSize?.[1] ?? 1000)], ['og:image:alt', h.ogImageAlt],
  ];
  if (h.canonical) og.push(['og:url', h.canonical]);
  for (const [k, v] of og) t.push(`<meta data-head property="${k}" content="${esc(v)}">`);
  for (const [k, v] of [['twitter:card', 'summary_large_image'], ['twitter:title', h.title], ['twitter:description', h.description], ['twitter:image', h.ogImage]] as const) t.push(`<meta data-head name="${k}" content="${esc(v)}">`);
  if (h.jsonLd.length) t.push(`<script data-head type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': h.jsonLd }).replace(/</g, '\\u003c')}</script>`);
  return t.join('\n    ');
}

/** Client-side: replace head tags after an in-app navigation. */
export function applyHead(h: HeadData) {
  document.title = h.title;
  document.documentElement.lang = h.lang;
  document.head.querySelectorAll('[data-head]').forEach(n => n.remove());
  const tpl = document.createElement('template');
  tpl.innerHTML = renderHeadHtml(h).replace(/^<title>.*?<\/title>/, '');
  document.head.append(...Array.from(tpl.content.childNodes).filter(n => n.nodeType === 1));
}
