import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, ChevronDown, Lock } from 'lucide-react';
import type { PageDef } from '../i18n/routes';
import { useLocale } from '../i18n/context';
import { trailFor } from '../seo/head';
import { site } from '../config/site';
import { submitLead, type LeadPayload, type LeadType } from '../lib/api';
import { readAttribution } from '../lib/attribution';
import { track } from '../lib/analytics';
import { packageCode, packageFromParam } from '../content/pricing-keys';
import { Container } from '../components/ui';
import { PageHero } from '../components/PageHero';
import { CatalogLink } from '../components/CatalogLink';
import { ContactPanel, ScreenWithPhone } from '../components/HeroVisuals';

type Values = {
  fullName: string; companyName: string; jobTitle: string; phone: string; email: string; industry: string; companySize: string;
  projectCount: string; modules: string[]; deploymentMode: string; package: string; requirements: string; preferredDate: string; consent: boolean; website: string;
};
const empty: Values = { fullName: '', companyName: '', jobTitle: '', phone: '', email: '', industry: '', companySize: '', projectCount: '', modules: [], deploymentMode: '', package: '', requirements: '', preferredDate: '', consent: false, website: '' };
type Errors = Partial<Record<keyof Values, string>>;
type FormText = ReturnType<typeof useLocale>['c']['ui']['form'];

export const LEAD_CODE_KEY = 'lc_lead_code';
export const LEAD_TYPE_KEY = 'lc_lead_type';
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const maxLen: Partial<Record<keyof Values, number>> = { fullName: 120, companyName: 200, email: 200, phone: 40, requirements: 2000 };

/** ?segment= accepts solution / industry slugs or keys and the API code itself. */
/** Module codes grouped by the four product pillars (same pillars as the Features pages). */
const modulePillars: ['land' | 'development' | 'enterprise' | 'ai', string[]][] = [
  ['land', ['INVENTORY', 'PLANNING', 'LEGAL', 'INVESTMENT']],
  ['development', ['PROJECTS', 'PRICING', 'CRM', 'SALES', 'BROKERS', 'MARKETING', 'CONTRACTS', 'HANDOVER']],
  ['enterprise', ['FINANCE', 'ACCOUNTING', 'OPERATIONS', 'DOCUMENTS', 'PORTALS', 'ADMINISTRATION']],
  ['ai', ['ANALYTICS', 'AI']],
];

const segmentToIndustry: Record<string, string> = {
  developers: 'DEVELOPER', developer: 'DEVELOPER', investment: 'INVESTMENT', 'investment-companies': 'INVESTMENT', agencies: 'AGENCY', agency: 'AGENCY',
  brokerage: 'BROKERAGE', brokerages: 'BROKERAGE', 'property-management': 'PROPERTY_MANAGEMENT', industrial: 'INDUSTRIAL', commercial: 'COMMERCIAL', residential: 'RESIDENTIAL',
};

export function validate(v: Values, e: FormText['errors'], kind: LeadType) {
  const err: Errors = {};
  for (const k of ['fullName', 'companyName', 'phone', 'email', 'industry', 'companySize'] as const) if (!v[k].trim()) err[k] = e.required;
  if (v.email.trim() && !EMAIL.test(v.email.trim())) err.email = e.email;
  if (v.phone.trim() && !/^\d{9,15}$/.test(v.phone.replace(/[\s().+-]/g, ''))) err.phone = e.phone;
  if (kind !== 'CONTACT' && !v.modules.length) err.modules = e.modules;
  if (kind === 'QUOTE' && !v.deploymentMode) err.deploymentMode = e.required;
  for (const [k, n] of Object.entries(maxLen)) if (String(v[k as keyof Values]).length > n!) err[k as keyof Values] = e.tooLong;
  if (!v.consent) err.consent = e.consent;
  return err;
}

/** Numbered field group (top-level so inputs inside keep focus between renders). */
const Group = ({ n, title, children }: { n: number; title: string; children: ReactNode }) => (
  <div className="border-t border-line pt-7 first:border-0 first:pt-0"><fieldset className="min-w-0">
    <legend className="flex items-center gap-3 font-display text-[17px] font-semibold text-navy">
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-navy text-[13px] font-semibold text-gold-300" aria-hidden="true">{n}</span>{title}
    </legend>
    <div className="mt-5">{children}</div>
  </fieldset></div>
);

