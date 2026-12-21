# LandCore – Product Catalog content (English)

Page-by-page copy of **LandCore-Product-Catalog-EN.pdf** (24 pages, A4 portrait). Generated from `catalog/pages.mjs` and `catalog/content.en.json` by `node catalog/scripts/content-md.mjs` – to change wording, edit `content.en.json` and rebuild (see `catalog/README.md`).

Conventions: every UI image is a **real product screenshot with demo data** (people, companies, projects and amounts are fictitious; the product UI is Vietnamese, which the captions state). Diagrams and infographics are labelled "Illustrative diagram – not a product screenshot". Feature status: **Available** / **Partial** / **Roadmap**.

## Page 01 – The Real Estate Operating System

*id `cover` · Layout: cover · Theme: navy*

**Product screenshots used:**

- main: `dashboard/landcore-executive-dashboard` (content) – “Real product screen with demo data”
- phone: `landcore-mobile-home` (full)

**Copy:**

- *kicker:* Product Catalog
- *title:* The Real Estate Operating System
- *tagline:* Plan. Develop. Operate. With AI.
- *positioning:* One intelligent platform to plan, develop and operate your real estate business.
- *positioningEn:* AI-First Enterprise Platform for Real Estate Developers and Property Businesses
- *pills:*
  - Land & Projects
  - Sales & Contracts
  - Finance & Operations
  - Governed AI

## Page 02 – Introduction

*id `intro` · Layout: intro · Theme: light*

**Product screenshots used:**

- main: `reports/landcore-report-studio-pie` (content)
- phone: `landcore-mobile-dash-sales` (full)

**Copy:**

- *section:* Introduction
- *eyebrow:* What is LandCore?
- *title:* One platform for the entire real estate value chain
- *lead:* LandCore is a Real Estate Operating System. It lets developers and property businesses run land, projects, inventory, sales, contracts, collections, accounting and customer care on a single data model – with AI that supports decisions at every level of management.
- *quote:* From land parcel to journal entry – every step on record, under control and traceable.
- *facts:*
  - 19 — business feature areas on one data model
  - 26 — document types sharing one approval engine
  - 22 — executive KPIs defined in a metric dictionary
  - 14 — role-based AI agents – read, suggest and draft only
- *factsNote:* These figures describe the product's scope, counted from its source code and design documents – they are not customer statistics.
- *audienceTitle:* Built for
- *audience:*
  - Real estate developers — Control each project from legal readiness and launch to collections and handover.
  - Multi-entity groups — One platform for many companies, with data isolated by legal entity.
  - Project development companies — Project structure, inventory and pricing policy on the same data.
  - Exchanges & agencies — Allocated inventory, capped holds and transparent commissions.
  - Brokerage firms — Leads, follow-ups, transactions and policy-based commissions.
  - Investment & property managers — Investment cases, budgets, handover and customer care.

## Page 03 – Contents

*id `toc` · Layout: toc · Theme: navy*

**Product screenshots used:**

- No screenshot – designed page / illustrative diagram.

**Copy:**

- *section:* Contents
- *eyebrow:* Contents
- *title:* Inside this catalog
- *groups:*
  - Overview — intro — challenges — valuechain — modules
  - Platform capabilities — executive — land — inventory — legal — sales — crm — contracts — control — finance — investment — handover — analytics
  - Intelligence & technology — ai — mobile — architecture
  - Working with LandCore — deployment — why — contact
- *note:* Every product screen in this catalog was captured directly from the LandCore system using demo data (all people, companies and amounts are fictitious). The product UI shown is Vietnamese. Diagrams and infographics are labelled as illustrations.
- *legendTitle:* How to read this catalog
- *legend:* live: The capability exists in the product and runs end to end.; partial: Available with limits – the limits are stated right next to it.; roadmap: Not in the product yet; planned, not a commitment.; shot: Browser and phone frames contain real product screens with demo data.; illus: Diagrams and infographics are illustrations, not product screens.

## Page 04 – Challenges

*id `challenges` · Layout: challenges · Theme: light*

**Product screenshots used:**

- No screenshot – designed page / illustrative diagram.

**Copy:**

