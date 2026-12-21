import type { ReactNode } from 'react';
import { Building2, Mail, MapPin, MessageCircle, Phone, Receipt, Smartphone } from 'lucide-react';
import type { ShotId } from '../content/shots';
import { useLocale } from '../i18n/context';
import { site, telHref, zaloHref } from '../config/site';
import { track } from '../lib/analytics';
import { BrowserFrame, PhoneFrame, ShotImage, useShotStatus } from './Shot';
import { LandGrid, MasterPlanLines } from './motifs';
import { LogoMark } from './Logo';

/**
 * Hero visuals for the index pages (Solutions, Industries, Features, Demo, Contact). Each page gets its own composition so the
 * inner heroes no longer look alike. Product claims use REAL captures only (content/shots.ts) and carry the
 * "Ảnh chụp thật · dữ liệu demo" badge; the Contact visual is a brand panel with facts from config/site.ts – never a fake screen.
 */

/** "Real screenshot · demo data" pill (same style as the Home hero). */
export function RealBadge({ className = '' }: { className?: string }) {
  const { c } = useLocale();
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-navy-950/90 px-3 py-1 text-[11.5px] font-medium text-white/80 ring-1 ring-white/15 backdrop-blur ${className}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-teal" aria-hidden="true" />{c.pages.home.heroNote}
    </span>
  );
}

