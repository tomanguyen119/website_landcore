import { Link } from 'react-router-dom';
import { ArrowRight, Check, ChevronDown, CircleSlash, TriangleAlert } from 'lucide-react';
import { industryKeys, solutionKeys, type FeatureKey, type Locale, type PageDef, type SolutionKey } from '../i18n/routes';
import { useLocale } from '../i18n/context';
import { trailFor } from '../seo/head';
import { shotSize, shotSrc, shotSrcSet } from '../content/shots';
import type { ScopeItem } from '../content/types';
import { LinkButton, Section, SectionHead, StatusBadge } from '../components/ui';
import { Gallery, ShotFrame, useLightbox } from '../components/Shot';
import { PageHero } from '../components/PageHero';
import { CtaBand } from '../components/CtaBand';
import { FeatureIcon, SolutionIcon } from '../components/icons';

/** Page chrome for the solution pages (the page bodies live in content/{vi,en}/solutions.ts). */
const L: Record<Locale, {
  indexEyebrow: string; indexTitle: string; indexLead: string; indexCards: string; indexIndustries: string; indexIndustriesLead: string; indexIndustriesTitle: string; viewSolution: string; viewModule: string;
  audience: string; problemsEyebrow: string; problemsTitle: string; processEyebrow: string; processTitle: string; step: string;
  answersEyebrow: string; answersTitle: string; galleryTitle: string; galleryLead: string; modulesEyebrow: string; modulesTitle: string; modulesLead: string;
  benefitsTitle: string; scopeTitle: string; scopeLead: string; out: string; faqTitle: string; relatedTitle: string; industriesTitle: string;
  consult: string; demo: string; ctaEyebrow: string;
}> = {
  vi: {
    indexEyebrow: 'Giải pháp LandCore', indexTitle: 'Giải pháp theo mô hình kinh doanh bất động sản',
    indexLead: 'Cùng một nền tảng, mỗi loại hình doanh nghiệp bắt đầu từ bài toán của mình: chủ đầu tư, nhà đầu tư, đơn vị phân phối, đội kinh doanh, bộ phận sau bán và tập đoàn nhiều pháp nhân.',
    indexCards: 'Chọn giải pháp phù hợp', indexIndustries: 'Theo nhóm khách hàng', indexIndustriesTitle: 'LandCore cho từng loại hình doanh nghiệp', viewModule: 'Xem tính năng',
    indexIndustriesLead: 'Xem LandCore áp dụng thế nào cho từng nhóm doanh nghiệp, kèm phạm vi phù hợp và chưa phù hợp.',
    viewSolution: 'Xem giải pháp', audience: 'Dành cho', problemsEyebrow: 'Bài toán', problemsTitle: 'Những vấn đề doanh nghiệp thường gặp',
    processEyebrow: 'Quy trình', processTitle: 'Quy trình nghiệp vụ end-to-end', step: 'Bước',
    answersEyebrow: 'Cách LandCore giải quyết', answersTitle: 'Giải quyết bằng phân hệ thật, quy tắc thật',
    galleryTitle: 'Ảnh chụp màn hình hệ thống', galleryLead: 'Ảnh chụp thật từ LandCore với dữ liệu mẫu. Bấm vào ảnh để phóng to.',
    modulesEyebrow: 'Phân hệ áp dụng', modulesTitle: 'Các phân hệ dùng trong giải pháp', modulesLead: 'Mỗi phân hệ là một trang tính năng chi tiết – dùng chung một dữ liệu với các phân hệ khác.',
    benefitsTitle: 'Lợi ích', scopeTitle: 'Phạm vi phù hợp', scopeLead: 'Chúng tôi nói rõ điều LandCore làm và chưa làm để bạn đánh giá đúng.', out: 'Ngoài phạm vi',
    faqTitle: 'Câu hỏi thường gặp', relatedTitle: 'Giải pháp liên quan', industriesTitle: 'Nhóm khách hàng liên quan',
    consult: 'Nhận tư vấn giải pháp', demo: 'Đặt lịch demo', ctaEyebrow: 'Tư vấn',
  },
  en: {
    indexEyebrow: 'LandCore Solutions', indexTitle: 'Solutions for every real estate business model',
    indexLead: 'One platform, with a starting point for each type of business: developers, investors, distribution agencies, sales teams, after-sales teams and multi-entity groups.',
    indexCards: 'Choose your solution', indexIndustries: 'By customer group', indexIndustriesTitle: 'LandCore for each type of business', viewModule: 'View feature',
    indexIndustriesLead: 'See how LandCore applies to each type of business – including what fits and what does not.',
    viewSolution: 'View solution', audience: 'Built for', problemsEyebrow: 'The problem', problemsTitle: 'Challenges businesses typically face',
    processEyebrow: 'Process', processTitle: 'End-to-end business process', step: 'Step',
    answersEyebrow: 'How LandCore solves it', answersTitle: 'Real modules, real business rules',
    galleryTitle: 'Product screenshots', galleryLead: 'Real screenshots of LandCore with sample data. Click an image to enlarge.',
    modulesEyebrow: 'Modules', modulesTitle: 'Modules used in this solution', modulesLead: 'Each module has its own feature page – and shares one data model with every other module.',
    benefitsTitle: 'Benefits', scopeTitle: 'Scope and fit', scopeLead: 'We are explicit about what LandCore does and does not do, so you can evaluate it properly.', out: 'Out of scope',
    faqTitle: 'Frequently asked questions', relatedTitle: 'Related solutions', industriesTitle: 'Related customer groups',
    consult: 'Talk to a solution consultant', demo: 'Book a demo', ctaEyebrow: 'Consultation',
  },
};


