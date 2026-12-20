#!/usr/bin/env node
/**
 * LandBase demo-data seed for the LandCore website screenshots. Everything goes through the REAL LandBase API (business rules, four-eyes
 * approvals, workflows) – no SQL inserts. Fictional data only: names, phones (09xx xxx 0xx), e-mails (@example.com), tax codes, projects.
 *
 *   LB_API=http://localhost:5132 LB_TENANT=DEMO \
 *   LB_ADMIN_PASSWORD=... LB_ADMIN2_PASSWORD=... LB_USER_INITIAL_PASSWORD=... LB_USER_PASSWORD=... \
 *   node scripts/demo-data/seed-landbase-demo.mjs [phase ...]
 *
 * Phases (run in order; each is re-runnable – it looks up what already exists or remembers ids in LB_STATE, default <tmp>/landbase-demo-seed-state.json):
 *   org       legal entities, roles, 19 demo staff, role assignments approved by admin2, org chart, workflow definitions (all document types)
 *   rules     business rules required by the guides (VAT, rounding, maintenance fund, hold/quotation/deposit policies, consent, SLA …), approved by a 2nd person
 *   projects  6 fictional projects, subdivisions/blocks, property types, 300+ units, land parcels, legal documents, sales gates
 *   pricing   payment plan templates, price lists, sales policies, promotions
 *   crm       campaigns, 90+ leads, 70+ customers, activities
 *   sales     holds, quotations, deposits, contracts, receipts confirmed by a 2nd user, reminders, penalties
 *   agency    agency partners, distribution contracts, commission policies/statements
 *   ops       handover plans, tickets, milestones, procurement, budgets, assets, accounting, investment cases, targets, dashboards
 * Afterwards scripts/demo-data/backdate-landbase-demo.sql spreads creation timestamps over the last 9 months (demo charts only).
 */
import { log, realTime } from './lib.mjs';

const ALL = ['org', 'rules', 'projects', 'pricing', 'crm', 'agency', 'sales', 'ops', 'dashboards'];
const files = { org: './phase-00-org.mjs', rules: './phase-01-rules.mjs', projects: './phase-02-projects.mjs', pricing: './phase-03-pricing.mjs',
  crm: './phase-04-crm.mjs', sales: './phase-05-sales.mjs', agency: './phase-06-agency.mjs', ops: './phase-07-ops.mjs', dashboards: './phase-08-dashboards.mjs',
  realism: './phase-10-realism.mjs' };   // phase 10 runs on demand (see that file), not in ALL
const phases = process.argv.slice(2).length ? process.argv.slice(2) : ALL;
try {
  for (const p of phases) {
    log(`\n=== phase ${p}`);
    const m = await import(files[p]);
    await m.run();
  }
} finally {
  await realTime();   // always hand the API back its real clock
}
log('\nDone.');
