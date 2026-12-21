import { Link } from 'react-router-dom';
import { ArrowRight, Check, ChevronDown, CircleSlash, MessageCircleQuestion, TriangleAlert } from 'lucide-react';
import { featureKeys, industryKeys, type FeatureKey, type IndustryKey, type Locale, type PageDef } from '../i18n/routes';
import { useLocale } from '../i18n/context';
import { trailFor } from '../seo/head';
import type { ModuleUse, ScopeItem } from '../content/types';
import { Container, LinkButton, Section, SectionHead, StatusBadge } from '../components/ui';
import { ShotFrame, useLightbox } from '../components/Shot';
import { PageHero } from '../components/PageHero';
import { ScreenWithPhone } from '../components/HeroVisuals';
import { CtaBand } from '../components/CtaBand';
import { FeatureIcon, IndustryIcon } from '../components/icons';

/** Page chrome for the industry pages (bodies in content/{vi,en}/industries.ts). */
const L: Record<Locale, {
  indexEyebrow: string; indexTitle: string; indexLead: string; cardModules: string; details: string; otherTitle: string; otherText: string;
  matrixEyebrow: string; matrixTitle: string; matrixLead: string; matrixCorner: string; matrixYes: string;
  context: string; problemsEyebrow: string; problemsTitle: string; problem: string; answer: string; questionsEyebrow: string; questionsTitle: string; questionsLead: string;
  galleryTitle: string; galleryLead: string; process: string; step: string; benefits: string; modules: string; modulesLead: string; scopeTitle: string; out: string;
  faqTitle: string; solutionLink: string; consult: string; demo: string;
}> = {
  vi: {
    indexEyebrow: 'Ngành nghề', indexTitle: 'LandCore cho từng nhóm doanh nghiệp bất động sản',
    indexLead: 'Chủ đầu tư, công ty đầu tư, sàn phân phối, công ty môi giới, bộ phận sau bán – và các dòng sản phẩm nhà ở, thương mại, công nghiệp. Mỗi trang nêu rõ phạm vi phù hợp và chưa phù hợp.',
    cardModules: 'Phân hệ chính', details: 'Xem chi tiết', otherTitle: 'Mô hình của bạn khác?', otherText: 'Hãy mô tả mô hình kinh doanh – chúng tôi sẽ đánh giá trung thực mức độ phù hợp của LandCore.',
    matrixEyebrow: 'So sánh nhanh', matrixTitle: 'Phân hệ chính theo nhóm khách hàng', matrixLead: 'Các phân hệ dùng chung một dữ liệu; bảng dưới chỉ ra phân hệ trọng tâm của từng nhóm.', matrixCorner: 'Nhóm khách hàng', matrixYes: 'Phân hệ trọng tâm',
    context: 'Đặc thù', problemsEyebrow: 'Thách thức & lời giải', problemsTitle: 'Khó khăn thường gặp và cách LandCore xử lý', problem: 'Khó khăn', answer: 'LandCore xử lý',
    questionsEyebrow: 'Dữ liệu cho quản lý', questionsTitle: 'Câu hỏi ban điều hành trả lời được từ dữ liệu LandCore', questionsLead: 'Không cần gom file: các câu hỏi dưới đây được trả lời từ bảng điều hành, Report Studio hoặc trợ lý AI theo quyền của người hỏi.',
    galleryTitle: 'Ảnh chụp màn hình hệ thống', galleryLead: 'Ảnh chụp thật từ LandCore với dữ liệu mẫu.', process: 'Quy trình quản trị đề xuất', step: 'Bước',
    benefits: 'Lợi ích', modules: 'Phân hệ áp dụng', modulesLead: 'Mỗi phân hệ có trang tính năng chi tiết.', scopeTitle: 'Phạm vi phù hợp', out: 'Ngoài phạm vi',
    faqTitle: 'Câu hỏi thường gặp', solutionLink: 'Xem giải pháp chi tiết', consult: 'Trao đổi với chuyên gia', demo: 'Đăng ký Demo',
  },
  en: {
    indexEyebrow: 'Industries', indexTitle: 'LandCore for every type of real estate business',
    indexLead: 'Developers, investment companies, distribution agencies, brokerages, after-sales teams – and residential, commercial and industrial product lines. Each page states clearly what fits and what does not.',
    cardModules: 'Key modules', details: 'View details', otherTitle: 'A different business model?', otherText: 'Describe how you operate – we will give you an honest assessment of how well LandCore fits.',
    matrixEyebrow: 'At a glance', matrixTitle: 'Key modules by customer group', matrixLead: 'All modules share one data model; the table shows the core modules for each group.', matrixCorner: 'Customer group', matrixYes: 'Core module',
    context: 'What makes it different', problemsEyebrow: 'Challenges & answers', problemsTitle: 'Typical challenges and how LandCore handles them', problem: 'Challenge', answer: 'LandCore answer',
    questionsEyebrow: 'Data for management', questionsTitle: 'Questions management can answer from LandCore data', questionsLead: 'No spreadsheet consolidation: these questions are answered from dashboards, Report Studio or the AI assistant, within the asker’s permissions.',
    galleryTitle: 'Product screenshots', galleryLead: 'Real screenshots of LandCore with sample data.', process: 'Recommended management process', step: 'Step',
    benefits: 'Benefits', modules: 'Applicable modules', modulesLead: 'Each module has its own detailed feature page.', scopeTitle: 'Scope and fit', out: 'Out of scope',
    faqTitle: 'Frequently asked questions', solutionLink: 'View the full solution', consult: 'Talk to an expert', demo: 'Book a demo',
  },
};


