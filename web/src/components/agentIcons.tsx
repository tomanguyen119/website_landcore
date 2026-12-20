import { BadgeDollarSign, BookOpenCheck, Building2, Calculator, Crown, FileSignature, Headset, KeyRound, Landmark, LayoutGrid, Scale, ShoppingCart, TrendingUp, UsersRound, type LucideIcon } from 'lucide-react';
import type { AgentIcon } from '../content/vi/agents';

/** One icon per AI agent (menu, AI pages). Lives outside pages/Agents.tsx so the header does not pull that page in. */
export const agentIcons: Record<AgentIcon, LucideIcon> = {
  executive: Crown, investment: Landmark, legal: Scale, project: Building2, property: LayoutGrid, crm: UsersRound,
  sales: TrendingUp, contract: FileSignature, collection: BadgeDollarSign, cfo: Calculator, accounting: BookOpenCheck, service: Headset,
  procurement: ShoppingCart, handover: KeyRound,
};
