import { articleRecords } from '../content/articles';

/**
 * SINGLE ROUTE TABLE of landcore.vn. Every page has an id and one path per language.
 * URL scheme (brief, PHẦN 12): the same English slugs under /vi and /en, e.g. /vi/features/crm ↔ /en/features/crm,
 * except articles, whose slug is written per language (Vietnamese slug for /vi, English slug for /en).
 */
export type Locale = 'vi' | 'en';
export const locales: Locale[] = ['vi', 'en'];

/** Product modules ("Tính năng / Features"), mapped to real LandBase modules – see LANDCORE-FEATURE-INVENTORY.md. */
export const featureKeys = [
  'projects', 'inventory', 'planning', 'legal', 'pricing', 'crm', 'sales', 'brokers', 'marketing', 'contracts',
  'finance', 'accounting', 'investment', 'handover', 'documents', 'analytics', 'operations', 'portals', 'administration',
] as const;
export type FeatureKey = (typeof featureKeys)[number];

/** Solutions by business type ("Giải pháp / Solutions"). */
export const solutionKeys = ['developers', 'investment', 'agencies', 'brokerage', 'property-management', 'enterprise'] as const;
export type SolutionKey = (typeof solutionKeys)[number];

/** Customer groups ("Ngành nghề / Industries"). */
export const industryKeys = ['developers', 'investment-companies', 'agencies', 'brokerages', 'property-management', 'industrial', 'commercial', 'residential'] as const;
export type IndustryKey = (typeof industryKeys)[number];

/** AI agents exactly as defined in LandBase (src/Platform/LandBase.Platform.AI/Agents.cs, ADR-099). Each has its own page under AI Intelligence. */
export const agentKeys = ['EXECUTIVE', 'INVESTMENT', 'LEGAL', 'PROJECT', 'PROPERTY', 'CRM', 'SALES', 'CONTRACT', 'COLLECTION', 'CFO', 'ACCOUNTING', 'CUSTOMER_SERVICE', 'PROCUREMENT', 'HANDOVER'] as const;
export type AgentCode = (typeof agentKeys)[number];

/** Resource-centre categories; each article JSON has a `topic` that is one of these. */
export const topicKeys = ['real-estate-management', 'real-estate-technology', 'business-intelligence', 'ai-in-real-estate', 'case-studies', 'guides'] as const;
export type TopicKey = (typeof topicKeys)[number];

export type ArticleKey = string;
export const articleKeys: ArticleKey[] = articleRecords.map(a => a.key);
/** Pillar articles shown on the home page (must exist in content/articles). */
export const featuredArticleKeys: ArticleKey[] = ['real-estate-erp-guide', 'sales-inventory-management', 'ai-in-real-estate-business'];

export type PageKind = 'home' | 'platform' | 'security' | 'architecture' | 'features' | 'feature' | 'solutions' | 'solution'
  | 'industries' | 'industry' | 'ai' | 'agent' | 'pricing' | 'quote' | 'compare' | 'resources' | 'topic' | 'blog' | 'article'
  | 'downloads' | 'catalog' | 'about' | 'contact' | 'demo' | 'thanks' | 'privacy' | 'terms';

export interface PageDef { id: string; kind: PageKind; param?: string; paths: Record<Locale, string>; noindex?: boolean }

const featureSlugs: Record<FeatureKey, string> = {
  projects: 'project-management', inventory: 'land-inventory', planning: 'master-planning', legal: 'legal-sales-gate',
  pricing: 'pricing-policies', crm: 'crm', sales: 'sales-management', brokers: 'broker-management', marketing: 'marketing',
  contracts: 'contract-management', finance: 'finance-payments', accounting: 'accounting', investment: 'investment-analysis',
  handover: 'handover-customer-care', documents: 'documents-workflow', analytics: 'analytics-reporting',
  operations: 'procurement-budget-assets', portals: 'customer-agency-portals', administration: 'administration-security',
};
const solutionSlugs: Record<SolutionKey, string> = {
  developers: 'real-estate-developers', investment: 'real-estate-investment', agencies: 'real-estate-agencies',
  brokerage: 'brokerage-management', 'property-management': 'property-management', enterprise: 'enterprise-real-estate',
};
const industrySlugs: Record<IndustryKey, string> = {
  developers: 'real-estate-developers', 'investment-companies': 'real-estate-investment-companies', agencies: 'real-estate-agencies',
  brokerages: 'brokerage-companies', 'property-management': 'property-management-companies', industrial: 'industrial-real-estate',
  commercial: 'commercial-real-estate', residential: 'residential-real-estate',
};
const agentSlug = (k: AgentCode) => k.toLowerCase().replace(/_/g, '-') + '-agent';
const articleSlugs = new Map(articleRecords.map(a => [a.key, [a.vi, a.en] as const]));

