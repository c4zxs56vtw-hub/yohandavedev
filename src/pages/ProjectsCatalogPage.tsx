import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowUpRight, RefreshCw, Search } from 'lucide-react';
import { getCopy } from '../i18n/translations.ts';
import type {
  GitHubProject,
  Language,
  ProjectCategory,
  ProjectsApiResponse,
} from '../types/portfolio.ts';
import { ProjectVisual } from '../components/ProjectVisual.tsx';

interface ProjectsCatalogPageProps {
  lang: Language;
  data: ProjectsApiResponse | null;
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  onRefresh: () => void;
  onNavigate: (to: string) => void;
}

const PAGE_SIZE = 9;
const CATEGORIES: Array<'ALL' | ProjectCategory> = [
  'ALL',
  'Full-Stack',
  'Backend',
  'Frontend',
  'Mobile',
];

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

function getFallbackDescription(project: GitHubProject, lang: Language): string {
  if (project.customDescription?.[lang]) return project.customDescription[lang];
  if (project.description) return project.description;
  if (project.readme?.summary) return project.readme.summary;
  const techs = project.technologies.slice(0, 3).join(', ');
  if (lang === 'fr') {
    return techs
      ? `Application ${project.category} développée avec ${techs}.`
      : `Dépôt ${project.category} disponible sur GitHub.`;
  }
  return techs
    ? `${project.category} application built with ${techs}.`
    : `${project.category} repository available on GitHub.`;
}