export function LeadForm({ page }: { page: PageDef }) {
  const { c, locale, path } = useLocale();
  const kind: LeadType = page.kind === 'demo' ? 'DEMO' : page.kind === 'quote' ? 'QUOTE' : 'CONTACT';
  const f = c.ui.form;
  const t = c.pricing.leadPages[kind === 'DEMO' ? 'demo' : kind === 'QUOTE' ? 'quote' : 'contact'];
  const navigate = useNavigate();
  const [v, setV] = useState<Values>(empty);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<'idle' | 'sending'>('idle');
  const [formError, setFormError] = useState<string | null>(null);
  const [fromPricing, setFromPricing] = useState(kind === 'QUOTE');
  const started = useRef<number>(0);
  const summaryRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  /** Moves focus to the first invalid field (the alert above the form is still announced). */
  const focusFirstInvalid = () => requestAnimationFrame(() => {
    const el = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalid="true"] input');
    if (el) { el.focus({ preventScroll: true }); el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } else summaryRef.current?.focus();
  });

  useEffect(() => {
    started.current = Date.now();
    const q = new URLSearchParams(window.location.search);
    const next: Partial<Values> = {};
    const seg = (q.get('segment') || '').trim();
    const ind = segmentToIndustry[seg.toLowerCase()] ?? (f.options.industry.some(([val]) => val === seg.toUpperCase()) ? seg.toUpperCase() : undefined);
    if (ind) next.industry = ind;
    const mods = (q.get('module') || '').split(',').map(m => m.trim().toUpperCase().replace(/-/g, '_')).filter(m => f.options.modules.some(([val]) => val === m));
    if (mods.length) next.modules = [...new Set(mods)];
    const pk = packageFromParam(q.get('plan') ?? q.get('package'));
    if (pk) { next.package = packageCode[pk]; if (pk === 'onpremise') next.deploymentMode = 'ON_PREMISE'; }
    if (q.get('source') === 'pricing' || pk) setFromPricing(true);
    if (Object.keys(next).length) setV(x => ({ ...x, ...next }));
  }, [f.options.industry, f.options.modules]);

  const set = <K extends keyof Values>(k: K, val: Values[K]) => { setV(x => ({ ...x, [k]: val })); if (errors[k]) setErrors(e => ({ ...e, [k]: undefined })); };
  const toggleModule = (m: string) => set('modules', v.modules.includes(m) ? v.modules.filter(x => x !== m) : [...v.modules, m]);

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    setFormError(null);
    const err = validate(v, f.errors, kind);
    setErrors(err);
    if (Object.values(err).some(Boolean)) {
      setFormError(f.errors.summary);
      focusFirstInvalid();
      return;
    }
    setStatus('sending');
    const payload: LeadPayload = {
      type: kind,
      fullName: v.fullName.trim(), companyName: v.companyName.trim(), jobTitle: v.jobTitle || undefined, phone: v.phone.trim(), email: v.email.trim(),
      industry: v.industry, companySize: v.companySize, projectCount: v.projectCount || undefined, modules: v.modules, deploymentMode: v.deploymentMode || undefined,
      requirements: v.requirements.trim(), preferredDate: kind === 'DEMO' ? v.preferredDate || undefined : undefined,
      consent: v.consent, consentVersion: site.consentVersion, locale, sourcePage: window.location.pathname, website: v.website,
      package: v.package || undefined, leadSource: fromPricing ? 'PRICING_PAGE' : 'WEBSITE', elapsedMs: Date.now() - started.current, ...readAttribution(),
    };
    const r = await submitLead(payload);
    setStatus('idle');
    if (r.ok) {
      try { sessionStorage.setItem(LEAD_CODE_KEY, r.code); sessionStorage.setItem(LEAD_TYPE_KEY, kind); } catch { /* storage unavailable */ }
      // No personal data: only the form type and the codes the visitor picked.
      track('submit_lead', { form_type: kind, modules: v.modules.join(','), package: payload.package, deployment: payload.deploymentMode, industry: v.industry, lead_source: payload.leadSource, locale });
      navigate(path('thanks'));
      return;
    }
    if (r.kind === 'validation' && r.fields) {
      const mapped: Errors = {};
      for (const k of Object.keys(r.fields)) if (k in empty) mapped[k as keyof Values] = k === 'email' ? f.errors.email : k === 'phone' ? f.errors.phone : f.errors.invalid;
      setErrors(mapped);
      setFormError(f.errors.summary);
      focusFirstInvalid();
      return;
    }
    setFormError(r.kind === 'rateLimited' ? f.errors.rateLimited : r.kind === 'network' ? f.errors.network : f.errors.server);
    requestAnimationFrame(() => summaryRef.current?.focus());
  }

  const fld = f.fields;
  const input = (k: keyof Values) => `mt-1.5 block h-12 w-full rounded-lg border bg-white px-3.5 text-[15px] text-ink shadow-sm outline-none transition placeholder:text-ink-soft/70 focus:border-navy focus:ring-2 focus:ring-teal-600/25 ${errors[k] ? 'border-red-600 bg-red-50/40' : 'border-line-strong hover:border-navy/40'}`;
  const aria = (k: keyof Values) => ({ 'aria-invalid': errors[k] ? true : undefined, 'aria-describedby': errors[k] ? `err-${k}` : undefined });
  const Err = ({ k }: { k: keyof Values }) => (errors[k] ? <p id={`err-${k}`} className="mt-1.5 flex items-center gap-1.5 text-[13.5px] font-medium text-red-700"><AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />{errors[k]}</p> : null);
  const Label = ({ k, text, req }: { k: string; text: string; req?: boolean }) => (
    <label htmlFor={`f-${k}`} className="text-[14px] font-semibold text-ink">{text}{req ? <span className="text-red-700" aria-hidden="true"> *</span> : <span className="font-normal text-ink-soft"> ({fld.optional})</span>}</label>
  );
  const select = (k: 'industry' | 'jobTitle' | 'companySize' | 'projectCount' | 'deploymentMode' | 'package', req = false) => (
    <div>
      <Label k={k} text={fld[k]} req={req} />
      <div className="relative">
        <select id={`f-${k}`} name={k} value={v[k]} required={req} aria-required={req || undefined} onChange={e => set(k, e.target.value)} className={`${input(k)} cursor-pointer appearance-none pr-10 ${v[k] ? '' : 'text-ink-soft'}`} {...aria(k)}>
          <option value="">{fld.select}</option>
          {f.options[k].map(([val, label]) => <option key={val} value={val}>{label}</option>)}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-[calc(50%-3px)] text-ink-soft" aria-hidden="true" />
      </div>
      <Err k={k} />
    </div>
  );
  const text = (k: 'fullName' | 'companyName' | 'phone' | 'email', type: string, autoComplete: string) => (
    <div>
      <Label k={k} text={fld[k]} req />
      <input id={`f-${k}`} name={k} type={type} value={v[k]} required aria-required autoComplete={autoComplete} maxLength={maxLen[k]} onChange={e => set(k, e.target.value)} className={input(k)} {...aria(k)} />
      <Err k={k} />
    </div>
  );
  const modulesRequired = kind !== 'CONTACT';
  const modLabel = Object.fromEntries(f.options.modules) as Record<string, string>;
  const setGroup = (codes: string[], on: boolean) => set('modules', on ? [...new Set([...v.modules, ...codes])] : v.modules.filter(m => !codes.includes(m)));

  return (
    <>
      <PageHero trail={trailFor(page, locale)} eyebrow={t.eyebrow} title={t.title} lead={t.lead}
        aside={kind === 'DEMO' ? <div className="hidden lg:block"><ScreenWithPhone shot="dashCashflow" phone="mobileDashSales" label={c.ui.heroVisual.webAndMobile} caption={c.ui.heroVisual.demoCaption} testId="hero-visual-demo" /></div>
          : kind === 'CONTACT' ? <div className="hidden lg:block"><ContactPanel /></div> : undefined} />

      <section className="bg-offwhite pb-20 pt-10 sm:pb-24 sm:pt-14">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] lg:gap-12">
            <form ref={formRef} noValidate onSubmit={onSubmit} className="min-w-0 rounded-2xl bg-white p-6 shadow-card ring-1 ring-line sm:p-9" aria-labelledby="form-title" data-testid="lead-form" data-lead-type={kind}>
              <h2 id="form-title" className="sr-only">{t.title}</h2>
              <div ref={summaryRef} tabIndex={-1} role="alert" aria-live="assertive" className="outline-none">
                {formError && <p className="mb-6 flex items-start gap-2.5 rounded-lg bg-red-50 px-4 py-3 text-[14.5px] font-medium text-red-800 ring-1 ring-red-200"><AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />{formError}</p>}
              </div>
              <p className="mb-7 text-[13px] text-ink-soft"><span className="text-red-700">*</span> {fld.requiredHint}</p>

              <div className="space-y-7">
                <Group n={1} title={f.groups.contact}>
                  <div className="grid gap-5 sm:grid-cols-2">
                    {text('fullName', 'text', 'name')}
                    {select('jobTitle')}
                    {text('email', 'email', 'email')}
                    {text('phone', 'tel', 'tel')}
                  </div>
                </Group>

                <Group n={2} title={f.groups.company}>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div className="sm:col-span-2">{text('companyName', 'text', 'organization')}</div>
                    {select('industry', true)}
                    {select('companySize', true)}
                    {select('projectCount')}
                    {select('deploymentMode', kind === 'QUOTE')}
                  </div>
                </Group>

                <Group n={3} title={f.groups.needs}>
                  {kind !== 'CONTACT' && (
                    <div className="mb-6 grid gap-5 sm:grid-cols-2">
                      {kind === 'QUOTE' ? select('package') : (
                        <div>
                          <Label k="preferredDate" text={fld.preferredDate} />
                          <input id="f-preferredDate" name="preferredDate" type="date" value={v.preferredDate} min={new Date(Date.now() + 864e5).toISOString().slice(0, 10)} onChange={e => set('preferredDate', e.target.value)} className={input('preferredDate')} />
                        </div>
                      )}
                    </div>
                  )}
                  <div role="group" aria-labelledby="lbl-modules" aria-describedby={errors.modules ? 'err-modules' : 'hint-modules'} data-invalid={errors.modules ? 'true' : undefined}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p id="lbl-modules" className="text-[14px] font-semibold text-ink">{fld.modules}{modulesRequired ? <span className="text-red-700" aria-hidden="true"> *</span> : <span className="font-normal text-ink-soft"> ({fld.optional})</span>}</p>
                      {v.modules.length > 0 && <p className="text-[13px] font-medium text-navy"><span className="tabular">{v.modules.length}</span> {f.selected}</p>}
                    </div>
                    <p id="hint-modules" className="mt-1 text-[13px] text-ink-soft">{fld.modulesHint}</p>
                    <div className={`mt-3 divide-y divide-line rounded-xl ring-1 ${errors.modules ? 'ring-red-600' : 'ring-line'}`}>
                      {modulePillars.map(([pillar, codes]) => {
                        const all = codes.every(m => v.modules.includes(m));
                        return (
                          <div key={pillar} className="p-4">
                            <div className="mb-2.5 flex items-center justify-between gap-3">
                              <p className="text-[13px] font-semibold text-gold-700">{c.ui.pillars[pillar].name}</p>
                              <button type="button" onClick={() => setGroup(codes, !all)} className="rounded px-1.5 py-0.5 text-[12.5px] font-semibold text-navy underline-offset-2 hover:underline">{all ? f.clearAll : f.selectAll}</button>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {codes.map(val => {
                                const on = v.modules.includes(val);
                                return (
                                  <label key={val} className={`relative inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full px-3.5 py-1.5 text-[14px] ring-1 ring-inset transition focus-within:ring-2 focus-within:ring-teal-600 ${on ? 'bg-navy font-medium text-white ring-navy' : 'bg-white text-ink ring-line-strong hover:ring-navy/40'}`}>
                                    <input type="checkbox" name="modules" value={val} checked={on} onChange={() => toggleModule(val)} className="sr-only" />
                                    {on ? <CheckCircle2 className="h-4 w-4 text-gold-300" aria-hidden="true" /> : <span className="h-4 w-4 rounded-full border border-line-strong" aria-hidden="true" />}
                                    {modLabel[val] ?? val}
                                  </label>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    <Err k="modules" />
                  </div>

                  <div className="mt-6">
                    <Label k="requirements" text={fld.requirements} />
                    <textarea id="f-requirements" name="requirements" rows={4} maxLength={2000} value={v.requirements} placeholder={fld.requirementsPlaceholder} onChange={e => set('requirements', e.target.value)} className={`${input('requirements')} h-auto py-3`} {...aria('requirements')} />
                    <Err k="requirements" />
                  </div>
                </Group>
              </div>

              {/* Honeypot: hidden from people and assistive tech; bots that fill it are rejected server-side. */}
              <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
                <label htmlFor="f-website">{fld.honeypot}</label>
                <input id="f-website" name="website" type="text" tabIndex={-1} autoComplete="off" value={v.website} onChange={e => set('website', e.target.value)} />
              </div>

              <div className="mt-8 border-t border-line pt-6">
                <label className="flex cursor-pointer gap-3 text-[14px] leading-relaxed text-ink">
                  <input id="f-consent" type="checkbox" name="consent" checked={v.consent} aria-required onChange={e => set('consent', e.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-[#0B1F3B]" {...aria('consent')} />
                  <span>{fld.consent} <Link to={path('privacy')} className="font-semibold text-navy underline" target="_blank">{fld.consentLink}</Link>.<span className="text-red-700" aria-hidden="true"> *</span></span>
                </label>
                <Err k="consent" />
              </div>

              <button type="submit" disabled={status === 'sending'} aria-busy={status === 'sending' || undefined}
                className="mt-7 inline-flex h-[52px] w-full items-center justify-center rounded-lg bg-gold-sheen px-6 text-[15.5px] font-semibold text-navy shadow-gold transition hover:brightness-[1.06] disabled:opacity-70 sm:w-auto sm:min-w-[240px]">
                {status === 'sending' ? f.sending : t.submit}
              </button>
            </form>

            <aside className="min-w-0 space-y-5 lg:sticky lg:top-28 lg:self-start">
              <div className="on-dark rounded-2xl bg-navy p-6 text-white sm:p-7">
                <h2 className="font-display text-[18px] font-semibold">{f.nextTitle}</h2>
                <ol className="mt-5 space-y-5">
                  {f.nextSteps.map((st, i) => (
                    <li key={st.title} className="relative flex gap-4">
                      {i < f.nextSteps.length - 1 && <span className="absolute left-[15px] top-9 h-[calc(100%-0.75rem)] w-px bg-white/15" aria-hidden="true" />}
                      <span className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold text-[13px] font-semibold text-navy">{i + 1}</span>
                      <div>
                        <p className="text-[15px] font-semibold">{st.title}</p>
                        <p className="mt-1 text-[14px] leading-relaxed text-white/70">{st.text}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
              <div className="rounded-2xl bg-white p-6 ring-1 ring-line sm:p-7">
                <h2 className="font-display text-[17px] font-semibold text-navy">{f.asideTitle}</h2>
                <ul className="mt-4 space-y-3">{t.aside.map(a => <li key={a} className="flex gap-2.5 text-[14.5px] leading-relaxed text-ink"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-teal-700" aria-hidden="true" />{a}</li>)}</ul>
                <p className="mt-6 flex gap-2.5 border-t border-line pt-5 text-[13.5px] leading-relaxed text-ink-muted"><Lock className="mt-0.5 h-4 w-4 shrink-0 text-navy" aria-hidden="true" />{f.privacyNote}</p>
              </div>
              {kind === 'CONTACT' && <div className="rounded-2xl bg-white p-5 ring-1 ring-line sm:px-7"><CatalogLink placement="contact_aside" /></div>}
            </aside>
          </div>
        </Container>
      </section>
    </>
  );
}
