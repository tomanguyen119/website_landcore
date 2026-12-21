import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight, Lock, Maximize2, X } from 'lucide-react';
import { isMobileShot, shotSize, shotSrc, shotSrcSet, type ShotId } from '../content/shots';
import { useLocale } from '../i18n/context';
import { LandGrid, MasterPlanLines } from './motifs';
import { LogoMark } from './Logo';

/**
 * A REAL LandCore screenshot (content/shots.ts) in a browser frame (desktop) or phone frame (mobile).
 * Width/height attributes are always set (CLS 0). If the file is missing (e.g. dev before capture), a branded placeholder
 * with the same aspect ratio is shown instead of a broken image – never a drawn "fake" dashboard.
 */
/** Tracks whether a screenshot file failed to load – including errors that fired BEFORE hydration on prerendered pages
 * (React never sees those events, so the image is checked on mount: `complete && naturalWidth === 0`). */
export function useShotStatus() {
  const ref = useRef<HTMLImageElement>(null);
  const [missing, setMissing] = useState(false);
  useEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth === 0) setMissing(true);
  }, []);
  return { ref, missing, onError: () => setMissing(true) };
}
type ShotStatus = ReturnType<typeof useShotStatus>;

/**
 * Client-side availability probe for optional visuals (mobile captures, overlay crops). Returns `null` until checked (and
 * always on the server), then the set of ids whose file loaded. Use it for elements that should APPEAR only when the real
 * capture exists, e.g. the hero phone and the mobile showcase – nothing is rendered in the prerendered HTML.
 */
