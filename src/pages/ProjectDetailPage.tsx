import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { getCopy } from '../i18n/translations.ts';
import type { GitHubProject, Language, ProjectsApiResponse } from '../types/portfolio.ts';
import { ProjectVisual } from '../components/ProjectVisual.tsx';

interface ProjectDetailPageProps {
  slug: string;
  lang: Language;
  data: ProjectsApiResponse | null;
  loading: boolean;
  onNavigate: (to: string) => void;
}

function formatDate(iso: string, lang: Language): string {
  try {
    return new Intl.DateTimeFormat(lang === 'fr' ? 'fr-FR' : 'en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

export function ProjectDetailPage({
  slug,
  lang,
  data,
  loading,
  onNavigate,
}: ProjectDetailPageProps) {
  const t = getCopy(lang);
  const [detailedProject, setDetailedProject] = useState<GitHubProject | null>(null);
  const [detailLoading, setDetailLoading] = useState(true);

  const cachedMatch =
    data?.projects.find(
      (p) =>
        p.slug.toLowerCase() === slug.toLowerCase() ||
        p.name.toLowerCase() === slug.toLowerCase(),
    ) ?? null;

  useEffect(() => {
    let active = true;
    setDetailLoading(true);
    fetch(`/api/github/repos/${encodeURIComponent(slug)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { project?: GitHubProject } | null) => {
        if (active && json?.project) {
          setDetailedProject(json.project);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setDetailLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  const project = detailedProject ?? cachedMatch;

  if ((loading || detailLoading) && !project) {
    return (
      <main className="min-h-[70vh] bg-[#F5F4EF] py-14">
        <div className="max-w-[1440px] mx-auto px-5 md:px-10 lg:px-14 space-y-8">
          <div className="h-6 w-40 bg-[#E4E4DC] animate-pulse" />
          <div className="h-14 w-2/3 bg-[#E4E4DC] animate-pulse" />
          <div className="aspect-[16/9] max-w-4xl bg-[#E4E4DC] animate-pulse" />
        </div>
      </main>
    );
  }

  if (!project) {
    return (
      <main className="min-h-[70vh] bg-[#F5F4EF] py-16 border-b border-[#E4E4DC]">
        <div className="max-w-[1440px] mx-auto px-5 md:px-10 lg:px-14 space-y-6">
          <h1 className="font-display font-bold text-4xl text-[#141414]">
            {t.projectDetail.notFoundTitle}
          </h1>
          <p className="text-base text-[#52524E]">{t.projectDetail.notFoundText}</p>
          <button
            type="button"
            onClick={() => onNavigate('/projects')}
            className="inline-flex items-center gap-2 min-h-[44px] px-5 bg-[#141414] text-[#F5F4EF] text-xs font-mono uppercase tracking-wider cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.projectDetail.backToProjects}</span>
          </button>
        </div>
      </main>
    );
  }

  const gallery = project.screenshots;
  const summary =
    project.customDescription?.[lang] ??
    project.description ??
    project.readme?.summary ??
    null;

  const problem =
    project.problemSolved?.[lang] ?? project.readme?.problemStatement ?? null;

  const architecture =
    project.architectureNotes?.[lang] ?? project.readme?.architecture ?? null;

  return (
    <main className="min-h-[80vh] bg-[#F5F4EF] py-10 md:py-16 border-b border-[#E4E4DC]">
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 lg:px-14 space-y-10">
        <div className="space-y-5 pb-7 border-b border-[#141414]">
          <button
            type="button"
            onClick={() => onNavigate('/projects')}
            className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#52524E] hover:text-[#141414] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.projectDetail.backToProjects}</span>
          </button>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#52524E] tabular-nums">
                <span className="text-[#141414] font-medium">{project.category}</span>
                <span aria-hidden="true">·</span>
                <span>{project.primaryLanguage || 'Repository'}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {project.stars} {t.projectsPage.starsLabel}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {project.forks} {t.projectsPage.forksLabel}
                </span>
              </div>

              <h1 className="font-display font-extrabold text-4xl md:text-6xl tracking-tight text-[#141414] break-words">
                {project.displayTitle}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href={project.htmlUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 min-h-[44px] px-5 bg-[#141414] text-[#F5F4EF] hover:bg-[#D2F65A] hover:text-[#141414] text-xs font-mono uppercase tracking-wider transition-colors whitespace-nowrap"
              >
                <span>{t.projectDetail.openGithub}</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>

              {project.demoUrl && (
                <a
                  href={project.demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 min-h-[44px] px-5 border border-[#141414] text-[#141414] hover:bg-[#141414] hover:text-[#F5F4EF] text-xs font-mono uppercase tracking-wider transition-colors whitespace-nowrap"
                >
                  <span>{t.projectDetail.openDemo}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          <div className="lg:col-span-8 space-y-8">
            {gallery.length > 0 ? (
              <div className="space-y-4">
                {gallery.map((imgSrc, idx) => (
                  <div
                    key={idx}
                    className="aspect-[16/10] border border-[#141414]/15 overflow-hidden bg-[#141414]"
                  >
                    <ProjectVisual
                      src={imgSrc}
                      alt={`${project.displayTitle} — ${idx + 1}`}
                      indexNumber={`0${idx + 1}`}
                      title={project.displayTitle}
                      category={project.category}
                      primaryLanguage={project.primaryLanguage}
                      technologies={project.technologies}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="aspect-[16/9] overflow-hidden">
                <ProjectVisual
                  src={null}
                  alt={project.displayTitle}
                  indexNumber={project.featuredOrder < 10 ? `0${project.featuredOrder}` : '01'}
                  title={project.displayTitle}
                  category={project.category}
                  primaryLanguage={project.primaryLanguage}
                  technologies={project.technologies}
                  variant="dark"
                />
              </div>
            )}

            {summary && (
              <section className="space-y-2.5">
                <h2 className="font-mono text-xs uppercase tracking-widest text-[#52524E]">
                  {t.projectDetail.overview}
                </h2>
                <p className="text-lg leading-[1.7] text-[#141414]">{summary}</p>
              </section>
            )}

            {problem && (
              <section className="pt-5 border-t border-[#E4E4DC] space-y-2">
                <h2 className="font-mono text-xs uppercase tracking-widest text-[#52524E]">
                  {t.projectDetail.problem}
                </h2>
                <p className="text-base leading-[1.7] text-[#2B2B28]">{problem}</p>
              </section>
            )}

            {architecture && (
              <section className="pt-5 border-t border-[#E4E4DC] space-y-2">
                <h2 className="font-mono text-xs uppercase tracking-widest text-[#52524E]">
                  {t.projectDetail.architecture}
                </h2>
                <p className="text-base leading-[1.7] text-[#2B2B28]">{architecture}</p>
              </section>
            )}

            <section className="pt-5 border-t border-[#E4E4DC] space-y-5">
              <h2 className="font-mono text-xs uppercase tracking-widest text-[#52524E]">
                {t.projectDetail.readmeTitle}
              </h2>

              {project.readme && project.readme.sections.length > 0 ? (
                <div className="space-y-4">
                  {project.readme.sections.map((section, sIdx) => (
                    <div key={sIdx} className="p-6 border border-[#E4E4DC] bg-[#ECEBE4]/45 space-y-2.5">
                      <h3 className="font-display font-bold text-lg text-[#141414]">
                        {section.heading}
                      </h3>
                      <div className="space-y-2 text-sm leading-relaxed text-[#2E2E2B]">
                        {section.content.map((line, lIdx) => (
                          <p key={lIdx}>{line}</p>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-[#52524E]">{t.projectDetail.noReadme}</p>
              )}
            </section>
          </div>

          <aside className="lg:col-span-4 space-y-6">
            <div className="p-6 border border-[#E4E4DC] bg-[#ECEBE4]/50 space-y-5">
              <h2 className="font-mono text-xs uppercase tracking-widest text-[#52524E] pb-3 border-b border-[#D8D8CE]">
                {t.projectDetail.metadata}
              </h2>

              <dl className="space-y-4 text-sm">
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-[#858580]">
                    {t.projectDetail.created}
                  </dt>
                  <dd className="mt-0.5 font-mono text-xs text-[#141414] tabular-nums">
                    {formatDate(project.createdAt, lang)}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-[#858580]">
                    {t.projectDetail.updated}
                  </dt>
                  <dd className="mt-0.5 font-mono text-xs text-[#141414] tabular-nums">
                    {formatDate(project.updatedAt, lang)}
                  </dd>
                </div>
                {project.technologies.length > 0 && (
                  <div>
                    <dt className="font-mono text-[11px] uppercase tracking-wider text-[#858580]">
                      Technologies
                    </dt>
                    <dd className="mt-1 font-mono text-xs leading-relaxed text-[#141414]">
                      {project.technologies.join(' · ')}
                    </dd>
                  </div>
                )}
                {project.topics.length > 0 && (
                  <div>
                    <dt className="font-mono text-[11px] uppercase tracking-wider text-[#858580]">
                      {t.projectDetail.topics}
                    </dt>
                    <dd className="mt-1 font-mono text-xs leading-relaxed text-[#52524E]">
                      {project.topics.join(' · ')}
                    </dd>
                  </div>
                )}
              </dl>

              {project.languages.length > 0 && (
                <div className="pt-4 border-t border-[#D8D8CE] space-y-3">
                  <h3 className="font-mono text-[11px] uppercase tracking-wider text-[#858580]">
                    {t.projectDetail.languagesBreakdown}
                  </h3>
                  <ul className="space-y-2">
                    {project.languages.map((langItem) => (
                      <li
                        key={langItem.name}
                        className="flex items-center justify-between font-mono text-xs text-[#141414] tabular-nums"
                      >
                        <span>{langItem.name}</span>
                        <span className="text-[#52524E]">{langItem.percentage}%</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
