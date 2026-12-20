import type { CSSProperties } from 'react';
import { Smartphone } from 'lucide-react';
import { shotFiles, type ShotId } from '../content/shots';
import { useLocale } from '../i18n/context';
import { PhoneFrame, ShotImage, useShotsAvailable } from './Shot';
import { Container, Eyebrow } from './ui';
import { LandGrid, MasterPlanLines, ParcelBullet } from './motifs';

const MOBILE_IDS = (Object.keys(shotFiles) as ShotId[]).filter(id => id.startsWith('mobile'));

/**
 * "LandCore trên di động / LandCore on mobile": phone frames of the REAL mobile captures (content/shots.ts `mobile*`).
 * Renders nothing until at least one capture is confirmed to load in the browser (so the prerendered HTML never shows empty
 * phones); appears below the fold, so there is no layout shift in view. Up to 3 phones, centre one raised.
 */
export function MobileShowcase({ ids = MOBILE_IDS, tone = 'white', id = 'mobile-showcase' }: { ids?: ShotId[]; tone?: 'white' | 'offwhite'; id?: string }) {
  const { c } = useLocale();
  const m = c.ui.mobileShowcase;
  const ok = useShotsAvailable(ids);
  const shown = ok ? ids.filter(i => ok.has(i)).slice(0, 3) : [];
  if (!shown.length) return null;
  return (
    <section aria-labelledby={id} className={`relative isolate overflow-hidden py-16 sm:py-24 ${tone === 'offwhite' ? 'bg-offwhite' : 'bg-white'}`}>
      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
          <div className="lc-rise">
            <Eyebrow>{m.eyebrow}</Eyebrow>
            <h2 id={id} className="font-display text-display-md font-semibold text-navy">{m.title}</h2>
            <p className="mt-5 text-lg leading-relaxed text-ink-muted">{m.lead}</p>
            <ul className="mt-7 grid gap-3">
              {m.points.map(p => <li key={p} className="flex gap-3 text-[15.5px] leading-snug text-ink"><ParcelBullet className="mt-0.5 h-4 w-4 shrink-0" />{p}</li>)}
            </ul>
            <p className="mt-7 inline-flex items-start gap-2 border-l-2 border-gold pl-4 text-[13.5px] leading-relaxed text-ink-soft"><Smartphone className="mt-0.5 h-4 w-4 shrink-0 text-gold-700" aria-hidden="true" />{m.note}</p>
          </div>
          <div className="on-dark relative isolate overflow-hidden rounded-3xl bg-navy-deep px-4 pb-0 pt-10 sm:px-10 sm:pt-14">
            <LandGrid className="absolute inset-0 -z-10 opacity-70" cell={44} highlights={false} />
            <MasterPlanLines className="absolute inset-0 -z-10 h-full w-full opacity-80" />
            <div className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-teal/20 blur-[90px]" aria-hidden="true" />
            <ul className="flex items-end justify-center gap-3 sm:gap-6">
              {shown.map((s, i) => {
                const center = shown.length === 3 ? i === 1 : i === 0;
                return (
                  <li key={s} className={`lc-rise w-[31%] max-w-[230px] ${center ? 'z-10 -mb-6 sm:-mb-10' : '-mb-16 sm:-mb-24'} ${shown.length === 1 ? 'w-[60%]' : ''}`} style={{ '--rise-delay': `${i * 120}ms` } as CSSProperties}>
                    <PhoneFrame className="!max-w-none !rounded-[1.9rem] !p-[6px] sm:!rounded-[2.3rem] sm:!p-[8px]"><ShotImage id={s} sizes="230px" /></PhoneFrame>
                    <p className="sr-only">{c.shots[s]?.caption}</p>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </Container>
    </section>
  );
}
