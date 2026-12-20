import type { Attribution } from './attribution';

/**
 * Body of POST /api/leads (api/src/LandcoreWeb.Api/Leads/LeadModels.cs). Option codes are validated server-side against LeadRules
 * (same lists as the form options in content/{vi,en}/ui.ts → ui.form.options).
 */
export type LeadType = 'CONTACT' | 'DEMO' | 'QUOTE' | 'CALLBACK' | 'RESOURCE';
export interface LeadPayload extends Attribution {
  type: LeadType;
  fullName: string; companyName?: string; jobTitle?: string; phone?: string; email?: string;
  industry?: string; companySize?: string; projectCount?: string; modules?: string[]; deploymentMode?: string;
  requirements?: string; preferredDate?: string; resource?: string;
  consent: boolean; consentVersion: string; locale: 'vi' | 'en'; sourcePage: string;
  website: string; // honeypot – must stay empty
  elapsedMs: number; // time spent on the form (anti-bot)
  package?: string; leadSource: 'WEBSITE' | 'PRICING_PAGE';
}
export type LeadResult = { ok: true; code: string } | { ok: false; kind: 'validation' | 'rateLimited' | 'server' | 'network'; fields?: Record<string, string> };

const base = (import.meta.env.VITE_API_BASE as string | undefined)?.replace(/\/$/, '') ?? '';

export async function submitLead(p: LeadPayload): Promise<LeadResult> {
  let res: Response;
  try {
    res = await fetch(`${base}/api/leads`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'landcore-web' }, body: JSON.stringify(p) });
  } catch { return { ok: false, kind: 'network' }; }
  if (res.status === 429) return { ok: false, kind: 'rateLimited' };
  let body: { success?: boolean; data?: { code: string }; errors?: Record<string, string> } = {};
  try { body = await res.json(); } catch { /* ignore */ }
  if (res.ok && body.success && body.data?.code) return { ok: true, code: body.data.code };
  if (res.status === 400) return { ok: false, kind: 'validation', fields: body.errors };
  return { ok: false, kind: 'server' };
}
