import { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useLocale } from '../i18n/context';
import { Container, LinkButton } from '../components/ui';
import { LEAD_CODE_KEY, LEAD_TYPE_KEY } from './LeadForm';

export function Thanks() {
  const { c, path } = useLocale();
  const t = c.ui.thanks;
  const [code, setCode] = useState<string | null>(null);
  const [type, setType] = useState<string | null>(null);
  useEffect(() => { try { setCode(sessionStorage.getItem(LEAD_CODE_KEY)); setType(sessionStorage.getItem(LEAD_TYPE_KEY)); } catch { /* storage unavailable */ } }, []);
  const title = type === 'QUOTE' ? t.quoteTitle : type === 'DEMO' ? t.demoTitle : t.title;
  const text = type === 'QUOTE' ? t.quoteText : type === 'DEMO' ? t.demoText : t.text;
  const links = [['ai', t.links.ai], ['pricing', t.links.pricing], ['compare', t.links.compare], ['security', t.links.security]] as const;
  return (
    <section className="bg-gradient-to-b from-brand-50 to-white py-20">
      <Container className="max-w-3xl text-center">
        <CheckCircle2 className="mx-auto h-16 w-16 text-emerald-600" aria-hidden="true" />
        <h1 className="mt-6 font-display text-3xl font-extrabold leading-tight text-ink sm:text-[40px]">{title}</h1>
        <p className="mt-4 text-lg text-ink-muted" data-testid="thanks-text">{text}</p>
        {code && <p className="mt-6 inline-block rounded-xl bg-white px-5 py-3 text-[15px] text-ink ring-1 ring-slate-200">{t.code}: <strong className="font-mono text-brand" data-testid="lead-code">{code}</strong></p>}
        <p className="mt-4 text-sm text-ink-soft">{t.emailNote}</p>
        <div className="mt-10">
          <h2 className="font-display text-lg font-bold text-ink">{t.next}</h2>
          <ul className="mt-5 flex flex-wrap justify-center gap-3">
            {links.map(([id, label]) => <li key={id}><LinkButton to={path(id)} variant="outline" arrow>{label}</LinkButton></li>)}
          </ul>
        </div>
      </Container>
    </section>
  );
}
