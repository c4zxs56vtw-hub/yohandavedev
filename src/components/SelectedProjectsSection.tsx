import { ArrowUpRight, RefreshCw } from 'lucide-react';
import { getCopy } from '../i18n/translations.ts';
import type { GitHubProject, Language, ProjectsApiResponse } from '../types/portfolio.ts';
import { MagneticButton } from './MagneticButton.tsx';
import { ProjectVisual } from './ProjectVisual.tsx';
import { EditorialReveal, ParallaxFrame } from './Reveal.tsx';

interface SelectedProjectsSectionProps {
  lang: Language;
  data: ProjectsApiResponse | null;
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  onRefresh: () => void;
  onNavigate: (to: string) => void;
}

function formatDate(iso: string, lang: Language): string {
  try {
    return new Intl.DateTimeFormat(lang === 'fr' ? 'fr-FR' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

function getProjectSummary(project: GitHubProject, lang: Language): string {
  if (project.customDescription?.[lang]) return project.customDescription[lang];
  if (project.description) return project.description;
  if (project.readme?.summary) return project.readme.summary;

  const techText = project.technologies.slice(0, 3).join(', ');
  if (lang === 'fr') {
    return techText
      ? `Projet ${project.category} développé avec ${techText}.`
      : `Réalisation ${project.category} disponible sur GitHub.`;
  }
  return techText
    ? `${project.category} software project built with ${techText}.`
    : `${project.category} repository available on GitHub.`;
}

export function SelectedProjectsSection({
  lang,
  data,
  loading,
  refreshing,
  error,
  onRefresh,
  onNavigate,
}: SelectedProjectsSectionProps) {
  const t = getCopy(lang);

  const featuredProjects: GitHubProject[] = (data?.projects ?? [])
    .filter((p) => p.featured)
    .sort((a, b) => a.featuredOrder - b.featuredOrder)
    .slice(0, 6);

  const displayList =
    featuredProjects.length > 0 ? featuredProjects : (data?.projects ?? []).slice(0, 6);

  const leadCases = displayList.slice(0, 2);
  const secondaryGallery = displayList.slice(2, 6);

  return (
    <section
      id="projects"
      className="scroll-mt-20 border-b border-[#E4E4DC] bg-[#F5F4EF] py-14 md:py-20"
    >
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 lg:px-14">
        <EditorialReveal>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#141414]">
            <div>
              <div className="flex items-baseline gap-3 font-mono text-xs uppercase tracking-widest text-[#52524E] mb-2.5">
                <span className="text-[#141414] font-medium tabular-nums">
                  {t.selectedProjects.index}.
                </span>
                <span>{t.selectedProjects.subtitle}</span>
              </div>
              <h2 className="font-display font-bold text-3xl md:text-5xl tracking-tight text-[#141414]">
                {t.selectedProjects.title}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3.5">
              {data?.lastSyncedAt && (
                <p className="font-mono text-xs text-[#52524E] tabular-nums">
                  {t.selectedProjects.syncNotice} {formatDate(data.lastSyncedAt, lang)}
                </p>
              )}

              <button
                type="button"
                onClick={onRefresh}
                disabled={refreshing || loading}
                aria-label={t.selectedProjects.retry}
                className="inline-flex items-center gap-2 min-h-[40px] px-3.5 border border-[#141414]/25 text-xs font-mono text-[#141414] hover:border-[#141414] transition-colors cursor-pointer disabled:opacity-50"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>{t.selectedProjects.retry}</span>
              </button>

              <MagneticButton
                onClick={() => onNavigate('/projects')}
                className="inline-flex items-center gap-2 min-h-[40px] px-5 py-2 bg-[#141414] text-[#F5F4EF] hover:bg-[#D2F65A] hover:text-[#141414] text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>{t.selectedProjects.exploreAll}</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </MagneticButton>
            </div>
          </div>
        </EditorialReveal>

        {data?.stale && data.projects.length > 0 && (
          <div className="mt-6 p-4 border border-[#141414]/25 bg-[#ECEBE4] font-mono text-xs text-[#141414] flex flex-wrap items-center justify-between gap-3">
            <span>{t.selectedProjects.staleNotice}</span>
            <button
              type="button"
              onClick={onRefresh}
              className="underline underline-offset-4 cursor-pointer"
            >
              {t.selectedProjects.retry}
            </button>
          </div>
        )}

        {error && (!data || data.projects.length === 0) && !loading && (
          <div className="mt-8 p-7 border border-[#141414] bg-[#ECEBE4] space-y-4">
            <p className="text-sm text-[#141414] font-medium">{t.selectedProjects.errorFallback}</p>
            <button
              type="button"
              onClick={onRefresh}
              className="inline-flex items-center gap-2 min-h-[40px] px-4 bg-[#141414] text-[#F5F4EF] text-xs font-mono uppercase tracking-wider cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.selectedProjects.retry}</span>
            </button>
          </div>
        )}

        {loading && (
          <div className="py-12 space-y-8" aria-busy="true">
            <p className="font-mono text-xs text-[#52524E]">{t.selectedProjects.loading}</p>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 aspect-[16/10] bg-[#E4E4DC] animate-pulse" />
              <div className="lg:col-span-6 space-y-4">
                <div className="h-8 w-2/3 bg-[#E4E4DC] animate-pulse" />
                <div className="h-4 w-full bg-[#E4E4DC] animate-pulse" />
                <div className="h-4 w-4/5 bg-[#E4E4DC] animate-pulse" />
              </div>
            </div>
          </div>
        )}

        {!loading && !error && displayList.length === 0 && (
          <div className="py-12 border-b border-[#E4E4DC]">
            <p className="text-sm text-[#52524E]">{t.selectedProjects.empty}</p>
          </div>
        )}

        {/* Flagship Asymmetric Showcases (01 & 02) */}
        {!loading && leadCases.length > 0 && (
          <div className="divide-y divide-[#E4E4DC]">
            {leadCases.map((project, idx) => {
              const isReversed = idx % 2 === 1;
              const num = `0${idx + 1}`;
              const summaryText = getProjectSummary(project, lang);
              const problemText =
                project.problemSolved?.[lang] ?? project.readme?.problemStatement ?? null;
              const architectureText =
                project.architectureNotes?.[lang] ?? project.readme?.architecture ?? null;
              const highlights =
                project.highlights?.[lang] ?? project.readme?.features.slice(0, 3) ?? [];

              return (
                <article
                  key={project.id}
                  className="group py-12 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch"
                >
                  <div className={`lg:col-span-6 ${isReversed ? 'lg:order-2' : 'lg:order-1'}`}>
                    <a
                      href={`/projects/${project.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(`/projects/${project.slug}`);
                      }}
                      className="block aspect-[16/10] overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#141414]"
                    >
                      <ParallaxFrame className="h-full w-full">
                        <ProjectVisual
                          src={project.screenshots[0] ?? null}
                          alt={project.displayTitle}
                          indexNumber={num}
                          title={project.displayTitle}
                          category={project.category}
                          primaryLanguage={project.primaryLanguage}
                          technologies={project.technologies}
                          variant={idx % 2 === 0 ? 'dark' : 'light'}
                        />
                      </ParallaxFrame>
                    </a>
                  </div>

                  <div
                    className={`lg:col-span-6 flex flex-col justify-between gap-5 ${
                      isReversed ? 'lg:order-1' : 'lg:order-2'
                    }`}
                  >
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#52524E] tabular-nums">
                        <span className="text-[#141414] font-semibold">{num}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#141414]">{project.category}</span>
                        {project.primaryLanguage && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{project.primaryLanguage}</span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        <span>{formatDate(project.updatedAt, lang)}</span>
                      </div>

                      <h3 className="font-display font-bold text-3xl md:text-4xl tracking-tight text-[#141414]">
                        <a
                          href={`/projects/${project.slug}`}
                          onClick={(e) => {
                            e.preventDefault();
                            onNavigate(`/projects/${project.slug}`);
                          }}
                          className="hover:underline underline-offset-4"
                        >
                          {project.displayTitle}
                        </a>
                      </h3>

                      <p className="text-base leading-[1.65] text-[#2B2B28] max-w-[60ch]">
                        {summaryText}
                      </p>

                      {(problemText || architectureText) && (
                        <dl className="pt-3 border-t border-[#E4E4DC] space-y-2.5 text-sm">
                          {problemText && (
                            <div>
                              <dt className="font-mono text-[11px] uppercase tracking-wider text-[#858580]">
                                {t.selectedProjects.problemLabel}
                              </dt>
                              <dd className="mt-0.5 text-[#2E2E2B] leading-relaxed">
                                {problemText}
                              </dd>
                            </div>
                          )}
                          {architectureText && (
                            <div>
                              <dt className="font-mono text-[11px] uppercase tracking-wider text-[#858580]">
                                {t.selectedProjects.architectureLabel}
                              </dt>
                              <dd className="mt-0.5 text-[#2E2E2B] leading-relaxed">
                                {architectureText}
                              </dd>
                            </div>
                          )}
                        </dl>
                      )}

                      {highlights.length > 0 && (
                        <ul className="space-y-1.5 text-sm text-[#2E2E2B]">
                          {highlights.map((feat, fIdx) => (
                            <li key={fIdx} className="flex items-baseline gap-2.5">
                              <span className="font-mono text-xs text-[#858580]" aria-hidden="true">
                                —
                              </span>
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      {project.technologies.length > 0 && (
                        <p className="font-mono text-xs text-[#52524E]">
                          {project.technologies.join(' · ')}
                        </p>
                      )}
                    </div>

                    <div className="pt-4 border-t border-[#E4E4DC] flex flex-wrap items-center gap-5">
                      <button
                        type="button"
                        onClick={() => onNavigate(`/projects/${project.slug}`)}
                        className="inline-flex items-center gap-2 min-h-[40px] px-5 py-2 bg-[#141414] text-[#F5F4EF] hover:bg-[#D2F65A] hover:text-[#141414] text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>{t.selectedProjects.viewCaseStudy}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>

                      <a
                        href={project.htmlUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 min-h-[40px] text-xs font-mono text-[#141414] hover:underline underline-offset-4 whitespace-nowrap"
                      >
                        <span>{t.selectedProjects.viewCode}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>

                      {project.demoUrl && (
                        <a
                          href={project.demoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 min-h-[40px] text-xs font-mono text-[#141414] hover:underline underline-offset-4 whitespace-nowrap"
                        >
                          <span>{t.selectedProjects.viewDemo}</span>
                          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Secondary Architectural Exhibition Grid (03 to 06) */}
        {!loading && secondaryGallery.length > 0 && (
          <div className="pt-10 border-t border-[#141414]">
            <div className="grid grid-cols-1 md:grid-cols-2 border-t border-l border-[#E4E4DC]">
              {secondaryGallery.map((project, sIdx) => {
                const num = `0${sIdx + 3}`;
                const summaryText = getProjectSummary(project, lang);

                return (
                  <article
                    key={project.id}
                    className="group p-6 md:p-8 border-r border-b border-[#E4E4DC] bg-[#F5F4EF] hover:bg-[#ECEBE4]/65 transition-colors duration-200 flex flex-col justify-between gap-6"
                  >
                    <div className="space-y-4">
                      <a
                        href={`/projects/${project.slug}`}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(`/projects/${project.slug}`);
                        }}
                        className="block aspect-[16/9] overflow-hidden"
                      >
                        <ProjectVisual
                          src={project.screenshots[0] ?? null}
                          alt={project.displayTitle}
                          indexNumber={num}
                          title={project.displayTitle}
                          category={project.category}
                          primaryLanguage={project.primaryLanguage}
                          technologies={project.technologies}
                          variant={sIdx % 2 === 0 ? 'light' : 'dark'}
                        />
                      </a>

                      <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#52524E] tabular-nums">
                        <span className="text-[#141414] font-semibold">{num}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#141414]">{project.category}</span>
                        {project.primaryLanguage && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{project.primaryLanguage}</span>
                          </>
                        )}
                      </div>

                      <h3 className="font-display font-bold text-2xl tracking-tight text-[#141414]">
                        <a
                          href={`/projects/${project.slug}`}
                          onClick={(e) => {
                            e.preventDefault();
                            onNavigate(`/projects/${project.slug}`);
                          }}
                          className="hover:underline underline-offset-4"
                        >
                          {project.displayTitle}
                        </a>
                      </h3>

                      <p className="text-sm text-[#2E2E2B] leading-relaxed line-clamp-3">
                        {summaryText}
                      </p>

                      {project.technologies.length > 0 && (
                        <p className="font-mono text-xs text-[#52524E]">
                          {project.technologies.slice(0, 5).join(' · ')}
                        </p>
                      )}
                    </div>

                    <div className="pt-4 border-t border-[#E4E4DC] flex flex-wrap items-center justify-between gap-4">
                      <button
                        type="button"
                        onClick={() => onNavigate(`/projects/${project.slug}`)}
                        className="inline-flex items-center gap-1.5 text-xs font-mono font-medium text-[#141414] hover:underline underline-offset-4 cursor-pointer"
                      >
                        <span>{t.selectedProjects.viewCaseStudy}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>

                      <div className="flex items-center gap-4 text-xs font-mono">
                        <a
                          href={project.htmlUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#52524E] hover:text-[#141414]"
                        >
                          {t.selectedProjects.viewCode}
                        </a>
                        {project.demoUrl && (
                          <a
                            href={project.demoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#141414] hover:underline underline-offset-4"
                          >
                            {t.selectedProjects.viewDemo}
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
