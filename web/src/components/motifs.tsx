/**
 * LandCore graphic motifs (brand board "Graphic motif & patterns"): LAND GRID, MASTER PLAN LINES, PARCEL MODULES.
 * Pure, deterministic SVG (identical on the server and in the browser), decorative only (aria-hidden), no image requests.
 * Motion is opt-in, CSS-only, and disabled under prefers-reduced-motion (index.css).
 */
import { useEffect, useId, useRef, type CSSProperties, type RefObject } from 'react';

/** Pauses CSS animations inside `ref` while it is off-screen (adds `.lc-paused`, see index.css). No-op when `active` is false. */
export function usePauseOffscreen<T extends Element>(active = true): RefObject<T> {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!active || !el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => el.classList.toggle('lc-paused', !e.isIntersecting), { rootMargin: '120px' });
    io.observe(el);
    return () => io.disconnect();
  }, [active]);
  return ref;
}

type Tone = 'dark' | 'light';

/* ---------- Master-plan contour lines ---------- */

/** Closed, smooth "topographic" rings around a centre, distorted by low-frequency waves (deterministic). */
function contour(cx: number, cy: number, r: number, k: number, squash = 0.62): string {
  const n = 48;
  const pts: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const w = 1 + 0.11 * Math.sin(3 * a + k * 0.7) + 0.07 * Math.cos(5 * a - k * 0.45) + 0.04 * Math.sin(7 * a + k);
    pts.push([cx + Math.cos(a) * r * w, cy + Math.sin(a) * r * w * squash]);
  }
  // Catmull-Rom → cubic Bézier
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d + 'Z';
}
const RINGS_A = Array.from({ length: 11 }, (_, i) => contour(760, 300, 70 + i * 46, i));
const RINGS_B = Array.from({ length: 7 }, (_, i) => contour(170, 560, 50 + i * 40, i + 3, 0.7));

export function MasterPlanLines({ tone = 'dark', className = '', animate = false, style }: { tone?: Tone; className?: string; animate?: boolean; style?: CSSProperties }) {
  const stroke = tone === 'dark' ? '#D4AF6B' : '#0B1F3B';
  const base = tone === 'dark' ? 0.16 : 0.08;
  const ref = usePauseOffscreen<SVGSVGElement>(animate);
  return (
    <svg ref={ref} viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" className={className} style={style} aria-hidden="true" focusable="false" fill="none">
      {RINGS_A.map((d, i) => (
        <path key={`a${i}`} d={d} pathLength={1} stroke={i === 4 ? '#5EC8E5' : stroke} strokeOpacity={i === 4 ? base * 2.2 : base + (i % 3 === 0 ? 0.08 : 0)}
          strokeWidth={i % 3 === 0 ? 1.2 : 0.8} className={animate ? 'lc-draw' : undefined} style={animate ? ({ '--draw-delay': `${i * 90}ms` } as CSSProperties) : undefined} />
      ))}
      {RINGS_B.map((d, i) => (
        <path key={`b${i}`} d={d} pathLength={1} stroke={stroke} strokeOpacity={base * 0.8} strokeWidth={0.8}
          className={animate ? 'lc-draw' : undefined} style={animate ? ({ '--draw-delay': `${400 + i * 90}ms` } as CSSProperties) : undefined} />
      ))}
    </svg>
  );
}

/* ---------- Land grid (survey grid with highlighted parcels) ---------- */

export function LandGrid({ tone = 'dark', className = '', cell = 48, highlights = true }: { tone?: Tone; className?: string; cell?: number; highlights?: boolean }) {
  const id = useId().replace(/:/g, '');
  const line = tone === 'dark' ? 'rgba(255,255,255,0.07)' : 'rgba(11,31,59,0.07)';
  const gold = tone === 'dark' ? 0.55 : 0.7;
  // Parcels as [col, row, w, h] in grid cells.
  const parcels: [number, number, number, number][] = [[3, 2, 3, 2], [7, 1, 2, 3], [12, 3, 4, 2], [5, 6, 2, 2], [16, 6, 3, 3], [9, 8, 3, 2], [1, 9, 2, 2], [21, 2, 3, 3]];
  return (
    <svg className={className} aria-hidden="true" focusable="false" width="100%" height="100%">
      <defs>
        <pattern id={`lg${id}`} width={cell} height={cell} patternUnits="userSpaceOnUse">
          <path d={`M${cell} 0H0V${cell}`} fill="none" stroke={line} strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#lg${id})`} />
      {highlights && parcels.map(([x, y, w, h], i) => (
        <g key={i}>
          <rect x={x * cell + 0.5} y={y * cell + 0.5} width={w * cell} height={h * cell} fill={i === 3 ? 'rgba(94,200,229,0.08)' : 'rgba(212,175,107,0.035)'}
            stroke={i === 3 ? '#5EC8E5' : '#D4AF6B'} strokeOpacity={i === 3 ? 0.6 : gold * (i % 2 ? 0.6 : 1)} strokeWidth="1" />
          <circle cx={x * cell + 0.5} cy={y * cell + 0.5} r="2" fill={i === 3 ? '#5EC8E5' : '#D4AF6B'} opacity={gold} />
        </g>
      ))}
    </svg>
  );
}

