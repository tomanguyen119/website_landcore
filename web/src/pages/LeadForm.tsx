import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Lock } from 'lucide-react';
import type { PageDef } from '../i18n/routes';
import { useLocale } from '../i18n/context';
import { trailFor } from '../seo/head';
import { site } from '../config/site';
import { submitLead, type LeadPayload, type LeadType } from '../lib/api';
import { readAttribution } from '../lib/attribution';
import { track } from '../lib/analytics';
import { packageCode, packageFromParam } from '../content/pricing-keys';
import { Container } from '../components/ui';
import { Breadcrumbs } from '../components/Breadcrumbs';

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
      requestAnimationFrame(() => summaryRef.current?.focus());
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
    } else setFormError(r.kind === 'rateLimited' ? f.errors.rateLimited : r.kind === 'network' ? f.errors.network : f.errors.server);
    requestAnimationFrame(() => summaryRef.current?.focus());
  }

  const fld = f.fields;
  const input = (k: keyof Values) => `mt-1.5 block w-full rounded-lg border bg-white px-3.5 py-2.5 text-[15px] text-ink shadow-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20 ${errors[k] ? 'border-red-500' : 'border-slate-300'}`;
  const aria = (k: keyof Values) => ({ 'aria-invalid': errors[k] ? true : undefined, 'aria-describedby': errors[k] ? `err-${k}` : undefined });
  const Err = ({ k }: { k: keyof Values }) => (errors[k] ? <p id={`err-${k}`} className="mt-1 text-[13px] font-medium text-red-700">{errors[k]}</p> : null);
  const Label = ({ k, text, req }: { k: string; text: string; req?: boolean }) => (
    <label htmlFor={`f-${k}`} className="text-[14px] font-semibold text-ink">{text}{req && <span className="text-red-600" aria-hidden="true"> *</span>}</label>
  );
  const select = (k: 'industry' | 'jobTitle' | 'companySize' | 'projectCount' | 'deploymentMode' | 'package', req = false) => (
    <div>
      <Label k={k} text={fld[k]} req={req} />
      <select id={`f-${k}`} name={k} value={v[k]} required={req} aria-required={req || undefined} onChange={e => set(k, e.target.value)} className={input(k)} {...aria(k)}>
        <option value="">{fld.select}</option>
        {f.options[k].map(([val, label]) => <option key={val} value={val}>{label}</option>)}
      </select>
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

  return (
    <section className="bg-gradient-to-b from-brand-50 to-white pb-20 pt-8 sm:pt-10">
      <Container>
        <Breadcrumbs trail={trailFor(page, locale)} label={c.ui.breadcrumbHome} />
        <div className="grid gap-12 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <p className="mb-3 text-[13px] font-semibold uppercase tracking-[0.14em] text-accent-700">{t.eyebrow}</p>
            <h1 className="font-display text-[32px] font-extrabold leading-[1.15] tracking-tight text-ink sm:text-[42px]">{t.title}</h1>
            <p className="mt-5 text-lg leading-relaxed text-ink-muted">{t.lead}</p>
            <h2 className="mt-10 font-display text-lg font-bold text-ink">{f.asideTitle}</h2>
            <ul className="mt-4 space-y-3">{t.aside.map(a => <li key={a} className="flex gap-2.5 text-[15px] text-ink"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />{a}</li>)}</ul>
            <p className="mt-8 flex gap-2.5 rounded-xl bg-white p-4 text-[14px] leading-relaxed text-ink-muted ring-1 ring-slate-200"><Lock className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />{f.privacyNote}</p>
          </div>

          <form noValidate onSubmit={onSubmit} className="rounded-2xl bg-white p-6 shadow-card ring-1 ring-slate-200 sm:p-8" aria-labelledby="form-title" data-testid="lead-form" data-lead-type={kind}>
            <h2 id="form-title" className="sr-only">{t.title}</h2>
            <div ref={summaryRef} tabIndex={-1} role="alert" aria-live="assertive" className="outline-none">
              {formError && <p className="mb-5 rounded-lg bg-red-50 px-4 py-3 text-[14.5px] font-medium text-red-800 ring-1 ring-red-200">{formError}</p>}
            </div>
            <p className="mb-5 text-[13px] text-ink-soft"><span className="text-red-600">*</span> {fld.requiredHint}</p>
            <div className="grid gap-5 sm:grid-cols-2">
              {text('fullName', 'text', 'name')}
              {text('companyName', 'text', 'organization')}
              {text('email', 'email', 'email')}
              {text('phone', 'tel', 'tel')}
              {select('jobTitle')}
              {select('industry', true)}
              {select('companySize', true)}
              {select('projectCount')}
              {select('deploymentMode', kind === 'QUOTE')}
              {kind === 'QUOTE' ? select('package') : kind === 'DEMO' ? (
                <div>
                  <Label k="preferredDate" text={fld.preferredDate} />
                  <input id="f-preferredDate" name="preferredDate" type="date" value={v.preferredDate} min={new Date(Date.now() + 864e5).toISOString().slice(0, 10)} onChange={e => set('preferredDate', e.target.value)} className={input('preferredDate')} />
                </div>
              ) : null}
            </div>

            <fieldset className="mt-6" aria-describedby={errors.modules ? 'err-modules' : 'hint-modules'}>
              <legend className="text-[14px] font-semibold text-ink">{fld.modules}{modulesRequired ? <span className="text-red-600" aria-hidden="true"> *</span> : <span className="font-normal text-ink-soft"> ({fld.optional})</span>}</legend>
              <p id="hint-modules" className="mt-1 text-[13px] text-ink-soft">{fld.modulesHint}</p>
              <div className="mt-2.5 grid grid-cols-1 gap-2 min-[420px]:grid-cols-2 sm:grid-cols-3">
                {f.options.modules.map(([val, label]) => (
                  <label key={val} className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2.5 text-[14px] transition ${v.modules.includes(val) ? 'border-brand bg-brand-50 text-brand-800' : 'border-slate-300 text-ink hover:border-brand/40'}`}>
                    <input type="checkbox" name="modules" value={val} checked={v.modules.includes(val)} onChange={() => toggleModule(val)} className="h-4 w-4 shrink-0 accent-[#0B3D91]" />{label}
                  </label>
                ))}
              </div>
              <Err k="modules" />
            </fieldset>

            <div className="mt-6">
              <Label k="requirements" text={fld.requirements} />
              <textarea id="f-requirements" name="requirements" rows={4} maxLength={2000} value={v.requirements} placeholder={fld.requirementsPlaceholder} onChange={e => set('requirements', e.target.value)} className={input('requirements')} {...aria('requirements')} />
              <Err k="requirements" />
            </div>

            {/* Honeypot: hidden from people and assistive tech; bots that fill it are rejected server-side. */}
            <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
              <label htmlFor="f-website">{fld.honeypot}</label>
              <input id="f-website" name="website" type="text" tabIndex={-1} autoComplete="off" value={v.website} onChange={e => set('website', e.target.value)} />
            </div>

            <div className="mt-6">
              <label className="flex cursor-pointer gap-3 text-[14px] leading-relaxed text-ink">
                <input id="f-consent" type="checkbox" name="consent" checked={v.consent} aria-required onChange={e => set('consent', e.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-[#0B3D91]" {...aria('consent')} />
                <span>{fld.consent} <Link to={path('privacy')} className="font-semibold text-brand underline" target="_blank">{fld.consentLink}</Link>.<span className="text-red-600" aria-hidden="true"> *</span></span>
              </label>
              <Err k="consent" />
            </div>

            <button type="submit" disabled={status === 'sending'} aria-busy={status === 'sending' || undefined} className="mt-7 inline-flex h-[52px] w-full items-center justify-center rounded-lg bg-accent px-6 text-[15.5px] font-bold tracking-wide text-navy shadow-sm transition hover:bg-accent-600 disabled:opacity-70">
              {status === 'sending' ? f.sending : t.submit}
            </button>
          </form>
        </div>
      </Container>
    </section>
  );
}
