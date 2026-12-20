// "Security & compliance" and "System architecture" pages – same scope and facts as content/vi/tech.ts.
import type { ArchitectureContent, SecurityContent } from '../vi/tech';

export const security: SecurityContent = {
  metaTitle: 'LandCore Security & Compliance – Permissions, Legal-Entity Isolation, Encryption, Audit | LandCore',
  metaDescription: 'How LandCore protects real estate business data: server-side authorisation, tenant and legal-entity isolation with Row-Level Security, encrypted personal data, two-factor authentication, four-eyes control, audit logs, malware scanning and limits for AI.',
  eyebrow: 'Security & compliance',
  title: 'Customer, transaction and cash data protected at every layer.',
  lead: 'Customer records, price lists, contracts and receivables are a real estate company’s most sensitive assets. LandCore protects them with independent layers – sign-in, permissions, database, documents and operations – mapped against the OWASP ASVS 4.0.3 Level 2 checklist.',

  principlesTitle: 'Four design principles',
  principles: [
    { title: 'Deny by default', text: 'Every action is authorised on the server before any data is read or written; no permission, no data.' },
    { title: 'Isolation in the data layer', text: 'Tenants and legal entities are separated by Row-Level Security in the database, not only in the user interface.' },
    { title: 'Two people for critical work', text: 'Maker and checker differ: role grants, receipts, journal entries, contracts and legal verification all need a second person.' },
    { title: 'Every change leaves a trail', text: 'An append-only audit log with correlation ids traces each request to the action it caused.' },
  ],

  layersEyebrow: 'Layers of protection',
  layersTitle: 'Eight layers of protection in LandCore',
  layersLead: 'Everything below exists in today’s code base and is covered by automated tests; current limitations are listed separately at the end of the page.',
  techDetails: 'Technical details (for IT teams)',
  layers: [
    { icon: 'identity', title: 'Identity & sign-in', summary: 'Strong passwords, two-factor authentication, short sessions.', plain: 'A stolen password alone is not enough to get in, and stolen sessions are revoked.', items: [
      'Passwords of at least 12 characters with weak-password checks; stored with salted PBKDF2 hashing',
      'Temporary account lockout after repeated failures, plus per-IP sign-in rate limits',
      'Two-factor authentication with TOTP apps; step-up re-authentication before sensitive actions',
      '15-minute JWT access tokens; rotating refresh tokens stored hashed in HttpOnly, Secure, SameSite=Strict cookies',
      'Changing a password or locking an account revokes sessions on the very next request',
    ] },
    { icon: 'access', title: 'Permissions & data isolation', summary: 'Right person, right tenant, right legal entity, right project.', plain: 'Staff see only what they are assigned; one legal entity’s data never leaks into another’s.', items: [
      'Roles and fine-grained permissions declared per module, checked on the server before every read and write',
      'SQL Server Row-Level Security isolates tenants and legal entities; scopes by legal entity / project',
      'Records outside the user’s scope return “not found”, without revealing that they exist',
      'Critical role grants go through two-person approval; some permissions are human-only (never granted to AI or API keys)',
    ] },
    { icon: 'workflow', title: 'Business controls', summary: 'Four eyes, approval thresholds, replay protection.', plain: 'Nobody creates and approves the same critical document alone.', items: [
      'Versioned approval engine: multi-step, value thresholds, SLAs, delegation, return, withdrawal, full history',
      'Maker ≠ checker across workflows; approving your own request is refused',
      'Mandatory Idempotency-Key on create requests against duplicates; optimistic locking against overwrites',
      'The sales gate blocks holds, deposits and contracts until a sub-zone’s legal file is complete',
    ] },
    { icon: 'data', title: 'Data protection', summary: 'Encrypted personal data, controlled documents.', plain: 'Customer phone numbers and ID documents are encrypted; uploads are scanned before they are stored.', items: [
      'Personal data encrypted with AES-256-GCM and key ids, plus HMAC hashes for lookup without decryption',
      'Uploads: content-based type checks, fail-closed ClamAV malware scanning, stored outside the web root under random names',
      'Append-only document versions, confidentiality levels, downloads through signed links valid for 5 minutes',
      'Responses carrying tokens are never cached; generic error messages reveal no server details',
    ] },
    { icon: 'app', title: 'Application & API', summary: 'Parameterised queries, XSS / CSRF protection, revocable API keys.', plain: 'Common web attacks are blocked by design.', items: [
      'Parameterised database queries (Dapper); business formulas run in a sandboxed evaluator',
      'CSP forbids inline scripts and eval; React escapes content automatically',
      'The API accepts Bearer tokens in headers only; the refresh cookie is path-restricted against CSRF',
      'Partner API keys stored hashed, revocable and rate-limited',
    ] },
    { icon: 'monitor', title: 'Logging & monitoring', summary: 'Audit log, structured logs, operational metrics.', plain: 'Know who did what and when, and spot problems early.', items: [
      'Append-only audit log: sign-ins, permission changes, business actions, data exports – with correlation ids',
      'A read-only Activity Log screen with personal data masked, filtered by legal entity',
      'Structured JSON logs recording ids only; X-Request-Id carried end to end',
      'Prometheus, Loki and Grafana monitoring; per-component readiness checks',
    ] },
    { icon: 'ai', title: 'Limits for AI', summary: 'Off by default, read-only, runs with the asker’s permissions.', plain: 'AI sees only what the asker may see and never writes data on its own.', items: [
      'The AI Gateway is off by default; it is enabled only with an approved data policy per data class and a monthly budget',
      'AI tools are read-only and run with the asker’s permissions and legal-entity scope',
      'Guardrails block forbidden actions, flag prompt injection and redact personal data; append-only logs',
      'A 119-case evaluation suite (routing, permissions & entities, numbers, refusals, injection) and number-grounding checks',
    ] },
    { icon: 'ops', title: 'Deployment & operations', summary: 'Non-root containers, TLS, rehearsed backups.', plain: 'Infrastructure follows a hardened configuration with a plan for incidents.', items: [
      'Non-root Docker images, chiseled .NET images (no shell), read-only root file systems',
      'Only Nginx is exposed: TLS 1.2/1.3, HSTS, CSP, rate limits; internal endpoints are not public',
      'Separate database logins: application (no DDL, subject to RLS), background jobs, schema migration, backup',
      'Full / differential / log backups, off-site copies, point-in-time restore and restore drills',
      'Dependency and image vulnerability scanning in CI',
    ] },
  ],

  verifyTitle: 'How it is verified',
  verifyLead: 'Security is mapped against the OWASP ASVS 4.0.3 Level 2 checklist and checked by automated tests running on a real SQL Server.',
  verifyStats: [
    { value: 'ASVS L2', label: 'OWASP ASVS 4.0.3 requirements mapped to the code, with test hints for penetration testers' },
    { value: '119', label: 'AI quality evaluation cases, where data leaks / writes must be zero' },
    { value: '15 min', label: 'access-token lifetime; refresh tokens rotate on every use' },
    { value: '5 min', label: 'lifetime of signed document download links' },
  ],
  verifyItems: [
    'Integration tests on a real SQL Server for tenant / legal-entity isolation, permissions, four-eyes control and AI',
    'Tests run both in modern SQL Server mode and in SQL Server 2014 compatibility mode',
    'Dependency (NuGet, npm) and container image scanning in CI; critical vulnerabilities block a release',
    'The ASVS checklist states the status of each requirement: Implemented / Partial / Depends on operations',
  ],
  verifyNote: 'This is an internal mapping and internal testing, not third-party certification. LandCore does not yet hold ISO 27001 certification or an independent penetration test report.',

  openTitle: 'Limitations we state openly',
  open: [
    'Single sign-on (SSO / SAML) and passkeys are not supported yet.',
    'No independent penetration test yet; we recommend one before production use.',
    'Container images are not signed yet and no WAF is built in.',
    'No tool yet to re-encrypt existing personal data when encryption keys are rotated.',
    'The Windows Server 2016 + IIS installation package is complete but has not yet been run on a real WS2016 server.',
  ],

  sharedTitle: 'Your responsibilities when self-hosting (on-premise)',
  sharedLead: 'When LandCore runs on your infrastructure, some layers of protection belong to your operations team. The LandCore team guides you through the runbook during implementation.',
  shared: [
    'Firewalls, operating-system updates, TLS certificates and server access',
    'Backup schedules, backup storage and regular restore drills',
    'Managing secrets, personal-data encryption keys and administrator accounts',
    'Password policy, two-factor authentication and periodic access reviews',
  ],
  architectureLink: 'See the system architecture',
  privacyLink: 'Website privacy policy',

  faqTitle: 'Security FAQ',
  faq: [
    { q: 'Where is our data stored?', a: 'LandCore can be deployed in the cloud or on-premise. On-premise, the database and file store sit on servers your company manages.' },
    { q: 'Can staff of one legal entity see another entity’s data?', a: 'Not unless they are given that scope. Row-Level Security filters every query by tenant and legal entity; out-of-scope records return “not found”.' },
    { q: 'Can the AI approve or write data on its own?', a: 'No. AI tools are read-only and run with the asker’s permissions; the highest level is a draft for the user to review. AI never approves anything.' },
    { q: 'Is LandCore certified?', a: 'Not yet. This page describes our ASVS mapping and internal testing. When a certification or independent test is completed, we will publish it with its scope.' },
  ],
};