/* ---------- Parcel modules (isometric tiles with fine gold edges and the teal core) ---------- */

const ISO = (u: number, v: number, s: number, ox: number, oy: number) => [ox + (u - v) * s * 0.87, oy + (u + v) * s * 0.5] as const;
function tile(u: number, v: number, w: number, h: number, s: number, ox: number, oy: number) {
  const a = ISO(u, v, s, ox, oy), b = ISO(u + w, v, s, ox, oy), c = ISO(u + w, v + h, s, ox, oy), d = ISO(u, v + h, s, ox, oy);
  return `${a[0].toFixed(1)},${a[1].toFixed(1)} ${b[0].toFixed(1)},${b[1].toFixed(1)} ${c[0].toFixed(1)},${c[1].toFixed(1)} ${d[0].toFixed(1)},${d[1].toFixed(1)}`;
}
/** A 6 × 6 master plan of parcels; [u, v, w, h, kind] – kind 0 = parcel, 1 = core (teal), 2 = highlighted parcel. */
const PLAN: [number, number, number, number, 0 | 1 | 2][] = [
  [0, 0, 2, 1, 0], [2.15, 0, 1.85, 1, 0], [4.15, 0, 1.85, 2.15, 2],
  [0, 1.15, 1, 2, 0], [1.15, 1.15, 1.7, 0.85, 0], [3, 1.15, 1, 0.85, 0],
  [1.15, 2.15, 1.7, 1.7, 1], [3, 2.15, 1, 1.7, 0], [4.15, 2.3, 1.85, 1.55, 0],
  [0, 3.3, 1, 2.7, 2], [1.15, 4, 2.85, 0.85, 0], [4.15, 4, 1.85, 2, 0], [1.15, 5, 1.3, 1, 0], [2.6, 5, 1.4, 1, 0],
];

export function ParcelModules({ className = '', tone = 'dark', animate = false, style }: { className?: string; tone?: Tone; animate?: boolean; style?: CSSProperties }) {
  const id = useId().replace(/:/g, '');
  const s = 64, ox = 300, oy = 40;
  const fillA = tone === 'dark' ? 'rgba(255,255,255,0.035)' : 'rgba(11,31,59,0.03)';
  const ref = usePauseOffscreen<SVGSVGElement>(animate);
  return (
    <svg ref={ref} viewBox="0 0 600 440" className={className} style={style} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`pg${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#E9CC92" stopOpacity=".55" /><stop offset="1" stopColor="#B08742" stopOpacity=".18" /></linearGradient>
        <linearGradient id={`pc${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#A6E6F6" stopOpacity=".9" /><stop offset="1" stopColor="#1E86C8" stopOpacity=".55" /></linearGradient>
        <filter id={`gl${id}`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10" /></filter>
      </defs>
      <polygon points={tile(-0.3, -0.3, 6.6, 6.6, s, ox, oy)} fill="none" stroke="#D4AF6B" strokeOpacity=".25" strokeDasharray="2 6" />
      {PLAN.map(([u, v, w, h, k], i) => (
        <g key={i} className={animate && k !== 0 ? 'animate-lc-pulse' : undefined} style={animate && k !== 0 ? { animationDelay: `${i * 0.6}s` } : undefined}>
          {k === 1 && <polygon points={tile(u, v, w, h, s, ox, oy)} fill="#5EC8E5" opacity=".55" filter={`url(#gl${id})`} />}
          <polygon points={tile(u, v, w, h, s, ox, oy)} fill={k === 1 ? `url(#pc${id})` : k === 2 ? `url(#pg${id})` : fillA}
            stroke={k === 1 ? '#5EC8E5' : '#D4AF6B'} strokeOpacity={k === 0 ? 0.45 : 0.9} strokeWidth={k === 0 ? 0.8 : 1.2} />
        </g>
      ))}
    </svg>
  );
}

/** Small parcel glyph used as a bullet / ornament (three gold modules + teal core). */
export function ParcelBullet({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden="true" focusable="false">
      <path d="M8 1.5 14.5 5 8 8.5 1.5 5Z" fill="none" stroke="#D4AF6B" strokeWidth="1.2" />
      <path d="M8 6 10.2 7.2 8 8.4 5.8 7.2Z" fill="#5EC8E5" transform="translate(0 -2.2)" />
      <path d="M1.5 8.5 8 12 14.5 8.5" fill="none" stroke="#D4AF6B" strokeWidth="1.2" strokeOpacity=".55" />
    </svg>
  );
}
