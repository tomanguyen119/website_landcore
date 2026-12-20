import { useEffect, type CSSProperties } from 'react';

/**
 * Subtle scroll reveal without dependencies. Mark elements with `data-reveal=""` (optionally style `--reveal-delay`).
 * After hydration, only elements that are still below the fold are hidden (data-reveal="hidden") and revealed when they
 * enter the viewport. The prerendered HTML is therefore fully visible (SEO, no-JS), nothing above the fold flickers,
 * opacity/transform cause no layout shift, and prefers-reduced-motion disables it (index.css + the check below).
 */
export function useScrollReveal(dep?: unknown) {
  useEffect(() => {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const els = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]:not([data-reveal="shown"])'));
    const vh = window.innerHeight;
    const io = new IntersectionObserver(entries => {
      for (const e of entries) if (e.isIntersecting) { (e.target as HTMLElement).dataset.reveal = 'shown'; io.unobserve(e.target); }
    }, { rootMargin: '0px 0px -4% 0px', threshold: 0 });
    for (const el of els) {
      if (el.getBoundingClientRect().top < vh * 0.95) { el.dataset.reveal = 'shown'; continue; }
      el.dataset.reveal = 'hidden';
      io.observe(el);
    }
    // Safety net: fast scrolling / anchor jumps must never leave blank areas.
    const onJump = () => { for (const el of els) if (el.dataset.reveal === 'hidden' && el.getBoundingClientRect().top < window.innerHeight) el.dataset.reveal = 'shown'; };
    window.addEventListener('scroll', onJump, { passive: true });
    return () => { window.removeEventListener('scroll', onJump); io.disconnect(); els.forEach(el => { if (el.dataset.reveal === 'hidden') el.dataset.reveal = 'shown'; }); };
  }, [dep]);
}

/** Stagger helper: style={stagger(i)} on items of a revealed list. */
export const stagger = (i: number, step = 70) => ({ '--reveal-delay': `${Math.min(i, 8) * step}ms` }) as CSSProperties;