export const architecture: ArchitectureContent = {
  metaTitle: 'LandCore System Architecture – one data platform for real estate businesses | LandCore',
  metaDescription: 'LandCore architecture: a modular monolith on .NET 8 and SQL Server, one database for every module, Row-Level Security by legal entity, partner API, a governed AI Gateway; deployed with Docker on Linux or Windows Server + IIS, SQL Server 2014 and later.',
  eyebrow: 'System architecture',
  title: 'One unified data platform – with control at every step.',
  lead: 'Every LandCore module – land bank, projects, sales, contracts, collections, accounting – shares one database and one permission layer. Each action passes through four stages, and every stage is controlled.',

  diagramTitle: 'One action, four stages',
  diagramLead: 'Example: a salesperson places a hold on a unit.',
  diagramAria: 'LandCore architecture diagram with four stages and a surrounding protection layer',
  blocks: [
    { icon: 'users', step: '1', title: 'Users', text: 'Work in the browser on desktop, tablet or phone; the interface follows their permissions.', tech: 'React 18 · TypeScript' },
    { icon: 'gate', step: '2', title: 'Access gateway', text: 'Encrypted connections, rate limits and security headers; the only entry point exposed to the outside.', tech: 'Nginx / IIS · TLS 1.2+' },
    { icon: 'server', step: '3', title: 'LandCore server', text: 'Checks permissions and business rules (sales gate, hold quotas) and writes the audit log.', tech: 'ASP.NET Core 8 · Dapper' },
    { icon: 'database', step: '4', title: 'Database', text: 'One database for every module; Row-Level Security isolates tenants and legal entities.', tech: 'SQL Server 2014+' },
  ],
  shieldTitle: 'A protection layer around all four stages',
  shield: [
    { icon: 'log', text: 'Append-only audit log for critical actions' },
    { icon: 'radar', text: 'Prometheus, Loki and Grafana monitoring with readiness checks' },
    { icon: 'backup', text: 'Full / differential / log backups, point-in-time restore, drills' },
    { icon: 'test', text: 'Automated tests on a real SQL Server before every release' },
  ],
  connectTitle: 'Connecting to other systems',
  connects: [
    { title: 'Partner API', text: 'API keys stored hashed, revocable' },
    { title: 'Events & automation rules', text: 'Reliable outbox delivery; event-driven automation rules' },
    { title: 'Email', text: 'Notifications and scheduled reports' },
    { title: 'AI models', text: 'Through the AI Gateway; Anthropic supported today, with your own key' },
  ],

  assurancesTitle: 'Six things LandCore’s architecture guarantees',
  assurancesLead: 'A summary for executives – technical details are on the Security & compliance page.',
  assurances: [
    { icon: 'home', title: 'You choose where data lives', text: 'Cloud or your own servers, including Windows Server + IIS with SQL Server 2014.' },
    { icon: 'eye', title: 'Clear rules on who sees what', text: 'Role-based permissions, legal-entity and project scopes; customers and agencies see only their own data on the portals.' },
    { icon: 'key', title: 'Personal data is encrypted', text: 'Customer personal data is encrypted with AES-256-GCM; documents download through expiring links.' },
    { icon: 'log', title: 'Every change leaves a trail', text: 'Append-only audit log; approved documents are corrected by reversal entries, never overwritten.' },
    { icon: 'backup', title: 'A plan for incidents', text: 'Backup and restore runbook, restore drills and an upgrade procedure with a rollback point.' },
    { icon: 'ai', title: 'AI does not decide', text: 'AI is off by default and reads only within the asker’s permissions; approvals always stay with people.' },
  ],

  numbersTitle: 'Architecture in numbers',
  numbersNote: 'From LandCore technical documentation and source code at the time of publication.',
  numbers: [
    { value: '1', label: 'database for every module, with shared master data' },
    { value: '4', label: 'separate database logins: application, background jobs, migration, backup' },
    { value: '14', label: 'role-based AI Agents, each with a versioned definition' },
    { value: '2014+', label: 'supported SQL Server versions, including compatibility mode' },
  ],

  stackTitle: 'Technology stack',
  stackLead: 'Mainstream, long-term-supported technologies – easy to find people to run them.',
  stack: [
    { label: 'Front end', items: 'React 18, TypeScript, Vite, Tailwind – runs in modern browsers on desktop and mobile' },
    { label: 'Application server', items: 'ASP.NET Core 8 (modular monolith), Dapper, Hangfire background jobs' },
    { label: 'Database', items: 'Microsoft SQL Server 2014 and later; native Row-Level Security from 2016, emulated on 2014' },
    { label: 'File storage', items: 'S3-compatible storage, ClamAV malware scanning' },
    { label: 'Deployment', items: 'Docker on Linux (Nginx) or Windows Server + IIS; Prometheus, Loki, Grafana monitoring' },
  ],

  notesTitle: 'Notes',
  notes: [
    'The Windows Server 2016 + IIS installation package is complete but has not yet been run on a real WS2016 server.',
    'There is no separate mobile app yet: the system runs in the phone’s browser.',
    'Bank connectivity is through CSV / XLSX statement import; there is no direct bank API yet.',
  ],
  securityLink: 'See security & compliance details',

  faqTitle: 'Frequently asked questions',
  faq: [
    { q: 'What infrastructure do we need for on-premise?', a: 'A Linux server running Docker, or Windows Server + IIS, plus SQL Server 2014 or later. The LandCore team reviews your environment and proposes a configuration before implementation.' },
    { q: 'Can LandCore connect to other software?', a: 'Yes, through the API with partner API keys. Integration with each system is quoted separately.' },
    { q: 'Does the system scale with the number of projects?', a: 'Projects, sub-zones and legal entities share one platform; adding a project or legal entity is configuration, not a new installation.' },
  ],
};
