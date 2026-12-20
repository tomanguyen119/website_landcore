import {
  BarChart3, Boxes, Briefcase, Building, Building2, Calculator, Cpu, Factory, FileSignature, FileStack, FolderKanban, Handshake, Home,
  KeyRound, Landmark, Layers, LayoutGrid, LineChart, Map as MapIcon, Megaphone, Network, PieChart, ScrollText, ShieldCheck, ShoppingBag, Store, Tags, Users, Wallet,
  type LucideIcon,
} from 'lucide-react';
import type { FeatureKey, IndustryKey, SolutionKey } from '../i18n/routes';

/**
 * Icon set of the website. Outline icons at stroke 1.6 (brand board "Iconography – platform pillars" style:
 * thin, geometric, navy on light / gold on navy). Colour comes from the parent (currentColor).
 */
export const featureIcons: Record<FeatureKey, LucideIcon> = {
  projects: FolderKanban, inventory: LayoutGrid, planning: MapIcon, legal: ShieldCheck, pricing: Tags, crm: Users, sales: ShoppingBag,
  brokers: Handshake, marketing: Megaphone, contracts: FileSignature, finance: Wallet, accounting: Calculator, investment: LineChart,
  handover: KeyRound, documents: FileStack, analytics: BarChart3, operations: Boxes, portals: Store, administration: ScrollText,
};

export const solutionIcons: Record<SolutionKey, LucideIcon> = {
  developers: Building2, investment: PieChart, agencies: Store, brokerage: Handshake, 'property-management': Home, enterprise: Landmark,
};

export const industryIcons: Record<IndustryKey, LucideIcon> = {
  developers: Building2, 'investment-companies': PieChart, agencies: Store, brokerages: Briefcase, 'property-management': Home,
  industrial: Factory, commercial: Building, residential: Home,
};

/** The four platform pillars of the brand board. */
export type Pillar = 'land' | 'ai' | 'enterprise' | 'development';
export const pillarIcons: Record<Pillar, LucideIcon> = { land: Layers, ai: Cpu, enterprise: Network, development: Building2 };

const sw = 1.6;
export function FeatureIcon({ k, className = 'h-5 w-5' }: { k: FeatureKey; className?: string }) {
  const I = featureIcons[k] ?? LayoutGrid;
  return <I className={className} strokeWidth={sw} aria-hidden="true" />;
}
export function SolutionIcon({ k, className = 'h-6 w-6' }: { k: SolutionKey; className?: string }) {
  const I = solutionIcons[k] ?? Building2;
  return <I className={className} strokeWidth={sw} aria-hidden="true" />;
}
export function IndustryIcon({ k, className = 'h-6 w-6' }: { k: IndustryKey; className?: string }) {
  const I = industryIcons[k] ?? Building2;
  return <I className={className} strokeWidth={sw} aria-hidden="true" />;
}
export function PillarIcon({ k, className = 'h-6 w-6' }: { k: Pillar; className?: string }) {
  const I = pillarIcons[k];
  return <I className={className} strokeWidth={sw} aria-hidden="true" />;
}
