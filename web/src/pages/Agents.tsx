import { ArrowLeft, ArrowRight, BarChart3, Bot, Cable, CheckCircle2, ChevronRight, Eye, FileText, KeyRound, Lightbulb, ListChecks, MessageSquareText, PenLine, ShieldCheck, ShieldOff, Sparkles, TrendingUp, UsersRound, Workflow, type LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { AgentCode, PageDef } from '../i18n/routes';
import { useLocale } from '../i18n/context';
import { trailFor } from '../seo/head';
import { PageHero } from '../components/PageHero';
import { CtaBand } from '../components/CtaBand';
import { Gallery, ShotFrame } from '../components/Shot';
import { LinkButton, Section, SectionHead, StatusBadge } from '../components/ui';
import { agentCard, realCode, routeKeyOf } from '../content/agentCard';
import type { AgentLevel, AiBlock, AiBlockIcon } from '../content/vi/agents';
import { agentIcons } from '../components/agentIcons';

const blockIcons: Record<AiBlockIcon, LucideIcon> = {
  assistant: MessageSquareText, insights: BarChart3, reporting: FileText, customer: UsersRound, sales: TrendingUp, automation: Workflow, integration: Cable,
};
const levelOrder: AgentLevel[] = ['READ', 'SUGGEST', 'DRAFT'];
const levelIcons: Record<AgentLevel, LucideIcon> = { READ: Eye, SUGGEST: Lightbulb, DRAFT: PenLine };
const levelCls: Record<AgentLevel, string> = {
  READ: 'bg-slate-100 text-slate-700 ring-slate-500/20',
  SUGGEST: 'bg-sky-50 text-sky-800 ring-sky-600/20',
  DRAFT: 'bg-amber-50 text-amber-800 ring-amber-600/25',
};

function LevelBadge({ level }: { level: AgentLevel }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold tracking-wide ring-1 ring-inset ${levelCls[level]}`}>{level}</span>;
}

/** A labelled concept diagram (boxes and arrows) – used only where no real screen exists. Never styled like a product UI. */
function ConceptDiagram({ steps, title, note }: { steps: string[]; title: string; note: string }) {
  return (
    <figure className="rounded-2xl border-2 border-dashed border-slate-300 bg-canvas p-5 sm:p-6" data-testid="ai-concept-diagram">
      <p className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[12px] font-bold uppercase tracking-wider text-ink-soft ring-1 ring-slate-200">
        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />{title}
      </p>
      <ol className="flex flex-col gap-2">
        {steps.map((s, i) => (
          <li key={s} className="flex flex-col items-stretch">
            <span className={`rounded-xl px-4 py-3 text-[14.5px] font-semibold ${i === steps.length - 1 ? 'bg-navy text-white' : 'bg-white text-ink ring-1 ring-slate-200'}`}>
              <span className="mr-2 text-accent-700">{String(i + 1).padStart(2, '0')}</span>{s}
            </span>
            {i < steps.length - 1 && <ChevronRight className="mx-auto my-0.5 h-4 w-4 rotate-90 text-slate-400" aria-hidden="true" />}
          </li>
        ))}
      </ol>
      <figcaption className="mt-4 text-[13px] italic text-ink-soft">{note}</figcaption>
    </figure>
  );
}

function Block({ b, i }: { b: AiBlock; i: number }) {
  const { c, path } = useLocale();
  const a = c.agents;
  const L = a.labels;
  const Icon = blockIcons[b.icon];
  const visual = b.shot
    ? <div><p className="mb-2 text-[12px] font-bold uppercase tracking-wider text-ink-soft">{L.realShot}</p><ShotFrame id={b.shot} caption />{b.shotNote && <p className="mt-2 text-[13px] italic text-ink-soft">{b.shotNote}</p>}</div>
    : b.diagram ? <ConceptDiagram steps={b.diagram} title={L.conceptual} note={L.conceptualNote} /> : null;
  return (
    <article id={`ai-${b.key}`} className="scroll-mt-28 border-t border-slate-200 pt-12 first:border-0 first:pt-0" aria-labelledby={`h-ai-${b.key}`} data-testid="ai-block">
      <div className="flex flex-wrap items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy text-accent"><Icon className="h-6 w-6" aria-hidden="true" /></span>
        <span className="font-display text-sm font-bold text-accent-700">{String(i + 1).padStart(2, '0')}</span>
        <h3 id={`h-ai-${b.key}`} className="font-display text-2xl font-bold text-ink sm:text-[28px]">{b.title}</h3>
        <StatusBadge status={b.status} />
      </div>
      <p className="mt-3 max-w-4xl rounded-lg bg-canvas px-4 py-2.5 text-[14px] leading-relaxed text-ink-muted ring-1 ring-slate-200">{b.statusNote}</p>
      <div className={`mt-8 grid gap-10 lg:grid-cols-2 ${i % 2 ? 'lg:[&>*:first-child]:order-2' : ''}`}>
        <div className="space-y-7">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-ink-soft">{L.description}</h4>
            <p className="mt-2 text-[16px] leading-relaxed text-ink">{b.description}</p>
          </div>
          <div className="rounded-2xl bg-brand-50 p-5 ring-1 ring-brand-100">
            <h4 className="text-xs font-bold uppercase tracking-wider text-brand">{L.useCase}</h4>
            <p className="mt-2 text-[15px] leading-relaxed text-ink">{b.useCase}</p>
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-ink-soft">{L.how}</h4>
            <ol className="mt-3 space-y-2.5">
              {b.steps.map((s, j) => (
                <li key={s} className="flex gap-3 text-[15px] leading-relaxed text-ink">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-navy text-[12px] font-bold text-white">{j + 1}</span>{s}
                </li>
              ))}
            </ol>
          </div>
        </div>
        <div className="space-y-7">
          {visual}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-ink-soft">{L.value}</h4>
            <ul className="mt-3 space-y-2">{b.value.map(v => <li key={v} className="flex gap-2.5 text-[15px] text-ink"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />{v}</li>)}</ul>
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-ink-soft">{L.related}</h4>
            <ul className="mt-2 flex flex-wrap gap-2">
              {b.related.map(k => <li key={k}><Link to={path(`feature:${k}`)} className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-[13.5px] font-semibold text-brand ring-1 ring-slate-200 hover:ring-brand">{a.featureNames[k] ?? k}<ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></Link></li>)}
            </ul>
          </div>
        </div>
      </div>
    </article>
  );
}

function AgentGrid({ exclude }: { exclude?: string }) {
  const { c, path } = useLocale();
  const a = c.agents;
  return (
    <div className="space-y-12">
      {a.groups.map(g => {
        const list = g.agents.filter(x => x.code !== exclude);
        if (!list.length) return null;
        return (
          <div key={g.title}>
            <h3 className="font-display text-xl font-bold text-ink">{g.title}</h3>
            <p className="mt-1 text-[15px] text-ink-muted">{g.lead}</p>
            <ul className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {list.map(ag => {
                const Icon = agentIcons[ag.icon];
                return (
                  <li key={ag.code}>
                    <Link to={path(`agent:${routeKeyOf(ag.code)}`)} data-testid="agent-card" className="group flex h-full flex-col rounded-2xl bg-white p-5 shadow-card ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:ring-brand/40">
                      <div className="flex items-start justify-between gap-3">
                        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 ring-1 ring-brand-100"><Icon className="h-6 w-6 text-brand" aria-hidden="true" /></span>
                        <LevelBadge level={ag.level} />
                      </div>
                      <span className="mt-4 font-display text-[17px] font-bold leading-snug text-ink group-hover:text-brand">{ag.name}</span>
                      <span className="mt-1 font-mono text-[12px] text-ink-soft">{ag.code}</span>
                      <span className="mt-2 flex-1 text-[14px] leading-relaxed text-ink-muted">{a.labels.role}: {ag.role}</span>
                      <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand">{a.labels.details}<ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

function Faq({ items, title, id }: { items: { q: string; a: string }[]; title: string; id: string }) {
  return (
    <div>
      <h2 id={id} className="font-display text-2xl font-bold text-ink sm:text-3xl">{title}</h2>
      <div className="mt-6 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
        {items.map(f => (
          <details key={f.q} className="group p-5">
            <summary className="flex cursor-pointer list-none items-start justify-between gap-4 font-semibold text-ink marker:hidden">{f.q}<ChevronRight className="mt-0.5 h-5 w-5 shrink-0 text-ink-soft transition group-open:rotate-90" aria-hidden="true" /></summary>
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
  return (
    <>
      <PageHero trail={trailFor(page, locale)} eyebrow={a.eyebrow} title={a.title} lead={a.lead} aside={<ShotFrame id="aiAssistant" priority caption />}>
        <ul className="mt-6 space-y-2">{a.heroPoints.map(p => <li key={p} className="flex gap-2.5 text-[15.5px] font-medium text-ink"><ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-accent-700" aria-hidden="true" />{p}</li>)}</ul>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <LinkButton to={`${path('demo')}?module=ai`} variant="accent" event="click_demo" arrow>{a.banner.cta}</LinkButton>
          <LinkButton to={`${path('contact')}?module=ai`} variant="outline" event="click_contact">{c.ui.cta.consult}</LinkButton>
        </div>
      </PageHero>

      <Section labelledBy="h-ai-intro" className="!py-12 sm:!py-16">
        <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-center">
          <p id="h-ai-intro" className="font-display text-xl font-semibold leading-relaxed text-ink sm:text-2xl">{a.intro}</p>
          <div className="rounded-2xl bg-canvas p-5 ring-1 ring-slate-200">
            <p className="text-[14px] leading-relaxed text-ink-muted">{a.heroNote}</p>
            <div className="mt-3 flex flex-wrap gap-2"><StatusBadge status="live" /><StatusBadge status="partial" /><StatusBadge status="roadmap" /></div>
          </div>
        </div>
        <nav aria-label={a.blocksTitle} className="mt-10">
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {a.blocks.map((b, i) => { const I = blockIcons[b.icon]; return (
              <li key={b.key}><a href={`#ai-${b.key}`} className="flex items-center gap-3 rounded-xl bg-white px-4 py-3 text-[14.5px] font-semibold text-ink shadow-card ring-1 ring-slate-200 hover:ring-brand/40">
                <I className="h-5 w-5 shrink-0 text-brand" aria-hidden="true" /><span className="flex-1">{String(i + 1).padStart(2, '0')} · {b.title}</span></a></li>
            ); })}
          </ul>
        </nav>
      </Section>

      <Section tone="canvas" labelledBy="h-ai-blocks">
        <SectionHead eyebrow={a.blocksEyebrow} title={a.blocksTitle} lead={a.blocksLead} id="h-ai-blocks" />
        <div className="space-y-12 rounded-3xl bg-white p-6 shadow-card ring-1 ring-slate-200 sm:p-10">
          {a.blocks.map((b, i) => <Block key={b.key} b={b} i={i} />)}
        </div>
      </Section>

      <Section labelledBy="h-ai-flow">
        <SectionHead title={a.flowTitle} lead={a.flowLead} id="h-ai-flow" />
        <ol className="grid gap-4 md:grid-cols-3 xl:grid-cols-6">
          {a.flow.map((f, i) => (
            <li key={f.title} className="relative rounded-2xl bg-canvas p-5 ring-1 ring-slate-200">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-navy text-sm font-bold text-accent">{i + 1}</span>
              <h3 className="mt-3 font-display text-[16px] font-bold text-ink">{f.title}</h3>
              <p className="mt-1.5 text-[14px] leading-relaxed text-ink-muted">{f.text}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section tone="navy" labelledBy="h-ai-gov">
        <SectionHead eyebrow={a.governanceEyebrow} title={a.governanceTitle} lead={a.governanceLead} id="h-ai-gov" light />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5" data-testid="ai-governance">
          {a.governance.map(g => (
            <li key={g.title} className="rounded-2xl bg-white/[0.06] p-5 ring-1 ring-white/10">
              <ShieldCheck className="h-6 w-6 text-accent" aria-hidden="true" />
              <h3 className="mt-3 font-display text-[16px] font-bold text-white">{g.title}</h3>
              <p className="mt-2 text-[14px] leading-relaxed text-white/75">{g.text}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section labelledBy="h-ai-levels">
        <SectionHead title={a.levelsTitle} lead={a.levelsLead} id="h-ai-levels" />
        <ol className="grid gap-4 md:grid-cols-3">
          {levelOrder.map(k => { const I = levelIcons[k]; return (
            <li key={k} className="rounded-2xl bg-white p-6 shadow-card ring-1 ring-slate-200">
              <div className="flex items-center gap-3"><I className="h-6 w-6 text-brand" aria-hidden="true" /><LevelBadge level={k} /></div>
              <h3 className="mt-3 font-display text-lg font-bold text-ink">{a.levels[k].name}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-muted">{a.levels[k].text}</p>
            </li>
          ); })}
        </ol>
      </Section>

      <Section tone="canvas" labelledBy="h-ai-agents">
        <SectionHead eyebrow={a.groupsEyebrow} title={a.groupsTitle} lead={a.groupsLead} id="h-ai-agents" />
        <AgentGrid />
        <p className="mt-8 flex gap-2.5 text-[15px] text-ink-muted"><Bot className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />{a.extraAgents}</p>
      </Section>

      <Section labelledBy="h-ai-gallery">
        <SectionHead title={a.galleryTitle} lead={a.galleryLead} id="h-ai-gallery" />
        <Gallery ids={['aiAssistant', 'aiAdmin', 'aiEval']} />
      </Section>

      <Section tone="canvas" labelledBy="h-ai-limits">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <h2 id="h-ai-limits" className="font-display text-2xl font-bold text-ink sm:text-3xl">{a.limitsTitle}</h2>
            <ul className="mt-6 space-y-3">
              {a.limits.map(l => <li key={l.text} className="flex flex-col gap-2 rounded-xl bg-white p-4 ring-1 ring-slate-200"><StatusBadge status={l.status} /><span className="text-[15px] leading-relaxed text-ink">{l.text}</span></li>)}
            </ul>
          </div>
          <Faq items={a.faq} title={a.faqTitle} id="h-ai-faq" />
        </div>
      </Section>
      <CtaBand title={a.banner.title} text={a.banner.text} />
    </>
  );
}

/** /ai-intelligence/<agent> – one of the 12 agents. */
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
          <div className="rounded-2xl bg-white p-6 shadow-card ring-1 ring-slate-200" data-testid="agent-level">
            <div className="flex items-center gap-4">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-navy"><Icon className="h-8 w-8 text-accent" aria-hidden="true" /></span>
              <div><p className="font-mono text-[13px] text-ink-soft">{card.code}</p><p className="font-display text-lg font-bold text-ink">{card.name}</p></div>
            </div>
            <p className="mt-5 text-xs font-bold uppercase tracking-wider text-ink-soft">{L.level}</p>
            <ol className="mt-2 grid grid-cols-3 gap-1.5" aria-label={a.levelsTitle}>
              {levelOrder.map(k => (
                <li key={k} aria-current={k === card.level ? 'step' : undefined}
                  className={`rounded-lg px-2 py-2 text-center text-[12.5px] font-bold ring-1 ring-inset ${k === card.level ? levelCls[k] + ' ring-2' : levelOrder.indexOf(k) < levelOrder.indexOf(card.level) ? 'bg-brand-50 text-brand ring-brand-100' : 'bg-white text-ink-soft ring-slate-200'}`}>{k}</li>
              ))}
            </ol>
            <p className="mt-3 text-[14px] leading-relaxed text-ink-muted">{a.levels[card.level].text}</p>
            <p className="mt-2 text-[13px] text-ink-soft">{L.levelNote}</p>
            <dl className="mt-5 space-y-2 border-t border-slate-200 pt-4 text-[14px]">
              <div><dt className="font-semibold text-ink">{a.labels.role}</dt><dd className="text-ink-muted">{d.who}</dd></div>
              <div><dt className="font-semibold text-ink">{L.memory}</dt><dd className="text-ink-muted">{L.memoryText}</dd></div>
            </dl>
          </div>
        }>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <LinkButton to={`${path('demo')}?module=ai`} variant="accent" event="click_demo" arrow>{a.banner.cta}</LinkButton>
          <LinkButton to={path('ai')} variant="outline">{L.allAgents}</LinkButton>
        </div>
      </PageHero>

      <Section labelledBy="h-agent-scope">
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 p-6 lg:col-span-2">
            <h2 id="h-agent-scope" className="font-display text-xl font-bold text-ink">{L.scope}</h2>
            <p className="mt-3 text-[15.5px] leading-relaxed text-ink">{d.scope}</p>
            <div className="mt-5 rounded-xl bg-red-50 p-4 ring-1 ring-red-100">
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-red-800"><ShieldOff className="h-4 w-4" aria-hidden="true" />{L.outOfScope}</p>
              <p className="mt-1.5 text-[15px] leading-relaxed text-ink">{d.outOfScope}</p>
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 p-6">
            <h2 className="font-display text-xl font-bold text-ink">{L.reads}</h2>
            <ul className="mt-4 space-y-2" data-testid="agent-reads">{d.reads.map(x => <li key={x} className="flex gap-2.5 text-[15px] text-ink"><Eye className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />{x}</li>)}</ul>
          </div>
        </div>
      </Section>

      <Section tone="canvas" labelledBy="h-agent-questions">
        <SectionHead title={L.questions} lead={L.questionsNote} id="h-agent-questions" />
        <ul className="grid gap-4 md:grid-cols-2">
          {d.questions.map(q => (
            <li key={q} className="flex gap-3 rounded-2xl bg-white p-5 ring-1 ring-slate-200">
              <MessageSquareText className="mt-0.5 h-5 w-5 shrink-0 text-accent-700" aria-hidden="true" />
              <p className="text-[15.5px] font-medium leading-relaxed text-ink">“{q}”</p>
            </li>
          ))}
        </ul>
        {d.draft && (
          <div className="mt-6 flex gap-3 rounded-2xl bg-amber-50 p-5 ring-1 ring-amber-200" data-testid="agent-draft">
            <PenLine className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
            <div><h3 className="font-semibold text-ink">{L.draft}</h3><p className="mt-1 text-[15px] leading-relaxed text-ink">{d.draft}</p></div>
          </div>
        )}
      </Section>

      <Section labelledBy="h-agent-limits">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <h2 id="h-agent-limits" className="font-display text-2xl font-bold text-ink">{L.limits}</h2>
            <p className="mt-2 text-[15px] text-ink-muted">{L.limitsLead}</p>
            <ul className="mt-5 space-y-2.5" data-testid="agent-never">
              {d.limits.map(x => <li key={x} className="flex gap-2.5 rounded-xl bg-red-50 p-3.5 text-[15px] leading-relaxed text-ink ring-1 ring-red-100"><ShieldOff className="mt-0.5 h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />{x}</li>)}
              {L.platformLimits.map(x => <li key={x} className="flex gap-2.5 text-[15px] leading-relaxed text-ink"><ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />{x}</li>)}
            </ul>
          </div>
          <div className="rounded-2xl bg-navy p-6 text-white">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold"><KeyRound className="h-5 w-5 text-accent" aria-hidden="true" />{L.permissions}</h2>
            <ul className="mt-4 flex flex-wrap gap-2">{d.permissions.map(p => <li key={p} className="rounded-md bg-white/10 px-2.5 py-1 font-mono text-[13px]">{p}</li>)}</ul>
            <p className="mt-3 text-[14px] leading-relaxed text-white/75">{L.permissionsNote}</p>
            <h2 className="mt-8 flex items-center gap-2 font-display text-xl font-bold"><ListChecks className="h-5 w-5 text-accent" aria-hidden="true" />{L.tools}</h2>
            <ul className="mt-4 flex flex-wrap gap-2">{d.tools.map(t => <li key={t} className="rounded-md bg-white/10 px-2.5 py-1 font-mono text-[13px]">{t}</li>)}</ul>
          </div>
        </div>
      </Section>

      <Section tone="canvas" labelledBy="h-agent-data">
        <SectionHead title={L.dataScreen} lead={L.dataScreenNote} id="h-agent-data" />
        <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr]">
          <ShotFrame id={d.shot} caption />
          <div>
            <h3 className="font-display text-lg font-bold text-ink">{L.related}</h3>
            <ul className="mt-3 space-y-2">
              {d.related.map(k => <li key={k}><Link to={path(`feature:${k}`)} className="flex items-center justify-between rounded-xl bg-white px-4 py-3 text-[15px] font-semibold text-ink ring-1 ring-slate-200 hover:ring-brand">{a.featureNames[k] ?? k}<ArrowRight className="h-4 w-4 text-brand" aria-hidden="true" /></Link></li>)}
            </ul>
            <p className="mt-6"><Link to={path('ai')} className="inline-flex items-center gap-1.5 font-semibold text-brand underline-offset-4 hover:underline"><ArrowLeft className="h-4 w-4" aria-hidden="true" />{L.allAgents}</Link></p>
          </div>
        </div>
      </Section>

      <Section labelledBy="h-agent-others">
        <h2 id="h-agent-others" className="mb-8 font-display text-2xl font-bold text-ink">{L.others}</h2>
        <AgentGrid exclude={code} />
      </Section>
      <CtaBand title={a.banner.title} text={a.banner.text} />
    </>
  );
}

/** Old names, kept until App.tsx imports AiPage / AgentPage. */
export { AiPage as Agents, AgentPage as AgentDetail };