export function ProjectsCatalogPage({
  lang,
  data,
  loading,
  refreshing,
  error,
  onRefresh,
  onNavigate,
}: ProjectsCatalogPageProps) {
  const t = getCopy(lang);
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | ProjectCategory>('ALL');
  const [selectedLang, setSelectedLang] = useState<string>('ALL');
  const [selectedTech, setSelectedTech] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'updated' | 'stars'>('updated');
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);

  const projects = data?.projects ?? [];

  const availableLanguages = useMemo(() => {
    const set = new Set<string>();
    for (const p of projects) {
      if (p.primaryLanguage) set.add(p.primaryLanguage);
    }
    return Array.from(set).sort();
  }, [projects]);

  const availableTechnologies = useMemo(() => {
    const set = new Set<string>();
    for (const p of projects) {
      for (const tech of p.technologies) {
        set.add(tech);
      }
    }
    return Array.from(set).sort();
  }, [projects]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects
      .filter((p) => {
        if (selectedCategory !== 'ALL' && p.category !== selectedCategory) return false;
        if (selectedLang !== 'ALL' && p.primaryLanguage !== selectedLang) return false;
        if (selectedTech !== 'ALL' && !p.technologies.includes(selectedTech)) return false;
        if (!q) return true;
        const haystack = [
          p.name,
          p.displayTitle,
          p.category,
          p.description ?? '',
          ...p.topics,
          ...p.technologies,
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(q);
      })
      .sort((a, b) => {
        if (sortBy === 'stars') {
          if (b.stars !== a.stars) return b.stars - a.stars;
        }
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      });
  }, [projects, query, selectedCategory, selectedLang, selectedTech, sortBy]);

  const visibleProjects = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;

  const resetFilters = () => {
    setQuery('');
    setSelectedCategory('ALL');
    setSelectedLang('ALL');
    setSelectedTech('ALL');
    setSortBy('updated');
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <main className="min-h-[75vh] bg-[#F5F4EF] py-10 md:py-16 border-b border-[#E4E4DC]">
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 lg:px-14 space-y-8">
        {/* Top Breadcrumb & Header */}
        <div className="space-y-5 pb-7 border-b border-[#141414]">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#52524E] hover:text-[#141414] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.projectsPage.backHome}</span>
          </button>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2.5 max-w-2xl">
              <h1 className="font-display font-extrabold text-4xl md:text-6xl tracking-tight text-[#141414]">
                {t.projectsPage.title}
              </h1>
              <p className="text-base text-[#2E2E2B] leading-relaxed">
                {t.projectsPage.subtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <div className="font-mono text-xs text-[#141414] tabular-nums">
                <span className="text-[#858580] mr-2">{t.projectsPage.totalLabel}:</span>
                <span className="font-semibold">{filtered.length}</span>
                <span className="text-[#858580]"> / {projects.length}</span>
              </div>

              <button
                type="button"
                onClick={onRefresh}
                disabled={refreshing || loading}
                className="inline-flex items-center gap-2 min-h-[40px] px-4 bg-[#141414] text-[#F5F4EF] hover:bg-[#D2F65A] hover:text-[#141414] text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>{t.projectsPage.refreshButton}</span>
              </button>
            </div>
          </div>

          {data?.lastSyncedAt && (
            <p className="font-mono text-xs text-[#52524E] tabular-nums">
              {t.selectedProjects.syncNotice} {formatDate(data.lastSyncedAt, lang)}
              {data.stale ? ` · ${t.selectedProjects.staleNotice}` : ''}
            </p>
          )}
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  setVisibleCount(PAGE_SIZE);
                }}
                className={`min-h-[38px] px-4 text-xs font-mono transition-colors cursor-pointer border whitespace-nowrap ${
                  active
                    ? 'bg-[#141414] text-[#D2F65A] border-[#141414] font-medium'
                    : 'bg-[#ECEBE4]/70 text-[#141414] border-[#141414]/15 hover:border-[#141414]'
                }`}
              >
                {cat === 'ALL' ? t.projectsPage.allOption : cat}
              </button>
            );
          })}
        </div>

        {/* Search, Language, Tech & Sort Controls */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pb-6 border-b border-[#E4E4DC]">
          <div className="md:col-span-5 relative">
            <Search
              className="w-4 h-4 text-[#858580] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              aria-label={t.projectsPage.searchPlaceholder}
              placeholder={t.projectsPage.searchPlaceholder}
              className="w-full min-h-[44px] pl-10 pr-4 bg-[#ECEBE4]/70 border border-[#141414]/20 text-sm text-[#141414] placeholder:text-[#858580] focus:outline-none focus:border-[#141414]"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={selectedLang}
              onChange={(e) => {
                setSelectedLang(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              aria-label={t.projectsPage.languageFilter}
              className="w-full min-h-[44px] px-3.5 bg-[#ECEBE4]/70 border border-[#141414]/20 text-sm font-mono text-[#141414] focus:outline-none focus:border-[#141414]"
            >
              <option value="ALL">
                {t.projectsPage.languageFilter}: {t.projectsPage.allOption}
              </option>
              {availableLanguages.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={selectedTech}
              onChange={(e) => {
                setSelectedTech(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              aria-label={t.projectsPage.techFilter}
              className="w-full min-h-[44px] px-3.5 bg-[#ECEBE4]/70 border border-[#141414]/20 text-sm font-mono text-[#141414] focus:outline-none focus:border-[#141414]"
            >
              <option value="ALL">
                {t.projectsPage.techFilter}: {t.projectsPage.allOption}
              </option>
              {availableTechnologies.map((tech) => (
                <option key={tech} value={tech}>
                  {tech}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'updated' | 'stars')}
              aria-label={t.projectsPage.sortLabel}
              className="w-full min-h-[44px] px-3.5 bg-[#ECEBE4]/70 border border-[#141414]/20 text-sm font-mono text-[#141414] focus:outline-none focus:border-[#141414]"
            >
              <option value="updated">{t.projectsPage.sortUpdated}</option>
              <option value="stars">{t.projectsPage.sortStars}</option>
            </select>
          </div>
        </div>

        {/* Error / Loading */}
        {error && projects.length === 0 && !loading && (
          <div className="p-8 border border-[#141414] bg-[#ECEBE4] space-y-4">
            <p className="text-sm font-medium">{t.selectedProjects.errorFallback}</p>
            <button
              type="button"
              onClick={onRefresh}
              className="min-h-[40px] px-4 bg-[#141414] text-[#F5F4EF] text-xs font-mono uppercase tracking-wider cursor-pointer"
            >
              {t.selectedProjects.retry}
            </button>
          </div>
        )}

        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" aria-busy="true">
            {[1, 2, 3].map((n) => (
              <div key={n} className="border border-[#E4E4DC] p-5 space-y-4">
                <div className="aspect-[16/10] bg-[#E4E4DC] animate-pulse" />
                <div className="h-6 w-2/3 bg-[#E4E4DC] animate-pulse" />
                <div className="h-4 w-full bg-[#E4E4DC] animate-pulse" />
              </div>
            ))}
          </div>
        )}

        {!loading && projects.length > 0 && filtered.length === 0 && (
          <div className="py-12 space-y-4">
            <p className="text-base text-[#52524E]">{t.projectsPage.noResults}</p>
            <button
              type="button"
              onClick={resetFilters}
              className="min-h-[40px] px-4 border border-[#141414] text-xs font-mono uppercase tracking-wider cursor-pointer hover:bg-[#141414] hover:text-[#F5F4EF]"
            >
              {t.projectsPage.resetFilters}
            </button>
          </div>
        )}

        {/* Repositories Architectural Gallery */}
        {!loading && visibleProjects.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-t border-l border-[#E4E4DC]">
            {visibleProjects.map((project, idx) => {
              const num = idx + 1 < 10 ? `0${idx + 1}` : `${idx + 1}`;
              const desc = getFallbackDescription(project, lang);

              return (
                <article
                  key={project.id}
                  className="group p-6 border-r border-b border-[#E4E4DC] bg-[#F5F4EF] hover:bg-[#ECEBE4]/65 transition-colors duration-200 flex flex-col justify-between gap-6"
                >
                  <div className="space-y-4">
                    <a
                      href={`/projects/${project.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(`/projects/${project.slug}`);
                      }}
                      className="block aspect-[16/10] overflow-hidden"
                    >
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
                    </a>

                    <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#52524E] tabular-nums">
                      <span className="text-[#141414] font-medium">{project.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{project.primaryLanguage || 'Code'}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {project.stars} {t.projectsPage.starsLabel}
                      </span>
                    </div>

                    <h2 className="font-display font-bold text-xl tracking-tight text-[#141414]">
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
                    </h2>

                    <p className="text-sm text-[#2E2E2B] leading-relaxed line-clamp-3">
                      {desc}
                    </p>

                    {project.technologies.length > 0 && (
                      <p className="font-mono text-[11px] text-[#52524E]">
                        {project.technologies.slice(0, 5).join(' · ')}
                      </p>
                    )}
                  </div>

                  <div className="pt-4 border-t border-[#E4E4DC] flex items-center justify-between gap-3">
                    <span className="font-mono text-[11px] text-[#858580] tabular-nums">
                      {formatDate(project.updatedAt, lang)}
                    </span>

                    <div className="flex items-center gap-4">
                      {project.demoUrl && (
                        <a
                          href={project.demoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-mono text-[#141414] hover:underline underline-offset-4"
                        >
                          {t.selectedProjects.viewDemo}
                        </a>
                      )}
                      <a
                        href={project.htmlUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-mono text-[#52524E] hover:text-[#141414]"
                      >
                        GitHub
                      </a>
                      <button
                        type="button"
                        onClick={() => onNavigate(`/projects/${project.slug}`)}
                        className="inline-flex items-center gap-1 text-xs font-mono font-medium text-[#141414] hover:underline underline-offset-4 cursor-pointer"
                      >
                        <span>{t.projectsPage.openDetail}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {hasMore && (
          <div className="pt-4 flex justify-center">
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
              className="min-h-[44px] px-7 border border-[#141414] text-xs font-mono uppercase tracking-wider text-[#141414] hover:bg-[#141414] hover:text-[#F5F4EF] transition-colors cursor-pointer"
            >
              {t.projectsPage.loadMore}
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
