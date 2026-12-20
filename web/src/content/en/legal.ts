import type { LegalContent, LegalSection } from '../vi/legal';

const privacy: LegalContent['privacy'] = {
  metaTitle: 'Privacy and personal data protection policy | LandCore',
  metaDescription: 'How LandCore / xFlow AI collects, uses, stores and protects the personal data you provide through landcore.vn, in line with Vietnam's 2025 Personal Data Protection Law.',
  title: 'Privacy and personal data protection policy',
  updatedLabel: 'Version',
  intro: 'This policy explains how xFlow AI – the developer of LandCore – processes the personal data you provide when using this website, in line with Vietnam's Law on Personal Data Protection No. 91/2025/QH15, its implementing regulations and related Vietnamese law.',
  sections: [
    { title: '1. Data controller and processor', paragraphs: ['xFlow Technology Company Limited (xFlow AI) – tax code 0319263941, head office: No. 19, Street 32, Rio Vista Urban Area, Phuoc Long Ward, Ho Chi Minh City – develops and provides LandCore and is the controller and processor of personal data collected through this website.'] },
    { title: '2. Data we collect', items: [
      'Data you enter in the consultation / demo / quote forms: full name, company, job title, phone, email, industry / business type, company size, number of projects, package of interest, modules of interest, preferred deployment model, request details and preferred contact time.',
      '“Call me back” form: only your name and phone number.',
      'Resource download form: full name, work email, company name and the resource you chose.',
      'Answers in the package suggestion tool (pricing page) are processed only in your browser and are not sent to our server, unless you go on to submit the quote form.',
      'Technical data sent with the request: time, page the form was submitted from, referrer and campaign parameters (UTM), language and browser. IP addresses are stored only as a one-way hash for spam prevention; the raw IP is not stored.',
      'Proof of consent: the policy version you agreed to and the time of consent.',
      'If the company enables analytics tools (Google Analytics, Google Tag Manager, Meta Pixel), those tools may use cookies to measure visits under their providers’ own policies.',
    ] },
    { title: '3. Purposes', items: [
      'Contacting you, arranging a demo and answering your request.',
      'Sending a confirmation email that your request was received (when you give an email) and providing the resource you asked to download.',
      'Calling you back when you use “Call me back”.',
      'Managing the consultation internally (status, owner, contact history, and a priority computed automatically from the request type, package, company size and number of projects you state – never used for decisions with legal effect on you).',
      'Measuring marketing channel performance in aggregate.',
      'Preventing spam and form abuse.',
    ], paragraphs: ['We do not sell, rent or share your personal data with third parties for marketing.'] },
    { title: '4. Legal basis', paragraphs: ['Data is processed on the basis of your consent, given by ticking the consent box before submitting the form. The form cannot be submitted without it.'] },
    { title: '5. Retention', paragraphs: ['Consultation data is kept as long as needed for the purposes above and at most 24 months after the last contact, unless you ask for earlier deletion or the law requires longer retention.'] },
    { title: '6. Security', items: [
      'Data is transmitted over encrypted HTTPS connections.',
      'Data is stored in an internal database; only authorised staff can access it through an authenticated admin area.',
      'No sensitive information is stored in the browser; all admin actions are logged.',
      'Only administrator (ADMIN) accounts can export the request list to a CSV file for internal work; every export is logged. Exported files must be kept as internal data and deleted once no longer needed.',
    ] },
    { title: '7. Your rights', items: [
      'To be informed about processing; to access and correct your data.',
      'To withdraw consent; to request deletion or restriction of processing.',
      'To object to processing; to lodge complaints as provided by law.',
    ], paragraphs: ['Withdrawing consent does not affect the lawfulness of processing carried out before the withdrawal.'] },
    { title: '8. Contact', paragraphs: ['To exercise these rights or ask about this policy, please send a request through the consultation form (write “Personal data request” in the requirements field) or via the contact channels published in the footer. We will respond within the time required by law.'] },
    { title: '9. Changes', paragraphs: ['When this policy changes, the new version will be published on this page. Every consultation request is stored with the policy version you agreed to.'] },
  ] as LegalSection[],
};

const terms: LegalContent['terms'] = {
  metaTitle: 'Website terms of use | LandCore',
  metaDescription: 'Terms of use for landcore.vn: nature of the information, product screenshots, intellectual property, links and limitation of liability.',
  title: 'Website terms of use',
  updatedLabel: 'Version',
  intro: 'By accessing and using landcore.vn you agree to the terms below. They apply to this product website; use of the LandCore software itself is governed by the service agreement signed separately with each customer.',
  sections: [
    { title: '1. Operator', paragraphs: ['This website is operated by xFlow Technology Company Limited (xFlow AI) – tax code 0319263941 – to present the LandCore platform.'] },
    { title: '2. Nature of the information', items: [
      'Content on this website presents the product and shares general knowledge; it is not legal, tax, accounting or investment advice.',
      'Capabilities are labelled “Available”, “Partially available” or “Roadmap”. The scope actually delivered to each customer is defined in the proposal and contract.',
      'No fixed prices are published; costs are quoted according to requirements, scale and deployment model.',
    ] },
    { title: '3. Product screenshots', paragraphs: ['Product screenshots are captured from the real system using fictional demo data. Project names, customers, phone numbers, emails and figures shown do not belong to any real organisation or person. The interface may change between releases.'] },
    { title: '4. Intellectual property', paragraphs: ['The LandCore brand, logo, content, images and design of this website are owned by xFlow AI or used lawfully. You may quote articles for non-commercial purposes with attribution and a link to the original page; any other reproduction requires written permission.'] },
    { title: '5. Acceptable use', items: [
      'Do not submit false information, other people’s data without their consent, or unlawful content through the forms.',
      'Do not overload the site, scan for vulnerabilities, scrape data without permission or attempt unauthorised access.',
    ] },
    { title: '6. Links', paragraphs: ['This website may link to third-party sites (for example legal texts); we are not responsible for their content. The “Sign in” link leads to the LandCore application, which only users provisioned by their company can access.'] },
    { title: '7. Limitation of liability', paragraphs: ['We strive to keep information accurate and up to date but do not warrant that the website is uninterrupted or error-free. To the extent permitted by law, xFlow AI is not liable for losses arising from reliance on website content without appropriate professional advice.'] },
    { title: '8. Governing law', paragraphs: ['These terms are governed by the laws of Vietnam. They may be updated; the current version is always published on this page.'] },
  ] as LegalSection[],
};

export const legal: LegalContent = { privacy, terms, version: '2026-12' };