/** Small label chip pinned on a frame (dashboard / pillar name). */
function Tag({ children, dot = '#5EC8E5', className = '' }: { children: ReactNode; dot?: string; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md bg-white px-2.5 py-1 text-[11.5px] font-semibold text-navy shadow-card ring-1 ring-navy/10 ${className}`}>
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: dot }} aria-hidden="true" />{children}
    </span>
  );
}

const Glow = () => <div className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[80%] w-[80%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-teal/15 blur-[90px]" aria-hidden="true" />;

/** Solutions: three real dashboards composed as a layered collage (each solution starts from a different view). */
export function DashboardCollage({ ids }: { ids: [ShotId, ShotId, ShotId] }) {
  const { c } = useLocale();
  const title = (id: ShotId) => c.pages.home.dashboards.find(d => d.shot === id)?.title ?? c.shots[id]?.caption.split(' – ')[0];
  const [back, mid, front] = ids;
  return (
    <div className="relative mx-auto w-full max-w-[640px] pb-2 lg:mr-0" data-testid="hero-visual-collage">
      <Glow />
      <div className="relative aspect-[16/12.2]">
        <div className="absolute right-0 top-0 w-[66%] opacity-90">
          <BrowserFrame dark className="ring-white/10"><ShotImage id={back} priority sizes="(min-width: 1024px) 420px, 66vw" /></BrowserFrame>
          <Tag className="absolute -bottom-3 right-3" dot="#D4AF6B">{title(back)}</Tag>
        </div>
        <div className="absolute left-0 top-[19%] z-10 w-[68%]">
          <BrowserFrame dark className="ring-gold/25"><ShotImage id={mid} priority sizes="(min-width: 1024px) 440px, 68vw" /></BrowserFrame>
          <Tag className="absolute -top-3 left-3">{title(mid)}</Tag>
        </div>
        <div className="absolute bottom-0 right-[4%] z-20 w-[52%]">
          <BrowserFrame dark className="ring-white/15"><ShotImage id={front} sizes="(min-width: 1024px) 340px, 52vw" /></BrowserFrame>
          <Tag className="absolute -bottom-3 left-3" dot="#7C9CF5">{title(front)}</Tag>
        </div>
      </div>
      <RealBadge className="absolute bottom-[9%] left-[1%] z-30 hidden sm:inline-flex" />
    </div>
  );
}

/** Industries / Demo: one real desktop screen with a real phone capture overlapping it. */
export function ScreenWithPhone({ shot, phone, label, caption, testId }: { shot: ShotId; phone: ShotId; label?: string; caption?: string; testId?: string }) {
  const status = useShotStatus();
  return (
    <figure className="relative mx-auto w-full max-w-[640px] lg:mr-0" data-testid={testId}>
      <Glow />
      <div className="relative pb-10 pr-[14%] sm:pb-12">
        <div className="relative lc-ticks rounded-xl">
          <BrowserFrame dark className="ring-gold/25"><ShotImage id={shot} priority status={status} sizes="(min-width: 1024px) 560px, 86vw" /></BrowserFrame>
          {!status.missing && <RealBadge className="absolute -top-3 right-4" />}
        </div>
        <div className="absolute bottom-0 right-0 w-[27%] min-w-[96px] max-w-[170px]">
          <PhoneFrame className="!max-w-none !rounded-[1.6rem] !p-[5px] sm:!rounded-[2rem] sm:!p-[7px]"><ShotImage id={phone} sizes="170px" /></PhoneFrame>
        </div>
        {label && (
          <span className="absolute bottom-3 left-4 inline-flex items-center gap-1.5 rounded-md bg-white px-2.5 py-1 text-[11.5px] font-semibold text-navy shadow-card ring-1 ring-navy/10 sm:bottom-4">
            <Smartphone className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />{label}
          </span>
        )}
      </div>
      {caption && <figcaption className="mt-4 max-w-[48ch] text-[13.5px] leading-relaxed text-white/65">{caption}</figcaption>}
    </figure>
  );
}

/** Features index: the four pillars as a 2 × 2 mosaic of their real screens, offset like a plan of parcels. */
export function PillarMosaic({ items }: { items: { key: string; shot: ShotId; label: string; color: string; href: string }[] }) {
  return (
    <div className="relative mx-auto w-full max-w-[600px] lg:mr-0" data-testid="hero-visual-pillars">
      <Glow />
      <ul className="grid grid-cols-2 gap-3 sm:gap-4">
        {items.map((it, i) => (
          <li key={it.key} className={i % 2 ? 'translate-y-6 sm:translate-y-8' : ''}>
            <a href={it.href} className="group block overflow-hidden rounded-xl bg-navy-950 shadow-shot ring-1 ring-white/10 transition hover:ring-gold/50">
              <span className="relative block aspect-[16/10] overflow-hidden">
                <ShotImage id={it.shot} priority={i < 2} sizes="(min-width: 1024px) 290px, 46vw" className="!h-full object-cover object-left-top transition duration-500 group-hover:scale-[1.03]" />
              </span>
              <span className="flex items-center gap-2 border-t border-white/10 px-3 py-2 text-[12.5px] font-semibold text-white/85 sm:text-[13px]">
                <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: it.color }} aria-hidden="true" />
                <span className="truncate">{it.label}</span>
                <span className="ml-auto font-sora text-[11px] text-white/60 tabular" aria-hidden="true">0{i + 1}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
      <RealBadge className="absolute -top-3 right-4 hidden sm:inline-flex" />
    </div>
  );
}

/** Contact: a calm brand panel (contour lines, the mark) with the company facts from config/site.ts. No invented channel. */
export function ContactPanel() {
  const { c, locale } = useLocale();
  const t = c.ui.heroVisual;
  const le = site.legalEntity;
  const { phone, email, zalo, address } = site.contact;
  const chip = 'inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-white/[0.06] px-3 text-[14px] font-medium text-white/85 ring-1 ring-inset ring-white/15 hover:bg-white/10 hover:text-white';
  const fullAddress = address ?? `${le.streetAddress}, ${le.addressLocality}`;
  return (
    <div className="on-dark relative isolate mx-auto w-full max-w-[560px] overflow-hidden rounded-2xl bg-navy-950/60 p-7 ring-1 ring-white/10 sm:p-9 lg:mr-0" data-testid="hero-visual-contact">
      <LandGrid className="absolute inset-0 -z-10 opacity-50" cell={36} highlights={false} />
      <MasterPlanLines animate className="absolute -right-24 -top-10 -z-10 h-[140%] w-[140%] max-w-none opacity-80" />
      <div className="pointer-events-none absolute -right-16 -top-16 -z-10 h-64 w-64 rounded-full bg-gold/15 blur-[80px]" aria-hidden="true" />
      <div className="flex items-center gap-4">
        <span className="rounded-2xl bg-navy-950/70 p-3.5 ring-1 ring-white/10"><LogoMark className="h-9 w-auto" /></span>
        <div>
          <p className="font-sora text-[19px] font-semibold tracking-tight text-white" lang="en">LandCore</p>
          <p className="text-[12.5px] text-white/60" lang="en">Powered by <span className="font-semibold text-white/85">xFlow <span className="text-teal-300">AI</span></span></p>
        </div>
      </div>
      <p className="mt-7 text-[12px] font-semibold uppercase tracking-[0.14em] text-gold-300">{t.contactTitle}</p>
      <dl className="mt-4 grid gap-4 text-[14.5px]">
        <div className="flex gap-3"><dt className="sr-only">{t.company}</dt><Building2 className="mt-0.5 h-[18px] w-[18px] shrink-0 text-gold-300" aria-hidden="true" /><dd className="font-semibold text-white">{locale === 'vi' ? le.name : le.nameEn}</dd></div>
        <div className="flex gap-3"><dt className="sr-only">{t.address}</dt><MapPin className="mt-0.5 h-[18px] w-[18px] shrink-0 text-gold-300" aria-hidden="true" /><dd className="leading-relaxed text-white/75">{fullAddress}</dd></div>
        <div className="flex gap-3"><dt className="sr-only">{t.taxId}</dt><Receipt className="mt-0.5 h-[18px] w-[18px] shrink-0 text-gold-300" aria-hidden="true" /><dd className="text-white/75">{t.taxId} <span className="font-mono text-white/90">{le.taxId}</span></dd></div>
      </dl>
      <div className="mt-7 border-t border-white/10 pt-5">
        {(phone || email || zalo) ? (
          <div className="flex flex-wrap gap-2.5" aria-label={t.channels} role="group">
            {phone && <a className={chip} href={telHref(phone)} onClick={() => track('click_phone', { placement: 'contact_hero' })}><Phone className="h-4 w-4 text-gold-300" aria-hidden="true" />{phone}</a>}
            {email && <a className={chip} href={`mailto:${email}`} onClick={() => track('click_email', { placement: 'contact_hero' })}><Mail className="h-4 w-4 text-gold-300" aria-hidden="true" />{email}</a>}
            {zalo && <a className={chip} href={zaloHref(zalo)} target="_blank" rel="noopener noreferrer" onClick={() => track('click_zalo', { placement: 'contact_hero' })}><MessageCircle className="h-4 w-4 text-gold-300" aria-hidden="true" />{c.ui.cta.zalo}</a>}
          </div>
        ) : <p className="text-[13.5px] leading-relaxed text-white/65">{c.ui.footer.contactFallback}</p>}
      </div>
    </div>
  );
}