- *section:* Challenges
- *eyebrow:* Operational challenges
- *title:* Six bottlenecks that slow real estate businesses down
- *lead:* The more projects, legal entities and sales channels you run, the harder it is to stay in control with spreadsheets and disconnected tools.
- *problemLabel:* Bottleneck
- *answerLabel:* How LandCore helps
- *items:*
  - Fragmented data — Land, inventory, customers and receivables are scattered across files and tools. — One data model for every module – units, transactions, contracts, receipts and journal entries are linked.
  - Out-of-sync inventory — Sales, agencies and accounting work from three versions; units risk being sold twice. — Unit status changes through a single write path, and holds are serialised per unit.
  - Hard-to-track legal status — Project documents and launch conditions are tracked by hand. — A sales gate per zone: no holds, deposits or contracts until the approved document set is complete.
  - Opaque pricing & commissions — Price lists, discounts, promotions and commissions are calculated by hand. — Versioned price lists, approved policies and formulas; commissions recalculated from policy.
  - Contracts & collections drift — Contract values drift from quotations; schedules, reminders and late interest eat hours. — Contracts copy values from the accepted quotation and are consistency-checked; receivables per installment.
  - Slow reporting, weak control — Figures arrive at month end; one person prepares and approves. — Live dashboards; preparer and approver are always different people; append-only audit trail.

## Page 05 – Value chain

*id `valuechain` · Layout: valuechain · Theme: navy*

**Product screenshots used:**

- small: `land-inventory/landcore-land-parcels` (zoom [0, 0, 0.62, 0.46]) – “Plan – land parcel register and investment cases”
- small: `land-inventory/landcore-inventory-grid` (zoom [0, 0.38, 0.62, 0.84]) – “Develop – inventory by floor, coloured by status”
- small: `dashboard/landcore-dashboard-collection` (zoom [0, 0, 0.62, 0.46]) – “Operate – installment collections and receivables”

**Copy:**

- *section:* Value chain
- *eyebrow:* One platform · One data foundation · Complete business visibility
- *title:* From land parcel to journal entry, on one flow of data
- *lead:* LandCore follows the life cycle of a real estate project. Data is entered once at the start and flows on to every department – no re-keying, no manual reconciliation.
- *phases:*
  - Plan — Land & feasibility
  - Develop — Product & sales
  - Operate — Finance & after-sales
- *steps:*
  - Land & investment — Parcel register, investment cases, NPV / IRR
  - Legal & structure — Documents, sales gate, zones, inventory
  - Pricing & policy — Price lists, promotions, payment plans
  - Customers & sales — Leads, holds, quotations, deposits, agencies
  - Contracts — Drafted from deals, reviewed, approved, signed
  - Collections & accounting — Receipts, receivables, cash, journals
  - Handover & care — Handover checks, defects, service tickets
- *foundationTitle:* One shared foundation for every step
- *foundation:*
  - One database
  - One permission system
  - One approval engine
  - One audit trail
  - AI within user permissions

## Page 06 – Platform

*id `modules` · Layout: modules · Theme: light*

**Product screenshots used:**

- main: `dashboard/landcore-home` (zoom [0, 0, 1, 0.5]) – “Executive home”
- app menu: `dashboard/landcore-home` (full) – “One application, a 12-group menu filtered by user permissions”

**Copy:**

- *section:* Platform
- *eyebrow:* Four pillars · 19 feature areas
- *title:* One platform, four business pillars
- *lead:* Each pillar is a group of modules. All of them share one data model, one permission system, one approval engine and one audit trail – and you switch modules on as you need them.
- *pillars:*
  - Land — Land & planning — The data foundation of every deal — Land bank & inventory — Project structure & planning — Legal & sales gate — Investment analysis
  - Development — Development & sales — From project to customer — Project management — Pricing & policies — CRM — Sales — Brokers & commissions — Marketing — Contracts — Handover & customer care
  - Enterprise — Finance & operations — Every payment confirmed by a second person — Collections & payments — Accounting — Procurement, budget, assets — Documents & approvals — Customer, agency & vendor portals — Admin & security
  - AI — Operating intelligence — Unified data turned into decisions — Dashboards & Report Studio — AI assistant & 14 AI agents

## Page 07 – Executive view

*id `executive` · Layout: feature · Theme: navy*

**Product screenshots used:**

- main: `dashboard/landcore-executive-dashboard` (content) – “Executive dashboard – figures from confirmed contracts and receipts”
- phone: `landcore-mobile-home` (full) – “Home screen on a phone”
- small: `dashboard/landcore-sales-dashboard` (zoom [0, 0, 0.62, 0.46]) – “Sales dashboard: holds, deposits, signed contracts”
- small: `reports/landcore-targets` (zoom [0, 0, 0.62, 0.46]) – “Targets: sales value, units and attainment by period”

