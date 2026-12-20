/**
 * LandCore brand visuals (brand board: aerial land with glowing gold parcel lines, teal core, master-plan contours).
 * Hand-built, deterministic SVG – no stock or AI photography, no image requests, identical on server and client.
 *
 *  - <AerialPlan>     top-down master plan: blocks subdivided into lots, roads, boulevard, river, tree canopy, gold parcel
 *                     edges, highlighted lots, a teal "core" block and travelling light along the roads.
 *  - <AerialScene>    the AerialPlan tilted into an aerial perspective (CSS 3D) with edge fade – hero / band backgrounds.
 *  - <BrandPanel>     dark rounded panel with one of four visuals (aerial | grid | contours | parcels) for section
 *                     backgrounds and empty image slots. Children are laid over the visual.
 * All decorative (aria-hidden). Motion: CSS only, paused off-screen, disabled by prefers-reduced-motion.
 */
import { useId, type CSSProperties, type ReactNode } from 'react';
import { LandGrid, MasterPlanLines, ParcelModules, usePauseOffscreen } from './motifs';
import { LogoMark } from './Logo';

/* ---------- deterministic geometry ---------- */

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const f1 = (n: number) => Math.round(n * 10) / 10;

type Rect = [x: number, y: number, w: number, h: number];
interface Lot { r: Rect; kind: 0 | 1 | 2; build?: Rect }
interface Plan { lots: Lot[]; parks: Rect[]; trees: [number, number, number, number][]; core: Rect; nodes: [number, number][] }

const W = 1200, H = 800, ROAD = 18;
const XS = [0, 165, 345, 515, 700, 880, 1045, 1200];
const YS = [0, 135, 285, 425, 575, 715, 800];

function buildPlan(): Plan {
  const rnd = rng(20260101);
  const lots: Lot[] = [], parks: Rect[] = [], trees: Plan['trees'] = [], nodes: Plan['nodes'] = [];
  let core: Rect = [0, 0, 0, 0];
  for (let row = 0; row < YS.length - 1; row++) {
    for (let col = 0; col < XS.length - 1; col++) {
      const x = XS[col] + ROAD / 2, y = YS[row] + ROAD / 2, w = XS[col + 1] - XS[col] - ROAD, h = YS[row + 1] - YS[row] - ROAD;
      if (col > 0 && row > 0) nodes.push([XS[col], YS[row]]);
      if (col === 3 && row === 2) { core = [x, y, w, h]; continue; }
      const r = rnd();
      if (r < 0.2 || (col === 1 && row === 4) || (col === 5 && row === 1)) {
        parks.push([x, y, w, h]);
        const n = Math.round((w * h) / 140);
        for (let i = 0; i < n; i++) {
          const rr = 2.6 + rnd() * 5.2;
          trees.push([f1(x + rr + rnd() * (w - 2 * rr)), f1(y + rr + rnd() * (h - 2 * rr)), f1(rr), Math.floor(rnd() * 3)]);
        }
        continue;
      }
      // subdivide into strips, some strips split again
      const vertical = w > h * 1.1;
      const n = 2 + Math.floor(rnd() * 3);
      const gap = 4;
      const span = (vertical ? w : h) - gap * (n - 1);
      let off = 0;
      for (let i = 0; i < n; i++) {
        const part = i === n - 1 ? span - off : Math.round((span / n) * (0.75 + rnd() * 0.5));
        const strip: Rect = vertical ? [x + off + i * gap, y, part, h] : [x, y + off + i * gap, w, part];
        off += part;
        const split = rnd() < 0.55;
        const subs: Rect[] = split
          ? (vertical
            ? [[strip[0], strip[1], strip[2], strip[3] / 2 - gap / 2], [strip[0], strip[1] + strip[3] / 2 + gap / 2, strip[2], strip[3] / 2 - gap / 2]]
            : [[strip[0], strip[1], strip[2] / 2 - gap / 2, strip[3]], [strip[0] + strip[2] / 2 + gap / 2, strip[1], strip[2] / 2 - gap / 2, strip[3]]])
          : [strip];
        for (const s of subs) {
          const q = rnd();
          const kind: Lot['kind'] = q < 0.13 ? 2 : 0;
          const b = q > 0.35 && s[2] > 26 && s[3] > 26 ? [s[0] + s[2] * 0.2, s[1] + s[3] * 0.22, s[2] * 0.6, s[3] * 0.5] as Rect : undefined;
          lots.push({ r: s.map(f1) as Rect, kind, build: b?.map(f1) as Rect | undefined });
        }
      }
      // street trees along the block's south edge
      if (rnd() < 0.5) for (let tx = x + 6; tx < x + w - 4; tx += 13) trees.push([f1(tx), f1(y + h + ROAD / 2), 3.2, 1]);
    }
  }
  return { lots, parks, trees, core, nodes };
}
const PLAN = buildPlan();
const ROADS_H = YS.slice(1, -1), ROADS_V = XS.slice(1, -1);
const BOULEVARD = 'M-60,470 C220,430 430,330 660,300 S1010,190 1260,120';
const RIVER = 'M-40,705 C180,650 330,742 560,722 S900,780 1240,690';
const LIGHTS: { d: string; delay: number; dur: number }[] = [
  { d: `M0,${YS[2]} H${W}`, delay: 0, dur: 9 },
  { d: `M${XS[3]},0 V${H}`, delay: 2.5, dur: 8 },
  { d: `M${W},${YS[4]} H0`, delay: 1.2, dur: 10 },
  { d: `M${XS[5]},${H} V0`, delay: 4, dur: 9 },
  { d: BOULEVARD, delay: 0.6, dur: 11 },
];
const TREE = ['#1F5349', '#276455', '#317360'];

