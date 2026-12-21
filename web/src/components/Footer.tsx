import { Link } from 'react-router-dom';
import { ArrowRight, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { featureKeys, industryKeys, solutionKeys } from '../i18n/routes';
import { useLocale } from '../i18n/context';
import { site, telHref, zaloHref } from '../config/site';
import { track } from '../lib/analytics';
import { Logo } from './Logo';
import { featuresOf } from './cards';
import { Container, LinkButton } from './ui';
import { LandGrid } from './motifs';
import { CatalogLink } from './CatalogLink';

/** Site footer. The CTA row hides itself when the page already ends with a CtaBand (index.css `body:has(#cta-band-title)`).
 * Contact details come ONLY from build-time env (config/site.ts); nothing is invented when they are missing. */
export function Footer() {
  const { c, path } = useLocale();
  const f = c.ui.footer;
  const n = c.ui.nav;
  const features = featuresOf(c);
  const { phone, email, zalo, address } = site.contact;
  const link = 'text-[14px] leading-snug text-white/65 transition-colors hover:text-white';
  const head = 'mb-4 font-sora text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-300';
  const topFeatures = featureKeys.filter(k => ['projects', 'inventory', 'crm', 'sales', 'contracts', 'finance', 'analytics', 'brokers'].includes(k));
  return (
    <footer className="on-dark relative isolate overflow-hidden bg-navy-950 pb-28 pt-16 text-white lg:pb-10">
      <LandGrid className="pointer-events-none absolute inset-0 -z-10 opacity-60 lc-fade-mask-b" highlights={false} />
      <Container>
        <div className="flex flex-col gap-8 border-b border-white/10 pb-12 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <Logo variant="on-dark" size="lg" />
            <p className="mt-6 font-sora text-[13px] font-semibold uppercase tracking-[0.22em] text-gold-300" lang="en">Plan. Develop. Operate. With AI.</p>
            <p className="mt-3 text-[15px] leading-relaxed text-white/70">{f.tagline}</p>
            <CatalogLink placement="footer" light className="mt-6" />
          </div>
          <div className="lc-footer-cta flex flex-col gap-3 sm:flex-row">
            <LinkButton to={path('demo')} variant="primary" event="click_demo" arrow>{c.ui.cta.demo}</LinkButton>
            <LinkButton to={path('contact')} variant="white" event="click_consultation">{c.ui.cta.consult}</LinkButton>
          </div>
        </div>

        <div className="grid gap-10 pt-12 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1fr_1.1fr]">
          <div>
            <h2 className={head}>{n.platform}</h2>
            <ul className="space-y-2.5">
              <li><Link className={link} to={path('platform')}>{n.platformOverview}</Link></li>
              <li><Link className={link} to={path('architecture')}>{n.architecture}</Link></li>
              <li><Link className={link} to={path('security')}>{n.security}</Link></li>
              <li><Link className={link} to={path('ai')}>{n.ai}</Link></li>
              <li><Link className={link} to={path('pricing')}>{n.pricing}</Link></li>
              <li><Link className={link} to={path('compare')}>{n.compare}</Link></li>
            </ul>
          </div>
          <div>
            <h2 className={head}>{n.features}</h2>
            <ul className="space-y-2.5">
              {topFeatures.map(k => <li key={k}><Link className={link} to={path(`feature:${k}`)}>{features[k]?.name ?? c.ui.featureNames[k]}</Link></li>)}
              <li><Link className={`${link} inline-flex items-center gap-1 font-semibold text-white/85`} to={path('features')}>{n.allFeatures}<ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></Link></li>
            </ul>
          </div>
          <div>
            <h2 className={head}>{n.solutions}</h2>
            <ul className="space-y-2.5">{solutionKeys.map(k => <li key={k}><Link className={link} to={path(`solution:${k}`)}>{c.solutions[k].name}</Link></li>)}</ul>
          </div>
          <div>
            <h2 className={head}>{n.industries}</h2>
            <ul className="space-y-2.5">{industryKeys.map(k => <li key={k}><Link className={link} to={path(`industry:${k}`)}>{c.industries[k].name}</Link></li>)}</ul>
          </div>
          <div>
            <h2 className={head}>{f.company}</h2>
            <ul className="space-y-2.5">
              <li><Link className={link} to={path('about')}>{n.about}</Link></li>
              <li><Link className={link} to={path('resources')}>{n.resourcesHub}</Link></li>
              <li><Link className={link} to={path('blog')}>{n.blog}</Link></li>
              <li><Link className={link} to={path('contact')}>{c.ui.cta.consult}</Link></li>
            </ul>
            <h2 className={`${head} mt-8`}>{f.contact}</h2>
            <ul className="space-y-3 text-[14px]">
              {phone && <li><a href={telHref(phone)} onClick={() => track('click_phone', { placement: 'footer' })} className="inline-flex items-center gap-2 text-white/80 hover:text-white"><Phone className="h-4 w-4 text-gold-300" aria-hidden="true" />{phone}</a></li>}
              {email && <li><a href={`mailto:${email}`} onClick={() => track('click_email', { placement: 'footer' })} className="inline-flex items-center gap-2 break-all text-white/80 hover:text-white"><Mail className="h-4 w-4 shrink-0 text-gold-300" aria-hidden="true" />{email}</a></li>}
              {zalo && <li><a href={zaloHref(zalo)} target="_blank" rel="noopener noreferrer" onClick={() => track('click_zalo', { placement: 'footer' })} className="inline-flex items-center gap-2 text-white/80 hover:text-white"><MessageCircle className="h-4 w-4 text-gold-300" aria-hidden="true" />Zalo</a></li>}
              {address && <li className="flex gap-2 text-white/65"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" aria-hidden="true" />{address}</li>}
              {!phone && !email && !zalo && <li className="text-white/60">{f.contactFallback}</li>}
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-white/10 pt-6 text-[13px] text-white/55 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p>© {new Date().getFullYear()} LandCore. {f.rights}</p>
            <p className="mt-1 text-white/55" data-testid="footer-legal">{f.legal}</p>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link to={path('privacy')} className="hover:text-white">{f.privacy}</Link>
            <Link to={path('terms')} className="hover:text-white">{f.terms}</Link>
            <span className="inline-flex items-center gap-2" lang="en">
              <span className="text-white/55">Powered by</span>
              <span className="font-sora font-semibold tracking-tight text-white">xFlow <span className="text-teal-300">AI</span></span>
            </span>
          </div>
        </div>
      </Container>
    </footer>
  );
}