**Copy:**

- *section:* Executive view
- *eyebrow:* Executive Command Center
- *title:* The whole business on one screen
- *lead:* Executives see contract value, cash in, receivables and inventory by status – compared automatically with the previous period, and limited to the data each person is allowed to see.
- *points:*
  - Defined KPIs — 22 KPIs from a metric dictionary, hidden automatically when the viewer lacks access to the source data.
  - Plan vs. actual — Versioned targets with four-eyes approval; attainment and variance by period.
  - Decide on the spot — One approval inbox for contracts, payment requests and purchase requests.

## Page 08 – Land & Planning

*id `land` · Layout: feature · Theme: light*

**Product screenshots used:**

- main: `land-inventory/landcore-land-parcels` (zoom [0, 0, 1, 0.8]) – “Land parcel register – map sheet, parcel number, area, land use, legal verification status”
- small: `land-inventory/landcore-inventory-by-project` (zoom [0, 0, 0.62, 0.46]) – “Inventory summary by zone × product type × status”
- small: `land-inventory/landcore-administrative-units` (zoom [0, 0, 0.62, 0.46]) – “Administrative units: 34 provinces, two-tier catalog”
- small: `land-inventory/landcore-property-types` (zoom [0, 0, 0.62, 0.46]) – “Product types: apartments, townhouses, villas, land lots…”

**Copy:**

- *section:* Land & Planning
- *eyebrow:* Land & Master Planning
- *title:* Land and project structure – the foundation of every deal
- *lead:* From land parcels with their certificates to phases, zones, blocks and individual units: LandCore manages planning as structured data that frames inventory and legal status.
- *points:*
  - Parcel register — Certificates attached; legal verification by a second person, re-verified after any edit.
  - Project structure — Phases → zones / blocks → units; bulk unit import with preview.
  - Current admin catalog — 34 provinces and 3,321 communes under the two-tier structure effective 1 July 2025.
  - GIS map — A map workspace is in place (parcel search, measurement, WGS 84 coordinates); spatial data layers are on the roadmap. [Partial]
- *note:* LandCore is not a planning design tool: it offers no interactive 1/500 drawings, no CAD / BIM integration and no automatic planning-index calculation.

## Page 09 – Inventory

*id `inventory` · Layout: feature · Theme: navy*

**Product screenshots used:**

- main: `land-inventory/landcore-inventory-grid` (content) – “Inventory grid – units by floor, coloured by sales status”
- phone: `landcore-mobile-inventory` (full) – “Inventory on a phone”
- small: `land-inventory/landcore-property-detail` (zoom [0, 0, 0.62, 0.46]) – “Unit detail: sales, legal, construction, payment, handover”
- small: `sales/landcore-holds` (zoom [0, 0, 0.62, 0.46]) – “Holds with quotas, extensions and automatic expiry”

**Copy:**

- *section:* Inventory
- *eyebrow:* Land Inventory
- *title:* Real-time inventory – no unit sold twice
- *lead:* A unit grid by block and floor, coloured by status. Every unit carries seven independent status dimensions that change only through a single write path, with history and reasons.
- *points:*
  - Seven status dimensions — Sales, payment, construction, handover, legal, occupancy and warranty.
  - Safe holds — The database serialises competing holds on a unit; hold quotas, extensions and expiry.
  - Single write path — Append-only history; locking or suspending a unit always requires a reason.

## Page 10 – Legal

*id `legal` · Layout: feature · Theme: light*

**Product screenshots used:**

- main: `documents/landcore-sales-gate` (zoom [0, 0, 1, 0.8]) – “Sales gate – required documents, status per document, decision history”
- small: `documents/landcore-legal-risk-dashboard` (zoom [0, 0, 0.62, 0.46]) – “Legal risk board: expiring documents and gate status per project”
- small: `documents/landcore-legal-documents` (zoom [0, 0, 0.62, 0.46]) – “Legal documents: four-eyes verification, validity, project links”

**Copy:**

- *section:* Legal
- *eyebrow:* Legal & Sales Gate
- *title:* Launch sales only when the legal file is complete
- *lead:* A four-level sales gate per zone – Closed, Hold, Deposit, Contract. Required documents follow rules approved by your company, and the preparer is never the person who confirms.
- *points:*
  - Four-level gate — Holds, deposits and contracts are blocked until the zone's gate reaches the right level.
  - Four-eyes verification — Reference number, issuer, validity, scan and confidentiality; revocation and replacement on record.
  - Expiry alerts — Expiring documents and legal risk for every project on a single board.