export function useShotsAvailable(ids: readonly ShotId[]): Set<ShotId> | null {
  const [ok, setOk] = useState<Set<ShotId> | null>(null);
  const key = ids.join(',');
  useEffect(() => {
    let alive = true;
    const found = new Set<ShotId>();
    let pending = ids.length;
    if (!pending) { setOk(found); return; }
    for (const id of ids) {
      const img = new Image();
      const done = (good: boolean) => { if (good) found.add(id); if (--pending === 0 && alive) setOk(new Set(found)); };
      img.onload = () => done(img.naturalWidth > 0);
      img.onerror = () => done(false);
      img.src = isMobileShot(id) ? shotSrc(id) : shotSrc(id, true);
    }
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return ok;
}

/** Branded placeholder while a capture is not available: deep navy, land grid, contour lines, the LandCore mark. */
function Missing({ ratio, label, mobile = false }: { ratio: string; label: string; mobile?: boolean }) {
  return (
    <div className="on-dark relative isolate flex w-full flex-col items-center justify-center gap-4 overflow-hidden bg-navy-deep text-white" style={{ aspectRatio: ratio }} role="img" aria-label={label}>
      <LandGrid className="absolute inset-0 -z-10 opacity-70" cell={mobile ? 28 : 40} highlights={false} />
      <MasterPlanLines className="absolute inset-0 -z-10 h-full w-full opacity-70" />
      <span className="rounded-2xl bg-navy-950/50 p-3.5 ring-1 ring-white/10 backdrop-blur-sm"><LogoMark className={mobile ? 'h-7 w-auto' : 'h-9 w-auto'} /></span>
      <span className="max-w-[80%] text-center text-[12px] font-medium tracking-wide text-white/55">{label}</span>
    </div>
  );
}

export function ShotImage({ id, priority = false, sizes, className = '', status }: { id: ShotId; priority?: boolean; sizes?: string; className?: string; status?: ShotStatus }) {
  const { c } = useLocale();
  const t = c.shots[id];
  const { width, height } = shotSize(id);
  const own = useShotStatus();
  const { ref, missing, onError } = status ?? own;
  if (missing) return <Missing ratio={`${width} / ${height}`} label={c.ui.shotPending} mobile={isMobileShot(id)} />;
  return (
    <img ref={ref} src={shotSrc(id)} srcSet={shotSrcSet(id)} sizes={sizes} width={width} height={height} alt={t?.alt ?? ''} onError={onError}
      loading={priority ? 'eager' : 'lazy'} decoding="async" {...(priority ? { fetchpriority: 'high' } : {})} className={`block h-auto w-full ${className}`} />
  );
}

/** Browser chrome around any content. `dark` = for navy sections. */
export function BrowserFrame({ children, dark = false, className = '', label = 'LandCore' }: { children: ReactNode; dark?: boolean; className?: string; label?: string }) {
  return (
    <div className={`overflow-hidden rounded-xl shadow-shot ${dark ? 'bg-navy-950 ring-1 ring-white/10' : 'bg-white ring-1 ring-navy/10'} ${className}`}>
      <div className={`flex h-8 items-center gap-3 px-3.5 ${dark ? 'border-b border-white/10 bg-navy-900' : 'border-b border-line bg-offwhite'}`} aria-hidden="true">
        <span className="flex gap-1.5">
          <span className={`h-2.5 w-2.5 rounded-full ${dark ? 'bg-white/20' : 'bg-cloud-400'}`} /><span className={`h-2.5 w-2.5 rounded-full ${dark ? 'bg-white/20' : 'bg-cloud-400'}`} /><span className={`h-2.5 w-2.5 rounded-full ${dark ? 'bg-white/20' : 'bg-cloud-400'}`} />
        </span>
        <span className={`mx-auto inline-flex h-5 min-w-0 max-w-[60%] flex-1 items-center justify-center gap-1.5 rounded-md px-3 text-[11.5px] font-medium ${dark ? 'bg-white/5 text-white/70' : 'bg-white text-ink-soft ring-1 ring-line'}`}>
          <Lock className="h-2.5 w-2.5" />{label}
        </span>
        <span className="w-[42px]" />
      </div>
      {children}
    </div>
  );
}

/** Phone chrome (for 780×1688 mobile captures). */
export function PhoneFrame({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative mx-auto w-full max-w-[300px] rounded-[2.4rem] bg-navy-950 p-[9px] shadow-shot ring-1 ring-white/10 ${className}`}>
      <div className="absolute left-1/2 top-[14px] z-10 h-[18px] w-[86px] -translate-x-1/2 rounded-full bg-navy-950" aria-hidden="true" />
      <div className="overflow-hidden rounded-[1.9rem] bg-white">{children}</div>
    </div>
  );
}

export function ShotFrame({ id, priority = false, sizes = '(min-width: 1280px) 1100px, 100vw', onOpen, caption = false, className = '', dark = false }: {
  id: ShotId; priority?: boolean; sizes?: string; onOpen?: () => void; caption?: boolean; className?: string; dark?: boolean;
}) {
  const { c } = useLocale();
  const t = c.shots[id];
  const mobile = isMobileShot(id);
  const status = useShotStatus();
  const img = <ShotImage id={id} priority={priority} sizes={mobile ? '300px' : sizes} status={status} />;
  const frame = mobile ? <PhoneFrame>{img}</PhoneFrame> : <BrowserFrame dark={dark}>{img}</BrowserFrame>;
  return (
    <figure className={className}>
      {onOpen && !status.missing ? (
        // Name from content ("Phóng to ảnh: <alt>"); the frame (URL bar text, image) is decorative inside the button.
        <button type="button" onClick={onOpen} className="group relative block w-full rounded-xl text-left">
          <span className="block" aria-hidden="true">{frame}</span>
          <span className="pointer-events-none absolute right-3 top-11 inline-flex items-center gap-1 rounded-md bg-navy/85 px-2 py-1 text-xs font-medium text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
            <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />{c.ui.gallery.open}<span className="sr-only">: {t?.alt ?? ''}</span>
          </span>
        </button>
      ) : frame}
      {caption && t && !status.missing && <figcaption className={`mt-3 text-[13.5px] leading-relaxed ${dark ? 'text-white/65' : 'text-ink-soft'}`}>{t.caption}</figcaption>}
    </figure>
  );
}

/** Thumbnail label: the caption without the demo-data note and the detail after the dash. */
const shortCaption = (caption = '') => caption.replace(/ \((dữ liệu demo|demo data)\)$/, '').split(' – ')[0];

/** Full-screen viewer with keyboard navigation; focus is trapped and restored. */
export function Lightbox({ ids, index, onClose, onIndex }: { ids: ShotId[]; index: number; onClose: () => void; onIndex: (i: number) => void }) {
  const { c } = useLocale();
  const ref = useRef<HTMLDivElement>(null);
  const id = ids[index];
  const go = useCallback((d: number) => onIndex((index + d + ids.length) % ids.length), [index, ids.length, onIndex]);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === 'Tab' && ref.current) {
        const f = ref.current.querySelectorAll<HTMLElement>('button');
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; prev?.focus(); };
  }, [go, onClose]);
  const { width, height } = shotSize(id);
  return (
    <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={c.ui.gallery.viewer} className="on-dark fixed inset-0 z-[100] flex animate-lc-fade-in flex-col bg-navy-950/95 p-3 outline-none backdrop-blur-sm sm:p-6" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="flex items-center justify-between gap-4 text-white">
        <p className="text-sm text-white/80" aria-live="polite"><span className="tabular font-semibold text-gold-300">{index + 1} {c.ui.gallery.of} {ids.length}</span> — {c.shots[id]?.caption}</p>
        <button type="button" onClick={onClose} className="rounded-lg p-2 hover:bg-white/10" aria-label={c.ui.gallery.close}><X className="h-6 w-6" aria-hidden="true" /></button>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center py-3" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
        <img src={shotSrc(id)} width={width} height={height} alt={c.shots[id]?.alt ?? ''} className="max-h-full w-auto max-w-full rounded-lg object-contain shadow-2xl" />
        {ids.length > 1 && <>
          <button type="button" onClick={() => go(-1)} className="absolute left-0 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-2 text-white hover:bg-white/20 sm:left-2" aria-label={c.ui.gallery.prev}><ChevronLeft className="h-7 w-7" aria-hidden="true" /></button>
          <button type="button" onClick={() => go(1)} className="absolute right-0 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-2 text-white hover:bg-white/20 sm:right-2" aria-label={c.ui.gallery.next}><ChevronRight className="h-7 w-7" aria-hidden="true" /></button>
        </>}
      </div>
    </div>
  );
}

export function useLightbox(ids: ShotId[]) {
  const [open, setOpen] = useState<number | null>(null);
  const node = open === null ? null : <Lightbox ids={ids} index={open} onClose={() => setOpen(null)} onIndex={setOpen} />;
  return { openAt: (i: number) => setOpen(i), node };
}

/** Grid of screenshots with captions; click opens the lightbox. */
export function Gallery({ ids, dark = false }: { ids: ShotId[]; dark?: boolean }) {
  const { openAt, node } = useLightbox(ids);
  return (
    <>
      <div className="grid gap-8 md:grid-cols-2">
        {ids.map((id, i) => <ShotFrame key={id} id={id} caption dark={dark} onOpen={() => openAt(i)} sizes="(min-width: 768px) 600px, 100vw" />)}
      </div>
      {node}
    </>
  );
}

/**
 * Featured gallery: one large frame with caption + a strip of thumbnails (click = show large; large = lightbox).
 * Use instead of an N × 2 wall of equal frames on long pages.
 */
export function FeatureGallery({ ids, dark = false }: { ids: ShotId[]; dark?: boolean }) {
  const { c } = useLocale();
  const [active, setActive] = useState(0);
  const { openAt, node } = useLightbox(ids);
  if (!ids.length) return null;
  return (
    <div className="grid gap-5">
      <ShotFrame key={ids[active]} id={ids[active]} caption dark={dark} onOpen={() => openAt(active)} sizes="(min-width: 1280px) 1216px, 100vw" />
      {ids.length > 1 && (
        <ul className="lc-scroll-x -mx-5 flex gap-3 px-5 sm:mx-0 sm:grid sm:grid-cols-3 sm:px-0 lg:grid-cols-6" aria-label={c.ui.gallery.viewer}>
          {ids.map((id, i) => (
            <li key={id} className="w-44 shrink-0 sm:w-auto">
              <button type="button" onClick={() => setActive(i)} aria-pressed={i === active} aria-label={`${shortCaption(c.shots[id]?.caption)}: ${c.shots[id]?.alt ?? ''}`}
                className={`group block w-full overflow-hidden rounded-lg text-left ring-1 transition ${i === active ? (dark ? 'ring-2 ring-gold' : 'ring-2 ring-gold shadow-card') : (dark ? 'ring-white/15 hover:ring-white/40' : 'ring-line hover:ring-navy/30')}`}>
                <ShotImage id={id} sizes="240px" className={`transition ${i === active ? '' : 'opacity-80 group-hover:opacity-100'}`} />
                <span className={`block truncate px-3 py-2 text-[12.5px] font-medium ${dark ? 'bg-navy-900 text-white/80' : 'bg-white text-ink-muted'}`}>{shortCaption(c.shots[id]?.caption)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {node}
    </div>
  );
}
