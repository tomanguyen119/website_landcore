import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, BookOpen, ChevronDown, Globe, LogIn, Menu, Sparkles, X } from 'lucide-react';
import { featureKeys, industryKeys, solutionKeys, topicKeys, alternatePath, matchPath, type FeatureKey } from '../i18n/routes';
import { useLocale } from '../i18n/context';
import { loadContent, sectionsFor } from '../content';
import { site } from '../config/site';
import { track } from '../lib/analytics';
import { Logo } from './Logo';
import { LinkButton } from './ui';
import { FeatureIcon, IndustryIcon, PillarIcon, SolutionIcon, type Pillar } from './icons';
import { featuresOf } from './cards';
import { ParcelModules } from './motifs';

type MenuId = 'platform' | 'solutions' | 'industries' | 'features' | 'resources';
const PILLARS: Pillar[] = ['land', 'development', 'enterprise', 'ai'];

/** Feature → pillar, used when the features bundle has no `pillar` yet (kept in sync with LANDCORE-FEATURE-INVENTORY.md). */
const fallbackPillar: Record<FeatureKey, Pillar> = {
  inventory: 'land', planning: 'land', legal: 'land', investment: 'land',
  projects: 'development', pricing: 'development', crm: 'development', sales: 'development', brokers: 'development',
  marketing: 'development', contracts: 'development', handover: 'development',
  finance: 'enterprise', accounting: 'enterprise', operations: 'enterprise', documents: 'enterprise', portals: 'enterprise', administration: 'enterprise',
  analytics: 'ai',
};