## Page 11 – Pricing & Sales

*id `sales` · Layout: feature · Theme: navy*

**Product screenshots used:**

- main: `sales/landcore-price-list-version` (zoom [0, 0, 1, 0.8]) – “Price list version – unit prices, VAT, maintenance fee, approval and effective date”
- small: `sales/landcore-transaction-detail` (zoom [0, 0, 0.62, 0.46]) – “Transaction detail: accepted quotation, deposit, parties”
- small: `sales/landcore-promotions` (zoom [0, 0, 0.62, 0.46]) – “Promotions: conditions, quotas and budget used”
- small: `sales/landcore-payment-plans` (zoom [0, 0, 0.62, 0.46]) – “Payment plans: milestone installments, statutory caps”

**Copy:**

- *section:* Pricing & Sales
- *eyebrow:* Pricing & Sales
- *title:* The right price, through the right process
- *lead:* Versioned price lists, sales policies, promotions and payment plans are configured and approved. Every deal follows the same flow: hold → quotation → deposit → contract.
- *points:*
  - Versioned price lists — VAT, maintenance fee and rounding rules; approved before activation.
  - Configurable promotions — By unit, floor, launch wave or agency; stackable with caps, with simulation.
  - Quotation authority — Discounts above the limit go through an approval workflow.
  - Statutory caps — Payment schedules are checked against collection caps when created and when changed.

## Page 12 – Customers & Brokers

*id `crm` · Layout: feature · Theme: light*

**Product screenshots used:**

- main: `crm/landcore-lead-detail` (zoom [0, 0, 1, 0.8]) – “Lead detail – source, owner, first response, follow-up activities”
- phone: `landcore-mobile-agency-portal` (full) – “Agency portal on a phone”
- small: `marketing/landcore-campaigns` (zoom [0, 0, 0.62, 0.46]) – “Campaigns: spend, leads, cost per lead, % of budget”
- small: `brokers/landcore-commission` (zoom [0, 0, 0.62, 0.46]) – “Commissions: percentage, fixed or tiered; four-eyes approval”

**Copy:**

- *section:* Customers & Brokers
- *eyebrow:* CRM · Marketing · Brokers
- *title:* Customers, campaigns and agencies on the same data
- *lead:* Leads from many sources are de-duplicated and tracked against response SLAs; campaign spend is tied to leads; agencies receive allocated inventory and commission statements based on policy.
- *points:*
  - Personal data protected — AES-GCM encryption; full view needs permission, re-authentication and a reason. Consent recorded per purpose.
  - Measurable marketing — Invoice-based spend, CPL and cost per conversion; reminders via SMS brandname and Zalo ZNS.
  - Transparent agencies — Inventory allocation, capped holds; agencies confirm or dispute statements on their portal.

## Page 13 – Contracts

*id `contracts` · Layout: feature · Theme: navy*

**Product screenshots used:**

- main: `contracts/landcore-contract-detail` (zoom [0, 0, 1, 0.8]) – “Contract detail – payment schedule, approvals, two-person signing confirmation”
- small: `contracts/landcore-contract-legal-review` (zoom [0, 0, 0.62, 0.46]) – “Legal review: consistency checks pass / warn”
- small: `contracts/landcore-contract-templates` (zoom [0, 0, 0.62, 0.46]) – “.docx templates with merge fields”
- small: `contracts/landcore-signing-authorities` (zoom [0, 0, 0.62, 0.46]) – “Signing authority by legal entity and document type”

**Copy:**

- *section:* Contracts
- *eyebrow:* Contract Management
- *title:* Sale contracts that match the approved quotation
- *lead:* Contracts are drafted from deposited transactions, with values copied from the quotation the customer accepted, then consistency-checked, legally reviewed, approved – and signing is recorded by one person and confirmed by another.
- *points:*
  - 10 consistency checks — Value, buyers and payment schedule are reconciled before submission.
  - Documents from Word templates — Merge fields, repeating installment rows, amounts in words, stored with SHA-256.
  - Controlled addenda — Price or plan changes after signing go through an addendum; collected amounts stay untouched.
- *note:* Digital signatures / e-contracts are not available in the current version; documents are generated as .docx.

## Page 14 – Internal control

*id `control` · Layout: feature · Theme: light*

**Product screenshots used:**

