// LandCore pricing (English): 5 packages with NO prices and NO SLA commitments; also the Contact / Demo / Quote / Thank-you pages.
import type { FeatureKey } from '../../i18n/routes';
import type { Cell, PackageContent, PackageKey, ScopeNote } from '../pricing-keys';
import type { LeadPageText, PricingContent } from '../vi/pricing';

export const pricing: PricingContent = {
  metaTitle: 'LandCore pricing – 5 packages by scale, quoted to your needs | LandCore',
  metaDescription: 'LandCore Starter, Business, Professional, Enterprise and On-Premise packages for developers, agencies and real estate enterprises. No list prices: cost depends on users, projects, modules, deployment, integration and AI usage.',
  eyebrow: 'Pricing',
  title: 'Invest in exactly the scope your business needs',
  lead: 'Every real estate business runs a different number of projects, sales model and way of governing. LandCore has no fixed list price: we learn your needs and send a quote itemised line by line.',
  heroPoints: ['5 packages from first steps to enterprise groups and on-premise', 'Itemised quote: software, implementation, integration, AI, support', 'Add modules as the business grows'],
  ctaQuote: 'Request a custom quote', ctaDemo: 'Request a Demo', ctaContact: 'Talk to an Expert',

  packagesEyebrow: 'LandCore packages',
  packagesTitle: '5 packages by scale and operating model',
  packagesLead: 'Prices are not published: every proposal is quoted on the real scope. The list below helps you shape your needs before we talk.',
  priceLabel: 'Quoted to your needs',
  audienceLabel: 'Best for',
  recommended: 'Popular',
  scopeNotes: { live: 'Available', partial: 'Partial', service: 'Project service' } as Record<ScopeNote, string>,
  scopeLegend: '“Partial”: available with limits that we spell out during the consultation. “Project service”: a service or integration delivered to scope and quoted separately.',
  packages: {
    starter: {
      name: 'Starter', tagline: 'Digitise inventory and sales',
      audience: 'Developers or agencies starting to digitise, running a few projects and one sales team.',
      items: [
        { text: 'Projects, phases, sub-zone / tower tree' }, { text: 'Product inventory and unit status' }, { text: 'Price lists, sales policies, promotions' },
        { text: 'CRM: leads, customers, opportunities' }, { text: 'Holds, quotations, deposits' }, { text: 'KPI dashboard' }, { text: 'Permissions and audit log' },
      ],
      cta: 'Get a Starter quote',
    },
    business: {
      name: 'Business', tagline: 'Sales, contracts and collection in one flow', recommended: true,
      audience: 'Developers launching several sub-zones, working with agencies and needing control over contracts and receivables.',
      includesPrev: 'Everything in Starter, plus:',
      items: [
        { text: 'Project legal documents and sales gate' }, { text: 'Agencies, inventory allocation, commissions' }, { text: 'Sale contracts, addenda, two-person signing' },
        { text: 'Payment schedules, receipts, instalment receivables' }, { text: 'Marketing: campaigns, cost per lead' }, { text: 'Shared approval workflows' },
      ],
      cta: 'Get a Business quote',
    },
    professional: {
      name: 'Professional', tagline: 'From investment to handover and accounting',
      audience: 'Developers running many projects who need to connect investment, budgets, accounting and handover data.',
      includesPrev: 'Everything in Business, plus:',
      items: [
        { text: 'Land bank and investment analysis' }, { text: 'General ledger, adjustable automatic posting, depreciation' }, { text: 'Handover and customer care' },
        { text: 'Self-service reports, plans and targets' }, { text: 'Customer and agency portals', note: 'partial' }, { text: 'AI Intelligence (optional)', note: 'partial' },
      ],
      cta: 'Get a Professional quote',
    },
    enterprise: {
      name: 'Enterprise', tagline: 'Groups with many legal entities',
      audience: 'Groups and corporations with many legal entities and projects, and integration needs with existing systems.',
      includesPrev: 'Everything in Professional, plus:',
      items: [
        { text: 'Multiple legal entities with data isolation' }, { text: 'Procurement, budgets by cost code, assets' }, { text: 'Customer, agency and supplier portals', note: 'partial' },
        { text: '12 role-based AI Agents', note: 'partial' }, { text: 'API keys for partner systems' }, { text: 'Integration with existing systems', note: 'service' },
      ],
      cta: 'Discuss Enterprise',
    },
    onpremise: {
      name: 'On-Premise', tagline: 'Installed on your own infrastructure',
      audience: 'Businesses that require their data on their own servers or private data centre.',
      includesPrev: 'Enterprise module scope or your selection, deployed with:',
      items: [
        { text: 'Docker on Linux, or Windows Server + IIS' }, { text: 'SQL Server 2014 or later' }, { text: 'Backup, restore and monitoring runbooks' },
        { text: 'Secrets and encryption keys managed by you' }, { text: 'Installation and operations handover', note: 'service' },
      ],
      cta: 'Get an On-Premise quote',
    },
  } as Record<PackageKey, PackageContent>,

  factorsEyebrow: 'Cost factors',
  factorsTitle: 'A LandCore quote is built from 10 factors',
  factorsLead: 'Each item is listed separately so you can see exactly what you pay for.',
  factors: [
    { title: 'Users', text: 'Internal users by role; customer / agency portal accounts are counted separately.' },
    { title: 'Projects', text: 'The number of projects and sub-zones run on the system at the same time.' },
    { title: 'Modules', text: 'The modules switched on: sales, contracts, finance, accounting, investment…' },
    { title: 'Data scale', text: 'Products, transactions, documents and the volume of data to migrate.' },
    { title: 'Deployment', text: 'Cloud, on-premise or hybrid; infrastructure, backup and monitoring needs.' },
    { title: 'API integration', text: 'Connections to accounting, banking, call-centre or website systems through partner API keys.' },
    { title: 'AI consumption', text: 'Model usage within the monthly budget you set; the AI API key is supplied by your business.' },
    { title: 'Implementation', text: 'Discovery, business-rule and approval configuration, data import, acceptance.' },
    { title: 'Training', text: 'Training for system administrators and for users by role.' },
    { title: 'Maintenance & support', text: 'Version updates and technical support within the scope agreed in the contract.' },
  ],

  tableEyebrow: 'Compare',
  tableTitle: 'Modules by package',
  tableLead: 'An indicative table based on LandCore’s real modules. Final packaging is confirmed in the quote for your business.',
  tablePick: 'Show modules for',
  tableModule: 'Module',
  cells: { yes: 'Included', option: 'Optional', no: 'Not included' } as Record<Cell, string>,
  tableGroups: [
    { title: 'Land & projects', rows: ['projects', 'planning', 'inventory', 'legal', 'investment'] },
    { title: 'Sales', rows: ['pricing', 'crm', 'sales', 'brokers', 'marketing', 'contracts'] },
    { title: 'Finance & operations', rows: ['finance', 'accounting', 'operations', 'handover'] },
    { title: 'Platform', rows: ['documents', 'analytics', 'portals', 'administration', 'ai'] },
  ] as { title: string; rows: (FeatureKey | 'ai')[] }[],
  moduleNames: {
    projects: 'Project management', planning: 'Project structure & planning', inventory: 'Land bank & inventory', legal: 'Legal & sales gate', investment: 'Investment analysis',
    pricing: 'Price lists & policies', crm: 'CRM', sales: 'Sales', brokers: 'Agencies & commissions', marketing: 'Marketing', contracts: 'Contracts',
    finance: 'Finance & collection', accounting: 'Accounting', operations: 'Procurement, budgets, assets', handover: 'Handover & customer care',
    documents: 'Documents & approvals', analytics: 'Analytics & reporting', portals: 'Customer, agency, supplier portals', administration: 'Administration & security', ai: 'AI Intelligence',
  } as Record<FeatureKey | 'ai', string>,
  tableNote: 'On-Premise has the Enterprise module scope or your selection; the difference is deployment on your own infrastructure.',

  faqTitle: 'Pricing FAQ',
  faq: [
    { q: 'Why doesn’t LandCore publish prices?', a: 'Cost depends on users, projects, modules, data scale, deployment, integration and AI usage. Quoting after we understand your needs keeps the proposal realistic and free of surprises.' },
    { q: 'Can we start with Starter and upgrade later?', a: 'Yes. All modules share one platform and one database, so you can add modules, projects or users when needed. The extension is quoted at that time.' },
    { q: 'How is AI charged?', a: 'AI is optional and off by default. You set a monthly budget on the AI administration screen; model costs depend on actual usage and the model provider you choose.' },
    { q: 'Does LandCore commit to an SLA?', a: 'Support levels and response times are agreed in the contract for the chosen service scope; this page does not publish a general SLA commitment.' },
    { q: 'What is the difference between Enterprise and On-Premise?', a: 'The module scope can be the same. Enterprise usually runs on cloud infrastructure; On-Premise is installed on your servers (Docker on Linux or Windows Server + IIS, SQL Server 2014 or later) and you manage data, backups and encryption keys.' },
    { q: 'What does a quote include?', a: 'Software (by users, projects, modules), implementation and data migration, integration, training, maintenance and support, and an AI cost estimate if you use AI – each as a separate line.' },
  ],

  finalTitle: 'Get a quote tailored to your business',
  finalText: 'Tell us your scale, number of projects and modules of interest. A LandCore specialist will confirm the scope before sending a quote.',
  finalNote: 'No list prices: every quote reflects the exact scope agreed with your business.',

  quiz: {
    eyebrow: 'Quick guide',
    title: 'Which package fits your business?',
    lead: 'Answer 4 questions for an indicative suggestion. The final package is agreed once a LandCore specialist understands your processes.',
    questions: [
      { id: 'projects', q: 'Projects in operation', options: [['s', '1 – 2 projects'], ['m', '3 – 5 projects'], ['l', '6 – 20 projects'], ['xl', 'More than 20']] },
      { id: 'scope', q: 'Main need today', options: [['s', 'Inventory, CRM, sales'], ['m', 'Plus contracts, collection, agencies'], ['l', 'Plus investment, accounting, handover'], ['xl', 'Everything, many legal entities, integration']] },
      { id: 'users', q: 'Internal users', options: [['s', 'Fewer than 30'], ['m', '30 – 100'], ['l', '101 – 300'], ['xl', 'More than 300']] },
      { id: 'deploy', q: 'Preferred deployment', options: [['cloud', 'Cloud'], ['onprem', 'Our own servers'], ['hybrid', 'Hybrid'], ['unsure', 'Not decided']] },
    ] as { id: string; q: string; options: [string, string][] }[],
    result: 'Indicative suggestion:',
    resultNote: 'This is only a suggestion based on your answers – not a quote or a scope commitment.',
    cta: 'Get a quote for this package', reset: 'Start over', pending: 'Answer all 4 questions to see a suggestion.',
  },

  leadPages: {
    contact: {
      metaTitle: 'Contact LandCore – talk to an expert', metaDescription: 'Contact the LandCore team about the real estate operating platform: projects, inventory, sales, contracts, finance and AI.',
      eyebrow: 'Contact', title: 'Talk to a LandCore expert',
      lead: 'Tell us about your business and what you need. A LandCore specialist will get in touch to understand it and suggest the right approach.',
      submit: 'Send request', aside: ['A conversation about your current process and bottlenecks', 'Suggested modules and rollout plan', 'No obligation, no sharing with third parties'],
    },
    demo: {
      metaTitle: 'Book a LandCore demo', metaDescription: 'Book a LandCore demo: see projects, inventory, holds, contracts, collection, reporting and AI on the real system with demo data.',
      eyebrow: 'Request a Demo', title: 'See LandCore running on the real system',
      lead: 'An online demo focused on the modules you choose, shown on the LandCore system with demo data.',
      submit: 'Request a Demo', aside: ['A demo of the modules you care about', 'Live Q&A with a product specialist', 'A suggested rollout plan after the demo'],
    },
    quote: {
      metaTitle: 'Request a custom LandCore quote', metaDescription: 'Request a LandCore quote: choose Starter, Business, Professional, Enterprise or On-Premise; a LandCore specialist confirms the scope before sending the quote.',
      eyebrow: 'Request a quote', title: 'Request a custom quote',
      lead: 'Share your scale, number of projects, modules and preferred deployment. The quote is itemised line by line.',
      submit: 'Request a quote', aside: ['Quoted by users, projects and modules', 'Implementation, integration, AI and support itemised', 'A demo on the real system before you decide'],
    },
  } as Record<'contact' | 'demo' | 'quote', LeadPageText>,
};
