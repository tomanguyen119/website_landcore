import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { FeatureStatus } from '../content/types';
import { useLocale } from '../i18n/context';
import { track } from '../lib/analytics';

/**
 * LandCore UI primitives (LANDCORE-DESIGN-SYSTEM.md).
 * Section tones: white | offwhite (alias canvas) | cloud | navy (dark, land-grid texture).
 * Buttons: primary (gold) | navy | outline | ghost | white (outline on dark). `accent` is an alias of primary.
 * `outline`, `ghost` and `link` are context-aware: inside any `.on-dark` surface (dark PageHero, navy Section, CtaBand, footer)
 * they switch to white text + white ring automatically (index.css `.lc-btn-ctx`), unless wrapped in `.on-light` (white card).
 */

export const Container = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <div className={`mx-auto w-full max-w-site px-5 sm:px-8 ${className}`}>{children}</div>
);

export type Tone = 'white' | 'offwhite' | 'canvas' | 'cloud' | 'navy';
const toneCls: Record<Tone, string> = {
  white: 'bg-white',
  offwhite: 'bg-offwhite',
  canvas: 'bg-offwhite',
  cloud: 'bg-cloud-100',
  navy: 'on-dark relative isolate overflow-hidden bg-navy text-white',
};

export function Section({ children, className = '', tone = 'white', id, labelledBy, texture = true, size = 'md' }: {
  children: ReactNode; className?: string; tone?: Tone; id?: string; labelledBy?: string; texture?: boolean; size?: 'sm' | 'md' | 'lg';
}) {
  const pad = size === 'lg' ? 'py-20 sm:py-28' : size === 'sm' ? 'py-12 sm:py-16' : 'py-16 sm:py-24';
  return (
    <section id={id} aria-labelledby={labelledBy} className={`${toneCls[tone]} ${pad} ${className}`}>
      {tone === 'navy' && texture && (
        <div className="lc-grid-dark lc-fade-mask pointer-events-none absolute inset-0 -z-10 opacity-80" aria-hidden="true" />
      )}
      <Container>{children}</Container>
    </section>
  );
}

export const Eyebrow = ({ children, light = false, className = '' }: { children: ReactNode; light?: boolean; className?: string }) => (
  <p className={`lc-overline mb-4 ${light ? 'text-gold-300' : 'text-gold-700'} ${className}`}>{children}</p>
);

export function SectionHead({ eyebrow, title, lead, id, light = false, center = false, className = '', children }: {
  eyebrow?: string; title: string; lead?: string; id?: string; light?: boolean; center?: boolean; className?: string; children?: ReactNode;
}) {
  return (
    <div className={`mb-10 max-w-3xl sm:mb-14 ${center ? 'mx-auto text-center [&_.lc-overline]:justify-center' : ''} ${className}`}>
      {eyebrow && <Eyebrow light={light}>{eyebrow}</Eyebrow>}
      <h2 id={id} className={`font-display text-display-md font-semibold ${light ? 'text-white' : 'text-navy'}`}>{title}</h2>
      {lead && <p className={`mt-5 text-lg leading-relaxed ${light ? 'text-white/75' : 'text-ink-muted'}`}>{lead}</p>}
      {children}
    </div>
  );
}

export type Variant = 'primary' | 'accent' | 'navy' | 'outline' | 'ghost' | 'white' | 'link';
const variants: Record<Variant, string> = {
  primary: 'bg-gold-sheen text-navy shadow-gold hover:brightness-[1.06] active:brightness-95',
  accent: 'bg-gold-sheen text-navy shadow-gold hover:brightness-[1.06] active:brightness-95',
  navy: 'bg-navy text-white shadow-sm hover:bg-navy-800',
  outline: 'lc-btn-ctx lc-btn-outline bg-white/0 text-navy ring-1 ring-inset ring-navy/20 hover:ring-navy/50 hover:bg-navy-50',
  ghost: 'lc-btn-ctx text-navy hover:bg-navy-50',
  white: 'text-white ring-1 ring-inset ring-white/30 hover:bg-white/10 hover:ring-white/60',
  link: 'lc-btn-ctx text-navy underline-offset-4 hover:underline !px-0 !h-auto',
};
const sizeCls = { sm: 'h-9 px-4 text-[14px]', md: 'h-11 px-5 text-[15px]', lg: 'h-[52px] px-7 text-[15.5px]' } as const;