- main: `dashboard/landcore-business-process-center` (zoom [0, 0, 1, 0.8]) – “Business Process Center – departments, modules, transactions and step-by-step diagrams”
- phone: `landcore-mobile-approvals` (full) – “Approval inbox on a phone”
- small: `documents/landcore-approval-workflows` (zoom [0, 0, 0.62, 0.46]) – “Versioned approval workflows: steps, thresholds, SLAs”
- small: `administration/landcore-audit-log` (zoom [0, 0, 0.62, 0.46]) – “Activity log: view-only, personal data masked”

**Copy:**

- *section:* Internal control
- *eyebrow:* Workflow & Governance
- *title:* The preparer is never the approver – for every payment
- *lead:* One approval engine serves 26 document types: multi-step, value thresholds, SLAs, delegation, return and withdrawal. The Business Process Center maps processes from company level down to each transaction.
- *points:*
  - Four eyes by design — Receipts, contracts, journal entries, legal documents and purchase orders all need a second person.
  - Rules you define — No built-in legal or accounting defaults; if a rule is missing, the system stops and says so.
  - Every change on record — Append-only audit trail; critical actions require re-authentication.

## Page 15 – Finance

*id `finance` · Layout: feature · Theme: navy*

**Product screenshots used:**

- main: `dashboard/landcore-dashboard-collection` (content) – “Collections dashboard – cash in by month, aging, due vs. collected”
- small: `finance/landcore-receivables` (zoom [0, 0, 0.62, 0.46]) – “Receivables per installment: outstanding and overdue”
- small: `finance/landcore-receipts` (zoom [0, 0, 0.62, 0.46]) – “Receipts: recorded and confirmed by two people”
- small: `finance/landcore-journal-entries` (zoom [0, 0, 0.62, 0.46]) – “Journal entries: prepared, submitted, posted by a second person”

**Copy:**

- *section:* Finance
- *eyebrow:* Finance & Accounting
- *title:* Collections, receivables and accounting in one closed loop
- *lead:* Receipts are recorded by one person, confirmed by another and allocated by approved rules. Installment receivables, reminders, late interest, payables, cash and bank, and journal entries share one flow of data.
- *points:*
  - Installment collections — Rule-based allocation; SMS / Zalo reminders for customers who have consented.
  - Compliant late interest — Versioned policies, statutory cap held as system data, grace periods, four-eyes waivers.
  - Payables & cash — Three-way match, payment requests, CSV / XLSX bank statement import with match suggestions.
  - Automatic posting — Draft journal entries from receipts, goods receipts, depreciation and commissions using your posting rules.
- *note:* Direct bank API connections, e-invoicing and ready-made statutory financial statements (VAS Circular 200 / 133) are not included yet.

## Page 16 – Investment & Budget

*id `investment` · Layout: feature · Theme: light*

**Product screenshots used:**

- main: `analytics/landcore-investment-analytics` (zoom [0, 0, 1, 0.8]) – “Investment analytics – scenario cash flows with NPV, IRR, MIRR and payback”
- small: `analytics/landcore-investment-compare` (zoom [0, 0, 0.62, 0.46]) – “Case comparison: NPV, IRR, payback, break-even, peak funding”
- small: `finance/landcore-budgets` (zoom [0, 0, 0.62, 0.46]) – “Budget by cost code vs. purchase commitments”

**Copy:**

- *section:* Investment & Budget
- *eyebrow:* Investment Analysis
- *title:* Investment decisions based on scenario cash flows
- *lead:* Investment cases are analysed from cash-flow schedules under base, optimistic and pessimistic scenarios: NPV, IRR, MIRR, payback, break-even and peak funding – frozen once the case is approved.
- *points:*
  - Scenarios & sensitivity — Price × sales-velocity sensitivity; compare scenarios and cases.
  - Transparent maths — Flags IRR with no or multiple solutions; snapshot tied to the approved revision.
  - Controlled budgets — Versioned project budgets with over- and off-budget warnings against commitments.

## Page 17 – Handover & Care

*id `handover` · Layout: feature · Theme: navy*

**Product screenshots used:**

- main: `projects/landcore-handover-plan-detail` (zoom [0, 0, 1, 0.8]) – “Handover plan detail – progress, status per unit, approval history”
- phone: `landcore-mobile-customer-portal` (full) – “Customer portal on a phone”
- small: `projects/landcore-handover-item` (zoom [0, 0, 0.62, 0.46]) – “Unit handover: eligibility, appointment, progress”
- small: `customers/landcore-service-tickets` (zoom [0, 0, 0.62, 0.46]) – “Service tickets: channel, type, priority, SLA”