export function Header() {
  const { c, locale, path } = useLocale();
  const { pathname, search, hash } = useLocation();
  const [open, setOpen] = useState<MenuId | null>(null);
  const [mobile, setMobile] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);
  const hoverTimer = useRef<number>();
  const other = locale === 'vi' ? 'en' : 'vi';
  const n = c.ui.nav;
  const features = featuresOf(c);

  useEffect(() => { setOpen(null); setMobile(false); }, [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(o => { if (o) document.getElementById(`trigger-${o}`)?.focus(); return null; });
      setMobile(false);
    };
    const onClick = (e: MouseEvent) => { if (navRef.current && !navRef.current.contains(e.target as Node)) setOpen(null); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('keydown', onKey);
    document.addEventListener('click', onClick);
    return () => { window.removeEventListener('scroll', onScroll); document.removeEventListener('keydown', onKey); document.removeEventListener('click', onClick); };
  }, []);
  useEffect(() => { document.body.style.overflow = mobile ? 'hidden' : ''; return () => { document.body.style.overflow = ''; }; }, [mobile]);

  const hoverOpen = (m: MenuId) => { window.clearTimeout(hoverTimer.current); hoverTimer.current = window.setTimeout(() => setOpen(m), 90); };
  const hoverClose = () => { window.clearTimeout(hoverTimer.current); hoverTimer.current = window.setTimeout(() => setOpen(null), 160); };
  const isActive = (prefix: string) => pathname === prefix || pathname.startsWith(prefix + '/');

  // Warm the other language's texts for this page before the click. Query string and hash are kept on switch.
  const preloadOther = () => void loadContent(other, sectionsFor(matchPath(pathname)?.page.kind)).catch(() => {});
  const langHref = alternatePath(pathname, other) + search + hash;
  const langLink = (cls = '') => (
    <Link to={langHref} hrefLang={other} lang={other} title={c.ui.switchLabel}
      onClick={() => track('switch_language', { to: other })} onMouseEnter={preloadOther} onFocus={preloadOther} onTouchStart={preloadOther}
      className={`inline-flex h-9 items-center gap-1.5 rounded-md px-2.5 text-[13px] font-semibold text-ink-muted transition-colors hover:bg-navy-50 hover:text-navy ${cls}`}>
      <Globe className="h-4 w-4" aria-hidden="true" />
      <span aria-hidden="true"><span className={locale === 'vi' ? 'text-navy' : ''}>VI</span><span className="mx-1 text-line-strong">|</span><span className={locale === 'en' ? 'text-navy' : ''}>EN</span></span>
      <span className="sr-only">{c.ui.switchTo}</span>
    </Link>
  );

  const trigger = (m: MenuId, label: string, activePrefix: string) => (
    <button type="button" id={`trigger-${m}`} aria-expanded={open === m} aria-controls={`menu-${m}`} aria-haspopup="true"
      onClick={() => setOpen(o => (o === m ? null : m))} onMouseEnter={() => hoverOpen(m)} onMouseLeave={hoverClose}
      onKeyDown={e => { if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(m); window.setTimeout(() => document.querySelector<HTMLElement>(`#menu-${m} a`)?.focus(), 0); } }}
      className={`relative inline-flex h-10 items-center gap-1 whitespace-nowrap rounded-md px-2.5 text-[14.5px] font-medium transition-colors hover:text-navy ${open === m || isActive(activePrefix) ? 'text-navy' : 'text-ink-muted'}`}>
      {label}<ChevronDown className={`h-3.5 w-3.5 opacity-70 transition-transform duration-200 ${open === m ? 'rotate-180' : ''}`} aria-hidden="true" />
      {isActive(activePrefix) && <span className="absolute inset-x-2.5 -bottom-[15px] h-[2px] rounded-full bg-gold" aria-hidden="true" />}
    </button>
  );
  const plain = (to: string, label: string, extra?: ReactNode) => (
    <Link to={to} aria-current={pathname === to ? 'page' : undefined}
      className={`relative inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 text-[14.5px] font-medium transition-colors hover:text-navy ${isActive(to) ? 'text-navy' : 'text-ink-muted'}`}>
      {extra}{label}{isActive(to) && <span className="absolute inset-x-2.5 -bottom-[15px] h-[2px] rounded-full bg-gold" aria-hidden="true" />}
    </Link>
  );

  const panel = (m: MenuId, children: ReactNode) => open === m && (
    <div id={`menu-${m}`} role="region" aria-labelledby={`trigger-${m}`} onMouseEnter={() => window.clearTimeout(hoverTimer.current)} onMouseLeave={hoverClose}
      className="absolute inset-x-0 top-full animate-lc-fade-in border-t border-line bg-white shadow-lift">
      <div className="mx-auto max-h-[calc(100vh-88px)] max-w-site overflow-y-auto px-8 py-8">{children}</div>
    </div>
  );
  const colHead = (label: string, to?: string) => (
    <p className="mb-3 flex items-center justify-between px-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-soft">
      {to ? <Link to={to} className="hover:text-navy">{label}</Link> : label}
    </p>
  );
  const megaItem = (to: string, icon: ReactNode, title: string, desc?: string) => (
    <Link to={to} className="group flex items-start gap-3 rounded-lg p-3 transition-colors hover:bg-offwhite">
      <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-navy-50 text-navy transition-colors group-hover:bg-navy group-hover:text-gold-300">{icon}</span>
      <span className="min-w-0">
        <span className="block text-[14.5px] font-semibold leading-snug text-navy">{title}</span>
        {desc && <span className="mt-0.5 line-clamp-2 block text-[13px] leading-snug text-ink-soft">{desc}</span>}
      </span>
    </Link>
  );
  const promo = (
    <div className="on-dark relative flex h-full min-h-[240px] flex-col justify-end overflow-hidden rounded-xl bg-navy-deep p-6 text-white">
      <ParcelModules className="pointer-events-none absolute -right-16 -top-10 w-[340px] opacity-80" />
      <p className="relative font-sora text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-300" lang="en">Plan. Develop. Operate. With AI.</p>
      <p className="relative mt-2 font-display text-lg font-semibold leading-snug">{n.promoTitle}</p>
      <Link to={path('demo')} className="relative mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-gold-300 hover:text-gold-200">{c.ui.cta.demo}<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
    </div>
  );

  const featureByPillar = (p: Pillar) => featureKeys.filter(k => (features[k]?.pillar ?? fallbackPillar[k]) === p);

  return (
    <header className={`sticky top-0 z-50 h-[72px] transition-[background-color,box-shadow,border-color] duration-300 ${mobile ? 'bg-white' : scrolled ? 'bg-white/90 shadow-[0_1px_0_rgba(11,31,59,.08),0_8px_24px_-16px_rgba(11,31,59,.25)] backdrop-blur-md' : 'bg-white'} border-b ${scrolled ? 'border-transparent' : 'border-line'}`}>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-[60] focus:rounded-md focus:bg-navy focus:px-4 focus:py-2 focus:text-white">{c.ui.skip}</a>
      <div ref={navRef} className="relative h-full">
        <div className="mx-auto flex h-full max-w-site items-center justify-between gap-4 px-5 sm:px-8">
          <Link to={path('home')} aria-label={`LandCore – Real Estate Operating System – ${n.home}`} className={`shrink-0 origin-left rounded-md transition-transform duration-300 ${scrolled ? 'scale-[0.94]' : ''}`}>
            <Logo size="md" />
          </Link>

          <nav aria-label={n.main} className="hidden xl:block">
            <ul className="flex items-center">
              <li className="hidden 2xl:block">{plain(path('home'), n.home)}</li>
              <li>{trigger('platform', n.platform, path('platform'))}</li>
              <li>{trigger('solutions', n.solutions, path('solutions'))}</li>
              <li>{trigger('industries', n.industries, path('industries'))}</li>
              <li>{trigger('features', n.features, path('features'))}</li>
              <li>{plain(path('ai'), n.ai, <Sparkles className="h-4 w-4 text-teal-600" aria-hidden="true" />)}</li>
              <li>{trigger('resources', n.resources, path('resources'))}</li>
              <li><Link to={path('pricing')} onClick={() => track('click_pricing', { placement: 'header' })} aria-current={pathname === path('pricing') ? 'page' : undefined}
                className={`relative inline-flex h-10 items-center whitespace-nowrap rounded-md px-2.5 text-[14.5px] font-medium transition-colors hover:text-navy ${isActive(path('pricing')) ? 'text-navy' : 'text-ink-muted'}`}>
                {n.pricing}{isActive(path('pricing')) && <span className="absolute inset-x-2.5 -bottom-[15px] h-[2px] rounded-full bg-gold" aria-hidden="true" />}</Link></li>
            </ul>
          </nav>

          <div className="hidden shrink-0 items-center gap-1.5 xl:flex">
            {langLink()}
            {site.appUrl && <a href={site.appUrl} rel="noopener" onClick={() => track('click_login', { placement: 'header' })} className="inline-flex h-9 items-center gap-1.5 rounded-md px-2.5 text-[13.5px] font-semibold text-ink-muted hover:bg-navy-50 hover:text-navy"><LogIn className="h-4 w-4" aria-hidden="true" />{n.signIn}</a>}
            <LinkButton to={path('contact')} variant="ghost" size="sm" event="click_consultation" className="hidden whitespace-nowrap 2xl:inline-flex">{c.ui.cta.consult}</LinkButton>
            <LinkButton to={path('demo')} variant="primary" size="sm" event="click_demo" className="whitespace-nowrap">{c.ui.cta.demo}</LinkButton>
          </div>

          <div className="flex items-center gap-1 xl:hidden">
            {langLink('hidden sm:inline-flex')}
            <LinkButton to={path('demo')} variant="primary" size="sm" event="click_demo" className="hidden whitespace-nowrap md:inline-flex">{c.ui.cta.demo}</LinkButton>
            <button type="button" onClick={() => setMobile(m => !m)} aria-expanded={mobile} aria-controls="mobile-menu" aria-label={mobile ? n.close : n.menu}
              className="ml-1 inline-flex h-10 w-10 items-center justify-center rounded-md text-navy hover:bg-navy-50">
              {mobile ? <X className="h-6 w-6" aria-hidden="true" /> : <Menu className="h-6 w-6" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {/* Desktop mega menus */}
        {panel('platform', (
          <div className="grid grid-cols-[1.25fr_1fr_0.95fr] gap-8">
            <div>
              {colHead(n.platform, path('platform'))}
              <ul className="grid gap-1">
                <li>{megaItem(path('platform'), <PillarIcon k="enterprise" className="h-[18px] w-[18px]" />, n.platformOverview, n.platformDesc)}</li>
                <li>{megaItem(path('architecture'), <PillarIcon k="land" className="h-[18px] w-[18px]" />, n.architecture, n.architectureDesc)}</li>
                <li>{megaItem(path('security'), <FeatureIcon k="administration" className="h-[18px] w-[18px]" />, n.security, n.securityDesc)}</li>
                <li>{megaItem(path('compare'), <FeatureIcon k="analytics" className="h-[18px] w-[18px]" />, n.compare, n.compareDesc)}</li>
              </ul>
            </div>
            <div>
              {colHead(n.pillarsTitle)}
              <ul className="grid gap-1">
                {PILLARS.map(p => <li key={p}>{megaItem(path('features'), <PillarIcon k={p} className="h-[18px] w-[18px]" />, c.ui.pillars[p].name, c.ui.pillars[p].short)}</li>)}
              </ul>
            </div>
            {promo}
          </div>
        ))}
        {panel('solutions', (
          <div className="grid grid-cols-[2fr_0.95fr] gap-8">
            <div>
              {colHead(n.solutions, path('solutions'))}
              <ul className="grid grid-cols-2 gap-1">
                {solutionKeys.map(k => <li key={k}>{megaItem(path(`solution:${k}`), <SolutionIcon k={k} className="h-[18px] w-[18px]" />, c.solutions[k].name, c.solutions[k].short)}</li>)}
              </ul>
              <Link to={path('solutions')} className="mt-3 inline-flex items-center gap-1.5 px-3 text-sm font-semibold text-navy hover:text-gold-700">{n.allSolutions}<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
            </div>
            {promo}
          </div>
        ))}
        {panel('industries', (
          <div className="grid grid-cols-[2fr_0.95fr] gap-8">
            <div>
              {colHead(n.industries, path('industries'))}
              <ul className="grid grid-cols-2 gap-1">
                {industryKeys.map(k => <li key={k}>{megaItem(path(`industry:${k}`), <IndustryIcon k={k} className="h-[18px] w-[18px]" />, c.industries[k].name, c.industries[k].short)}</li>)}
              </ul>
              <Link to={path('industries')} className="mt-3 inline-flex items-center gap-1.5 px-3 text-sm font-semibold text-navy hover:text-gold-700">{n.allIndustries}<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
            </div>
            {promo}
          </div>
        ))}
        {panel('features', (
          <div>
            <div className="grid grid-cols-4 gap-6">
              {PILLARS.map(p => (
                <div key={p}>
                  <p className="mb-2 flex items-center gap-2 px-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-700"><PillarIcon k={p} className="h-4 w-4" />{c.ui.pillars[p].name}</p>
                  <ul className="grid gap-0.5">
                    {featureByPillar(p).map(k => (
                      <li key={k}><Link to={path(`feature:${k}`)} className="group flex items-center gap-2.5 rounded-md px-3 py-2 text-[14px] font-medium text-ink hover:bg-offwhite hover:text-navy">
                        <FeatureIcon k={k} className="h-4 w-4 shrink-0 text-navy-500 group-hover:text-gold-700" />{features[k]?.name ?? c.ui.featureNames[k]}
                      </Link></li>
                    ))}
                    {p === 'ai' && <li><Link to={path('ai')} className="group flex items-center gap-2.5 rounded-md px-3 py-2 text-[14px] font-medium text-ink hover:bg-offwhite hover:text-navy"><Sparkles className="h-4 w-4 shrink-0 text-teal-600" aria-hidden="true" />{n.ai}</Link></li>}
                  </ul>
                </div>
              ))}
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-line pt-5">
              <p className="text-[13px] text-ink-soft">{c.ui.statusLegend}</p>
              <Link to={path('features')} className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy hover:text-gold-700">{n.allFeatures}<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
            </div>
          </div>
        ))}
        {panel('resources', (
          <div className="grid grid-cols-[1fr_1.4fr_0.95fr] gap-8">
            <div>
              {colHead(n.resources, path('resources'))}
              <ul className="grid gap-1">
                <li>{megaItem(path('resources'), <FeatureIcon k="documents" className="h-[18px] w-[18px]" />, n.resourcesHub, n.resourcesDesc)}</li>
                <li>{megaItem(path('blog'), <FeatureIcon k="analytics" className="h-[18px] w-[18px]" />, n.blog, n.blogDesc)}</li>
                <li>{megaItem(path('downloads'), <FeatureIcon k="contracts" className="h-[18px] w-[18px]" />, n.downloads, n.downloadsDesc)}</li>
                <li>{megaItem(path('catalog'), <BookOpen className="h-[18px] w-[18px]" aria-hidden="true" />, c.ui.catalog.nav, c.ui.catalog.navDesc)}</li>
              </ul>
            </div>
            <div>
              {colHead(n.topics)}
              <ul className="grid grid-cols-2 gap-0.5">
                {topicKeys.map(k => <li key={k}><Link to={path(`topic:${k}`)} className="block rounded-md px-3 py-2 text-[14px] font-medium text-ink hover:bg-offwhite hover:text-navy">{c.ui.topics[k]}</Link></li>)}
              </ul>
            </div>
            {promo}
          </div>
        ))}
      </div>

      {/* Mobile drawer */}
      {mobile && (
        <nav id="mobile-menu" aria-label={n.main} className="fixed inset-x-0 bottom-0 top-[72px] overflow-y-auto border-t border-line bg-white px-5 pb-32 pt-3 xl:hidden">
          <ul className="divide-y divide-line">
            <li><Link to={path('home')} className="block py-3.5 text-[16px] font-semibold text-navy">{n.home}</Link></li>
            <MobileGroup label={n.platform}>
              <MobileLink to={path('platform')}>{n.platformOverview}</MobileLink>
              <MobileLink to={path('architecture')}>{n.architecture}</MobileLink>
              <MobileLink to={path('security')}>{n.security}</MobileLink>
              <MobileLink to={path('about')}>{n.about}</MobileLink>
            </MobileGroup>
            <MobileGroup label={n.solutions}>
              {solutionKeys.map(k => <MobileLink key={k} to={path(`solution:${k}`)} icon={<SolutionIcon k={k} className="h-4 w-4" />}>{c.solutions[k].name}</MobileLink>)}
            </MobileGroup>
            <MobileGroup label={n.industries}>
              {industryKeys.map(k => <MobileLink key={k} to={path(`industry:${k}`)} icon={<IndustryIcon k={k} className="h-4 w-4" />}>{c.industries[k].name}</MobileLink>)}
            </MobileGroup>
            <MobileGroup label={n.features}>
              <MobileLink to={path('features')}>{n.allFeatures}</MobileLink>
              {featureKeys.map(k => <MobileLink key={k} to={path(`feature:${k}`)} icon={<FeatureIcon k={k} className="h-4 w-4" />}>{features[k]?.name ?? c.ui.featureNames[k]}</MobileLink>)}
            </MobileGroup>
            <li><Link to={path('ai')} className="flex items-center gap-2 py-3.5 text-[16px] font-semibold text-navy"><Sparkles className="h-4 w-4 text-teal-600" aria-hidden="true" />{n.ai}</Link></li>
            <MobileGroup label={n.resources}>
              <MobileLink to={path('resources')}>{n.resourcesHub}</MobileLink>
              <MobileLink to={path('blog')}>{n.blog}</MobileLink>
              {topicKeys.map(k => <MobileLink key={k} to={path(`topic:${k}`)}>{c.ui.topics[k]}</MobileLink>)}
              <MobileLink to={path('downloads')}>{n.downloads}</MobileLink>
              <MobileLink to={path('catalog')}>{c.ui.catalog.nav}</MobileLink>
            </MobileGroup>
            <li><Link to={path('pricing')} className="block py-3.5 text-[16px] font-semibold text-navy">{n.pricing}</Link></li>
            {site.appUrl && <li><a href={site.appUrl} rel="noopener" onClick={() => track('click_login', { placement: 'header' })} className="flex items-center gap-2 py-3.5 text-[16px] font-semibold text-navy"><LogIn className="h-4 w-4" aria-hidden="true" />{n.signIn}</a></li>}
          </ul>
          <div className="mt-6 grid gap-3">
            <LinkButton to={path('demo')} variant="primary" size="lg" event="click_demo" arrow>{c.ui.cta.demo}</LinkButton>
            <LinkButton to={path('contact')} variant="outline" size="lg" event="click_consultation">{c.ui.cta.consult}</LinkButton>
            {langLink('justify-center sm:hidden')}
          </div>
        </nav>
      )}
    </header>
  );
}

function MobileGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <li>
      <details className="group">
        <summary className="flex cursor-pointer list-none items-center justify-between py-3.5 text-[16px] font-semibold text-navy">
          {label}<ChevronDown className="h-4 w-4 text-ink-soft transition-transform group-open:rotate-180" aria-hidden="true" />
        </summary>
        <ul className="grid gap-0.5 pb-3 sm:grid-cols-2">{children}</ul>
      </details>
    </li>
  );
}
function MobileLink({ to, children, icon }: { to: string; children: ReactNode; icon?: ReactNode }) {
  return <li><Link to={to} className="flex items-center gap-2.5 rounded-md px-2 py-2.5 text-[15px] text-ink-muted hover:bg-offwhite hover:text-navy">{icon && <span className="text-navy-500">{icon}</span>}{children}</Link></li>;
}
