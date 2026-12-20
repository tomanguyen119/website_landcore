import { agentKeys, type AgentCode } from '../i18n/routes';
import type { AgentCard, AgentsContent } from './vi/agents';

/**
 * The 14 agent codes exactly as defined in LandBase (src/Platform/LandBase.Platform.AI/Agents.cs, AgentCatalog.All, ADR-099):
 * the 12 role agents plus PROCUREMENT and HANDOVER (kept from ADR-037). Same list as routes.ts agentKeys.
 */
export const realAgentCodes = ['EXECUTIVE', 'INVESTMENT', 'LEGAL', 'PROJECT', 'PROPERTY', 'CRM', 'SALES', 'CONTRACT', 'COLLECTION', 'CFO', 'ACCOUNTING', 'CUSTOMER_SERVICE', 'PROCUREMENT', 'HANDOVER'] as const;
export type RealAgentCode = (typeof realAgentCodes)[number];

/** Route keys that differ from the system code (routes.ts was written before the codes were checked against the source). */
const alias: Record<string, RealAgentCode> = { PRODUCT: 'PROPERTY', CUSTOMER: 'CRM' };
/** System code of a route key (identity once routes.ts uses the real codes). */
export const realCode = (k: string): RealAgentCode => alias[k] ?? (k as RealAgentCode);
/** Route key (page id `agent:<key>`) of a system code, whichever spelling routes.ts uses. */
export const routeKeyOf = (code: RealAgentCode): AgentCode =>
  (agentKeys as readonly string[]).includes(code) ? (code as AgentCode) : agentKeys.find(k => realCode(k) === code)!;

/**
 * Looks up an agent card by its route key or system code. Kept out of content/vi/agents.ts so that importing it does not pull the
 * Vietnamese agent texts into the main bundle. Outside the AI pages only code, icon and name are loaded (content/split.ts).
 */
export const agentCard = (c: { agents: Pick<AgentsContent, 'groups'> }, code: AgentCode | RealAgentCode): AgentCard => {
  const real = realCode(code);
  return c.agents.groups.flatMap(g => g.agents).find(a => a.code === real)!;
};