**Copy:**

- *section:* Handover & Care
- *eyebrow:* Handover & Customer Care
- *title:* Hand over only when ready, respond on time
- *lead:* Approved handover plans, eligibility checks across contract, finance, technical and documents, versioned checklists and defects with photos. Service tickets follow SLAs and close only when the customer confirms.
- *points:*
  - Handover eligibility — Eight conditions checked by two people; financial conditions follow your rules.
  - Checklists & defects — Versioned checklists, before / after photos, acceptance confirmed by a second person.
  - Customer portal — Customers see their unit, schedule, confirmed payments and can raise support requests.
- *note:* A dedicated warranty-claims module and building operations (service fees, residents) are on the roadmap.

## Page 18 – Analytics & BI

*id `analytics` · Layout: feature · Theme: light*

**Product screenshots used:**

- main: `reports/landcore-report-studio` (content) – “Report Studio – contract value by project, chart with data table”
- small: `dashboard/landcore-dashboard-inventory` (zoom [0, 0.2, 0.7, 0.86]) – “Inventory by project and zone”
- small: `dashboard/landcore-dashboard-agency` (zoom [0, 0.2, 0.7, 0.86]) – “Agencies & commissions by distribution channel”
- small: `dashboard/landcore-dashboard-marketing` (zoom [0, 0.2, 0.7, 0.86]) – “Marketing & leads by source and campaign”

**Copy:**

- *section:* Analytics & BI
- *eyebrow:* Analytics & Reporting
- *title:* Self-service reports on governed data
- *lead:* Report Studio lets you pick a dataset, dimensions, measures and a chart; dynamic dashboards are shared with people, roles or departments – and everyone sees only the data they are allowed to see.
- *points:*
  - 16 governed datasets — Inventory, sales events, contracts, installments, receipts, leads, tickets, purchase orders…
  - Dynamic dashboards — KPI cards vs. prior period, sparklines, bar, line, pie and tables; set as home page.
  - Export & schedules — Audited Excel / CSV export; scheduled email delivery.
  - Plan vs. actual — Versioned targets; attainment by period.

## Page 19 – AI Intelligence

*id `ai` · Layout: ai · Theme: navy*

**Product screenshots used:**

- main: `ai/landcore-ai-administration` (zoom [0, 0, 1, 0.74]) – “AI administration – agents per business area, maximum action level, prompt versions”

**Copy:**

- *section:* AI Intelligence
- *eyebrow:* xFlow AI · Intelligence behind every real estate decision
- *title:* AI reads and suggests – people decide
- *lead:* The AI assistant answers from your own business data, using the permissions and legal-entity scope of the person asking. AI is off by default and is switched on only after you approve a data policy and a budget.
- *flowTitle:* Every question passes six control layers
- *flow:*
  - Screen context
  - Input guardrails
  - Agent routing
  - AI gateway & policy
  - Read tools within permissions
  - Number check & audit log
- *levelsTitle:* Three action levels
- *levels:*
  - READ — Reads back data the user may see
  - SUGGEST — Suggests next steps; the user acts
  - DRAFT — Drafts text for the user to review, edit and send
- *statusTitle:* AI capabilities – actual status
- *capabilities:*
  - live — In-context assistant — Ask in Vietnamese on the record you are viewing; answers show their data sources.
  - live — 14 AI agents — 12 role-based agents and 2 specialist assistants; each uses only its own tools.
  - live — Controlled drafting — Drafts replies to service tickets and payment reminders; never sends or saves on its own.
  - live — Number provenance check — Figures in answers are checked against tool data; 119-case evaluation suite.
  - live — Central AI governance — On / off switch, fallback models, monthly budget, personal-data masking.
  - partial — AI analysis & reporting — Summaries of KPIs, aging and budgets; AI-built reports and charts are in development.
  - roadmap — Action proposals via approval — AI proposes actions for an authorised person to approve – AI never approves.
  - roadmap — Document reading (RAG / OCR) & forecasting — Semantic search over documents, OCR of scanned files, scoring and forecasting.
- *note:* Model provider supported today: Anthropic (Claude), with your own API key. Other providers are on the roadmap.

## Page 20 – Mobile & Portals

*id `mobile` · Layout: mobile · Theme: light*

**Product screenshots used:**

