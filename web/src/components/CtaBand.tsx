import type { ReactNode } from 'react';
import { Mail, MessageCircle, Phone } from 'lucide-react';
import { useLocale } from '../i18n/context';
import { site, telHref, zaloHref } from '../config/site';
import { track } from '../lib/analytics';
import { Container, Eyebrow, LinkButton } from './ui';
import { CallbackForm } from './CallbackForm';
import { MasterPlanLines, ParcelModules } from './motifs';

/** Closing call-to-action used at the end of content pages (Deep Navy, parcel modules + contour lines). */
/** `query` (e.g. "?module=crm" or "?segment=developer") is appended to the Demo / Contact links so the lead form can preselect. */
/** `aside` (desktop: right column, mobile: below) merges a closing offer into the one CTA band instead of a second CTA section. */
export function CtaBand({ title, text, eyebrow, callback = true, query = '', aside }: { title?: string; text?: string; eyebrow?: string; callback?: boolean; query?: string; aside?: ReactNode }) {
  const { c, path } = useLocale();
  const q = query && !query.startsWith('?') ? `?${query}` : query;
  const { phone, email, zalo } = site.contact;
  const chip = 'inline-flex items-center gap-2 text-[15px] font-medium text-white/80 hover:text-white';
  return (
    <section className="on-dark relative isolate overflow-hidden bg-navy-deep py-20 text-white sm:py-24" aria-labelledby="cta-band-title">
      <div className="lc-grid-dark lc-fade-mask pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
      <MasterPlanLines className="pointer-events-none absolute inset-0 -z-10 h-full w-full opacity-70" />
      <ParcelModules className="pointer-events-none absolute -right-24 bottom-[-60px] -z-10 hidden w-[620px] opacity-70 lg:block" />
      <Container className={aside ? 'grid items-start gap-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:gap-16' : ''}>
        <div>
        <div className="max-w-3xl">
          <Eyebrow light>{eyebrow ?? c.ui.ctaBand.eyebrow}</Eyebrow>
          <h2 id="cta-band-title" className="font-display text-display-md font-semibold">{title ?? c.ui.ctaBand.title}</h2>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/75">{text ?? c.ui.ctaBand.text}</p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <LinkButton to={path('demo') + q} variant="primary" size="lg" event="click_demo" arrow>{c.ui.cta.demo}</LinkButton>
            <LinkButton to={path('contact') + q} variant="white" size="lg" event="click_consultation">{c.ui.cta.consult}</LinkButton>
          </div>
          {(phone || email || zalo) && (
            <div className="mt-8 flex flex-wrap gap-x-7 gap-y-3">
              {phone && <a className={chip} href={telHref(phone)} onClick={() => track('click_phone', { placement: 'cta_band' })}><Phone className="h-4 w-4 text-gold-300" aria-hidden="true" />{phone}</a>}
              {email && <a className={chip} href={`mailto:${email}`} onClick={() => track('click_email', { placement: 'cta_band' })}><Mail className="h-4 w-4 text-gold-300" aria-hidden="true" />{email}</a>}
              {zalo && <a className={chip} href={zaloHref(zalo)} target="_blank" rel="noopener noreferrer" onClick={() => track('click_zalo', { placement: 'cta_band' })}><MessageCircle className="h-4 w-4 text-gold-300" aria-hidden="true" />{c.ui.cta.zalo}</a>}
            </div>
          )}
        </div>
        {callback && <div className={`max-w-4xl ${aside ? 'mt-10' : 'mt-12'}`}><CallbackForm placement="cta_band" /></div>}
        </div>
        {aside}
      </Container>
    </section>
  );
}
