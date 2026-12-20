// Lead form (Contact / Demo / Quote), call-back form and Thank-you page strings – part of ui.ts (ui.form, ui.callback, ui.thanks).
// Option codes must match LeadRules in api/src/LandcoreWeb.Api/Leads/LeadModels.cs.
import type { form as viForm, thanks as viThanks } from '../vi/leadForm';
type Opt = [string, string][];

export const form: typeof viForm = {
  asideTitle: 'What you get',
  fields: {
    fullName: 'Full name', companyName: 'Company', email: 'Email', phone: 'Phone number', jobTitle: 'Job title', industry: 'Industry',
    companySize: 'Company size', projectCount: 'Number of projects', modules: 'What you want to implement', modulesHint: 'Choose one or more modules',
    deploymentMode: 'Deployment', package: 'Package of interest', requirements: 'Your request', preferredDate: 'Preferred demo date',
    requirementsPlaceholder: 'For example: 3 projects on sale, we need inventory by sub-zone, holds through agencies and instalment receivables tracking…',
    consent: 'I agree that LandCore / xFlow AI may process this information to contact me, under the', consentLink: 'Privacy Policy',
    requiredHint: 'Required field', select: 'Select…', honeypot: 'Leave this field empty', optional: 'optional',
  },
  options: {
    industry: [
      ['DEVELOPER', 'Real estate developer'], ['INVESTMENT', 'Real estate investment company'], ['AGENCY', 'Sales agency / distributor'], ['BROKERAGE', 'Brokerage firm'],
      ['PROPERTY_MANAGEMENT', 'Property management'], ['INDUSTRIAL', 'Industrial real estate'], ['COMMERCIAL', 'Commercial real estate'], ['RESIDENTIAL', 'Residential real estate'], ['OTHER', 'Other'],
    ] as Opt,
    jobTitle: [
      ['OWNER_CEO', 'Owner / CEO'], ['BOARD', 'Executive board'], ['DIRECTOR', 'Division / department director'], ['MANAGER', 'Manager / deputy manager'],
      ['IT', 'IT / digital transformation'], ['SPECIALIST', 'Specialist'], ['OTHER', 'Other'],
    ] as Opt,
    companySize: [['1-50', 'Fewer than 50 staff'], ['51-200', '51 – 200 staff'], ['201-500', '201 – 500 staff'], ['501-1000', '501 – 1,000 staff'], ['1000+', 'More than 1,000 staff']] as Opt,
    projectCount: [['0', 'No project in progress yet'], ['1-2', '1 – 2 projects'], ['3-5', '3 – 5 projects'], ['6-10', '6 – 10 projects'], ['11-20', '11 – 20 projects'], ['20+', 'More than 20 projects']] as Opt,
    deploymentMode: [['CLOUD', 'Cloud'], ['ON_PREMISE', 'On-premise (our own servers)'], ['HYBRID', 'Hybrid'], ['UNDECIDED', 'Not decided yet']] as Opt,
    package: [['STARTER', 'Starter'], ['BUSINESS', 'Business'], ['PROFESSIONAL', 'Professional'], ['ENTERPRISE', 'Enterprise'], ['ON_PREMISE', 'On-Premise'], ['UNSURE', 'Not sure – need advice']] as Opt,
    modules: [
      ['PROJECTS', 'Project management'], ['PLANNING', 'Project structure & planning'], ['INVENTORY', 'Land bank & inventory'], ['LEGAL', 'Legal & sales gate'], ['INVESTMENT', 'Investment analysis'],
      ['PRICING', 'Price lists & policies'], ['CRM', 'CRM'], ['SALES', 'Sales'], ['BROKERS', 'Agencies & commissions'], ['MARKETING', 'Marketing'], ['CONTRACTS', 'Contracts'],
      ['FINANCE', 'Finance & collection'], ['ACCOUNTING', 'Accounting'], ['OPERATIONS', 'Procurement, budgets, assets'], ['HANDOVER', 'Handover & customer care'],
      ['DOCUMENTS', 'Documents & approvals'], ['ANALYTICS', 'Analytics & reporting'], ['PORTALS', 'Customer & agency portals'], ['ADMINISTRATION', 'Administration & security'], ['AI', 'AI Intelligence'],
    ] as Opt,
  },
  errors: {
    required: 'Please fill in this field.', email: 'Please enter a valid email address.', phone: 'Please enter a valid phone number (9–15 digits).',
    consent: 'Please accept the privacy policy to send your request.', modules: 'Choose at least one module.', tooLong: 'This text is too long.',
    summary: 'Please check the highlighted fields.', network: 'Your request could not be sent. Please check your connection and try again.',
    rateLimited: 'Too many requests. Please try again in a few minutes.', server: 'The system is busy. Please try again later.', invalid: 'Invalid value.',
  },
  groups: { contact: 'Contact details', company: 'Company', needs: 'Your needs' },
  selectAll: 'Select all', clearAll: 'Clear', selected: 'selected',
  nextTitle: 'What happens next',
  nextSteps: [
    { title: 'You get a request code', text: 'Your request is recorded and its code is shown as soon as you submit.' },
    { title: 'A specialist contacts you', text: 'A LandCore specialist gets in touch to understand your process, scale and modules of interest.' },
    { title: 'Demo or proposal', text: 'A demo on the real system, a rollout proposal or a quote matching the agreed scope.' },
  ],
  sending: 'Sending…',
  privacyNote: 'Your information is only used to contact you, is protected under personal data protection rules and is never shared with third parties.',
};


export const thanks: typeof viThanks = {
  metaTitle: 'Thank you for contacting us – LandCore',
  title: 'Thank you for your interest in LandCore.',
  text: 'A LandCore specialist will contact you to understand your needs and discuss a suitable approach.',
  quoteTitle: 'Your quote request has been received.',
  quoteText: 'A LandCore specialist will contact you to confirm the scope (users, projects, modules, deployment) before sending a quote.',
  demoTitle: 'Your demo request has been received.',
  demoText: 'A LandCore specialist will contact you to agree on a time and an agenda that follows your business processes.',
  code: 'Your reference',
  emailNote: 'If you entered an email address, you will receive a confirmation with your reference.',
  next: 'While you wait',
  links: { ai: 'Explore AI Intelligence', pricing: 'See LandCore packages', compare: 'LandCore vs spreadsheets', security: 'Security & compliance' },
};