- phone: `landcore-mobile-home` (full) – “Executive overview”
- phone: `landcore-mobile-inventory` (full) – “Inventory by floor”
- phone: `landcore-mobile-lead` (full) – “Lead detail”
- phone: `landcore-mobile-receivables` (full) – “Installment receivables”
- phone: `landcore-mobile-customer-portal` (full) – “Customer portal”
- tablet: `tablet/landcore-executive-dashboard` (full) – “Tablet – executive dashboard”

**Copy:**

- *section:* Mobile & Portals
- *eyebrow:* Mobile & Portals
- *title:* Work anywhere, on any device
- *lead:* LandCore's responsive web interface works on phones and tablets: check inventory, approve documents, follow leads and receivables. Customers and agencies get their own portals and see only what is theirs.
- *portalsTitle:* Three external portals
- *portals:*
  - Customer portal — Units, transactions, payment schedule, confirmed payments, support requests.
  - Agency portal — Distribution contracts, allocated inventory, deals and commission statements.
  - Vendor portal — Purchase orders, accept / reject orders, submit PDF / XML invoices.
- *note:* LandCore runs in the phone's browser; there is no native mobile app yet. All portals support two-factor authentication.

## Page 21 – Architecture & Security

*id `architecture` · Layout: architecture · Theme: navy*

**Product screenshots used:**

- small: `administration/landcore-account-security` (zoom [0, 0, 0.62, 0.46]) – “Account security: two-factor authentication, recovery codes”
- small: `administration/landcore-roles` (zoom [0, 0, 0.62, 0.46]) – “Roles & permissions by scope”
- small: `administration/landcore-api-keys` (zoom [0, 0, 0.62, 0.46]) – “Partner API keys: stored hashed, revocable”

**Copy:**

- *section:* Architecture & Security
- *eyebrow:* Architecture & Security
- *title:* Control at every stage of your data
- *lead:* Every module shares one database and one permission layer. Each action passes through four stages, and each stage has its own controls.
- *diagramTitle:* One action, four stages
- *blocks:*
  - Users — Desktop, tablet and phone browsers — React · TypeScript
  - Access gateway — TLS, rate limiting, security headers — Nginx / IIS
  - LandCore server — Permissions, business rules, audit log — ASP.NET Core 8
  - Database — Row-Level Security by tenant and legal entity — SQL Server 2014+
- *shield:*
  - Append-only audit trail
  - Monitoring: Prometheus · Loki · Grafana
  - Full / diff / log backups with restore drills
  - Automated tests on real SQL Server
- *connects:*
  - Partner API (API keys)
  - SMS brandname · Zalo ZNS · Email
  - S3 file storage · malware scan
  - AI Gateway
- *layersTitle:* Eight layers of protection
- *layers:*
  - Identity — TOTP two-factor, short sessions, lockout
  - Personal-data encryption — AES-256-GCM; 5-minute signed download links
  - Business controls — Four eyes, approval thresholds, idempotency
  - Access & isolation — Roles, entity / project scope, RLS
  - Application & API — Parameterised queries, CSP, hashed API keys
  - Logging & monitoring — Audit log, structured logs, X-Request-Id
  - AI limits — Off by default, read-only, user permissions
  - Operations — Non-root containers, TLS 1.2+, tested backups
- *note:* Security is mapped internally against OWASP ASVS 4.0.3 Level 2 – this is not a third-party certification. LandCore holds no ISO 27001 / SOC 2 certification and does not yet support SSO / SAML.
- *shotsTitle:* Security in the live system

## Page 22 – Deployment

*id `deployment` · Layout: deployment · Theme: light*

**Product screenshots used:**

- small: `administration/landcore-business-rules` (zoom [0, 0, 0.62, 0.46]) – “Business rules: drafted, approved, effective by date”
- small: `administration/landcore-org-chart` (zoom [0, 0, 0.62, 0.46]) – “Org chart: departments, titles, line managers”
- small: `administration/landcore-users` (zoom [0, 0, 0.62, 0.46]) – “Users: create, lock, assign roles by scope”

**Copy:**

- *section:* Deployment
- *eyebrow:* Deployment & Onboarding
- *title:* Deployed the way your business needs
- *lead:* The LandCore team reviews your processes, legal-entity structure and infrastructure requirements, then recommends the deployment model that fits.
- *modelsTitle:* Deployment models
- *models:*
  - Cloud — Focus on the business; infrastructure, backup and monitoring are agreed in the implementation proposal.
  - Your own infrastructure — Docker on Linux or Windows Server + IIS, SQL Server 2014 or later; you manage data and backups.
  - Hybrid — Designed around each group's data and integration requirements – we advise on the model case by case.
