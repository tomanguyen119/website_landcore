import type { ArticleKey, FeatureKey, IndustryKey, SolutionKey } from '../i18n/routes';
import type { ShotId } from './shots';

/** Implementation status, from LANDCORE_FEATURE_INVENTORY.md. Never mark something "live" that the ERP does not do. */
export type FeatureStatus = 'live' | 'partial' | 'roadmap';

export interface FeatureGroup { title: string; status?: FeatureStatus; items: (string | { text: string; status: FeatureStatus })[] }
export interface Benefit { title: string; text: string }
export interface ShotRef { id: ShotId }

/** A product module (Tính năng) as used by one solution / industry: name + how it applies there. */
export interface ModuleUse { key: FeatureKey; name: string; text: string; status?: FeatureStatus }
/** One step of an end-to-end business process. */
export interface ProcessStep { title: string; text: string; modules?: FeatureKey[] }
/** An honest scope line: what applies, what is partial, what LandCore does not do today. */
export interface ScopeItem { text: string; status: FeatureStatus | 'out' }

export interface SolutionContent {
  key: SolutionKey;
  product: string; // e.g. "LandCore for Developers"
  name: string;
  short: string; // card / menu description
  shot: ShotId; // hero screenshot (summary field)
  gallery: ShotId[]; // 3–4 more real screenshots
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  heroTitle: string;
  heroLead: string;
  highlights: string[]; // 3 short proof points in the hero
  audience: string[]; // roles that use it
  problems: Benefit[]; // 1. business problems
  processLead: string;
  process: ProcessStep[]; // 2. end-to-end business process
  answers: { title: string; text: string; modules: FeatureKey[] }[]; // 3. how LandCore solves it
  modules: ModuleUse[]; // 4. applicable modules
  benefits: Benefit[]; // 6.
  scope: ScopeItem[]; // honest fit / limits
  cta: { title: string; text: string }; // 7. consultation CTA
  faq: { q: string; a: string }[];
  related: SolutionKey[];
  industries: IndustryKey[];
}

// ---- Features (owner: A2) – 19 product modules, see LANDCORE-FEATURE-INVENTORY.md ----
/** Brand pillars: Land & Planning, AI & Intelligence, Enterprise Platform, Development & Assets. */
export type FeaturePillar = 'land' | 'ai' | 'enterprise' | 'development';
export interface FeatureFaq { q: string; a: string }

export interface FeatureContent {
  key: FeatureKey;
  product: string; // e.g. "LandCore CRM"
  name: string;
  short: string; // card description
  pillar: FeaturePillar;
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  heroTitle: string;
  heroLead: string;
  highlights: string[]; // 3 short proof points in the hero
  overview: string[]; // 1–2 paragraphs ("Overview" section)
  groups: FeatureGroup[]; // capability groups, per-group and per-item status
  useCases: Benefit[];
  value: Benefit[];
  flowTitle: string;
  flow: string[];
  shots: ShotId[]; // first = hero, the rest = gallery
  notes: string[]; // honest scope notes (what it does not do / depends on)
  related: FeatureKey[];
  faq: FeatureFaq[];
}

/** Texts of the features index page and the labels of a feature page. */
export interface FeaturesIndexContent {
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  title: string;
  lead: string;
  pillars: Record<FeaturePillar, { name: string; text: string }>;
  pillarOrder: FeaturePillar[];
  aiCard: { title: string; text: string; cta: string };
  labels: {
    onThisPage: string; overview: string; capabilities: string; useCases: string; screens: string; value: string; faq: string;
    screensNote: string; flow: string; scope: string; related: string; pillar: string; ctaTitle: string; ctaText: string;
    ctaContact: string; ctaDemo: string; viewAll: string; modules: string;
  };
}

export interface IndustryContent {
  key: IndustryKey;
  name: string;
  short: string;
  shot: ShotId;
  /** Summary for menus / cards: key modules (Tính năng). Same keys, same order as moduleUses. */
  modules: FeatureKey[];
  metaTitle: string;
  metaDescription: string;
  heroTitle: string;
  heroLead: string;
  context: string[]; // đặc thù ngành
  challenges: Benefit[];
  /** answers[i] = how LandCore handles challenges[i] (same order, same length). */
  answers: string[];
  process: { title: string; text: string }[];
  moduleUses: ModuleUse[];
  benefits: Benefit[];
  /** Questions management can answer from LandCore data – no customer claims. */
  questions: string[];
  /** Real screenshots (3) shown in the gallery, other than the hero shot. */
  gallery: ShotId[];
  scope: ScopeItem[];
  solution: SolutionKey; // the matching solution page
  faq: { q: string; a: string }[];
}

export type { ArticleBlock, ArticleFaq } from './articles';
export interface ArticleContent {
  key: ArticleKey;
  title: string;
  description: string;
  category: string;
  author: string;
  published: string; // ISO date
  updated?: string;
  readingMinutes: number;
  cover: ShotId;
  related: ArticleKey[];
  modules: SolutionKey[];
}
