import type { ReactNode } from 'react';
import { useLocale } from '../i18n/context';
import type { Crumb } from '../seo/head';
import { Breadcrumbs } from './Breadcrumbs';
import { LandGrid, MasterPlanLines, ParcelModules } from './motifs';
import { Container, Eyebrow } from './ui';

/**
 * Hero of inner pages. Default tone "dark": Deep Navy with land grid + master-plan contour lines (brand board covers);
 * "light": off-white with the light grid. `aside` takes a screenshot / visual on the right (desktop).
 *
 * size: "md" (default) keeps h1s at 2–3 lines (clamp 2.1–3rem, max ~20ch beside an aside); "lg" = the previous large h1.
 * The section carries `on-dark`, so `outline`/`ghost` buttons and `text-ink*` copy written for light pages turn white
 * automatically (index.css dark-context guards). Without an aside, dark heroes show a faint parcel-module motif on the right.
 */
export function PageHero({ trail, eyebrow, title, lead, children, aside, tone = 'dark', size = 'md', motif = true }: {
  trail: Crumb[]; eyebrow?: string; title: string; lead?: string; children?: ReactNode; aside?: ReactNode; tone?: 'dark' | 'light';
  size?: 'md' | 'lg'; motif?: boolean;
}) {
  const { c } = useLocale();
  const dark = tone === 'dark';
  const h1 = size === 'lg' ? 'text-display-lg' : 'text-[clamp(2.05rem,1.45rem+1.9vw,3rem)] leading-[1.1] tracking-[-0.028em]';
  return (
    <section className={`relative isolate overflow-hidden pb-16 pt-8 sm:pb-20 sm:pt-10 ${dark ? 'on-dark bg-navy-deep text-white' : 'bg-offwhite'}`}>
      {dark
        ? <LandGrid className="lc-fade-mask pointer-events-none absolute inset-0 -z-10 opacity-90" cell={56} highlights={false} />
        : <div className="lc-grid-light lc-fade-mask pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />}
      <MasterPlanLines tone={dark ? 'dark' : 'light'} className="pointer-events-none absolute -right-40 top-0 -z-10 h-full w-[900px] max-w-none opacity-90" />
      {dark && <div className="pointer-events-none absolute -left-40 top-1/2 -z-10 h-[380px] w-[380px] rounded-full bg-teal/10 blur-[110px]" aria-hidden="true" />}
      {dark && motif && !aside && (
        <ParcelModules className="pointer-events-none absolute -right-10 top-1/2 -z-10 hidden w-[480px] -translate-y-1/2 opacity-60 xl:block xl:right-[3%]" />
      )}
      <Container>
        <Breadcrumbs trail={trail} label={c.ui.breadcrumbHome} light={dark} />
        <div className={aside ? 'grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-14' : 'max-w-3xl lg:max-w-[52rem]'}>
          <div>
            {eyebrow && <Eyebrow light={dark}>{eyebrow}</Eyebrow>}
            <h1 className={`font-display ${h1} font-semibold ${aside ? 'max-w-[21ch]' : 'max-w-[24ch]'} ${dark ? 'text-white' : 'text-navy'}`}>{title}</h1>
            {lead && <p className={`mt-6 max-w-2xl text-[17px] leading-relaxed sm:text-lg ${dark ? 'text-white/75' : 'text-ink-muted'}`}>{lead}</p>}
            {children}
          </div>
          {aside}
        </div>
      </Container>
    </section>
  );
}