- *journeyTitle:* Implementation journey
- *journey:*
  - Discovery — Current processes, data and bottlenecks
  - Demo on sample data — Modelled on your own project type
  - Configuration — Legal entities, roles, business rules, approval flows
  - Data migration — Import units, customers and contracts with preview
  - Training — By role, backed by 28 in-app user guides
  - Run & expand — Switch on more modules as the business grows
- *stackTitle:* Technology stack
- *stack:*
  - Front end — React 18, TypeScript – desktop and mobile browsers
  - Server — ASP.NET Core 8 (modular monolith), background jobs
  - Database — Microsoft SQL Server 2014+, Row-Level Security
  - File storage — S3-compatible storage, ClamAV malware scanning
  - Operations — Docker / Nginx or Windows Server + IIS; Prometheus, Loki, Grafana
- *note:* Pricing is quoted item by item – users, projects, modules, implementation, integration, AI and support. There is no public price list.
- *shotsTitle:* Configured per company – no code changes

## Page 23 – Why LandCore

*id `why` · Layout: why · Theme: split*

**Product screenshots used:**

- No screenshot – designed page / illustrative diagram.

**Copy:**

- *section:* Why LandCore
- *eyebrow:* Why LandCore
- *title:* One operating system instead of many disconnected tools
- *lead:* From land parcel to journal entry, every step of the real estate value chain runs on one data foundation – controlled, traceable and AI-ready.
- *reasons:*
  - Built for Vietnamese real estate — Collection caps, late-interest caps, the two-tier admin catalog, sale and deposit contracts – built into the workflows.
  - One end-to-end data model — Units, deals, contracts, receipts and journal entries are linked – no re-keying between departments.
  - Internal control by design — Preparer ≠ approver, re-authentication for critical actions, append-only audit trail.
  - Configured, not hard-coded — Business rules, pricing formulas, approval flows and automations are defined by you.
  - AI that respects permissions — AI reads only what the user may see and cites its sources; you decide when to switch it on.
  - Open to integration — Partner API keys, SMS brandname, Zalo ZNS, email, customer and agency portals.
- *solutionsTitle:* Solutions by business model
- *solutions:*
  - Developers — Legal · Inventory · Contracts · Collections · Handover
  - Multi-entity groups — Entity isolation · Approvals · Dashboards filtered by entity
  - Project development companies — Land bank · Investment · Budget · Milestones
  - Exchanges & agencies — Allocated inventory · Holds · Commissions · Agency portal
  - Brokerage firms — Leads · Activities · Deals · Internal commissions
  - Investment & property managers — Investment cases · Assets · Customer care · Customer portal
- *pioneerTitle:* Validate on your own data
- *pioneer:* LandCore does not publish customer logos or figures without permission. Instead, we invite you to validate the platform on sample data modelled on your own project.

## Page 24 – Contact

*id `contact` · Layout: contact · Theme: navy*

**Product screenshots used:**

- main: `land-inventory/landcore-inventory-grid` (zoom [0, 0, 1, 0.7]) – “Real product screens · demo data”
- phone: `landcore-mobile-customer-portal` (full)

**Copy:**

- *section:* Contact
- *eyebrow:* Let's build the future of real estate together
- *title:* See LandCore on data shaped like your own projects
- *lead:* Book a 60-minute demo: we walk through sample data modelled on your project type and sales process, and propose an implementation roadmap.
- *steps:*
  - Discuss your needs and bottlenecks
  - Demo on the live system
  - Scope and roadmap proposal
- *demoLabel:* Book a personalized demo
- *demoUrl:* https://landcore.vn/en/demo
- *demoText:* landcore.vn/en/demo
- *contactTitle:* Contact
- *founderLabel:* Founder
- *founder:* Nguyễn Thành Danh
- *phoneLabel:* Phone
- *emailLabel:* Email
- *webLabel:* Website
- *qrLabel:* Scan to visit landcore.vn
- *disclaimer:* Product screens in this catalog were captured from the LandCore system using demo data; all names of people, companies and projects and all amounts are fictitious. Features are described as of publication (December 2026) and may change. The scope delivered to each customer is defined in the proposal and contract.

---

*Common strings:* catalog: Product Catalog; edition: Edition 12/2026; powered: Powered by xFlow AI; site: landcore.vn; page: Page; realShot: Real product screen · demo data · Vietnamese UI; illustrative: Illustrative diagram – not a product screenshot; status: live: Available; partial: Partial; roadmap: Roadmap; browserLabel: LandCore
