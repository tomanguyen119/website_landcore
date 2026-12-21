import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, BarChart3, Bot, Cable, CheckCircle2, ChevronDown, Eye, FileText, KeyRound, Lightbulb, ListChecks, MessageSquareText, PenLine, ShieldCheck, ShieldOff, Sparkles, TrendingUp, UsersRound, Workflow, type LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { AgentCode, PageDef } from '../i18n/routes';
import { useLocale } from '../i18n/context';
import { trailFor } from '../seo/head';
import { PageHero } from '../components/PageHero';
import { CtaBand } from '../components/CtaBand';
import { ShotFrame } from '../components/Shot';
import { Container, Eyebrow, LinkButton, Section, SectionHead, StatusBadge } from '../components/ui';
import { agentCard, realCode, routeKeyOf } from '../content/agentCard';
import type { AgentCard as AgentCardT, AgentLevel, AiBlock, AiBlockIcon, GovernancePhase } from '../content/vi/agents';
import { agentIcons } from '../components/agentIcons';

const blockIcons: Record<AiBlockIcon, LucideIcon> = {
  assistant: MessageSquareText, insights: BarChart3, reporting: FileText, customer: UsersRound, sales: TrendingUp, automation: Workflow, integration: Cable,
};
const levelOrder: AgentLevel[] = ['READ', 'SUGGEST', 'DRAFT'];
const levelIcons: Record<AgentLevel, LucideIcon> = { READ: Eye, SUGGEST: Lightbulb, DRAFT: PenLine };
const levelCls: Record<AgentLevel, string> = {
  READ: 'bg-cloud-100 text-navy-700 ring-navy/15',
  SUGGEST: 'bg-teal-50 text-teal-800 ring-teal-700/20',
  DRAFT: 'bg-gold-50 text-gold-800 ring-gold-700/25',
};
const phases: GovernancePhase[] = ['before', 'during', 'after'];
const pad2 = (n: number) => String(n).padStart(2, '0');

function LevelBadge({ level, className = '' }: { level: AgentLevel; className?: string }) {
  return <span className={`inline-flex items-center rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold tracking-wide ring-1 ring-inset ${levelCls[level]} ${className}`}>{level}</span>;
}

