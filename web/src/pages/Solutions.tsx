import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, ChevronDown, CircleSlash, TriangleAlert } from 'lucide-react';
import { industryKeys, solutionKeys, type FeatureKey, type IndustryKey, type Locale, type PageDef, type SolutionKey } from '../i18n/routes';
import { useLocale } from '../i18n/context';
import { trailFor } from '../seo/head';
import type { ScopeItem } from '../content/types';
import { LinkButton, Section, SectionHead, StatusBadge } from '../components/ui';
import { ShotFrame, useLightbox } from '../components/Shot';
import { LandGrid, ParcelModules } from '../components/motifs';
import { PageHero } from '../components/PageHero';
import { DashboardCollage } from '../components/HeroVisuals';
import { CtaBand } from '../components/CtaBand';
import { CatalogLink } from '../components/CatalogLink';
import { FeatureIcon, IndustryIcon, SolutionIcon } from '../components/icons';

/** Page chrome for the solution pages (the page bodies live in content/{vi,en}/solutions.ts). */
const L: Record<Locale, {
  indexEyebrow: string; indexTitle: string; indexLead: string; indexCards: string; indexIndustries: string; indexIndustriesLead: string; indexIndustriesTitle: string; viewSolution: string; viewModule: string;
  audience: string; problemsEyebrow: string; problemsTitle: string; processEyebrow: string; processTitle: string; step: string;
  answersEyebrow: string; answersTitle: string; galleryTitle: string; galleryLead: string; modulesEyebrow: string; modulesTitle: string; modulesLead: string;
  benefitsTitle: string; scopeTitle: string; scopeLead: string; out: string; faqTitle: string; relatedTitle: string; industriesTitle: string;
  consult: string; demo: string; ctaEyebrow: string; startHere: string; startTitle: string; startLead: string; recommended: string;
}> = {
  vi: {
    indexEyebrow: 'Giải pháp LandCore', indexTitle: 'Giải pháp theo mô hình kinh doanh bất động sản',
    indexLead: 'Cùng một nền tảng, mỗi loại hình doanh nghiệp bắt đầu từ bài toán của mình: chủ đầu tư, nhà đầu tư, đơn vị phân phối, đội kinh doanh, bộ phận sau bán và tập đoàn nhiều pháp nhân.',
    indexCards: 'Chọn giải pháp phù hợp', indexIndustries: 'Theo nhóm khách hàng', indexIndustriesTitle: 'LandCore cho từng loại hình doanh nghiệp', viewModule: 'Xem tính năng',
    indexIndustriesLead: 'Xem LandCore áp dụng thế nào cho từng nhóm doanh nghiệp, kèm phạm vi phù hợp và chưa phù hợp.',
    viewSolution: 'Xem giải pháp', audience: 'Dành cho', problemsEyebrow: 'Bài toán', problemsTitle: 'Những vấn đề doanh nghiệp thường gặp',
    processEyebrow: 'Quy trình', processTitle: 'Quy trình nghiệp vụ end-to-end', step: 'Bước',
    answersEyebrow: 'Cách LandCore giải quyết', answersTitle: 'Giải quyết bằng phân hệ thật, quy tắc thật',
    galleryTitle: 'Ảnh chụp màn hình hệ thống', galleryLead: 'Mỗi lời giải đi kèm màn hình LandCore tương ứng (dữ liệu mẫu). Bấm vào ảnh để phóng to.',
    modulesEyebrow: 'Phân hệ áp dụng', modulesTitle: 'Các phân hệ dùng trong giải pháp', modulesLead: 'Mỗi phân hệ là một trang tính năng chi tiết – dùng chung một dữ liệu với các phân hệ khác.',
    benefitsTitle: 'Lợi ích', scopeTitle: 'Phạm vi phù hợp', scopeLead: 'Chúng tôi nói rõ điều LandCore làm và chưa làm để bạn đánh giá đúng.', out: 'Ngoài phạm vi',
    faqTitle: 'Câu hỏi thường gặp', relatedTitle: 'Giải pháp liên quan', industriesTitle: 'Nhóm khách hàng liên quan',
    consult: 'Trao đổi với chuyên gia', demo: 'Đăng ký Demo', ctaEyebrow: 'Tư vấn',
    startHere: 'Bắt đầu từ đâu', startTitle: 'Bạn thuộc nhóm nào? Đây là điểm bắt đầu', startLead: 'Mỗi nhóm khách hàng có một giải pháp gợi ý để bắt đầu – các phân hệ còn lại dùng chung dữ liệu khi bạn mở rộng.', recommended: 'Giải pháp gợi ý',
  },
  en: {
    indexEyebrow: 'LandCore Solutions', indexTitle: 'Solutions for every real estate business model',
    indexLead: 'One platform, with a starting point for each type of business: developers, investors, distribution agencies, sales teams, after-sales teams and multi-entity groups.',
    indexCards: 'Choose your solution', indexIndustries: 'By customer group', indexIndustriesTitle: 'LandCore for each type of business', viewModule: 'View feature',
    indexIndustriesLead: 'See how LandCore applies to each type of business – including what fits and what does not.',
    viewSolution: 'View solution', audience: 'Built for', problemsEyebrow: 'The problem', problemsTitle: 'Challenges businesses typically face',
    processEyebrow: 'Process', processTitle: 'End-to-end business process', step: 'Step',
    answersEyebrow: 'How LandCore solves it', answersTitle: 'Real modules, real business rules',
    galleryTitle: 'Product screenshots', galleryLead: 'Each answer comes with the matching LandCore screen (sample data). Click an image to enlarge.',
    modulesEyebrow: 'Modules', modulesTitle: 'Modules used in this solution', modulesLead: 'Each module has its own feature page – and shares one data model with every other module.',
    benefitsTitle: 'Benefits', scopeTitle: 'Scope and fit', scopeLead: 'We are explicit about what LandCore does and does not do, so you can evaluate it properly.', out: 'Out of scope',
    faqTitle: 'Frequently asked questions', relatedTitle: 'Related solutions', industriesTitle: 'Related customer groups',
    consult: 'Talk to an expert', demo: 'Book a demo', ctaEyebrow: 'Consultation',
    startHere: 'Where to start', startTitle: 'Which group are you in? Start here', startLead: 'Each customer group has a recommended starting solution – the other modules share the same data as you expand.', recommended: 'Recommended solution',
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

/** Varied placement of the parcel motif on the solution card headers (so six cards do not look stamped). */
const HEADER_POS: CSSProperties[] = [
  { right: -70, top: -60 }, { right: -10, top: -110, transform: 'scaleX(-1)' }, { right: -120, top: -20 },
  { right: -40, top: -140, transform: 'scaleX(-1)' }, { right: -90, top: -90 }, { right: 0, top: -40, transform: 'scaleX(-1)' },
];

/** Recommended starting solution per customer group – mirrors `industries[k].solution` in content/{vi,en}/industries.ts
 *  (industry bodies are not loaded on this page). */
const START_HERE: Record<IndustryKey, SolutionKey> = {
  developers: 'developers', 'investment-companies': 'investment', agencies: 'agencies', brokerages: 'brokerage',
  'property-management': 'property-management', industrial: 'developers', commercial: 'developers', residential: 'developers',
};

export function SolutionsIndexPage({ page }: { page: PageDef }) {
  const { c, locale, path } = useLocale();
  const t = L[locale];
  return (
    <>
      <PageHero trail={trailFor(page, locale)} eyebrow={t.indexEyebrow} title={t.indexTitle} lead={t.indexLead}
        aside={<DashboardCollage ids={['dashAgency', 'dashSales', 'dashCollection']} />}>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <LinkButton to={path('demo')} size="lg" event="click_demo" arrow>{c.ui.cta.demo}</LinkButton>
          <LinkButton to={path('contact')} size="lg" variant="white" event="click_consultation">{c.ui.cta.consult}</LinkButton>
        </div>
        <CatalogLink placement="solutions_hero" light className="mt-6" />
      </PageHero>
      <Section tone="offwhite" labelledBy="h-solution-cards">
        <SectionHead title={t.indexCards} id="h-solution-cards" />
        <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3" data-testid="solution-cards">
          {solutionKeys.map((k, i) => {
            const s = c.solutions[k];
            return (
              <li key={k}>
                <Link to={path(`solution:${k}`)} className="lc-card lc-card-hover group flex h-full flex-col overflow-hidden">
                  <span className="on-dark relative flex h-40 items-end justify-between overflow-hidden bg-navy-deep p-6 text-white">
                    <LandGrid tone="dark" cell={32} highlights={false} className="pointer-events-none absolute inset-0 opacity-90" />
                    <span className="pointer-events-none absolute w-[320px] opacity-55 transition duration-500 ease-brand group-hover:opacity-90" style={HEADER_POS[i % HEADER_POS.length]} aria-hidden="true"><ParcelModules className="w-full" /></span>
                    <span className="relative inline-flex h-14 w-14 items-center justify-center rounded-xl bg-white/[0.07] text-gold-300 ring-1 ring-inset ring-white/15 backdrop-blur-sm"><SolutionIcon k={k} className="h-7 w-7" /></span>
                    <span className="relative font-sora text-[13px] font-semibold tabular text-white/50" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                  </span>
                  <span className="flex flex-1 flex-col p-6">
                    <span className="lc-overline text-gold-700">{s.product}</span>
                    <span className="mt-2 font-display text-xl font-semibold text-navy">{s.name}</span>
                    <span className="mt-2 flex-1 text-[15px] leading-relaxed text-ink-muted">{s.short}</span>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-[14.5px] font-semibold text-navy group-hover:text-gold-700">{t.viewSolution}<ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden="true" /></span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </Section>
      <Section labelledBy="h-solution-industries">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.5fr)] lg:gap-16">
          <SectionHead eyebrow={t.startHere} title={t.startTitle} lead={t.startLead} id="h-solution-industries" className="!mb-0" />
          <ul className="divide-y divide-line overflow-hidden rounded-xl ring-1 ring-line" data-testid="solution-start">
            {industryKeys.map(k => {
              // Industry → its recommended solution (from the loaded solutions section; industry bodies are not loaded here).
              const sol = START_HERE[k];
              if (!sol) return null;
              return (
                <li key={k} className="grid gap-3 bg-white p-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:items-center sm:gap-6 sm:px-6">
                  <Link to={path(`industry:${k}`)} className="flex items-center gap-3 font-semibold text-navy hover:text-gold-700">
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy-50 text-navy"><IndustryIcon k={k} className="h-[18px] w-[18px]" /></span>{c.industries[k].name}
                  </Link>
                  <Link to={path(`solution:${sol}`)} className="group flex items-center justify-between gap-3 rounded-lg bg-offwhite px-3.5 py-2.5 ring-1 ring-inset ring-line hover:ring-gold-400">
                    <span className="min-w-0"><span className="block text-[11.5px] font-semibold uppercase tracking-[0.12em] text-ink-soft">{t.recommended}</span><span className="block truncate text-[14.5px] font-semibold text-navy">{c.solutions[sol].name}</span></span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-gold-700 transition group-hover:translate-x-0.5" aria-hidden="true" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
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
  const gallery = useLightbox(s.gallery);
  /** Module name from this solution, else from any other solution (all solution bodies are loaded on this page). */
  const nameOf = (k: FeatureKey) => (s.modules.find(x => x.key === k) ?? Object.values(c.solutions).flatMap(x => x.modules).find(x => x.key === k))?.name;
  const contact = `${path('contact')}?segment=${s.key}`;
  const demo = `${path('demo')}?segment=${s.key}`;
  return (
    <>
      <PageHero trail={trailFor(page, locale)} eyebrow={s.eyebrow} title={s.heroTitle} lead={s.heroLead}
        aside={<><ShotFrame id={s.shot} priority dark onOpen={() => hero.openAt(0)} sizes="(min-width: 1024px) 640px, 100vw" />{hero.node}</>}>
        <ul className="mt-7 space-y-2.5">
          {s.highlights.map(h => <li key={h} className="flex gap-2.5 text-[15.5px] text-white/90"><Check className="mt-0.5 h-5 w-5 shrink-0 text-gold-300" aria-hidden="true" />{h}</li>)}
        </ul>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <LinkButton to={demo} size="lg" event="click_demo" arrow>{c.ui.cta.demo}</LinkButton>
          <LinkButton to={contact} size="lg" variant="white" event="click_consultation">{c.ui.cta.consult}</LinkButton>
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
            <li key={p.title} className="rounded-xl bg-offwhite p-5 ring-1 ring-inset ring-line sm:p-6">
              <h3 className="flex items-start gap-2.5 font-display text-lg font-semibold leading-snug text-navy"><TriangleAlert className="mt-1 h-5 w-5 shrink-0 text-gold-700" aria-hidden="true" />{p.title}</h3>
              <p className="mt-1.5 text-[15px] leading-relaxed text-ink-muted">{p.text}</p>
            </li>
          ))}
        </ul>
      </Section>

      {/* 2. End-to-end business process */}
      <Section tone="navy" labelledBy="h-process">
        <SectionHead eyebrow={t.processEyebrow} title={t.processTitle} lead={s.processLead} id="h-process" light />
        <ol className={`grid gap-4 md:grid-cols-2 ${s.process.length % 3 === 0 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'}`} data-testid="solution-process">
          {s.process.map((p, i) => (
            <li key={p.title} className="flex flex-col rounded-2xl bg-white/[0.05] p-6 shadow-inner-line">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold-sheen font-display text-sm font-bold text-navy">{i + 1}</span>
                <span className="lc-overline text-gold-300">{t.step} {i + 1}</span>
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold text-white">{p.title}</h3>
              <p className="mt-1.5 flex-1 text-[14.5px] leading-relaxed text-white/75">{p.text}</p>
              {p.modules && (
                <p className="mt-4 hidden flex-wrap gap-1.5 sm:flex">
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

      {/* 3. How LandCore solves it – each answer next to its real screen; extra answers as compact cards */}
      <Section labelledBy="h-answers">
        <SectionHead eyebrow={t.answersEyebrow} title={t.answersTitle} lead={t.galleryLead} id="h-answers" />
        <ol className="space-y-16 sm:space-y-20" data-testid="solution-answers">
          {s.answers.slice(0, s.gallery.length).map((a, i) => (
            <li key={a.title} className="grid items-center gap-8 lg:grid-cols-12 lg:gap-14">
              <div className={`lg:col-span-5 ${i % 2 ? 'lg:order-2' : ''}`}>
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-navy font-sora text-[14px] font-semibold text-gold-300">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="mt-5 font-display text-display-sm font-semibold text-navy">{a.title}</h3>
                <p className="mt-3 text-[16.5px] leading-relaxed text-ink-muted">{a.text}</p>
                <p className="mt-5 flex flex-wrap gap-1.5">{a.modules.filter(k => nameOf(k)).map(k => <ModuleChip key={k} k={k} />)}</p>
              </div>
              <div className={`lg:col-span-7 ${i % 2 ? 'lg:order-1' : ''}`} data-testid={i === 0 ? 'solution-gallery' : undefined}>
                <ShotFrame id={s.gallery[i]} caption onOpen={() => gallery.openAt(i)} sizes="(min-width: 1024px) 700px, 100vw" />
              </div>
            </li>
          ))}
        </ol>
        {s.answers.length > s.gallery.length && (
          <ul className="mt-16 grid gap-5 md:grid-cols-2">
            {s.answers.slice(s.gallery.length).map(a => (
              <li key={a.title} className="flex gap-4 rounded-xl bg-offwhite p-6 ring-1 ring-inset ring-line">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy text-gold-300"><Check className="h-5 w-5" aria-hidden="true" /></span>
                <div>
                  <h3 className="font-display text-lg font-semibold text-navy">{a.title}</h3>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-ink-muted">{a.text}</p>
                  <p className="mt-3 flex flex-wrap gap-1.5">{a.modules.filter(k => nameOf(k)).map(k => <ModuleChip key={k} k={k} />)}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
        {s.gallery.length > s.answers.length && (
          <div className="mt-16 grid gap-8 md:grid-cols-2">{s.gallery.slice(s.answers.length).map((id, j) => <ShotFrame key={id} id={id} caption onOpen={() => gallery.openAt(s.answers.length + j)} sizes="(min-width: 768px) 600px, 100vw" />)}</div>
        )}
        {gallery.node}
      </Section>

      {/* 4. Applicable modules */}
      <Section labelledBy="h-modules">
        <SectionHead eyebrow={t.modulesEyebrow} title={t.modulesTitle} lead={t.modulesLead} id="h-modules" />
        <ul className="grid gap-4 md:grid-cols-2" data-testid="solution-modules">
          {s.modules.map(u => (
            <li key={u.key}>
              <Link to={path(`feature:${u.key}`)} className="group flex h-full gap-4 rounded-xl bg-white p-5 ring-1 ring-inset ring-line transition duration-200 ease-brand hover:shadow-card hover:ring-navy/25">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-navy-50 text-navy ring-1 ring-inset ring-navy-100 transition group-hover:bg-navy group-hover:text-gold-300"><FeatureIcon k={u.key} className="h-5 w-5" /></span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-x-3 gap-y-1"><span className="font-display text-[17px] font-semibold text-navy">{u.name}</span>{u.status && <StatusBadge status={u.status} />}</span>
                  <span className="mt-1.5 hidden text-[14.5px] leading-relaxed text-ink-muted sm:block">{u.text}</span>
                </span>
                <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-gold-700 opacity-60 transition group-hover:translate-x-0.5 group-hover:opacity-100" aria-hidden="true" />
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
      <CtaBand eyebrow={t.ctaEyebrow} title={s.cta.title} text={s.cta.text} query={`?segment=${s.key}`} />
    </>
  );
}

/** Names used by App.tsx in the ConBase fork – kept as aliases until the integrator switches to the new names. */
export const SolutionsIndex = SolutionsIndexPage;
export const Solution = SolutionPage;
