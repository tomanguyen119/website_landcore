// Package keys and types, kept out of the per-language content chunks so pages can import them cheaply.
// No prices anywhere: LandCore is quoted per scope (pricing page, PHẦN pricing of the brief).
export type PackageKey = 'starter' | 'business' | 'professional' | 'enterprise' | 'onpremise';
export const packageKeys: PackageKey[] = ['starter', 'business', 'professional', 'enterprise', 'onpremise'];
/** Code stored by the lead API (LeadRules.Packages). */
export const packageCode: Record<PackageKey, string> = { starter: 'STARTER', business: 'BUSINESS', professional: 'PROFESSIONAL', enterprise: 'ENTERPRISE', onpremise: 'ON_PREMISE' };
export const packageFromParam = (v: string | null): PackageKey | undefined => {
  const k = (v || '').toLowerCase().replace(/[_-]/g, '');
  return packageKeys.find(p => p === k);
};
/** 'live' = in the product; 'partial' = partly available; 'service' = delivered as a project service, quoted separately. */
export type ScopeNote = 'live' | 'partial' | 'service';
export interface PackageItem { text: string; note?: ScopeNote }
export interface PackageContent { name: string; tagline: string; audience: string; includesPrev?: string; items: PackageItem[]; cta: string; recommended?: boolean }
/** Feature comparison cell: included, available as an option, not part of the package. */
export type Cell = 'yes' | 'option' | 'no';