export const buttonClass = (variant: Variant = 'primary', size: keyof typeof sizeCls = 'md', extra = '') =>
  `group inline-flex items-center justify-center gap-2 rounded-lg font-semibold tracking-[-0.005em] transition duration-200 ease-brand ${sizeCls[size]} ${variants[variant]} ${extra}`;

export function LinkButton({ to, children, variant = 'primary', size = 'md', event, className = '', arrow = false }: {
  to: string; children: ReactNode; variant?: Variant; size?: 'sm' | 'md' | 'lg'; event?: string; className?: string; arrow?: boolean;
}) {
  const cls = buttonClass(variant, size, className);
  const onClick = event ? () => track(event, { link_url: to }) : undefined;
  const inner = <>{children}{arrow && <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />}</>;
  if (/^(https?:|tel:|mailto:)/.test(to)) return <a href={to} className={cls} onClick={onClick} {...(to.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{inner}</a>;
  return <Link to={to} className={cls} onClick={onClick}>{inner}</Link>;
}

/** Text link with arrow ("Xem chi tiết →"). */
export function ArrowLink({ to, children, light = false, className = '' }: { to: string; children: ReactNode; light?: boolean; className?: string }) {
  return (
    <Link to={to} className={`group inline-flex items-center gap-1.5 text-[14.5px] font-semibold ${light ? 'text-gold-300 hover:text-gold-200' : 'text-navy hover:text-gold-700'} ${className}`}>
      {children}<ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
    </Link>
  );
}

const statusCls: Record<FeatureStatus, string> = {
  live: 'bg-success-50 text-success-800 ring-success-600/25',
  partial: 'bg-caution-50 text-caution-800 ring-caution-600/30',
  roadmap: 'bg-navy-50 text-navy-600 ring-navy-300/60',
};
const statusDot: Record<FeatureStatus, string> = { live: 'bg-success-600', partial: 'bg-caution-600', roadmap: 'border border-navy-400 bg-transparent' };
const statusDark: Record<FeatureStatus, string> = {
  live: 'bg-emerald-400/10 text-emerald-200 ring-emerald-300/30',
  partial: 'bg-amber-300/10 text-amber-100 ring-amber-200/30',
  roadmap: 'bg-white/5 text-white/75 ring-white/20',
};

/** live = in the product today · partial = partly delivered · roadmap = planned. Text always present (not colour-only). */
export function StatusBadge({ status, light = false, className = '' }: { status: FeatureStatus; light?: boolean; className?: string }) {
  const { c } = useLocale();
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold ring-1 ring-inset ${light ? statusDark[status] : statusCls[status]} ${className}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${statusDot[status]}`} aria-hidden="true" />{c.ui.status[status]}
    </span>
  );
}

/** Neutral pill / tag. */
export const Chip = ({ children, light = false, className = '' }: { children: ReactNode; light?: boolean; className?: string }) => (
  <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12.5px] font-medium ring-1 ring-inset ${light ? 'bg-white/5 text-white/80 ring-white/15' : 'bg-white text-ink-muted ring-line'} ${className}`}>{children}</span>
);

/** Icon tile used on cards: navy square with gold glyph (dark: glass tile). */
export const IconTile = ({ children, light = false, className = '' }: { children: ReactNode; light?: boolean; className?: string }) => (
  <span className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${light ? 'bg-white/[0.06] text-gold-300 ring-1 ring-inset ring-white/10' : 'bg-navy text-gold-300 shadow-sm'} ${className}`}>{children}</span>
);
