import { useState } from 'react';
import { Link } from 'react-router-dom';
import { RotateCcw, Sparkles } from 'lucide-react';
import { useLocale } from '../i18n/context';
import { track } from '../lib/analytics';
import { type PackageKey } from '../content/pricing-keys';

const level: Record<string, number> = { s: 0, m: 1, l: 2, xl: 3 };
const tiers: PackageKey[] = ['starter', 'business', 'professional', 'enterprise'];

/**
 * Deterministic, client-only suggestion: a wish to run on the company's own servers means On-Premise; otherwise the
 * highest tier any size/scope answer points to wins. Indicative only – the page says so – and never shows a price.
 */
export function recommendPackage(answers: Record<string, string>): PackageKey {
  if (answers.deploy === 'onprem') return 'onpremise';
  const max = Math.max(0, ...Object.entries(answers).filter(([k]) => k !== 'deploy').map(([, a]) => level[a] ?? 0));
  return tiers[Math.min(max, tiers.length - 1)];
}

export function PackageQuiz() {
  const { c, path } = useLocale();
  const q = c.pricing.quiz;
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const done = q.questions.every(x => answers[x.id]);
  const rec = done ? recommendPackage(answers) : undefined;

  return (
    <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]" data-testid="pricing-quiz">
      <div className="space-y-5">
        {q.questions.map((x, i) => (
          <fieldset key={x.id} className="rounded-2xl bg-offwhite p-5 ring-1 ring-line">
            <legend className="sr-only">{x.q}</legend>
            <p className="font-display text-[16px] font-semibold text-navy" aria-hidden="true"><span className="mr-2 text-gold-700">{i + 1}.</span>{x.q}</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {x.options.map(([val, label]) => {
                const on = answers[x.id] === val;
                return (
                  <label key={val} className={`flex cursor-pointer items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-[14.5px] ring-1 transition-colors ${on ? 'bg-navy-50 font-semibold text-navy ring-navy' : 'bg-white text-ink-muted ring-line hover:ring-navy/30'}`}>
                    <input type="radio" name={`quiz-${x.id}`} value={val} checked={on} onChange={() => setAnswers(a => ({ ...a, [x.id]: val }))} className="h-4 w-4 accent-[#0B1F3B]" />
                    {label}
                  </label>
                );
              })}
            </div>
          </fieldset>
        ))}
      </div>
      <div className="lg:sticky lg:top-28 lg:self-start">
        <div className="on-dark rounded-2xl bg-navy p-7 text-white shadow-shot" aria-live="polite" data-testid="quiz-result">
          <Sparkles className="h-6 w-6 text-gold-300" aria-hidden="true" />
          {rec ? (
            <>
              <p className="mt-3 text-[14px] font-semibold text-white/70">{q.result}</p>
              <p className="mt-1 font-display text-3xl font-semibold" data-testid="quiz-package">{c.pricing.packages[rec].name}</p>
              <p className="mt-2 text-[14.5px] leading-relaxed text-white/80">{c.pricing.packages[rec].audience}</p>
              <Link to={`${path('quote')}?plan=${rec}`} onClick={() => track('click_pricing', { package: rec, placement: 'pricing_quiz' })}
                className="mt-5 inline-flex h-11 items-center rounded-lg bg-gold-sheen px-5 text-[15px] font-semibold text-navy shadow-gold hover:brightness-[1.06]">{q.cta}</Link>
              <button type="button" onClick={() => setAnswers({})} className="ml-3 inline-flex h-11 items-center gap-1.5 text-[14px] font-semibold text-white/80 hover:text-white">
                <RotateCcw className="h-4 w-4" aria-hidden="true" />{q.reset}
              </button>
              <p className="mt-4 text-[13px] leading-relaxed text-white/65">{q.resultNote}</p>
            </>
          ) : <p className="mt-3 text-[15px] text-white/80">{q.pending}</p>}
        </div>
      </div>
    </div>
  );
}