/** Module name from any industry's moduleUses (the industries section is loaded on both index and detail pages). */
function useModuleName() {
  const { c } = useLocale();
  const all = new Map<FeatureKey, ModuleUse>();
  industryKeys.forEach(k => (c.industries[k].moduleUses ?? []).forEach(u => { if (!all.has(u.key)) all.set(u.key, u); }));
  return (k: FeatureKey) => all.get(k)?.name ?? k;
}

function ScopeBadge({ status, outLabel }: { status: ScopeItem['status']; outLabel: string }) {
  if (status !== 'out') return <StatusBadge status={status} />;
  return <span className="inline-flex shrink-0 items-center rounded-full bg-cloud-100 px-2 py-0.5 text-[11.5px] font-semibold text-ink-muted ring-1 ring-inset ring-line-strong">{outLabel}</span>;
}

export function IndustriesIndexPage({ page }: { page: PageDef }) {
  const { c, locale, path } = useLocale();
  const t = L[locale];
  const nameOf = useModuleName();
  // matrix columns: modules that are a key module for at least two groups, most shared first, then in feature order
  const counts = new Map<FeatureKey, number>();
  industryKeys.forEach(k => c.industries[k].modules.forEach(m => counts.set(m, (counts.get(m) ?? 0) + 1)));
  const columns = featureKeys.filter(m => (counts.get(m) ?? 0) >= 2).sort((a, b) => (counts.get(b) ?? 0) - (counts.get(a) ?? 0));
  return (
    <>
      <PageHero trail={trailFor(page, locale)} eyebrow={t.indexEyebrow} title={t.indexTitle} lead={t.indexLead}
        aside={<ScreenWithPhone shot="inventoryGrid" phone="mobileInventory" label={c.ui.heroVisual.webAndMobile} testId="hero-visual-industries" />}>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <LinkButton to={path('demo')} size="lg" event="click_demo" arrow>{c.ui.cta.demo}</LinkButton>
          <LinkButton to={path('contact')} size="lg" variant="white" event="click_consultation">{c.ui.cta.consult}</LinkButton>
        </div>
      </PageHero>
      <Section tone="offwhite">
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" data-testid="industry-cards">
          {industryKeys.map(k => {
            const d = c.industries[k];
            return (
              <li key={k}><Link to={path(`industry:${k}`)} className="lc-card lc-card-hover group relative flex h-full flex-col overflow-hidden p-6">
                <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-gold via-gold/60 to-teal opacity-0 transition group-hover:opacity-100" aria-hidden="true" />
                <span className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy text-gold-300 shadow-sm"><IndustryIcon k={k} className="h-6 w-6" /></span>
                  <span className="font-sora text-[13px] font-semibold tabular text-ink-soft" aria-hidden="true">{String(industryKeys.indexOf(k) + 1).padStart(2, '0')}</span>
                </span>
                <span className="mt-4 font-display text-xl font-semibold text-navy">{d.name}</span>
                <span className="mt-2 text-[15px] leading-relaxed text-ink-muted">{d.short}</span>
                <span className="lc-overline mt-5 text-gold-700">{t.cardModules}</span>
                <span className="mt-2 flex flex-1 flex-wrap content-start gap-1.5">
                  {d.modules.slice(0, 4).map(m => <span key={m} className="inline-flex items-center gap-1 rounded-md bg-offwhite px-2 py-1 text-[12.5px] font-medium text-ink ring-1 ring-line"><FeatureIcon k={m} className="h-3.5 w-3.5 text-gold-700" />{nameOf(m)}</span>)}
                </span>
                <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-navy">{t.details}<ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" aria-hidden="true" /></span>
              </Link></li>
            );
          })}
          <li className="on-dark relative isolate flex flex-col overflow-hidden rounded-xl bg-navy-deep p-6 text-white">
            <span className="lc-grid-dark lc-fade-mask pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
            <span className="font-display text-xl font-semibold">{t.otherTitle}</span>
            <span className="mt-2 flex-1 text-[15px] leading-relaxed text-white/80">{t.otherText}</span>
            <span className="mt-6"><LinkButton to={path('contact')} event="click_consultation" arrow>{c.ui.cta.consult}</LinkButton></span>
          </li>
        </ul>
      </Section>

      <Section labelledBy="h-matrix">
        <SectionHead eyebrow={t.matrixEyebrow} title={t.matrixTitle} lead={t.matrixLead} id="h-matrix" />
        <div className="relative overflow-x-auto rounded-2xl ring-1 ring-line" data-testid="industry-matrix">
          <table className="w-full min-w-[860px] border-collapse text-left text-[14px]">
            <thead className="bg-offwhite">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold text-navy">{t.matrixCorner}</th>
                {columns.map(m => <th key={m} scope="col" className="px-2 py-3 text-center align-bottom text-[12.5px] font-semibold text-navy"><span className="flex flex-col items-center gap-1"><FeatureIcon k={m} className="h-5 w-5 text-gold-700" />{nameOf(m)}</span></th>)}
              </tr>
            </thead>
            <tbody>
              {industryKeys.map(k => (
                <tr key={k} className="border-t border-line">
                  <th scope="row" className="px-4 py-3 font-semibold"><Link to={path(`industry:${k}`)} className="text-navy hover:text-gold-700 hover:underline">{c.industries[k].name}</Link></th>
                  {columns.map(m => (
                    <td key={m} className="px-2 py-3 text-center">
                      {c.industries[k].modules.includes(m)
                        ? <><Check className="mx-auto h-5 w-5 text-gold-700" aria-hidden="true" /><span className="sr-only">{t.matrixYes}</span></>
                        : <span className="text-cloud-400" aria-hidden="true">–</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
      <CtaBand />
    </>
  );
}

export function IndustryPage({ page }: { page: PageDef }) {
  const { c, locale, path } = useLocale();
  const t = L[locale];
  const key = page.param as IndustryKey;
  const d = c.industries[key];
  const lb = useLightbox([d.shot]);
  const glb = useLightbox(d.gallery);
  const contact = `${path('contact')}?segment=${key}`;
  return (
    <>
      <PageHero trail={trailFor(page, locale)} eyebrow={d.name} title={d.heroTitle} lead={d.heroLead}
        aside={<><ShotFrame id={d.shot} priority dark onOpen={() => lb.openAt(0)} sizes="(min-width: 1024px) 640px, 100vw" />{lb.node}</>}>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <LinkButton to={`${path('demo')}?segment=${key}`} size="lg" event="click_demo" arrow>{c.ui.cta.demo}</LinkButton>
          <LinkButton to={contact} size="lg" variant="white" event="click_consultation">{c.ui.cta.consult}</LinkButton>
        </div>
      </PageHero>

      <section className="border-b border-line bg-white" aria-labelledby="h-context">
        <Container className="py-10">
          <h2 id="h-context" className="flex items-center gap-2.5 font-display text-lg font-semibold text-navy"><IndustryIcon k={key} className="h-5 w-5 text-gold-700" />{t.context}</h2>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {d.context.map(x => <li key={x} className="rounded-xl bg-offwhite p-4 text-[15px] leading-relaxed text-ink ring-1 ring-line">{x}</li>)}
          </ul>
        </Container>
      </section>

      <Section labelledBy="h-problems">
        <SectionHead eyebrow={t.problemsEyebrow} title={t.problemsTitle} id="h-problems" />
        <ul className="space-y-4" data-testid="industry-problems">
          {d.challenges.map((ch, i) => (
            <li key={ch.title} className="grid overflow-hidden rounded-2xl ring-1 ring-line md:grid-cols-2">
              <div className="bg-offwhite p-6">
                <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ink-muted"><TriangleAlert className="h-4 w-4 text-gold-700" aria-hidden="true" />{t.problem}</p>
                <h3 className="mt-2 font-display text-lg font-semibold text-navy">{ch.title}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-ink-muted">{ch.text}</p>
              </div>
              <div className="relative bg-white p-6 md:border-l md:border-line">
                <span className="absolute -left-4 top-1/2 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-navy text-gold-300 ring-4 ring-white md:flex" aria-hidden="true"><ArrowRight className="h-4 w-4" /></span>
                <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-navy"><Check className="h-4 w-4 text-gold-700" aria-hidden="true" />{t.answer}</p>
                <p className="mt-2 text-[15.5px] leading-relaxed text-ink">{d.answers[i]}</p>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="navy" labelledBy="h-process">
        <SectionHead title={t.process} id="h-process" light />
        <ol className="relative grid gap-4 md:grid-cols-5">
          <span className="absolute left-0 right-0 top-[38px] hidden h-px bg-white/15 md:block" aria-hidden="true" />
          {d.process.map((p, i) => (
            <li key={p.title} className="relative rounded-2xl bg-white/[0.05] p-5 shadow-inner-line">
              <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-gold-sheen font-display text-sm font-bold text-navy">{i + 1}</span>
              <p className="lc-overline mt-3 text-gold-300">{t.step} {i + 1}</p>
              <h3 className="mt-1 font-semibold leading-snug text-white">{p.title}</h3>
              <p className="mt-1.5 text-[14px] leading-relaxed text-white/75">{p.text}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section tone="offwhite" labelledBy="h-questions">
        <SectionHead eyebrow={t.questionsEyebrow} title={t.questionsTitle} lead={t.questionsLead} id="h-questions" />
        <ul className="grid gap-4 sm:grid-cols-2" data-testid="industry-questions">
          {d.questions.map(q => (
            <li key={q} className="flex gap-3 rounded-2xl bg-white p-5 shadow-card ring-1 ring-line">
              <MessageCircleQuestion className="mt-0.5 h-6 w-6 shrink-0 text-gold-700" aria-hidden="true" />
              <span className="font-display text-[16.5px] font-semibold leading-snug text-navy">{q}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section labelledBy="h-gallery">
        <SectionHead title={t.galleryTitle} lead={t.galleryLead} id="h-gallery" />
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)]" data-testid="industry-gallery">
          {d.gallery[0] && <ShotFrame id={d.gallery[0]} caption onOpen={() => glb.openAt(0)} sizes="(min-width: 1024px) 800px, 100vw" />}
          {d.gallery.length > 1 && (
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-1">
              {d.gallery.slice(1).map((id, i) => <ShotFrame key={id} id={id} caption onOpen={() => glb.openAt(i + 1)} sizes="(min-width: 1024px) 420px, (min-width: 640px) 50vw, 100vw" />)}
            </div>
          )}
        </div>
        {glb.node}
      </Section>

      <Section tone="cloud" labelledBy="h-modules">
        <SectionHead title={t.modules} lead={t.modulesLead} id="h-modules" />
        <ul className="grid gap-4 md:grid-cols-2" data-testid="industry-modules">
          {d.moduleUses.map(u => (
            <li key={u.key}>
              <Link to={path(`feature:${u.key}`)} className="group flex h-full gap-4 rounded-xl bg-white p-5 ring-1 ring-inset ring-line transition duration-200 ease-brand hover:shadow-card hover:ring-navy/25">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy text-gold-300"><FeatureIcon k={u.key} className="h-5 w-5" /></span>
                <span className="flex-1">
                  <span className="flex flex-wrap items-center gap-x-3 gap-y-1 font-display text-[17px] font-semibold text-navy">{u.name}{u.status && <StatusBadge status={u.status} />}</span>
                  <span className="mt-1 hidden text-[14.5px] leading-relaxed text-ink-muted sm:block">{u.text}</span>
                </span>
                <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-gold-700 transition group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Section labelledBy="h-benefits">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <h2 id="h-benefits" className="font-display text-display-sm font-semibold text-navy">{t.benefits}</h2>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2">{d.benefits.map(b => <li key={b.title} className="rounded-2xl border-l-4 border-gold-400 bg-offwhite p-5"><h3 className="font-display text-[17px] font-semibold text-navy">{b.title}</h3><p className="mt-1.5 text-[14.5px] leading-relaxed text-ink-muted">{b.text}</p></li>)}</ul>
          </div>
          <div>
            <h2 className="font-display text-display-sm font-semibold text-navy">{t.scopeTitle}</h2>
            <ul className="mt-6 space-y-3" data-testid="industry-scope">
              {d.scope.map(x => (
                <li key={x.text} className="flex items-start gap-3 rounded-xl bg-white p-4 ring-1 ring-line">
                  {x.status === 'out' ? <CircleSlash className="mt-0.5 h-4 w-4 shrink-0 text-ink-soft" aria-hidden="true" /> : <Check className="mt-0.5 h-4 w-4 shrink-0 text-gold-700" aria-hidden="true" />}
                  <span className="flex-1 text-[14.5px] leading-relaxed text-ink">{x.text}</span>
                  <ScopeBadge status={x.status} outLabel={t.out} />
                </li>
              ))}
            </ul>
            <p className="mt-6"><LinkButton to={path(`solution:${d.solution}`)} variant="outline" arrow>{t.solutionLink}</LinkButton></p>
          </div>
        </div>
      </Section>

      <Section tone="offwhite" labelledBy="h-faq">
        <h2 id="h-faq" className="font-display text-display-sm font-semibold text-navy">{t.faqTitle}</h2>
        <div className="mt-6 max-w-4xl divide-y divide-line rounded-2xl bg-white ring-1 ring-line" data-testid="industry-faq">
          {d.faq.map(f => (
            <details key={f.q} className="group p-5 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-4 font-semibold text-navy">{f.q}<ChevronDown className="mt-0.5 h-5 w-5 shrink-0 text-gold-700 transition group-open:rotate-180" aria-hidden="true" /></summary>
              <p className="mt-3 text-[15px] leading-relaxed text-ink-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </Section>
      <CtaBand query={`?segment=${key}`} />
    </>
  );
}

/** Names used by App.tsx in the ConBase fork – kept as aliases until the integrator switches to the new names. */
export const IndustriesIndex = IndustriesIndexPage;
export const Industry = IndustryPage;
