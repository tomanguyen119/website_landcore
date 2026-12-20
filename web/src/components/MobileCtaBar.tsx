import { Link } from 'react-router-dom';
import { CalendarCheck, MessageSquareText, Phone } from 'lucide-react';
import { useLocale } from '../i18n/context';
import { site, telHref } from '../config/site';
import { track } from '../lib/analytics';

/** Fixed bottom bar on small screens. The call button only appears when a real hotline is configured. */
export function MobileCtaBar({ hidden = false }: { hidden?: boolean }) {
  const { c, path } = useLocale();
  if (hidden) return null;
  const phone = site.contact.phone;
  const cell = 'flex flex-1 items-center justify-center gap-2 rounded-lg text-[14px] font-semibold h-11';
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 px-3 pb-[calc(env(safe-area-inset-bottom)+8px)] pt-2 shadow-[0_-8px_24px_-12px_rgba(11,31,59,0.2)] backdrop-blur lg:hidden">
      <div className="flex gap-2">
        {phone && <a href={telHref(phone)} onClick={() => track('click_phone', { placement: 'mobile_bar' })} aria-label={c.ui.mobileBar.call} className={`${cell} max-w-[3rem] text-navy ring-1 ring-inset ring-line`}><Phone className="h-5 w-5" aria-hidden="true" /></a>}
        <Link to={path('contact')} onClick={() => track('click_consultation', { placement: 'mobile_bar' })} className={`${cell} text-navy ring-1 ring-inset ring-navy/20`}><MessageSquareText className="h-4 w-4" aria-hidden="true" />{c.ui.mobileBar.consult}</Link>
        <Link to={path('demo')} onClick={() => track('click_demo', { placement: 'mobile_bar' })} className={`${cell} bg-gold-sheen text-navy shadow-gold`}><CalendarCheck className="h-4 w-4" aria-hidden="true" />{c.ui.mobileBar.demo}</Link>
      </div>
    </div>
  );
}