/** Top-down master plan (viewBox 1200 × 800). `calm` dims highlights for use behind text. */
export function AerialPlan({ className = '', animate = false, calm = false, style }: { className?: string; animate?: boolean; calm?: boolean; style?: CSSProperties }) {
  const id = useId().replace(/:/g, '');
  const ref = usePauseOffscreen<SVGSVGElement>(animate);
  const [cx, cy, cw, ch] = PLAN.core;
  return (
    <svg ref={ref} viewBox={`0 0 ${W} ${H}`} className={className} style={style} aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id={`gr${id}`} cx="55%" cy="45%" r="75%"><stop offset="0" stopColor="#1A4170" /><stop offset=".6" stopColor="#0F2A50" /><stop offset="1" stopColor="#081833" /></radialGradient>
        <radialGradient id={`veg${id}`} cx="25%" cy="70%" r="45%"><stop offset="0" stopColor="#1C4A44" stopOpacity=".55" /><stop offset="1" stopColor="#1C4A44" stopOpacity="0" /></radialGradient>
        <linearGradient id={`rv${id}`} x1="0" x2="1"><stop offset="0" stopColor="#5EC8E5" stopOpacity=".05" /><stop offset=".5" stopColor="#5EC8E5" stopOpacity=".22" /><stop offset="1" stopColor="#5EC8E5" stopOpacity=".06" /></linearGradient>
        <linearGradient id={`core${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#A6E6F6" stopOpacity=".55" /><stop offset="1" stopColor="#1E86C8" stopOpacity=".25" /></linearGradient>
        <filter id={`glow${id}`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3.2" /></filter>
        <filter id={`glowL${id}`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9" /></filter>
      </defs>
      <rect width={W} height={H} fill={`url(#gr${id})`} />
      <rect width={W} height={H} fill={`url(#veg${id})`} />
      {/* roads */}
      <g stroke="#0A1A33" strokeOpacity=".9">
        {ROADS_H.map(y => <line key={`h${y}`} x1="0" x2={W} y1={y} y2={y} strokeWidth={ROAD} />)}
        {ROADS_V.map(x => <line key={`v${x}`} y1="0" y2={H} x1={x} x2={x} strokeWidth={ROAD} />)}
      </g>
      <g stroke="#D4AF6B" strokeOpacity=".22" strokeWidth=".8" strokeDasharray="6 8">
        {ROADS_H.map(y => <line key={`hc${y}`} x1="0" x2={W} y1={y} y2={y} />)}
        {ROADS_V.map(x => <line key={`vc${x}`} y1="0" y2={H} x1={x} x2={x} />)}
      </g>
      {/* parks & tree canopy */}
      {PLAN.parks.map((p, i) => <rect key={`p${i}`} x={p[0]} y={p[1]} width={p[2]} height={p[3]} rx="3" fill="#15443E" fillOpacity=".9" stroke="#D4AF6B" strokeOpacity=".3" strokeWidth=".7" />)}
      {/* lots */}
      {PLAN.lots.map((l, i) => (
        <g key={`l${i}`}>
          <rect x={l.r[0]} y={l.r[1]} width={l.r[2]} height={l.r[3]} rx="1.5" fill={l.kind === 2 ? '#D4AF6B' : '#112C50'} fillOpacity={l.kind === 2 ? (calm ? 0.08 : 0.16) : 0.95}
            stroke={l.kind === 2 ? '#F0D9A8' : '#D4AF6B'} strokeOpacity={l.kind === 2 ? 1 : calm ? 0.3 : 0.42} strokeWidth={l.kind === 2 ? 1.6 : 0.8} />
          {l.build && <rect x={l.build[0]} y={l.build[1]} width={l.build[2]} height={l.build[3]} rx="1" fill="#17355F" fillOpacity=".9" />}
        </g>
      ))}
      {PLAN.trees.map(([x, y, r, k], i) => <circle key={`t${i}`} cx={x} cy={y} r={r} fill={TREE[k]} />)}
      {/* boulevard + river */}
      <path d={RIVER} fill="none" stroke="#081A35" strokeWidth="50" strokeLinecap="round" />
      <path d={RIVER} fill="none" stroke={`url(#rv${id})`} strokeWidth="46" strokeLinecap="round" />
      <path d={RIVER} fill="none" stroke="#84D7EE" strokeOpacity=".18" strokeWidth="1" transform="translate(0 -14)" />
      <path d={BOULEVARD} fill="none" stroke="#0A1A33" strokeWidth="30" />
      <path d={BOULEVARD} fill="none" stroke="#1B3A63" strokeWidth="1" transform="translate(0 -9)" />
      <path d={BOULEVARD} fill="none" stroke="#1B3A63" strokeWidth="1" transform="translate(0 9)" />
      <path d={BOULEVARD} fill="none" stroke="#D4AF6B" strokeOpacity=".35" strokeWidth="1" strokeDasharray="10 10" />
      {/* highlighted lots glow */}
      {!calm && <g filter={`url(#glow${id})`}>
        {PLAN.lots.filter(l => l.kind === 2).map((l, i) => <rect key={`g${i}`} x={l.r[0]} y={l.r[1]} width={l.r[2]} height={l.r[3]} fill="none" stroke="#F0D9A8" strokeWidth="3" strokeOpacity=".9" />)}
      </g>}
      {/* teal core */}
      <rect x={cx} y={cy} width={cw} height={ch} rx="4" fill="#5EC8E5" opacity={calm ? 0.25 : 0.45} filter={`url(#glowL${id})`} />
      <rect x={cx} y={cy} width={cw} height={ch} rx="4" fill={`url(#core${id})`} stroke="#84D7EE" strokeWidth="1.6" />
      <rect x={cx + 14} y={cy + 14} width={cw - 28} height={ch - 28} rx="2" fill="none" stroke="#C9F0FA" strokeOpacity=".55" strokeWidth=".8" strokeDasharray="4 5" />
      {/* travelling light along roads */}
      <g fill="none" strokeLinecap="round">
        {LIGHTS.map((l, i) => (
          <g key={`li${i}`}>
            <path d={l.d} pathLength={1} stroke="#F0D9A8" strokeWidth="9" strokeOpacity=".6" filter={`url(#glow${id})`} className={animate ? 'lc-travel' : undefined}
              style={animate ? ({ '--travel-delay': `${l.delay}s`, animationDuration: `${l.dur}s` } as CSSProperties) : { opacity: 0 }} />
            <path d={l.d} pathLength={1} stroke="#FFF3D6" strokeWidth="2" className={animate ? 'lc-travel' : undefined}
              style={animate ? ({ '--travel-delay': `${l.delay}s`, animationDuration: `${l.dur}s` } as CSSProperties) : { opacity: 0 }} />
          </g>
        ))}
      </g>
      {/* survey nodes */}
      {PLAN.nodes.filter((_, i) => i % 4 === 1).map(([x, y], i) => (
        <g key={`n${i}`}>
          <circle cx={x} cy={y} r="7" fill="#D4AF6B" opacity=".25" filter={`url(#glow${id})`} />
          <circle cx={x} cy={y} r="2.2" fill="#F0D9A8" className={animate ? 'animate-lc-pulse' : undefined} style={animate ? { animationDelay: `${i * 0.7}s` } : undefined} />
        </g>
      ))}
    </svg>
  );
}

/**
 * AerialPlan tilted into perspective with a soft edge fade (like the brand board header).
 * Size the wrapper with className (it fills it); content overflows are clipped by the parent.
 */
export function AerialScene({ className = '', animate = false, calm = false, tilt = 'right' }: { className?: string; animate?: boolean; calm?: boolean; tilt?: 'right' | 'left' | 'flat' }) {
  const transform = tilt === 'flat' ? 'none'
    : `perspective(1600px) rotateX(52deg) rotateZ(${tilt === 'right' ? -24 : 24}deg) scale(1.7)`;
  return (
    <div className={`pointer-events-none ${className}`} aria-hidden="true"
      style={{ WebkitMaskImage: 'radial-gradient(closest-side at 50% 50%, #000 50%, transparent 100%)', maskImage: 'radial-gradient(closest-side at 50% 50%, #000 50%, transparent 100%)' }}>
      <div className="h-full w-full" style={{ transform, transformOrigin: '50% 55%' }}>
        <AerialPlan animate={animate} calm={calm} className="h-full w-full" />
      </div>
    </div>
  );
}

export type BrandVisualKind = 'aerial' | 'grid' | 'contours' | 'parcels';

/**
 * Dark branded panel. Use for section backgrounds, decorative columns and EMPTY IMAGE SLOTS (never as a fake product screen).
 * `mark` shows the LandCore mark in the centre (for empty image slots).
 */
export function BrandPanel({ kind = 'aerial', className = '', children, mark = false, animate = false, rounded = 'rounded-2xl' }: {
  kind?: BrandVisualKind; className?: string; children?: ReactNode; mark?: boolean; animate?: boolean; rounded?: string;
}) {
  return (
    <div className={`on-dark relative isolate overflow-hidden bg-navy-deep text-white ring-1 ring-white/10 ${rounded} ${className}`}>
      {kind === 'aerial' && <AerialScene animate={animate} className="absolute inset-[-10%] -z-10" />}
      {kind === 'grid' && <LandGrid className="absolute inset-0 -z-10" cell={40} />}
      {kind === 'contours' && <><LandGrid className="absolute inset-0 -z-10 opacity-60" cell={40} highlights={false} /><MasterPlanLines className="absolute inset-0 -z-10 h-full w-full" animate={animate} /></>}
      {kind === 'parcels' && <><LandGrid className="absolute inset-0 -z-10 opacity-50" cell={40} highlights={false} /><ParcelModules animate={animate} className="absolute left-1/2 top-1/2 -z-10 w-[92%] max-w-[560px] -translate-x-1/2 -translate-y-1/2" /></>}
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-t from-navy-950/70 via-transparent to-transparent" aria-hidden="true" />
      {mark && <div className="absolute inset-0 flex items-center justify-center" aria-hidden="true"><span className="rounded-2xl bg-navy-950/60 p-4 ring-1 ring-white/10 backdrop-blur-sm"><LogoMark className="h-10 w-auto" /></span></div>}
      {children}
    </div>
  );
}