/** A labelled concept diagram (nodes and connectors) – used only where no real screen exists. Never styled like a product UI. */
function ConceptDiagram({ steps, title, note }: { steps: string[]; title: string; note: string }) {
  return (
    <figure className="relative overflow-hidden rounded-2xl border border-dashed border-navy/25 bg-white p-5 sm:p-8" data-testid="ai-concept-diagram">
      <div className="lc-grid-light pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
      <p className="relative mb-5 inline-flex items-center gap-1.5 rounded-full bg-offwhite px-3 py-1 text-[12px] font-semibold text-ink-muted ring-1 ring-line">
        <Sparkles className="h-3.5 w-3.5 text-gold-700" aria-hidden="true" />{title}
      </p>
      <ol className="relative">
        {steps.map((s, i) => {
          const last = i === steps.length - 1;
          return (
            <li key={s} className="relative flex gap-3 pb-3 last:pb-0 sm:gap-4 sm:pb-4">
              {!last && <span className="absolute left-[15px] top-8 h-[calc(100%-1.25rem)] w-px bg-gradient-to-b from-navy/30 to-navy/10" aria-hidden="true" />}
              <span className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold ${last ? 'bg-gold text-navy' : 'bg-navy text-white'}`}>{i + 1}</span>
              <span className={`flex-1 rounded-xl px-3.5 py-2 text-[14px] font-medium sm:px-4 sm:py-2.5 sm:text-[14.5px] ${last ? 'bg-navy text-white' : 'bg-white text-ink ring-1 ring-line'}`}>{s}</span>
            </li>
          );
        })}
      </ol>
      <figcaption className="relative mt-5 text-[13px] text-ink-soft">{note}</figcaption>
    </figure>
  );
}

/** One AI capability: split layout (text | real screenshot or labelled diagram); the "how it works" steps are collapsed. */
function Block({ b, i, active, onPick }: { b: AiBlock; i: number; active: boolean; onPick: (key: string) => void }) {
  const { c, path } = useLocale();
  const a = c.agents;
  const L = a.labels;
  const Icon = blockIcons[b.icon];
  const prev = a.blocks[i - 1], next = a.blocks[i + 1];
  const visual = b.shot
    ? <div><ShotFrame id={b.shot} caption sizes="(min-width: 1024px) 640px, 100vw" />{b.shotNote && <p className="mt-1 text-[13px] text-ink-soft">{b.shotNote}</p>}</div>
    : b.diagram ? <ConceptDiagram steps={b.diagram} title={L.conceptual} note={L.conceptualNote} /> : null;
  return (
    <section id={`ai-${b.key}`} hidden={!active} className="scroll-mt-[136px] py-10 sm:py-14" aria-labelledby={`h-ai-${b.key}`} data-testid="ai-block">
      <Container>
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy text-gold-300"><Icon className="h-5 w-5" aria-hidden="true" /></span>
              <span className="font-display text-[13px] font-semibold tracking-wide text-gold-700">{pad2(i + 1)} / {pad2(a.blocks.length)}</span>
              <StatusBadge status={b.status} />
            </div>
            <h3 id={`h-ai-${b.key}`} className="mt-5 font-display text-display-sm font-semibold text-navy">{b.title}</h3>
            <p className="mt-4 text-[16.5px] leading-relaxed text-ink-muted">{b.description}</p>
            <blockquote className="mt-6 border-l-2 border-gold pl-5">
              <p className="text-[12.5px] font-semibold uppercase tracking-[0.12em] text-gold-700">{L.useCase}</p>
              <p className="mt-1.5 text-[15.5px] leading-relaxed text-ink">{b.useCase}</p>
            </blockquote>
            <ul className="mt-6 space-y-2">
              {b.value.map(v => <li key={v} className="flex gap-2.5 text-[15px] text-ink"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-teal-700" aria-hidden="true" />{v}</li>)}
            </ul>
            <details className="group mt-6 rounded-xl bg-white ring-1 ring-line open:shadow-card">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-[14.5px] font-semibold text-navy marker:hidden">
                <span>{L.how} · {b.steps.length}</span>
                <ChevronDown className="h-4 w-4 shrink-0 text-ink-soft transition group-open:rotate-180" aria-hidden="true" />
              </summary>
              <div className="border-t border-line px-4 pb-4 pt-3">
                <ol className="space-y-2.5">
                  {b.steps.map((s, j) => (
                    <li key={s} className="flex gap-3 text-[14.5px] leading-relaxed text-ink">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-navy text-[11.5px] font-semibold text-white">{j + 1}</span>{s}
                    </li>
                  ))}
                </ol>
                <p className="mt-4 rounded-lg bg-offwhite px-3.5 py-2.5 text-[13.5px] leading-relaxed text-ink-muted ring-1 ring-line">{b.statusNote}</p>
              </div>
            </details>
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <span className="mr-1 text-[13px] font-semibold text-ink-soft">{L.related}:</span>
              {b.related.map(k => (
                <Link key={k} to={path(`feature:${k}`)} className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-[13px] font-semibold text-navy ring-1 ring-line transition hover:ring-navy/40">
                  {a.featureNames[k] ?? k}<ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>
          <div>{visual}</div>
        </div>
        <div className="mt-10 flex items-center justify-between gap-4 border-t border-line pt-5 text-[14px] font-semibold">
          {prev ? <a href={`#ai-${prev.key}`} onClick={e => { e.preventDefault(); onPick(prev.key); }} className="group inline-flex min-h-11 items-center gap-2 text-ink-muted hover:text-navy">
            <ArrowLeft className="h-4 w-4 transition group-hover:-translate-x-0.5" aria-hidden="true" /><span className="sr-only sm:not-sr-only">{L.prev}:</span> <span className="hidden text-navy md:inline">{prev.title}</span>
          </a> : <span />}
          {next && <a href={`#ai-${next.key}`} onClick={e => { e.preventDefault(); onPick(next.key); }} className="group inline-flex min-h-11 items-center gap-2 text-right text-ink-muted hover:text-navy">
            <span>{L.next}:</span> <span className="text-navy">{next.title}</span><ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden="true" />
          </a>}
        </div>
      </Container>
    </section>
  );
}

/**
 * The 7 capabilities as one explorer: the sticky sub-nav selects the capability shown below (all 7 stay in the prerendered
 * HTML; the others are `hidden`). Links keep their #ai-<key> hash, so deep links and no-JS still work.
 */
function useCapability() {
  const { c } = useLocale();
  const keys = c.agents.blocks.map(b => b.key);
  const [active, setActive] = useState<string>(keys[0]);
  useEffect(() => {
    const fromHash = () => {
      const k = window.location.hash.replace(/^#ai-/, '');
      if (keys.includes(k)) { setActive(k); requestAnimationFrame(() => document.getElementById('ai-explorer')?.scrollIntoView({ block: 'start' })); }
    };
    fromHash();
    window.addEventListener('hashchange', fromHash);
    return () => window.removeEventListener('hashchange', fromHash);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keys.join(',')]);
  const pick = (k: string) => {
    setActive(k);
    history.replaceState(history.state, '', `#ai-${k}`);
    const top = document.getElementById('ai-explorer')?.getBoundingClientRect().top ?? 0;
    if (top < 0) document.getElementById('ai-explorer')?.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  return { active, pick };
}

function CapabilityNav({ active, onPick }: { active: string; onPick: (key: string) => void }) {
  const { c } = useLocale();
  const a = c.agents;
  return (
    <nav aria-label={a.labels.onPage} className="sticky top-[72px] z-30 border-y border-line bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <Container>
        <ul className="relative -mx-1 flex gap-0.5 overflow-x-auto py-2 xl:justify-between [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {a.blocks.map(b => {
            const I = blockIcons[b.icon];
            const on = active === b.key;
            return (
              <li key={b.key} className="shrink-0">
                <a href={`#ai-${b.key}`} aria-current={on ? 'true' : undefined} aria-controls={`ai-${b.key}`} onClick={e => { e.preventDefault(); onPick(b.key); }}
                  className={`inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 text-[13.5px] font-semibold transition ${on ? 'bg-navy text-white' : 'text-ink-muted hover:bg-offwhite hover:text-navy'}`}>
                  <I className={`h-4 w-4 ${on ? 'text-gold-300' : 'text-navy/60'}`} aria-hidden="true" />
                  {b.title.replace(/^AI /, '')}
                  <StatusDot status={b.status} />
                </a>
              </li>
            );
          })}
        </ul>
      </Container>
    </nav>
  );
}

/** Tiny status marker in the sub-nav (the full badge is in the panel); text for screen readers. */
function StatusDot({ status }: { status: AiBlock['status'] }) {
  const { c } = useLocale();
  const cls = status === 'live' ? 'bg-success-600' : status === 'partial' ? 'bg-caution-600' : 'border border-navy-400';
  return <><span className={`h-1.5 w-1.5 rounded-full ${cls}`} aria-hidden="true" /><span className="sr-only">({c.ui.status[status]})</span></>;
}

function AgentRow({ ag }: { ag: AgentCardT }) {
  const { path } = useLocale();
  const Icon = agentIcons[ag.icon];
  return (
    <Link to={path(`agent:${routeKeyOf(ag.code)}`)} data-testid="agent-card"
      className="group flex h-full items-start gap-3.5 rounded-xl bg-white p-4 ring-1 ring-line transition hover:-translate-y-0.5 hover:shadow-card hover:ring-navy/30">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-navy text-gold-300"><Icon className="h-5 w-5" aria-hidden="true" /></span>
      <span className="min-w-0 flex-1">
        <span className="flex items-start justify-between gap-2">
          <span className="font-display text-[15.5px] font-semibold leading-snug text-navy group-hover:text-navy-600">{ag.name}</span>
          <LevelBadge level={ag.level} className="mt-0.5 shrink-0" />
        </span>
        <span className="mt-0.5 block text-[13.5px] leading-snug text-ink-muted">{ag.role}</span>
        <span className="mt-1.5 block font-mono text-[11.5px] text-ink-soft">{ag.code}</span>
      </span>
      <ArrowRight className="mt-3 h-4 w-4 shrink-0 text-ink-soft transition group-hover:translate-x-0.5 group-hover:text-navy" aria-hidden="true" />
    </Link>
  );
}

/** Compact agent directory, grouped; `tabs` adds a group filter (all groups stay in the prerendered HTML). */
function AgentDirectory({ exclude, tabs = true }: { exclude?: string; tabs?: boolean }) {
  const { c } = useLocale();
  const a = c.agents;
  const [sel, setSel] = useState<number>(-1);
  const groups = a.groups.map((g, gi) => ({ ...g, gi, agents: g.agents.filter(x => x.code !== exclude) })).filter(g => g.agents.length);
  const shown = sel < 0 ? groups : groups.filter(g => g.gi === sel);
  const total = groups.reduce((n, g) => n + g.agents.length, 0);
  // Mobile: the full list is long, so only the first cards show until "show all" (every card stays in the HTML).
  const [more, setMore] = useState(false);
  const LIMIT = 6;
  let seen = 0;
  const tab = (on: boolean) => `inline-flex h-10 items-center gap-2 rounded-full px-4 text-[14px] font-semibold ring-1 ring-inset transition ${on ? 'bg-navy text-white ring-navy' : 'bg-white text-ink-muted ring-line hover:text-navy hover:ring-navy/30'}`;
  return (
    <div>
      {tabs && (
        <div className="lc-scroll-x -mx-5 mb-8 flex gap-2 px-5 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label={a.groupsTitle}>
          <button type="button" className={`${tab(sel < 0)} shrink-0`} aria-pressed={sel < 0} onClick={() => setSel(-1)}>{a.labels.allGroups}<span className="tabular text-[12.5px] opacity-70">{total}</span></button>
          {groups.map(g => (
            <button key={g.title} type="button" className={`${tab(sel === g.gi)} shrink-0 whitespace-nowrap`} aria-pressed={sel === g.gi} onClick={() => setSel(g.gi)}>{g.title}<span className="tabular text-[12.5px] opacity-70">{g.agents.length}</span></button>
          ))}
        </div>
      )}
      <div className="space-y-10">
        {shown.map(g => {
          const collapsed = tabs && !more && sel < 0 && seen >= LIMIT;
          const startAt = seen; seen += g.agents.length;
          return (
          <div key={g.title} className={collapsed ? 'max-sm:hidden' : ''}>
            <div className="mb-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h3 className="font-display text-[18px] font-semibold text-navy">{g.title}</h3>
              <p className="text-[14px] text-ink-soft">{g.lead}</p>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {g.agents.map((ag, j) => <li key={ag.code} className={tabs && !more && sel < 0 && startAt + j >= LIMIT ? 'max-sm:hidden' : ''}><AgentRow ag={ag} /></li>)}
            </ul>
          </div>
          );
        })}
      </div>
      {tabs && sel < 0 && total > LIMIT && (
        <button type="button" onClick={() => setMore(m => !m)} aria-expanded={more}
          className="mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-white text-[14.5px] font-semibold text-navy ring-1 ring-inset ring-line sm:hidden">
          {more ? a.labels.showLess : `${a.labels.showAll} · ${total} ${a.labels.agentCount}`}<ChevronDown className={`h-4 w-4 transition ${more ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

function Faq({ items, title, id }: { items: { q: string; a: string }[]; title: string; id: string }) {
  return (
    <div>
      <h2 id={id} className="font-display text-display-sm font-semibold text-navy">{title}</h2>
      <div className="mt-6 divide-y divide-line rounded-2xl bg-white ring-1 ring-line">
        {items.map(f => (
          <details key={f.q} className="group px-5 py-4">
            <summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-[15.5px] font-semibold text-navy marker:hidden">{f.q}<ChevronDown className="mt-0.5 h-5 w-5 shrink-0 text-ink-soft transition group-open:rotate-180" aria-hidden="true" /></summary>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-muted">{f.a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}

/** /ai-intelligence – the AI capabilities, governance and the 14 agents. */
export function AiPage({ page }: { page: PageDef }) {
  const { c, locale, path } = useLocale();
  const a = c.agents;
  const cap = useCapability();
  return (
    <>
      <PageHero trail={trailFor(page, locale)} eyebrow={a.eyebrow} title={a.title} lead={a.lead} aside={<ShotFrame id="aiAdmin" priority caption dark />}>
        <ul className="mt-7 space-y-2.5">{a.heroPoints.map(p => <li key={p} className="flex gap-2.5 text-[15.5px] text-white/85"><ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-gold-300" aria-hidden="true" />{p}</li>)}</ul>
        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
          <LinkButton to={`${path('demo')}?module=ai`} variant="primary" size="lg" event="click_demo" arrow>{c.ui.cta.demo}</LinkButton>
          <LinkButton to={`${path('contact')}?module=ai`} variant="white" size="lg" event="click_consultation">{c.ui.cta.consult}</LinkButton>
        </div>
      </PageHero>

      <section className="bg-white pb-10 pt-12 sm:pb-12 sm:pt-16" aria-labelledby="h-ai-blocks">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:items-end">
            <div>
              <Eyebrow>{a.blocksEyebrow}</Eyebrow>
              <h2 id="h-ai-blocks" className="font-display text-display-md font-semibold text-navy">{a.blocksTitle}</h2>
              <p className="mt-5 text-lg leading-relaxed text-ink-muted">{a.intro}</p>
            </div>
            <div className="rounded-2xl bg-offwhite p-5 ring-1 ring-line">
              <p className="text-[14px] leading-relaxed text-ink-muted">{a.blocksLead}</p>
              <div className="mt-3 flex flex-wrap gap-2"><StatusBadge status="live" /><StatusBadge status="partial" /><StatusBadge status="roadmap" /></div>
            </div>
          </div>
        </Container>
      </section>

      <div className="relative" id="ai-explorer" style={{ scrollMarginTop: 72 }}>
        <CapabilityNav active={cap.active} onPick={cap.pick} />
        {a.blocks.map((b, i) => <Block key={b.key} b={b} i={i} active={cap.active === b.key} onPick={cap.pick} />)}
      </div>

      <Section labelledBy="h-ai-flow" tone="offwhite" size="sm">
        <SectionHead title={a.flowTitle} lead={a.flowLead} id="h-ai-flow" />
        <ol className="relative grid gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-6 lg:gap-4">
          <span className="absolute left-5 right-[15%] top-5 hidden h-px bg-gradient-to-r from-navy/10 via-navy/30 to-gold lg:block" aria-hidden="true" />
          {a.flow.map((f, i) => (
            <li key={f.title} className="relative grid grid-cols-[2.5rem_1fr] gap-x-4 sm:block">
              <span className={`relative z-10 row-span-2 flex h-10 w-10 items-center justify-center rounded-full text-[14px] font-semibold ring-4 ring-offwhite ${i === a.flow.length - 1 ? 'bg-gold text-navy' : 'bg-navy text-white'}`}>{i + 1}</span>
              <h3 className="font-display text-[16px] font-semibold text-navy sm:mt-4">{f.title}</h3>
              <p className="mt-1.5 text-[14px] leading-relaxed text-ink-muted">{f.text}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section tone="navy" labelledBy="h-ai-gov">
        <SectionHead eyebrow={a.governanceEyebrow} title={a.governanceTitle} lead={a.governanceLead} id="h-ai-gov" light />
        <ol className="lc-scroll-x -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 px-5 lg:mx-0 lg:grid lg:snap-none lg:grid-cols-3 lg:gap-5 lg:overflow-visible lg:px-0" data-testid="ai-governance" tabIndex={0} aria-label={a.governanceTitle}>
          {phases.map((ph, pi) => (
            <li key={ph} className="relative flex w-[86%] shrink-0 snap-start flex-col rounded-2xl bg-white/[0.05] p-6 ring-1 ring-white/10 sm:w-[60%] lg:w-auto">
              {pi < phases.length - 1 && <ArrowRight className="absolute -right-[18px] top-9 z-10 hidden h-5 w-5 text-gold-300 lg:block" aria-hidden="true" />}
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gold text-[14px] font-semibold text-navy">{pi + 1}</span>
                <h3 className="font-display text-[19px] font-semibold text-white">{a.governancePhases[ph].title}</h3>
              </div>
              <p className="mt-3 text-[14.5px] leading-relaxed text-white/70">{a.governancePhases[ph].text}</p>
              <ul className="mt-5 space-y-4 border-t border-white/10 pt-5">
                {a.governance.filter(g => g.phase === ph).map(g => (
                  <li key={g.title} className="flex gap-3">
                    <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-gold-300" aria-hidden="true" />
                    <div>
                      <p className="text-[15px] font-semibold text-white">{g.title}</p>
                      <p className="mt-1 text-[14px] leading-relaxed text-white/70">{g.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>

        <div className="mt-12 grid items-center gap-10 border-t border-white/10 pt-12 lg:grid-cols-[1fr_1.15fr] lg:gap-14">
          <div>
            <h3 id="h-ai-levels" className="font-display text-display-sm font-semibold text-white">{a.levelsTitle}</h3>
            <p className="mt-3 text-[15.5px] leading-relaxed text-white/75">{a.levelsLead}</p>
            <ol className="mt-6 space-y-3" aria-labelledby="h-ai-levels">
              {levelOrder.map((k, i) => { const I = levelIcons[k]; return (
                <li key={k} className="flex gap-4 rounded-xl bg-white/[0.05] p-4 ring-1 ring-white/10" style={{ marginLeft: `${i * 1.25}rem` }}>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/10 text-gold-300"><I className="h-5 w-5" aria-hidden="true" /></span>
                  <div>
                    <p className="font-mono text-[13px] font-semibold tracking-wide text-gold-300">{k}</p>
                    <p className="mt-0.5 text-[14.5px] leading-relaxed text-white/80">{a.levels[k].text}</p>
                  </div>
                </li>
              ); })}
            </ol>
          </div>
          <ShotFrame id="auditLog" dark sizes="(min-width: 1024px) 680px, 100vw" />
        </div>
      </Section>

      <Section tone="offwhite" labelledBy="h-ai-agents">
        <SectionHead eyebrow={a.groupsEyebrow} title={a.groupsTitle} lead={a.groupsLead} id="h-ai-agents" />
        <AgentDirectory />
        <p className="mt-8 flex gap-2.5 text-[14.5px] text-ink-muted"><Bot className="mt-0.5 h-5 w-5 shrink-0 text-navy" aria-hidden="true" />{a.extraAgents}</p>
      </Section>

      <Section labelledBy="h-ai-limits">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <h2 id="h-ai-limits" className="font-display text-display-sm font-semibold text-navy">{a.limitsTitle}</h2>
            <ul className="mt-6 divide-y divide-line rounded-2xl bg-offwhite ring-1 ring-line">
              {a.limits.map(l => <li key={l.text} className="flex flex-col items-start gap-2 p-4 sm:flex-row sm:gap-3"><StatusBadge status={l.status} className="sm:mt-0.5 sm:w-[96px] sm:justify-center" /><span className="text-[15px] leading-relaxed text-ink">{l.text}</span></li>)}
            </ul>
          </div>
          <Faq items={a.faq} title={a.faqTitle} id="h-ai-faq" />
        </div>
      </Section>
      <CtaBand title={a.banner.title} text={a.banner.text} query="?module=ai" callback={false} />
    </>
  );
}

/** /ai-intelligence/<agent> – one of the 14 agents. */
export function AgentPage({ page }: { page: PageDef }) {
  const { c, locale, path } = useLocale();
  const a = c.agents;
  const L = a.detailLabels;
  const code = realCode(page.param as AgentCode);
  const card = agentCard(c, code);
  const d = a.details[code];
  const group = a.groups.find(g => g.agents.some(x => x.code === code))!;
  const Icon = agentIcons[card.icon];
  return (
    <>
      <PageHero trail={trailFor(page, locale)} eyebrow={`${a.eyebrow} · ${group.title}`} title={card.name} lead={d.summary}
        aside={
          <div className="on-light mx-auto w-full max-w-md rounded-2xl bg-white p-6 text-ink shadow-shot ring-1 ring-white/10 lg:ml-auto lg:mr-0" data-testid="agent-level">
            <div className="flex items-center gap-4">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-navy"><Icon className="h-7 w-7 text-gold-300" aria-hidden="true" /></span>
              <div><p className="font-mono text-[12.5px] text-ink-soft">{card.code}</p><p className="font-display text-lg font-semibold text-navy">{card.name}</p></div>
            </div>
            <p className="mt-6 text-[12.5px] font-semibold uppercase tracking-[0.12em] text-ink-soft">{L.level}</p>
            <ol className="mt-2 grid grid-cols-3 gap-1.5" aria-label={a.levelsTitle}>
              {levelOrder.map(k => (
                <li key={k} aria-current={k === card.level ? 'step' : undefined}
                  className={`rounded-lg px-2 py-2 text-center font-mono text-[12px] font-semibold ring-1 ring-inset ${k === card.level ? levelCls[k] + ' ring-2' : levelOrder.indexOf(k) < levelOrder.indexOf(card.level) ? 'bg-cloud-100 text-navy-600 ring-line' : 'bg-white text-ink-soft ring-line'}`}>{k}</li>
              ))}
            </ol>
            <p className="mt-3 text-[14px] leading-relaxed text-ink-muted">{a.levels[card.level].text}</p>
            <dl className="mt-5 space-y-3 border-t border-line pt-4 text-[14px]">
              <div><dt className="font-semibold text-navy">{a.labels.role}</dt><dd className="mt-0.5 text-ink-muted">{d.who}</dd></div>
              <div><dt className="font-semibold text-navy">{L.memory}</dt><dd className="mt-0.5 text-ink-muted">{L.memoryText}</dd></div>
            </dl>
          </div>
        }>
        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
          <LinkButton to={`${path('demo')}?module=ai`} variant="primary" size="lg" event="click_demo" arrow>{c.ui.cta.demo}</LinkButton>
          <LinkButton to={path('ai')} variant="white" size="lg">{L.allAgents}</LinkButton>
        </div>
      </PageHero>

      <Section labelledBy="h-agent-scope">
        <div className="grid gap-12 lg:grid-cols-[1.5fr_1fr]">
          <div>
            <Eyebrow>{L.scope}</Eyebrow>
            <h2 id="h-agent-scope" className="sr-only">{L.scope}</h2>
            <p className="font-display text-[21px] font-medium leading-relaxed text-navy">{d.scope}</p>
            <div className="mt-6 flex gap-3 rounded-xl bg-offwhite p-4 ring-1 ring-line">
              <ShieldOff className="mt-0.5 h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
              <p className="text-[15px] leading-relaxed text-ink"><span className="font-semibold">{L.outOfScope}: </span>{d.outOfScope}</p>
            </div>

            <h2 className="mt-12 font-display text-display-sm font-semibold text-navy">{L.questions}</h2>
            <p className="mt-2 text-[15px] text-ink-muted">{L.questionsNote}</p>
            <ul className="mt-5 space-y-3">
              {d.questions.map(q => (
                <li key={q} className="flex gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cloud-100 text-navy"><MessageSquareText className="h-4 w-4" aria-hidden="true" /></span>
                  <p className="rounded-2xl rounded-tl-sm bg-white px-4 py-3 text-[15.5px] leading-relaxed text-ink shadow-card ring-1 ring-line">“{q}”</p>
                </li>
              ))}
            </ul>
            {d.draft && (
              <div className="mt-6 flex gap-3 rounded-xl bg-gold-50 p-5 ring-1 ring-gold-700/20" data-testid="agent-draft">
                <PenLine className="mt-0.5 h-5 w-5 shrink-0 text-gold-700" aria-hidden="true" />
                <div><h3 className="font-semibold text-navy">{L.draft}</h3><p className="mt-1 text-[15px] leading-relaxed text-ink">{d.draft}</p></div>
              </div>
            )}
          </div>

          <aside className="space-y-5 lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-2xl bg-offwhite p-6 ring-1 ring-line">
              <h2 className="font-display text-[18px] font-semibold text-navy">{L.reads}</h2>
              <ul className="mt-4 space-y-2.5" data-testid="agent-reads">{d.reads.map(x => <li key={x} className="flex gap-2.5 text-[14.5px] leading-relaxed text-ink"><Eye className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />{x}</li>)}</ul>
            </div>
            <div className="on-dark rounded-2xl bg-navy p-6 text-white">
              <h2 className="flex items-center gap-2 font-display text-[17px] font-semibold"><KeyRound className="h-5 w-5 text-gold-300" aria-hidden="true" />{L.permissions}</h2>
              <ul className="mt-3 flex flex-wrap gap-1.5">{d.permissions.map(p => <li key={p} className="rounded-md bg-white/10 px-2 py-1 font-mono text-[12.5px]">{p}</li>)}</ul>
              <p className="mt-3 text-[13.5px] leading-relaxed text-white/70">{L.permissionsNote}</p>
              <h2 className="mt-6 flex items-center gap-2 font-display text-[17px] font-semibold"><ListChecks className="h-5 w-5 text-gold-300" aria-hidden="true" />{L.tools}</h2>
              <ul className="mt-3 flex flex-wrap gap-1.5">{d.tools.map(t => <li key={t} className="rounded-md bg-white/10 px-2 py-1 font-mono text-[12.5px]">{t}</li>)}</ul>
            </div>
          </aside>
        </div>
      </Section>

      <Section tone="offwhite" labelledBy="h-agent-limits">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.25fr] lg:items-start">
          <div>
            <h2 id="h-agent-limits" className="font-display text-display-sm font-semibold text-navy">{L.limits}</h2>
            <p className="mt-2 text-[15px] text-ink-muted">{L.limitsLead}</p>
            <ul className="mt-5 space-y-2.5" data-testid="agent-never">
              {d.limits.map(x => <li key={x} className="flex gap-2.5 rounded-xl bg-white p-3.5 text-[15px] leading-relaxed text-ink ring-1 ring-line"><ShieldOff className="mt-0.5 h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />{x}</li>)}
            </ul>
            <details className="group mt-4 rounded-xl bg-white ring-1 ring-line">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-[14.5px] font-semibold text-navy marker:hidden">
                <span className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-teal-700" aria-hidden="true" />{L.platformTitle}<span className="tabular font-normal text-ink-soft">({L.platformLimits.length})</span></span>
                <ChevronDown className="h-4 w-4 shrink-0 text-ink-soft transition group-open:rotate-180" aria-hidden="true" />
              </summary>
              <ul className="space-y-2.5 border-t border-line px-4 pb-4 pt-3">
                {L.platformLimits.map(x => <li key={x} className="flex gap-2.5 text-[14.5px] leading-relaxed text-ink"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />{x}</li>)}
              </ul>
            </details>
          </div>
          <div>
            <h2 className="font-display text-[18px] font-semibold text-navy">{L.dataScreen}</h2>
            <p className="mb-4 mt-1 text-[14px] text-ink-muted">{L.dataScreenNote}</p>
            <ShotFrame id={d.shot} caption sizes="(min-width: 1024px) 700px, 100vw" />
            <div className="mt-6 flex flex-wrap items-center gap-2" data-testid="agent-related">
              <span className="mr-1 text-[13px] font-semibold text-ink-soft">{L.related}:</span>
              {d.related.map(k => <Link key={k} to={path(`feature:${k}`)} className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-[13px] font-semibold text-navy ring-1 ring-line hover:ring-navy/40">{a.featureNames[k] ?? k}<ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></Link>)}
            </div>
          </div>
        </div>
      </Section>

      <Section labelledBy="h-agent-others">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h2 id="h-agent-others" className="font-display text-display-sm font-semibold text-navy">{L.others}</h2>
          <Link to={path('ai')} className="inline-flex items-center gap-1.5 text-[14.5px] font-semibold text-navy underline-offset-4 hover:underline"><ArrowLeft className="h-4 w-4" aria-hidden="true" />{L.allAgents}</Link>
        </div>
        <AgentDirectory exclude={code} tabs={false} />
      </Section>
      <CtaBand title={a.banner.title} text={a.banner.text} query="?module=ai" callback={false} />
    </>
  );
}

/** Old names, kept until App.tsx imports AiPage / AgentPage. */
export { AiPage as Agents, AgentPage as AgentDetail };
