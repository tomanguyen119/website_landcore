import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, ShieldCheck, Sparkles, Table2, Layers } from 'lucide-react';
import { useLocale } from '../i18n/context';
import { Container } from '../components/ui';
import { MasterPlanLines } from '../components/motifs';
import { LEAD_CODE_KEY, LEAD_TYPE_KEY } from './LeadForm';

const linkIcons = { ai: Sparkles, pricing: Layers, compare: Table2, security: ShieldCheck } as const;

export function Thanks() {
  const { c, path } = useLocale();
  const t = c.ui.thanks;
  const f = c.ui.form;
  const [code, setCode] = useState<string | null>(null);
  const [type, setType] = useState<string | null>(null);
  useEffect(() => { try { setCode(sessionStorage.getItem(LEAD_CODE_KEY)); setType(sessionStorage.getItem(LEAD_TYPE_KEY)); } catch { /* storage unavailable */ } }, []);
  const title = type === 'QUOTE' ? t.quoteTitle : type === 'DEMO' ? t.demoTitle : t.title;
  const text = type === 'QUOTE' ? t.quoteText : type === 'DEMO' ? t.demoText : t.text;
  const links = [['ai', t.links.ai], ['pricing', t.links.pricing], ['compare', t.links.compare], ['security', t.links.security]] as const;
  return (
    <>
      <section className="on-dark relative isolate overflow-hidden bg-navy-deep pb-16 pt-16 text-white sm:pb-20 sm:pt-20">
        <div className="lc-grid-dark lc-fade-mask pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
        <MasterPlanLines tone="dark" className="pointer-events-none absolute -right-40 top-0 -z-10 h-full w-[900px] max-w-none opacity-80" />
        <Container className="max-w-3xl text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gold text-navy shadow-gold"><Check className="h-8 w-8" strokeWidth={2.5} aria-hidden="true" /></span>
          <h1 className="mt-7 font-display text-display-md font-semibold">{title}</h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-white/75" data-testid="thanks-text">{text}</p>
          {code && (
            <p className="mt-8 inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-xl bg-white/[0.06] px-5 py-3 text-[15px] text-white/80 ring-1 ring-white/15">
              {t.code}: <strong className="font-mono text-[17px] tracking-wide text-gold-300" data-testid="lead-code">{code}</strong>
            </p>
          )}
          <p className="mt-4 text-[14px] text-white/60">{t.emailNote}</p>
        </Container>
      </section>

      <section className="bg-offwhite py-16 sm:py-20">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[1fr_1.3fr]">
            <div>
              <h2 className="font-display text-display-sm font-semibold text-navy">{f.nextTitle}</h2>
              <ol className="mt-6 space-y-5">
                {f.nextSteps.map((st, i) => (
                  <li key={st.title} className="relative flex gap-4">
                    {i < f.nextSteps.length - 1 && <span className="absolute left-[15px] top-9 h-[calc(100%-0.75rem)] w-px bg-line-strong" aria-hidden="true" />}
                    <span className={`relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold ${i === 0 ? 'bg-gold text-navy' : 'bg-navy text-white'}`}>{i === 0 ? <Check className="h-4 w-4" aria-hidden="true" /> : i + 1}</span>
                    <div>
                      <p className="text-[15.5px] font-semibold text-navy">{st.title}</p>
                      <p className="mt-1 text-[14.5px] leading-relaxed text-ink-muted">{st.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <div>
              <h2 className="font-display text-display-sm font-semibold text-navy">{t.next}</h2>
              <ul className="mt-6 grid gap-4 sm:grid-cols-2">
                {links.map(([id, label]) => {
                  const Icon = linkIcons[id];
                  return (
                    <li key={id}>
                      <Link to={path(id)} className="group flex h-full items-center gap-4 rounded-2xl bg-white p-5 ring-1 ring-line transition hover:-translate-y-0.5 hover:shadow-card hover:ring-navy/30">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy text-gold-300"><Icon className="h-5 w-5" aria-hidden="true" /></span>
                        <span className="flex-1 text-[15.5px] font-semibold text-navy">{label}</span>
                        <ArrowRight className="h-4 w-4 text-ink-soft transition group-hover:translate-x-0.5 group-hover:text-navy" aria-hidden="true" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
