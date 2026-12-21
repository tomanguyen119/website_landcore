// Page structure of the LandCore Product Catalog – shared by the Vietnamese and English editions.
// Text lives in content.vi.json / content.en.json under the same page id.
//
// Every `shot` is a REAL screenshot id from web/src/content/shots.ts (demo data). Never add a drawing here.
// crop: 'content' (no app sidebar / top bar) | 'full' | [x0, y0, x1, y1] fractions of the content area (zoom)
// theme: 'navy' | 'light' | 'split' (navy band on top, light below)
// Icons are ids from the LandCore brand icon sprite (catalog/assets/landcore-icons.svg, from the product design system).

export const pages = [
  { id: 'cover', layout: 'cover', theme: 'navy', hero: { id: 'dashExecutive', crop: 'content' }, phone: { id: 'mobileHome' } },
  { id: 'intro', layout: 'intro', theme: 'light',
    hero: { id: 'reportStudioPie', crop: 'content' }, phone: { id: 'mobileDashSales' },
    audienceIcons: ['lc-company', 'lc-org-chart', 'lc-project', 'lc-agency', 'lc-users', 'lc-investment'] },
  { id: 'toc', layout: 'toc', theme: 'navy' },
  { id: 'challenges', layout: 'challenges', theme: 'light',
    icons: ['lc-modules', 'lc-units', 'lc-legal-doc', 'lc-price-tag', 'lc-receivable', 'lc-audit'] },
  { id: 'valuechain', layout: 'valuechain', theme: 'navy',
    shots: [{ id: 'parcels', crop: [0, 0, 0.62, 0.46] }, { id: 'inventoryGrid', crop: [0, 0.38, 0.62, 0.84] }, { id: 'dashCollection', crop: [0, 0, 0.62, 0.46] }],
    icons: ['lc-land-bank', 'lc-sales-gate', 'lc-price-tag', 'lc-lead', 'lc-contract', 'lc-receipt', 'lc-handover'] },
  { id: 'modules', layout: 'modules', theme: 'light',
    hero: { id: 'home', crop: [0, 0, 1, 0.5] }, menu: { id: 'home', crop: 'full' },
    pillarIcons: ['lc-parcel', 'lc-project', 'lc-ledger', 'lc-ai'] },

  { id: 'executive', layout: 'feature', theme: 'navy',
    hero: { id: 'dashExecutive', crop: 'content' },
    phone: { id: 'mobileHome' },
    shots: [{ id: 'dashSales', crop: [0, 0, 0.62, 0.46] }, { id: 'targets', crop: [0, 0, 0.62, 0.46] }],
    icons: ['lc-dashboard', 'lc-target', 'lc-approval'] },

  { id: 'land', layout: 'feature', theme: 'light',
    hero: { id: 'parcels', crop: [0, 0, 1, 0.8] },
    shots: [{ id: 'inventoryProject', crop: [0, 0, 0.62, 0.46] }, { id: 'adminUnits', crop: [0, 0, 0.62, 0.46] }, { id: 'propertyTypes', crop: [0, 0, 0.62, 0.46] }],
    icons: ['lc-parcel', 'lc-tree', 'lc-region', 'lc-map'] },

  { id: 'inventory', layout: 'feature', theme: 'navy',
    hero: { id: 'inventoryGrid', crop: 'content' },
    phone: { id: 'mobileInventory' },
    shots: [{ id: 'propertyDetail', crop: [0, 0, 0.62, 0.46] }, { id: 'holds', crop: [0, 0, 0.62, 0.46] }],
    icons: ['lc-units', 'lc-hold', 'lc-flow'] },

  { id: 'legal', layout: 'feature', theme: 'light',
    hero: { id: 'salesGate', crop: [0, 0, 1, 0.8] },
    shots: [{ id: 'legalRisk', crop: [0, 0, 0.62, 0.46] }, { id: 'legalDocuments', crop: [0, 0, 0.62, 0.46] }],
    icons: ['lc-sales-gate', 'lc-legal-doc', 'lc-legal-risk'] },

  { id: 'sales', layout: 'feature', theme: 'navy',
    hero: { id: 'priceListVersion', crop: [0, 0, 1, 0.8] },
    shots: [{ id: 'transactionDetail', crop: [0, 0, 0.62, 0.46] }, { id: 'promotions', crop: [0, 0, 0.62, 0.46] }, { id: 'paymentPlans', crop: [0, 0, 0.62, 0.46] }],
    icons: ['lc-price-tag', 'lc-promotion', 'lc-transaction', 'lc-payment-plan'] },

  { id: 'crm', layout: 'feature', theme: 'light',
    hero: { id: 'leadDetail', crop: [0, 0, 1, 0.8] },
    phone: { id: 'mobileAgencyPortal' },
    shots: [{ id: 'campaigns', crop: [0, 0, 0.62, 0.46] }, { id: 'commission', crop: [0, 0, 0.62, 0.46] }],
    icons: ['lc-lead', 'lc-campaign', 'lc-commission'] },

  { id: 'contracts', layout: 'feature', theme: 'navy',
    hero: { id: 'contractDetail', crop: [0, 0, 1, 0.8] },
    shots: [{ id: 'contractReview', crop: [0, 0, 0.62, 0.46] }, { id: 'contractTemplates', crop: [0, 0, 0.62, 0.46] }, { id: 'signingAuthorities', crop: [0, 0, 0.62, 0.46] }],
    icons: ['lc-contract', 'lc-contract-template', 'lc-sign-authority'] },

  { id: 'control', layout: 'feature', theme: 'light',
    hero: { id: 'businessProcesses', crop: [0, 0, 1, 0.8] },
    phone: { id: 'mobileApprovals' },
    shots: [{ id: 'workflows', crop: [0, 0, 0.62, 0.46] }, { id: 'auditLog', crop: [0, 0, 0.62, 0.46] }],
    icons: ['lc-workflow', 'lc-approval', 'lc-audit'] },

  { id: 'finance', layout: 'feature', theme: 'navy',
    hero: { id: 'dashCollection', crop: 'content' },
    shots: [{ id: 'receivables', crop: [0, 0, 0.62, 0.46] }, { id: 'receipts', crop: [0, 0, 0.62, 0.46] }, { id: 'journals', crop: [0, 0, 0.62, 0.46] }],
    icons: ['lc-receipt', 'lc-receivable', 'lc-cash', 'lc-ledger'] },

  { id: 'investment', layout: 'feature', theme: 'light',
    hero: { id: 'investmentAnalytics', crop: [0, 0, 1, 0.8] },
    shots: [{ id: 'investmentCompare', crop: [0, 0, 0.62, 0.46] }, { id: 'budgets', crop: [0, 0, 0.62, 0.46] }],
    icons: ['lc-investment', 'lc-calculator', 'lc-budget'] },

  { id: 'handover', layout: 'feature', theme: 'navy',
    hero: { id: 'handoverDetail', crop: [0, 0, 1, 0.8] },
    phone: { id: 'mobileCustomerPortal' },
    shots: [{ id: 'handoverItem', crop: [0, 0, 0.62, 0.46] }, { id: 'tickets', crop: [0, 0, 0.62, 0.46] }],
    icons: ['lc-handover', 'lc-checklist', 'lc-support'] },

  { id: 'analytics', layout: 'feature', theme: 'light',
    hero: { id: 'reportStudio', crop: 'content' },
    shots: [{ id: 'dashInventory', crop: [0, 0.2, 0.7, 0.86] }, { id: 'dashAgency', crop: [0, 0.2, 0.7, 0.86] }, { id: 'dashMarketing', crop: [0, 0.2, 0.7, 0.86] }],
    icons: ['lc-report', 'lc-dashboard', 'lc-target', 'lc-plan-actual'] },

  { id: 'ai', layout: 'ai', theme: 'navy', hero: { id: 'aiAdmin', crop: [0, 0, 1, 0.74] } },

  { id: 'mobile', layout: 'mobile', theme: 'light', tablet: { id: 'tablet/landcore-executive-dashboard' },
    phones: [{ id: 'mobileHome' }, { id: 'mobileInventory' }, { id: 'mobileLead' }, { id: 'mobileReceivables' }, { id: 'mobileCustomerPortal' }] },

  { id: 'architecture', layout: 'architecture', theme: 'navy',
    shots: [{ id: 'security', crop: [0, 0, 0.62, 0.46] }, { id: 'roles', crop: [0, 0, 0.62, 0.46] }, { id: 'apiKeys', crop: [0, 0, 0.62, 0.46] }],
    layerIcons: ['lc-user', 'lc-key', 'lc-workflow', 'lc-security', 'lc-api', 'lc-audit', 'lc-ai', 'lc-settings'] },

  { id: 'deployment', layout: 'deployment', theme: 'light',
    shots: [{ id: 'rules', crop: [0, 0, 0.62, 0.46] }, { id: 'orgChart', crop: [0, 0, 0.62, 0.46] }, { id: 'users', crop: [0, 0, 0.62, 0.46] }],
    modelIcons: ['lc-modules', 'lc-company', 'lc-flow'] },

  { id: 'why', layout: 'why', theme: 'split',
    reasonIcons: ['lc-region', 'lc-modules', 'lc-security', 'lc-sliders', 'lc-ai', 'lc-api'] },

  { id: 'contact', layout: 'contact', theme: 'navy',
    hero: { id: 'inventoryGrid', crop: [0, 0, 1, 0.7] }, phone: { id: 'mobileCustomerPortal' } },
];
