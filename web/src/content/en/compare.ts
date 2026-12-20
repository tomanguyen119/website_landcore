// "LandCore vs spreadsheets (Excel / Google Sheets) / disconnected tools" page (English). Same facts as content/vi/compare.ts.
import type { CompareContent } from '../vi/compare';

export const compare: CompareContent = {
  metaTitle: 'Managing real estate in Excel or software? LandCore vs spreadsheets | LandCore',
  metaDescription: 'How far can spreadsheets take a real estate business for inventory, holds, contracts and receivables? An honest comparison of spreadsheets and LandCore, the signs it is time to switch, and a migration path.',
  eyebrow: 'Compare',
  title: 'LandCore vs spreadsheets: when should a real estate business switch?',
  lead: 'Excel and Google Sheets are flexible, familiar and good enough at the start. As projects, agencies and units grow, inventory, holds, contracts and receivables spread across many files start to drift apart and create risk. This page compares both approaches honestly.',

  tableTitle: 'Spreadsheets / disconnected tools vs LandCore, task by task',
  colTopic: 'Topic',
  colSheets: 'Spreadsheets / disconnected tools',
  colLandcore: 'LandCore',
  rows: [
    { topic: 'Source of data', sheets: 'One file per team: inventory, customers, contracts, collections, commissions. Figures are copied across and drift apart.', landcore: 'One shared database from land bank, projects and units to transactions, contracts, collections and accounting; modules share the same master data.' },
    { topic: 'Inventory & unit status', sheets: 'Colour-coded sheets sent around in many versions; two salespeople can offer the same unit.', landcore: 'Inventory grid by project, sub-zone and tower, with unit status driven by real transactions; bulk unit import with a preview and confirm step.' },
    { topic: 'Holds & unit conflicts', sheets: 'Holds tracked by hand, expiry remembered by people; overlapping agency holds are hard to spot.', landcore: 'Holds are serialised by the system so a unit has only one active hold; limits, extensions, automatic expiry; per-agency hold quotas.' },
    { topic: 'Legal & sales readiness', sheets: 'Legal documents in a separate file; nothing stops a deposit when the legal file is incomplete.', landcore: 'A sales gate per sub-zone (Closed → Hold → Deposit → Contract) with required documents; transactions and contracts are blocked until the gate allows them.' },
    { topic: 'Price lists & policies', sheets: 'Prices, discounts and promotions live in different files; hard to tell which version a quote used.', landcore: 'Versioned, approved price lists; quotes computed from price list + policy + promotion + VAT + payment schedule; discounts beyond authority go through approval.' },
    { topic: 'Contracts', sheets: 'Drafted from Word templates and edited by hand for each buyer; hard to control which version is in use.', landcore: 'Versioned contract templates, .docx contracts generated from transaction data, appendices, configurable signing authority.' },
    { topic: 'Collections & receivables', sheets: 'Instalment schedules calculated by hand; ageing and late penalties compiled at month end.', landcore: 'Schedules generated from the payment plan; receipts, instalment receivables, ageing, payment reminders and late penalties from configured rules.' },
    { topic: 'Agencies & commissions', sheets: 'Commission statements built by hand per agency, error-prone when deals are cancelled or units swapped.', landcore: 'Configurable commission policies (%, fixed, tiered, target bonus), recalculated on cancellation or unit swap, statements per period, confirmed by agencies on their portal.' },
    { topic: 'Approvals & control', sheets: 'Approvals by chat message or wet signature; no record of who approved and against which threshold.', landcore: 'Configurable multi-step approvals, delegation, four-eyes rule (maker ≠ checker), append-only audit log.' },
    { topic: 'Access & security', sheets: 'Whoever has the file sees everything, including customers’ personal data.', landcore: 'Role-based permissions, legal-entity data isolation at database level, encrypted personal data, two-factor authentication.' },
    { topic: 'Executive reporting', sheets: 'Compiled by hand from many files, days late and dependent on whoever builds the report.', landcore: 'KPI dashboard, dynamic dashboards, Report Studio with audited Excel/CSV export; figures follow the viewer’s permissions.' },
  ],

  hiddenTitle: 'The hidden cost of running on spreadsheets',
  hidden: [
    { title: 'Double-selling units', text: 'When unit status is not updated instantly, two deals can hit the same unit; cleaning up costs time and reputation.' },
    { title: 'Deposits before legal readiness', text: 'Without an automatic block, opening sales too early depends entirely on each person’s care.' },
    { title: 'Receivables that do not reconcile', text: 'Schedules, receipts and accounting sit in different files, so each team reports a different balance.' },
    { title: 'Commission disputes', text: 'Hand-made statements are hard to explain after cancellations, unit swaps or mid-period policy changes.' },
    { title: 'Personal data exposure', text: 'Customer files travel by email and chat; nobody knows who holds a copy.' },
    { title: 'Late reporting', text: 'Executives get figures after days of compiling, while decisions are needed during the sales launch.' },
  ],

  signsTitle: 'Signs it is time to move off spreadsheets',
  signs: [
    'Two or three projects, or several sub-zones on sale at the same time.',
    'Working with several agencies that need inventory allocation and hold quotas.',
    'A unit has already been double-booked or shown with the wrong status.',
    'Instalment receivables are reconciled by hand between sales and accounting.',
    'Several legal entities must keep data apart yet report together.',
    'Executives need same-day sales and collection figures.',
  ],
  stillFineTitle: 'When spreadsheets are still enough',
  stillFine: [
    'One small project, few units, one sales team and no agencies.',
    'Early feasibility work, before sales open and before any contract.',
    'One-off analyses that need no version control or permissions.',
  ],

  migrationTitle: 'Moving from spreadsheets to LandCore',
  migration: [
    { title: 'Discovery', text: 'Review the files in use and today’s sales, approval and collection processes.' },
    { title: 'Configuration', text: 'Set up legal entities, projects, sub-zones, roles, approval flows and business rules.' },
    { title: 'Data migration', text: 'Bulk-import units from a file with preview and confirm; move customers and live deals within the agreed scope.' },
    { title: 'Parallel run', text: 'Run one project or sub-zone first and reconcile the figures with the old spreadsheets.' },
    { title: 'Roll-out', text: 'Bring the remaining projects, modules and agencies on board once the team is comfortable.' },
  ],

  limitsTitle: 'Stated plainly, so you can decide well',
  limits: [
    'Bulk import is available for the unit catalogue; other data migration is delivered as an implementation work item within the agreed scope.',
    'Contracts are generated as .docx; LandCore does not yet offer digital / electronic signatures.',
    'Customers cannot yet place holds, deposits or online payments on the customer portal.',
    'Software does not replace process: results depend on agreeing business rules before implementation.',
  ],

  faqTitle: 'Frequently asked questions',
  faq: [
    { q: 'Can we keep using Excel alongside LandCore?', a: 'Yes. Report Studio and dashboards export to Excel/CSV for further analysis, and every export is audited. The difference is that the source data lives in one place.' },
    { q: 'Can our current inventory sheets be brought in?', a: 'The unit catalogue has bulk import from a file with a preview and confirm step. Customers and live deals are migrated within the scope agreed in the implementation project.' },
    { q: 'How long does the switch take?', a: 'It depends on the number of projects, the modules chosen and how clean today’s data is. A concrete timeline is agreed after discovery.' },
    { q: 'Does a small company need LandCore?', a: 'With a single small project and no agencies, spreadsheets may still be enough. LandCore fits once projects, agencies and deals grow and you need control, permissions and real-time reporting.' },
  ],

  galleryTitle: 'What spreadsheets struggle with – on the real LandCore system',
  galleryLead: 'Screenshots from LandCore with demo data: inventory, holds, sales gate, receivables, approvals and the executive dashboard.',
  ctaTitle: 'See your own process run on LandCore',
  ctaText: 'Book a demo on sample data: from inventory, holds and contracts to collections and executive reporting.',
};
