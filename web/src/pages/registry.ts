import type { PageKind } from '../i18n/routes';

/**
 * Page code split per page type: each module is its own chunk, so a page downloads only its own code. The browser loads
 * the module of the current page before hydrating (main.tsx) and before rendering after a navigation (App.tsx); the
 * prerender registers all of them up front (entry-server.tsx) and preloads the chunk of each page (scripts/prerender.mjs).
 */
const loaders = {
  Home: () => import('./Home'),
  Features: () => import('./Features'),
  Solutions: () => import('./Solutions'),
  Industries: () => import('./Industries'),
  Insights: () => import('./Insights'),
  Company: () => import('./Company'),
  LeadForm: () => import('./LeadForm'),
  Thanks: () => import('./Thanks'),
  Pricing: () => import('./Pricing'),
  Compare: () => import('./Compare'),
  Resources: () => import('./Resources'),
  Technology: () => import('./Technology'),
  Agents: () => import('./Agents'),
  Catalog: () => import('./Catalog'),
};
export type PageModuleName = keyof typeof loaders;
type Modules = { [K in PageModuleName]: Awaited<ReturnType<(typeof loaders)[K]>> };

const byKind: Record<PageKind, PageModuleName> = {
  home: 'Home', platform: 'Company', about: 'Company', privacy: 'Company', terms: 'Company',
  security: 'Technology', architecture: 'Technology', features: 'Features', feature: 'Features',
  solutions: 'Solutions', solution: 'Solutions', industries: 'Industries', industry: 'Industries', ai: 'Agents', agent: 'Agents',
  pricing: 'Pricing', compare: 'Compare', contact: 'LeadForm', demo: 'LeadForm', quote: 'LeadForm', thanks: 'Thanks',
  resources: 'Resources', downloads: 'Resources', catalog: 'Catalog', blog: 'Insights', topic: 'Insights', article: 'Insights',
};
/** No route matched: the 404 page lives in Company. */
export const pageModuleFor = (kind?: PageKind): PageModuleName => (kind ? byKind[kind] : 'Company');

const mods: Partial<Modules> = {};
const pending = new Map<PageModuleName, Promise<void>>();
export const registerPageModules = (all: Modules) => { Object.assign(mods, all); };
export const isPageLoaded = (kind?: PageKind) => !!mods[pageModuleFor(kind)];
export function loadPage(kind?: PageKind): Promise<void> {
  const n = pageModuleFor(kind);
  if (mods[n]) return Promise.resolve();
  if (!pending.has(n)) pending.set(n, loaders[n]().then(m => { (mods as Record<string, unknown>)[n] = m; }, e => { pending.delete(n); throw e; }));
  return pending.get(n)!;
}
/** A loaded page module (call only after loadPage / isPageLoaded). */
export const pageModule = <N extends PageModuleName>(n: N): Modules[N] => mods[n]!;
