import { useId } from 'react';

/**
 * LandCore logo, recreated as inline SVG from the brand board (docs/brand/landcore-brand-identity-board.png):
 * a modular land-parcel plane in Refined Gold, split by two "roads", with the Tech Teal core at the centre
 * ("the enterprise system at the heart of real-estate operations"). The wordmark is set in Sora.
 *
 * Variants (brand board "Logo system"):
 *  - color   gold parcels + teal core, navy wordmark – light backgrounds (primary)
 *  - on-dark gold parcels + teal core, white wordmark – navy backgrounds
 *  - mono    one colour (currentColor) for stamps, embossing, single-colour print
 */
export type LogoVariant = 'color' | 'on-dark' | 'mono';

/** Parcel polygons in a 153 × 108 box (traced from the board, in the board's perspective). */
const PARCELS = [
  '51,18.8 92.3,1 111,9.3 71.8,29.3',
  '94.8,26.3 112.3,15.5 129.8,25.5 113.5,37.3',
  '118.5,40.5 134.8,28.8 151.8,38 138.5,50.5',
  '1,39.3 41,22.3 63.5,35 1,67.3',
  '7.3,74.3 56,47.3 79.8,61 46,87.5',
  '53.5,91.3 111,45.5 134.8,56.8 97.3,106.3',
];
const CORE = '63.5,42.3 86,29.3 107.3,40 86,55';
export const MARK_VIEWBOX = '0 0 153 108';

export function LogoMark({ className = 'h-8 w-auto', variant = 'color', title }: { className?: string; variant?: LogoVariant; title?: string }) {
  const uid = useId().replace(/:/g, '');
  const mono = variant === 'mono';
  return (
    <svg viewBox={MARK_VIEWBOX} className={className} role={title ? 'img' : undefined} aria-hidden={title ? undefined : true} aria-label={title} focusable="false">
      {!mono && (
        <defs>
          <linearGradient id={`g${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#EFD6A2" /><stop offset=".5" stopColor="#D4AF6B" /><stop offset="1" stopColor="#B08742" />
          </linearGradient>
          <linearGradient id={`t${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#A6E6F6" /><stop offset=".45" stopColor="#5EC8E5" /><stop offset="1" stopColor="#1E86C8" />
          </linearGradient>
        </defs>
      )}
      <g fill={mono ? 'currentColor' : `url(#g${uid})`}>{PARCELS.map(p => <polygon key={p} points={p} />)}</g>
      <polygon points={CORE} fill={mono ? 'currentColor' : `url(#t${uid})`} opacity={mono ? 0.55 : 1} />
    </svg>
  );
}

const sizes = {
  sm: { mark: 'h-7', word: 'text-[19px]', tag: 'text-[6.4px] tracking-[0.24em]', gap: 'gap-2' },
  md: { mark: 'h-9', word: 'text-[24px]', tag: 'text-[7.6px] tracking-[0.25em]', gap: 'gap-2.5' },
  lg: { mark: 'h-12', word: 'text-[32px]', tag: 'text-[10px] tracking-[0.26em]', gap: 'gap-3' },
} as const;

/** Horizontal lockup: mark + "LandCore" + "REAL ESTATE OPERATING SYSTEM". */
export function Logo({ variant = 'color', size = 'md', tagline = true, inverted, className = '' }: {
  variant?: LogoVariant; size?: keyof typeof sizes; tagline?: boolean; /** @deprecated use variant="on-dark" */ inverted?: boolean; className?: string;
}) {
  const v: LogoVariant = inverted ? 'on-dark' : variant;
  const s = sizes[size];
  const word = v === 'on-dark' ? 'text-white' : v === 'mono' ? 'text-current' : 'text-navy';
  const tag = v === 'on-dark' ? 'text-white/70' : v === 'mono' ? 'text-current opacity-80' : 'text-navy/70';
  return (
    <span className={`inline-flex items-center ${s.gap} ${className}`} lang="en">
      <LogoMark className={`${s.mark} w-auto shrink-0`} variant={v} />
      <span className="flex flex-col leading-none" aria-hidden="true">
        <span className={`font-sora font-semibold tracking-[-0.02em] ${s.word} ${word}`}>LandCore</span>{' '}
        {tagline && <span className={`mt-[3px] whitespace-nowrap font-sora font-semibold uppercase ${s.tag} ${tag}`}>Real Estate Operating System</span>}
      </span>
      <span className="sr-only">LandCore – Real Estate Operating System</span>
    </span>
  );
}