const both = (p: string) => ({ vi: `/vi${p}`, en: `/en${p}` });

export const pages: PageDef[] = [
  { id: 'home', kind: 'home', paths: { vi: '/vi', en: '/en' } },
  { id: 'platform', kind: 'platform', paths: both('/platform') },
  { id: 'security', kind: 'security', paths: both('/platform/security') },
  { id: 'architecture', kind: 'architecture', paths: both('/platform/architecture') },
  { id: 'features', kind: 'features', paths: both('/features') },
  ...featureKeys.map(k => ({ id: `feature:${k}`, kind: 'feature' as const, param: k, paths: both(`/features/${featureSlugs[k]}`) })),
  { id: 'solutions', kind: 'solutions', paths: both('/solutions') },
  ...solutionKeys.map(k => ({ id: `solution:${k}`, kind: 'solution' as const, param: k, paths: both(`/solutions/${solutionSlugs[k]}`) })),
  { id: 'industries', kind: 'industries', paths: both('/industries') },
  ...industryKeys.map(k => ({ id: `industry:${k}`, kind: 'industry' as const, param: k, paths: both(`/industries/${industrySlugs[k]}`) })),
  { id: 'ai', kind: 'ai', paths: both('/ai-intelligence') },
  ...agentKeys.map(k => ({ id: `agent:${k}`, kind: 'agent' as const, param: k, paths: both(`/ai-intelligence/${agentSlug(k)}`) })),
  { id: 'pricing', kind: 'pricing', paths: both('/pricing') },
  { id: 'quote', kind: 'quote', paths: both('/pricing/request-a-quote') },
  { id: 'compare', kind: 'compare', paths: both('/compare/landcore-vs-spreadsheets') },
  { id: 'resources', kind: 'resources', paths: both('/resources') },
  { id: 'blog', kind: 'blog', paths: both('/resources/blog') },
  ...topicKeys.map(k => ({ id: `topic:${k}`, kind: 'topic' as const, param: k, paths: both(`/resources/${k}`) })),
  ...articleKeys.map(k => ({ id: `article:${k}`, kind: 'article' as const, param: k, paths: { vi: `/vi/resources/blog/${articleSlugs.get(k)![0]}`, en: `/en/resources/blog/${articleSlugs.get(k)![1]}` } })),
  { id: 'downloads', kind: 'downloads', paths: both('/resources/downloads') },
  { id: 'catalog', kind: 'catalog', paths: both('/catalog') },
  { id: 'about', kind: 'about', paths: both('/about') },
  { id: 'contact', kind: 'contact', paths: both('/contact') },
  { id: 'demo', kind: 'demo', paths: both('/demo') },
  { id: 'thanks', kind: 'thanks', paths: both('/thank-you'), noindex: true },
  { id: 'privacy', kind: 'privacy', paths: both('/privacy-policy') },
  { id: 'terms', kind: 'terms', paths: both('/terms-of-use') },
];

const byId = new Map(pages.map(p => [p.id, p]));
export const pathOf = (id: string, locale: Locale): string => {
  const p = byId.get(id);
  if (!p) throw new Error(`Unknown page ${id}`);
  return p.paths[locale];
};
export const pageById = (id: string) => byId.get(id);

/** Normalises a URL path (no trailing slash, no query) and finds its page + locale. */
export function matchPath(pathname: string): { page: PageDef; locale: Locale } | undefined {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/') return { page: byId.get('home')!, locale: 'vi' };
  for (const p of pages) for (const l of locales) if (p.paths[l] === clean) return { page: p, locale: l };
  return undefined;
}

/** Locale of an arbitrary path (for 404 pages): /en/... → en, otherwise vi. */
export const localeOfPath = (pathname: string): Locale => (pathname.startsWith('/en') ? 'en' : 'vi');

/** The equivalent page in the other language (query string and hash are kept by the caller); falls back to that language's home. */
export const alternatePath = (pathname: string, target: Locale): string => {
  const m = matchPath(pathname);
  return m ? m.page.paths[target] : pathOf('home', target);
};
