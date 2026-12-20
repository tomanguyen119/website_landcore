import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight, ImageOff, Lock, Maximize2, X } from 'lucide-react';
import { isMobileShot, shotSize, shotSrc, shotSrcSet, type ShotId } from '../content/shots';
import { useLocale } from '../i18n/context';

/**
 * A REAL LandCore screenshot (content/shots.ts) in a browser frame (desktop) or phone frame (mobile).
 * Width/height attributes are always set (CLS 0). If the file is missing (e.g. dev before capture), a branded placeholder
 * with the same aspect ratio is shown instead of a broken image – never a drawn "fake" dashboard.
 */
function useImageOk() {
  const ref = useRef<HTMLImageElement>(null);
  const [missing, setMissing] = useState(false);
  useEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth === 0) setMissing(true);
  }, []);
  return { ref, missing, onError: () => setMissing(true) };
}

function Missing({ ratio, label }: { ratio: string; label: string }) {
  return (
    <div className="relative flex w-full items-center justify-center overflow-hidden bg-navy-50 text-navy-500" style={{ aspectRatio: ratio }}>
      <div className="lc-grid-light absolute inset-0" aria-hidden="true" />
      <span className="relative inline-flex items-center gap-2 rounded-md bg-white/90 px-3 py-1.5 text-xs font-medium ring-1 ring-line">
        <ImageOff className="h-4 w-4" aria-hidden="true" />{label}
      </span>
    </div>
  );
}

export function ShotImage({ id, priority = false, sizes, className = '' }: { id: ShotId; priority?: boolean; sizes?: string; className?: string }) {
  const { c } = useLocale();
  const t = c.shots[id];
  const { width, height } = shotSize(id);
  const { ref, missing, onError } = useImageOk();
  if (missing) return <Missing ratio={`${width} / ${height}`} label={c.ui.shotPending} />;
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
        <span className={`mx-auto inline-flex h-5 min-w-0 max-w-[60%] flex-1 items-center justify-center gap-1.5 rounded-md px-3 text-[10.5px] font-medium ${dark ? 'bg-white/5 text-white/45' : 'bg-white text-ink-soft ring-1 ring-line'}`}>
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
  const img = <ShotImage id={id} priority={priority} sizes={mobile ? '300px' : sizes} />;
  const frame = mobile ? <PhoneFrame>{img}</PhoneFrame> : <BrowserFrame dark={dark}>{img}</BrowserFrame>;
  return (
    <figure className={className}>
      {onOpen ? (
        <button type="button" onClick={onOpen} className="group relative block w-full rounded-xl text-left" aria-label={`${c.ui.gallery.open}: ${t?.alt ?? ''}`}>
          {frame}
          <span className="pointer-events-none absolute right-3 top-11 inline-flex items-center gap-1 rounded-md bg-navy/85 px-2 py-1 text-xs font-medium text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
            <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />{c.ui.gallery.open}
          </span>
        </button>
      ) : frame}
      {caption && t && <figcaption className={`mt-3 text-[13.5px] leading-relaxed ${dark ? 'text-white/65' : 'text-ink-soft'}`}>{t.caption}</figcaption>}
    </figure>
  );
}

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
