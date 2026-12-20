import type { ReactNode } from 'react';
import { useLocale } from '../i18n/context';
import type { Crumb } from '../seo/head';
import { Breadcrumbs } from './Breadcrumbs';
import { MasterPlanLines } from './motifs';
import { Container, Eyebrow } from './ui';

/**
 * Hero of inner pages. Default tone "dark": Deep Navy with land grid + master-plan contour lines (brand board covers);
 * "light": off-white with the light grid. `aside` takes a screenshot / visual on the right (desktop).
 */
export function PageHero({ trail, eyebrow, title, lead, children, aside, tone = 'dark' }: {
  trail: Crumb[]; eyebrow?: string; title: string; lead?: string; children?: ReactNode; aside?: ReactNode; tone?: 'dark' | 'light';
}) {
  const { c } = useLocale();
  const dark = tone === 'dark';
  return (
    <section className={`relative isolate overflow-hidden pb-16 pt-8 sm:pb-20 sm:pt-10 ${dark ? 'on-dark bg-navy-deep text-white' : 'bg-offwhite'}`}>
      <div className={`${dark ? 'lc-grid-dark' : 'lc-grid-light'} lc-fade-mask pointer-events-none absolute inset-0 -z-10`} aria-hidden="true" />
      <MasterPlanLines tone={dark ? 'dark' : 'light'} className="pointer-events-none absolute -right-40 top-0 -z-10 h-full w-[900px] max-w-none opacity-90" />
      <Container>
        <Breadcrumbs trail={trail} label={c.ui.breadcrumbHome} light={dark} />
        <div className={aside ? 'grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]' : 'max-w-3xl'}>
          <div>
            {eyebrow && <Eyebrow light={dark}>{eyebrow}</Eyebrow>}
            <h1 className={`font-display text-display-lg font-semibold ${dark ? 'text-white' : 'text-navy'}`}>{title}</h1>
            {lead && <p className={`mt-6 max-w-2xl text-lg leading-relaxed ${dark ? 'text-white/75' : 'text-ink-muted'}`}>{lead}</p>}
            {children}
          </div>
          {aside}
        </div>
      </Container>
    </section>
  );
}
