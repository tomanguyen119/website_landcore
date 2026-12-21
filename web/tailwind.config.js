/**
 * LandCore design tokens (brand board docs/brand/landcore-brand-identity-board.png, LANDCORE-DESIGN-SYSTEM.md).
 * Brand colours: Deep Navy #0B1F3B · Refined Gold #D4AF6B · Tech Teal #5EC8E5 · Cool Gray #E5EAF1 · Off White #F8FAFC.
 * `brand` / `accent` / `canvas` are kept as aliases (navy / gold / off-white) so pages written against the ConBase fork keep working.
 * @type {import('tailwindcss').Config}
 */
const navy = { DEFAULT: '#0B1F3B', 50: '#F1F4F9', 100: '#E1E8F2', 200: '#C3CFE2', 300: '#96AACB', 400: '#6683B0', 500: '#3A5F93', 600: '#26497A', 700: '#1A3660', 800: '#12294A', 900: '#0B1F3B', 950: '#06122A' };
const gold = { DEFAULT: '#D4AF6B', 50: '#FBF7EE', 100: '#F5ECD8', 200: '#EBD7AE', 300: '#E0C28A', 400: '#D4AF6B', 500: '#C29A52', 600: '#A67F3D', 700: '#7F5F2B', 800: '#654B24', 900: '#4A371B' };
const teal = { DEFAULT: '#5EC8E5', 50: '#EEFAFD', 100: '#D5F2FA', 200: '#ABE4F4', 300: '#84D7EE', 400: '#5EC8E5', 500: '#32AFD0', 600: '#1E8DAE', 700: '#176F89', 800: '#155A6E', 900: '#124A5B' };

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy, gold, teal,
        cloud: { DEFAULT: '#E5EAF1', 50: '#F4F6FA', 100: '#EDF1F6', 200: '#E5EAF1', 300: '#D3DAE5', 400: '#B9C3D2' },
        offwhite: '#F8FAFC',
        line: { DEFAULT: '#DCE3EC', strong: '#C8D2DF', dark: 'rgba(255,255,255,0.12)' },
        ink: { DEFAULT: '#0F1E33', muted: '#44546B', soft: '#5F6E84' },
        // Aliases for the fork's pages (do not use in new code).
        brand: { ...navy, DEFAULT: navy[900] },
        accent: { ...gold, DEFAULT: gold[400] },
        canvas: '#F8FAFC',
        success: { 50: '#ECFDF5', 600: '#059669', 700: '#047857', 800: '#065F46' },
        caution: { 50: '#FFF8EB', 600: '#B7791F', 800: '#7A4E0E' },
      },
      fontFamily: {
        sans: ['"Inter Variable"', 'Inter', 'system-ui', '-apple-system', '"Segoe UI"', 'Roboto', 'sans-serif'],
        // Sora; on Vietnamese pages the variable switches to Lexend (Sora has no Vietnamese glyphs) – see index.css.
        display: ['var(--font-display)'],
        sora: ['"Sora Variable"', 'Sora', '"Sora Fallback"', '"Inter Variable"', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        // Type scale (display sizes; body uses Tailwind defaults). [size, { lineHeight, letterSpacing }]
        'display-xl': ['clamp(2.5rem, 1.7rem + 3vw, 4.125rem)', { lineHeight: '1.04', letterSpacing: '-0.035em' }],
        'display-lg': ['clamp(2.125rem, 1.5rem + 2.4vw, 3.5rem)', { lineHeight: '1.08', letterSpacing: '-0.03em' }],
        'display-md': ['clamp(1.75rem, 1.35rem + 1.5vw, 2.625rem)', { lineHeight: '1.14', letterSpacing: '-0.025em' }],
        'display-sm': ['clamp(1.375rem, 1.2rem + 0.6vw, 1.75rem)', { lineHeight: '1.22', letterSpacing: '-0.02em' }],
        overline: ['0.75rem', { lineHeight: '1rem', letterSpacing: '0.18em' }],
      },
      maxWidth: { site: '1280px', prose: '68ch' },
      borderRadius: { xs: '3px' },
      boxShadow: {
        card: '0 1px 2px rgba(11,31,59,.05), 0 10px 30px -18px rgba(11,31,59,.28)',
        lift: '0 2px 4px rgba(11,31,59,.06), 0 24px 48px -24px rgba(11,31,59,.35)',
        shot: '0 30px 80px -30px rgba(6,18,42,.55), 0 0 0 1px rgba(11,31,59,.06)',
        gold: '0 10px 30px -12px rgba(212,175,107,.65)',
        'inner-line': 'inset 0 0 0 1px rgba(255,255,255,.08)',
      },
      backgroundImage: {
        'gold-sheen': 'linear-gradient(135deg, #E6C88F 0%, #D4AF6B 45%, #B8904A 100%)',
        'navy-deep': 'radial-gradient(120% 80% at 80% 0%, #17345E 0%, #0B1F3B 55%, #06122A 100%)',
      },
      keyframes: {
        'lc-float': { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-8px)' } },
        'lc-draw': { from: { strokeDashoffset: '1' }, to: { strokeDashoffset: '0' } },
        'lc-pulse': { '0%,100%': { opacity: '.35' }, '50%': { opacity: '1' } },
        'lc-fade-in': { from: { opacity: '0' }, to: { opacity: '1' } },
      },
      animation: {
        'lc-float': 'lc-float 9s ease-in-out infinite',
        'lc-float-slow': 'lc-float 12s ease-in-out infinite',
        'lc-pulse': 'lc-pulse 4s ease-in-out infinite',
        'lc-fade-in': 'lc-fade-in .18s ease-out',
      },
      transitionTimingFunction: { brand: 'cubic-bezier(.2,.7,.2,1)' },
    },
  },
  plugins: [],
};
