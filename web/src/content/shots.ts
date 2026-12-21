/**
 * Registry of the REAL product screenshots captured from the running LandBase system with demo data
 * (scripts/capture-screenshots.cjs, inventory in LANDCORE-SCREENSHOT-INVENTORY.md).
 * Desktop: 1600×1000 WebP (+ "-800" variant 800×500) under /images/modules/<dir>/.
 * Mobile: 780×1688 WebP under /images/mobile/.
 * The id is the contract between the capture script and the page content: a shot that could not be captured is
 * REMOVED from this list (TypeScript then flags every page that used it) – never replaced by a drawing.
 */
export const shotFiles = {
  // Executive dashboard & home
  home: 'dashboard/landcore-home',
  dashExecutive: 'dashboard/landcore-executive-dashboard',
  dashSales: 'dashboard/landcore-sales-dashboard',
  dashInventory: 'dashboard/landcore-dashboard-inventory',
  dashCollection: 'dashboard/landcore-dashboard-collection',
  dashAgency: 'dashboard/landcore-dashboard-agency',
  dashMarketing: 'dashboard/landcore-dashboard-marketing',
  dashCashflow: 'dashboard/landcore-dashboard-cashflow',
  dashboardList: 'dashboard/landcore-dynamic-dashboards',
  approvals: 'dashboard/landcore-approval-inbox',
  businessProcesses: 'dashboard/landcore-business-process-center',
  // Projects
  projects: 'projects/landcore-projects',
  projectDetail: 'projects/landcore-project-detail',
  milestones: 'projects/landcore-construction-milestones',
  // Land & inventory
  inventoryGrid: 'land-inventory/landcore-inventory-grid',
  inventoryProject: 'land-inventory/landcore-inventory-by-project',
  properties: 'land-inventory/landcore-properties',
  propertyDetail: 'land-inventory/landcore-property-detail',
  propertyStatus: 'land-inventory/landcore-property-status-history',
  propertyTypes: 'land-inventory/landcore-property-types',
  parcels: 'land-inventory/landcore-land-parcels',
  adminUnits: 'land-inventory/landcore-administrative-units',
  // Legal & sales gate
  legalDocuments: 'documents/landcore-legal-documents',
  legalDocTypes: 'documents/landcore-legal-document-types',
  salesGate: 'documents/landcore-sales-gate',
  legalRisk: 'documents/landcore-legal-risk-dashboard',
  // Pricing & policies
  priceLists: 'sales/landcore-price-lists',
  priceListVersion: 'sales/landcore-price-list-version',
  salesPolicies: 'sales/landcore-sales-policies',
  promotions: 'sales/landcore-promotions',
  paymentPlans: 'sales/landcore-payment-plans',
  // CRM
  leads: 'crm/landcore-leads',
  leadDetail: 'crm/landcore-lead-detail',
  customers: 'customers/landcore-customers',
  customerDetail: 'customers/landcore-customer-detail',
  crmDuplicates: 'customers/landcore-duplicate-check',
  // Sales
  holds: 'sales/landcore-holds',
  transactions: 'sales/landcore-transactions',
  transactionDetail: 'sales/landcore-transaction-detail',
  campaigns: 'marketing/landcore-campaigns',
  campaignDetail: 'marketing/landcore-campaign-detail',
  // Brokers / agencies
  agencies: 'brokers/landcore-agencies',
  agencyContract: 'brokers/landcore-agency-contract',
  commission: 'brokers/landcore-commission',
  agencyPortal: 'brokers/landcore-agency-portal',
  agencyDeals: 'brokers/landcore-agency-deals',
  // Contracts
  contracts: 'contracts/landcore-contracts',
  contractDetail: 'contracts/landcore-contract-detail',
  contractReview: 'contracts/landcore-contract-legal-review',
  contractTemplates: 'contracts/landcore-contract-templates',
  signingAuthorities: 'contracts/landcore-signing-authorities',
  // Finance & collection
  receipts: 'finance/landcore-receipts',
  receivables: 'finance/landcore-receivables',
  reminders: 'finance/landcore-payment-reminders',
  latePenalties: 'finance/landcore-late-penalties',
  payables: 'finance/landcore-payables',
  cash: 'finance/landcore-cash-bank',
  refunds: 'finance/landcore-refunds',
  planActual: 'finance/landcore-cash-plan-actual',
  cashFlow: 'finance/landcore-cash-flow',
  // Accounting
  journals: 'finance/landcore-journal-entries',
  trialBalance: 'finance/landcore-trial-balance',
  autoPosting: 'finance/landcore-auto-posting',
  accounts: 'finance/landcore-chart-of-accounts',
  // Investment, budget, procurement, assets
  investmentCases: 'analytics/landcore-investment-cases',
  investmentAnalytics: 'analytics/landcore-investment-analytics',
  investmentCompare: 'analytics/landcore-investment-compare',
  budgets: 'finance/landcore-budgets',
  purchaseRequests: 'administration/landcore-purchase-requests',
  suppliers: 'administration/landcore-suppliers',
  assets: 'administration/landcore-assets',
  // Handover & customer service
  handoverPlans: 'projects/landcore-handover-plans',
  handoverDetail: 'projects/landcore-handover-plan-detail',
  handoverItem: 'projects/landcore-handover-item',
  checklistTemplates: 'projects/landcore-handover-checklists',
  tickets: 'customers/landcore-service-tickets',
  customerPortal: 'customers/landcore-customer-portal',
  // Documents & workflow
  documents: 'documents/landcore-documents',
  workflows: 'documents/landcore-approval-workflows',
  delegations: 'documents/landcore-delegations',
  // Analytics & reporting
  reportStudio: 'reports/landcore-report-studio',
  reportStudioLine: 'reports/landcore-report-studio-line',
  reportStudioPie: 'reports/landcore-report-studio-pie',
  reportStudioStack: 'reports/landcore-report-studio-sales-events',
  targets: 'reports/landcore-targets',
  // AI
  aiAdmin: 'ai/landcore-ai-administration',
  // Administration & security
  users: 'administration/landcore-users',
  roles: 'administration/landcore-roles',
  auditLog: 'administration/landcore-audit-log',
  rules: 'administration/landcore-business-rules',
  formulas: 'administration/landcore-formulas',
  orgChart: 'administration/landcore-org-chart',
  automations: 'administration/landcore-automation-rules',
  apiKeys: 'administration/landcore-api-keys',
  security: 'administration/landcore-account-security',
  // Mobile (390×844 @2x → 780×1688)
  mobileHome: 'landcore-mobile-home',
  mobileDashSales: 'landcore-mobile-dash-sales',
  mobileDashboardChart: 'landcore-mobile-dashboard-chart',
  mobileInventory: 'landcore-mobile-inventory',
  mobileProjects: 'landcore-mobile-projects',
  mobileProperties: 'landcore-mobile-properties',
  mobileProperty: 'landcore-mobile-property',
  mobileLeads: 'landcore-mobile-leads',
  mobileLead: 'landcore-mobile-lead',
  mobileCustomer: 'landcore-mobile-customer',
  mobileTransactions: 'landcore-mobile-transactions',
  mobileTransaction: 'landcore-mobile-transaction',
  mobileContracts: 'landcore-mobile-contracts',
  mobileContract: 'landcore-mobile-contract',
  mobileReceivables: 'landcore-mobile-receivables',
  mobileReceipts: 'landcore-mobile-receipts',
  mobileApprovals: 'landcore-mobile-approvals',
  mobileHandover: 'landcore-mobile-handover',
  mobileReportStudio: 'landcore-mobile-report-studio',
  mobileCustomerPortal: 'landcore-mobile-customer-portal',
  mobileAgencyPortal: 'landcore-mobile-agency-portal',
  mobileAgencyDeals: 'landcore-mobile-agency-deals',
} as const;
export type ShotId = keyof typeof shotFiles;

export const isMobileShot = (id: ShotId) => id.startsWith('mobile');
export const shotSrc = (id: ShotId, small = false) =>
  isMobileShot(id) ? `/images/mobile/${shotFiles[id]}.webp` : `/images/modules/${shotFiles[id]}${small ? '-800' : ''}.webp`;
export const shotSize = (id: ShotId) => (isMobileShot(id) ? { width: 780, height: 1688 } : { width: 1600, height: 1000 });
export const shotSrcSet = (id: ShotId) => (isMobileShot(id) ? undefined : `${shotSrc(id, true)} 800w, ${shotSrc(id)} 1600w`);