function ScopeBadge({ status, outLabel }: { status: ScopeItem['status']; outLabel: string }) {
  if (status !== 'out') return <StatusBadge status={status} />;
  return <span className="inline-flex shrink-0 items-center rounded-full bg-cloud-100 px-2 py-0.5 text-[11.5px] font-semibold text-ink-muted ring-1 ring-inset ring-line-strong">{outLabel}</span>;
}

function ModuleChip({ k }: { k: FeatureKey }) {
  const { c, path } = useLocale();
  const name = Object.values(c.solutions).flatMap(s => s.modules).find(u => u.key === k)?.name;
  return (
    <Link to={path(`feature:${k}`)} className="inline-flex items-center gap-1.5 rounded-md bg-offwhite px-2 py-1 text-[12.5px] font-medium text-navy ring-1 ring-line hover:ring-gold-400">
      <FeatureIcon k={k} className="h-3.5 w-3.5 text-gold-700" />{name ?? k}
    </Link>
  );
}

export function SolutionsIndexPage({ page }: { page: PageDef }) {
  const { c, locale, path } = useLocale();
  const t = L[locale];
  return (
    <>
      <PageHero trail={trailFor(page, locale)} eyebrow={t.indexEyebrow} title={t.indexTitle} lead={t.indexLead}>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <LinkButton to={path('contact')} event="click_consultation" arrow>{t.consult}</LinkButton>
          <LinkButton to={path('demo')} variant="white" event="click_demo">{t.demo}</LinkButton>
        </div>
      </PageHero>
      <Section tone="offwhite" labelledBy="h-solution-cards">
        <SectionHead title={t.indexCards} id="h-solution-cards" />
        <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3" data-testid="solution-cards">
          {solutionKeys.map(k => {
            const s = c.solutions[k];
            const { width, height } = shotSize(s.shot);
            return (
              <li key={k}>
                <Link to={path(`solution:${k}`)} className="group flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line transition duration-200 ease-brand hover:-translate-y-0.5 hover:shadow-lift hover:ring-gold-400">
                  <div className="relative overflow-hidden border-b border-line bg-cloud-50">
                    <img src={shotSrc(s.shot, true)} srcSet={shotSrcSet(s.shot)} sizes="(min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw" width={width} height={height} alt="" loading="lazy" decoding="async" className="aspect-[16/9] w-full object-cover object-left-top transition duration-300 group-hover:scale-[1.02]" />
                    <span className="absolute left-4 top-4 flex h-11 w-11 items-center justify-center rounded-xl bg-navy text-gold-300 shadow-card"><SolutionIcon k={k} className="h-5 w-5" /></span>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <span className="lc-overline text-gold-700">{s.product}</span>
                    <span className="mt-2 font-display text-xl font-semibold text-navy">{s.name}</span>
                    <span className="mt-2 flex-1 text-[15px] leading-relaxed text-ink-muted">{s.short}</span>
                    <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-navy">{t.viewSolution}<ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" aria-hidden="true" /></span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </Section>
      <Section labelledBy="h-solution-industries">
        <SectionHead eyebrow={t.indexIndustries} title={t.indexIndustriesTitle} lead={t.indexIndustriesLead} id="h-solution-industries" />
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {industryKeys.map(k => (
            <li key={k}>
              <Link to={path(`industry:${k}`)} className="group flex h-full items-start justify-between gap-3 rounded-xl bg-offwhite p-5 ring-1 ring-line transition hover:bg-white hover:ring-gold-400">
                <span><span className="block font-semibold text-navy">{c.industries[k].name}</span><span className="mt-1 block text-[13.5px] leading-snug text-ink-muted line-clamp-3">{c.industries[k].short}</span></span>
                <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-gold-700 transition group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </Section>
      <CtaBand />
    </>
  );
}

export function SolutionPage({ page }: { page: PageDef }) {
  const { c, locale, path } = useLocale();
  const t = L[locale];
  const s = c.solutions[page.param as SolutionKey];
  const hero = useLightbox([s.shot]);
  /** Module name from this solution, else from any other solution (all solution bodies are loaded on this page). */
  const nameOf = (k: FeatureKey) => (s.modules.find(x => x.key === k) ?? Object.values(c.solutions).flatMap(x => x.modules).find(x => x.key === k))?.name;
  const contact = `${path('contact')}?segment=${s.key}`;
  const demo = `${path('demo')}?segment=${s.key}`;
  return (
    <>
      <PageHero trail={trailFor(page, locale)} eyebrow={s.eyebrow} title={s.heroTitle} lead={s.heroLead}
        aside={<><ShotFrame id={s.shot} priority onOpen={() => hero.openAt(0)} sizes="(min-width: 1024px) 640px, 100vw" />{hero.node}</>}>
        <ul className="mt-7 space-y-2.5">
          {s.highlights.map(h => <li key={h} className="flex gap-2.5 text-[15.5px] text-white/90"><Check className="mt-0.5 h-5 w-5 shrink-0 text-gold-300" aria-hidden="true" />{h}</li>)}
        </ul>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <LinkButton to={contact} event="click_consultation" arrow>{t.consult}</LinkButton>
          <LinkButton to={demo} variant="white" event="click_demo">{t.demo}</LinkButton>
        </div>
      </PageHero>

      <section className="border-b border-line bg-white" aria-label={t.audience}>
        <div className="mx-auto flex w-full max-w-site flex-wrap items-center gap-x-4 gap-y-3 px-5 py-6 sm:px-8">
          <span className="flex items-center gap-2 text-sm font-semibold text-navy"><SolutionIcon k={s.key} className="h-4 w-4 text-gold-700" />{t.audience}</span>
          {s.audience.map(a => <span key={a} className="rounded-full bg-offwhite px-3 py-1 text-[13.5px] font-medium text-ink ring-1 ring-line">{a}</span>)}
        </div>
      </section>

      {/* 1. Business problems */}
      <Section labelledBy="h-problems">
        <SectionHead eyebrow={t.problemsEyebrow} title={t.problemsTitle} id="h-problems" />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" data-testid="solution-problems">
          {s.problems.map(p => (
            <li key={p.title} className="rounded-2xl bg-offwhite p-6 ring-1 ring-line">
              <TriangleAlert className="h-5 w-5 text-gold-700" aria-hidden="true" />
              <h3 className="mt-3 font-display text-lg font-semibold text-navy">{p.title}</h3>
              <p className="mt-1.5 text-[15px] leading-relaxed text-ink-muted">{p.text}</p>
            </li>
          ))}
        </ul>
      </Section>

      {/* 2. End-to-end business process */}
      <Section tone="navy" labelledBy="h-process">
        <SectionHead eyebrow={t.processEyebrow} title={t.processTitle} lead={s.processLead} id="h-process" light />
        <ol className="grid gap-4 md:grid-cols-2 lg:grid-cols-3" data-testid="solution-process">
          {s.process.map((p, i) => (
            <li key={p.title} className="flex flex-col rounded-2xl bg-white/[0.05] p-6 shadow-inner-line">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold-sheen font-display text-sm font-bold text-navy">{i + 1}</span>
                <span className="lc-overline text-gold-300">{t.step} {i + 1}</span>
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold text-white">{p.title}</h3>
              <p className="mt-1.5 flex-1 text-[14.5px] leading-relaxed text-white/75">{p.text}</p>
              {p.modules && (
                <p className="mt-4 flex flex-wrap gap-1.5">
                  {p.modules.filter(k => nameOf(k)).map(k => (
                    <Link key={k} to={path(`feature:${k}`)} className="inline-flex items-center gap-1 rounded-md bg-white/10 px-2 py-1 text-[12px] font-medium text-white/90 hover:bg-white/20">
                      <FeatureIcon k={k} className="h-3.5 w-3.5 text-teal-300" />{nameOf(k)}
                    </Link>
                  ))}
                </p>
              )}
            </li>
          ))}
        </ol>
      </Section>

      {/* 3. How LandCore solves it */}
      <Section labelledBy="h-answers">
        <SectionHead eyebrow={t.answersEyebrow} title={t.answersTitle} id="h-answers" />
        <ul className="grid gap-5 md:grid-cols-2" data-testid="solution-answers">
          {s.answers.map(a => (
            <li key={a.title} className="flex gap-4 rounded-2xl bg-white p-6 shadow-card ring-1 ring-line">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy text-gold-300"><Check className="h-5 w-5" aria-hidden="true" /></span>
              <div>
                <h3 className="font-display text-lg font-semibold text-navy">{a.title}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-ink-muted">{a.text}</p>
                <p className="mt-3 flex flex-wrap gap-1.5">{a.modules.filter(k => nameOf(k)).map(k => <ModuleChip key={k} k={k} />)}</p>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      {/* 5. Real screenshots */}
      <Section tone="cloud" labelledBy="h-gallery">
        <SectionHead title={t.galleryTitle} lead={t.galleryLead} id="h-gallery" />
        <div data-testid="solution-gallery"><Gallery ids={s.gallery} /></div>
      </Section>

      {/* 4. Applicable modules */}
      <Section labelledBy="h-modules">
        <SectionHead eyebrow={t.modulesEyebrow} title={t.modulesTitle} lead={t.modulesLead} id="h-modules" />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" data-testid="solution-modules">
          {s.modules.map(u => (
            <li key={u.key}>
              <Link to={path(`feature:${u.key}`)} className="group flex h-full flex-col rounded-2xl bg-white p-6 shadow-card ring-1 ring-line transition duration-200 ease-brand hover:-translate-y-0.5 hover:ring-gold-400">
                <span className="flex items-start justify-between gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-50 text-navy ring-1 ring-navy-100 transition group-hover:bg-navy group-hover:text-gold-300"><FeatureIcon k={u.key} className="h-5 w-5" /></span>
                  {u.status && <StatusBadge status={u.status} />}
                </span>
                <span className="mt-4 font-display text-lg font-semibold text-navy">{u.name}</span>
                <span className="mt-1.5 flex-1 text-[14.5px] leading-relaxed text-ink-muted">{u.text}</span>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-navy">{t.viewModule}<ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" aria-hidden="true" /></span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      {/* 6. Benefits + honest scope */}
      <Section tone="offwhite" labelledBy="h-benefits">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <h2 id="h-benefits" className="font-display text-display-sm font-semibold text-navy">{t.benefitsTitle}</h2>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2">
              {s.benefits.map(b => <li key={b.title} className="rounded-2xl border-l-4 border-gold-400 bg-white p-5 shadow-card"><h3 className="font-display text-[17px] font-semibold text-navy">{b.title}</h3><p className="mt-1.5 text-[14.5px] leading-relaxed text-ink-muted">{b.text}</p></li>)}
            </ul>
          </div>
          <div>
            <h2 className="font-display text-display-sm font-semibold text-navy">{t.scopeTitle}</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-muted">{t.scopeLead}</p>
            <ul className="mt-6 space-y-3" data-testid="solution-scope">
              {s.scope.map(x => (
                <li key={x.text} className="flex items-start gap-3 rounded-xl bg-white p-4 ring-1 ring-line">
                  {x.status === 'out' ? <CircleSlash className="mt-0.5 h-4 w-4 shrink-0 text-ink-soft" aria-hidden="true" /> : <Check className="mt-0.5 h-4 w-4 shrink-0 text-gold-700" aria-hidden="true" />}
                  <span className="flex-1 text-[14.5px] leading-relaxed text-ink">{x.text}</span>
                  <ScopeBadge status={x.status} outLabel={t.out} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      {/* 7. Consultation CTA (segment-aware) */}
      <Section tone="navy" size="sm" labelledBy="h-consult">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className="lc-overline mb-3 text-gold-300">{t.ctaEyebrow}</p>
            <h2 id="h-consult" className="font-display text-display-sm font-semibold text-white">{s.cta.title}</h2>
            <p className="mt-3 text-[16px] leading-relaxed text-white/75">{s.cta.text}</p>
          </div>
          <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
            <LinkButton to={contact} size="lg" event="click_consultation" arrow>{t.consult}</LinkButton>
            <LinkButton to={demo} size="lg" variant="white" event="click_demo">{t.demo}</LinkButton>
          </div>
        </div>
      </Section>

      <Section labelledBy="h-faq">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <h2 id="h-faq" className="font-display text-display-sm font-semibold text-navy">{t.faqTitle}</h2>
            <div className="mt-6 divide-y divide-line rounded-2xl ring-1 ring-line" data-testid="solution-faq">
              {s.faq.map(f => (
                <details key={f.q} className="group p-5 [&_summary::-webkit-details-marker]:hidden">
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-4 font-semibold text-navy">{f.q}<ChevronDown className="mt-0.5 h-5 w-5 shrink-0 text-gold-700 transition group-open:rotate-180" aria-hidden="true" /></summary>
                  <p className="mt-3 text-[15px] leading-relaxed text-ink-muted">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
          <div className="space-y-8">
            <div>
              <h2 className="font-display text-lg font-semibold text-navy">{t.relatedTitle}</h2>
              <ul className="mt-4 space-y-2">
                {s.related.map(k => (
                  <li key={k}><Link to={path(`solution:${k}`)} className="group flex items-center justify-between gap-3 rounded-xl bg-offwhite px-4 py-3 ring-1 ring-line hover:ring-gold-400">
                    <span><span className="block text-[12px] font-semibold uppercase tracking-wider text-gold-700">{c.solutions[k].product}</span><span className="font-semibold text-navy">{c.solutions[k].name}</span></span>
                    <ArrowRight className="h-4 w-4 text-gold-700 transition group-hover:translate-x-0.5" aria-hidden="true" />
                  </Link></li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold text-navy">{t.industriesTitle}</h2>
              <ul className="mt-4 flex flex-wrap gap-2">
                {s.industries.map(k => <li key={k}><Link to={path(`industry:${k}`)} className="inline-flex rounded-full bg-white px-3 py-1.5 text-[14px] font-medium text-navy ring-1 ring-line hover:ring-gold-400">{c.industries[k].name}</Link></li>)}
              </ul>
            </div>
          </div>
        </div>
      </Section>
      <CtaBand title={s.cta.title} text={s.cta.text} />
    </>
  );
}

/** Names used by App.tsx in the ConBase fork – kept as aliases until the integrator switches to the new names. */
export const SolutionsIndex = SolutionsIndexPage;
export const Solution = SolutionPage;
