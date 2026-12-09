import fs from 'fs';
import path from 'path';
import { GITHUB_SYNC_CONFIG, PROJECT_OVERRIDES } from '../config/projects.ts';
import type {
  GitHubOwnerProfile,
  GitHubProject,
  ProjectCategory,
  ProjectsApiResponse,
  ReadmeAnalysis,
  ReadmeSection,
} from '../types/portfolio.ts';

interface RawGitHubRepo {
  id: number;
  name: string;
  full_name: string;
  private: boolean;
  fork: boolean;
  archived: boolean;
  html_url: string;
  description: string | null;
  homepage: string | null;
  language: string | null;
  topics?: string[];
  stargazers_count: number;
  forks_count: number;
  size: number;
  created_at: string;
  updated_at: string;
  pushed_at: string;
  default_branch: string;
}

interface RawGitHubUser {
  login: string;
  name: string | null;
  avatar_url: string;
  html_url: string;
  bio: string | null;
  location: string | null;
  public_repos: number;
  followers: number;
  following: number;
}

interface CacheState {
  data: ProjectsApiResponse | null;
  fetchedAtMs: number;
  lastManualRefreshMs: number;
  inflightListPromise: Promise<ProjectsApiResponse> | null;
}

interface RepoDetailCacheEntry {
  languages: { name: string; bytes: number; percentage: number }[];
  readme: ReadmeAnalysis | null;
  technologies: string[];
  fetchedAtMs: number;
}

const DISK_CACHE_PATH = '/tmp/onobiono_github_snapshot.json';

const cache: CacheState = {
  data: null,
  fetchedAtMs: 0,
  lastManualRefreshMs: 0,
  inflightListPromise: null,
};

const detailCache = new Map<string, RepoDetailCacheEntry>();
const inflightDetailMap = new Map<string, Promise<GitHubProject | null>>();

const SAFE_URL_PROTOCOLS = new Set(['http:', 'https:']);

export function sanitizeExternalUrl(raw: string | null | undefined): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (!SAFE_URL_PROTOCOLS.has(parsed.protocol)) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

function resolveRepoImageUrl(
  rawUrl: string,
  fullName: string,
  defaultBranch: string,
): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) {
    return sanitizeExternalUrl(trimmed);
  }
  if (/^(javascript|data|vbscript):/i.test(trimmed)) {
    return null;
  }
  const cleanRel = trimmed.replace(/^\.?\//, '');
  if (!cleanRel || cleanRel.includes('..')) return null;
  return `https://raw.githubusercontent.com/${fullName}/${encodeURIComponent(defaultBranch)}/${cleanRel}`;
}

function stripUnsafeText(input: string): string {
  return input
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1')
    .replace(/[`*_~>#]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function formatReadableTitle(repoName: string): string {
  // Preserve PascalCase/CamelCase product names while cleanly formatting kebab/snake names
  if (!repoName.includes('-') && !repoName.includes('_')) {
    return repoName;
  }
  return repoName
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .map((word) => {
      const lower = word.toLowerCase();
      if (['api', 'ui', 'ux', 'jwt', 'sql', 'saas', 'rh', 'cv'].includes(lower)) {
        return lower.toUpperCase();
      }
      if (lower === 'springboot') return 'Spring Boot';
      if (lower === 'react') return 'React';
      if (lower === 'laravel') return 'Laravel';
      if (lower === 'java') return 'Java';
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(' ');
}

function parseAndSanitizeReadme(
  markdown: string,
  fullName: string,
  defaultBranch: string,
): ReadmeAnalysis {
  const normalized = markdown.replace(/\r\n/g, '\n').slice(0, 45000);
  const lines = normalized.split('\n');

  const extractedImages: string[] = [];
  const imageRegex = /!\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
  let imgMatch: RegExpExecArray | null;
  while ((imgMatch = imageRegex.exec(normalized)) !== null) {
    const resolved = resolveRepoImageUrl(imgMatch[1], fullName, defaultBranch);
    if (resolved && !/shields\.io|badge|img\.shields|travis-ci|codecov/i.test(resolved)) {
      if (!extractedImages.includes(resolved)) {
        extractedImages.push(resolved);
      }
    }
    if (extractedImages.length >= 6) break;
  }

  let extractedDemoUrl: string | null = null;
  const demoMatch = normalized.match(
    /(?:demo|live|preview|démo|site|url)\s*[:\-]?\s*\[?[^\]]*\]?\(?(https?:\/\/[^\s)>]+)/i,
  );
  if (demoMatch?.[1]) {
    const candidate = sanitizeExternalUrl(demoMatch[1]);
    if (candidate && !candidate.includes('github.com/')) {
      extractedDemoUrl = candidate;
    }
  }

  const sections: ReadmeSection[] = [];
  let currentHeading = 'Introduction';
  let currentLines: string[] = [];
  let inCodeBlock = false;

  for (const rawLine of lines) {
    if (rawLine.trim().startsWith('```')) {
      inCodeBlock = !inCodeBlock;
      continue;
    }
    if (inCodeBlock) continue;

    const headingMatch = rawLine.match(/^#{1,3}\s+(.+)$/);
    if (headingMatch) {
      if (currentLines.length > 0) {
        sections.push({
          heading: currentHeading,
          content: currentLines.slice(0, 12),
        });
      }
      currentHeading = stripUnsafeText(headingMatch[1]);
      currentLines = [];
      continue;
    }

    const cleaned = stripUnsafeText(rawLine);
    if (cleaned.length >= 3) {
      currentLines.push(cleaned);
    }
  }

  if (currentLines.length > 0) {
    sections.push({
      heading: currentHeading,
      content: currentLines.slice(0, 12),
    });
  }

  const cleanSections = sections
    .filter((s) => s.heading && s.content.length > 0)
    .slice(0, 8);

  const summarySection =
    cleanSections.find((s) =>
      /^(introduction|about|overview|description|résumé|présentation|à propos)/i.test(s.heading),
    ) ?? cleanSections[0];

  const problemSection = cleanSections.find((s) =>
    /(problem|problématique|context|challenge|objectif|purpose|why|motivation)/i.test(s.heading),
  );

  const archSection = cleanSections.find((s) =>
    /(architecture|stack|technolog|built with|tech|backend|frontend|database|structure)/i.test(
      s.heading,
    ),
  );

  const featureSection = cleanSections.find((s) =>
    /(feature|fonctionnalité|capabilit|module|what it does)/i.test(s.heading),
  );

  const features: string[] = [];
  if (featureSection) {
    for (const item of featureSection.content) {
      if (item.length > 6 && item.length < 180) {
        features.push(item);
      }
      if (features.length >= 6) break;
    }
  }

  return {
    summary: summarySection ? summarySection.content.slice(0, 2).join(' ').slice(0, 420) : null,
    problemStatement: problemSection
      ? problemSection.content.slice(0, 2).join(' ').slice(0, 420)
      : null,
    architecture: archSection ? archSection.content.slice(0, 2).join(' ').slice(0, 420) : null,
    features,
    extractedImages,
    extractedDemoUrl,
    sections: cleanSections,
  };
}

const KNOWN_TECH_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  { label: 'Spring Boot', regex: /\bspring[\s_-]?boot\b|springboot/i },
  { label: 'Spring Data JPA', regex: /\bspring[\s_-]?data[\s_-]?jpa\b|\bjpa\b|\bhibernate\b/i },
  { label: 'Java', regex: /\bjava\b/i },
  { label: 'React Native', regex: /\breact[\s_-]?native\b|\bexpo\b/i },
  { label: 'React', regex: /\breact\b/i },
  { label: 'TypeScript', regex: /\btypescript\b/i },
  { label: 'JavaScript', regex: /\bjavascript\b/i },
  { label: 'Django', regex: /\bdjango\b/i },
  { label: 'Python', regex: /\bpython\b/i },
  { label: 'PostgreSQL', regex: /\bpostgresql\b|\bpostgres\b/i },
  { label: 'MySQL', regex: /\bmysql\b/i },
  { label: 'SQL', regex: /\bsql\b|\bsqlite\b/i },
  { label: 'Tailwind CSS', regex: /\btailwind\b/i },
  { label: 'API REST', regex: /\brest[\s_-]?api\b|\bapi[\s_-]?rest\b|\brestful\b|\bapi\b/i },
  { label: 'Node.js', regex: /\bnode\.?js\b|\bexpress\b/i },
  { label: 'PHP', regex: /\bphp\b|\blaravel\b/i },
  { label: 'Laravel', regex: /\blaravel\b/i },
  { label: 'Vue.js', regex: /\bvue\b/i },
  { label: 'C#', regex: /\bc#\b|\bcsharp\b|\.net\b/i },
  { label: 'Docker', regex: /\bdocker\b/i },
  { label: 'HTML5', regex: /\bhtml5?\b/i },
  { label: 'CSS3', regex: /\bcss3?\b/i },
];

function detectTechnologies(
  repo: RawGitHubRepo,
  languages: string[],
  readmeText = '',
  extra: string[] = [],
): string[] {
  const found = new Set<string>();
  for (const lang of languages) {
    if (lang) found.add(lang);
  }
  for (const item of extra) {
    found.add(item);
  }

  const corpus = [
    repo.name,
    repo.description ?? '',
    ...(repo.topics ?? []),
    readmeText.slice(0, 6000),
  ].join(' ');

  for (const pattern of KNOWN_TECH_PATTERNS) {
    if (pattern.regex.test(corpus)) {
      found.add(pattern.label);
    }
  }

  return Array.from(found).slice(0, 10);
}

function classifyProjectCategory(
  repo: RawGitHubRepo,
  technologies: string[],
): ProjectCategory {
  const override = PROJECT_OVERRIDES[repo.name.toLowerCase()];
  if (override?.category) return override.category;

  const corpus = [
    repo.name,
    repo.description ?? '',
    repo.language ?? '',
    ...(repo.topics ?? []),
    ...technologies,
  ]
    .join(' ')
    .toLowerCase();

  if (/react[\s_-]?native|expo|android|flutter|mobile/.test(corpus)) {
    return 'Mobile';
  }

  const hasBackend = /spring|java\b|django|python|laravel|php|backend|api|postgres|mysql|node\.?js|express|c#/.test(
    corpus,
  );
  const hasFrontend = /react|vue|angular|frontend|front-end|typescript|html|css|tailwind|vite/.test(
    corpus,
  );

  if (hasBackend && hasFrontend) {
    return 'Full-Stack';
  }
  if (hasBackend) {
    return 'Backend';
  }
  if (hasFrontend) {
    return 'Frontend';
  }

  return 'Full-Stack';
}

function getValidGitHubToken(): string | null {
  const raw = process.env.GITHUB_TOKEN?.trim();
  if (!raw || raw.length < 12) return null;
  if (/^(my_|your_|replace|placeholder|example|changeme|none|null|undefined)/i.test(raw)) {
    return null;
  }
  return raw;
}

function buildGitHubHeaders(useToken = true): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'Onobiono-Dave-Portfolio-Server',
  };
  if (useToken) {
    const token = getValidGitHubToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }
  return headers;
}

function parseNextLink(linkHeader: string | null): string | null {
  if (!linkHeader) return null;
  const parts = linkHeader.split(',');
  for (const part of parts) {
    const match = part.match(/<([^>]+)>;\s*rel="next"/);
    if (match?.[1]) return match[1];
  }
  return null;
}

class GitHubHttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function fetchJsonWithRetry<T>(
  url: string,
  allowTokenRetry = true,
): Promise<{ data: T; headers: Headers }> {
  const attempt = async (useToken: boolean, retriesLeft: number): Promise<{ data: T; headers: Headers }> => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    try {
      const response = await fetch(url, {
        headers: buildGitHubHeaders(useToken),
        signal: controller.signal,
      });

      // If configured token is invalid/expired (401), retry publicly without token
      if (response.status === 401 && useToken && allowTokenRetry) {
        return attempt(false, retriesLeft);
      }

      if (response.status >= 500 && retriesLeft > 0) {
        await new Promise((r) => setTimeout(r, 600));
        return attempt(useToken, retriesLeft - 1);
      }

      if (!response.ok) {
        throw new GitHubHttpError(response.status, `GitHub API ${response.status} on ${url}`);
      }

      const data = (await response.json()) as T;
      return { data, headers: response.headers };
    } catch (err) {
      if (!(err instanceof GitHubHttpError) && retriesLeft > 0) {
        await new Promise((r) => setTimeout(r, 600));
        return attempt(useToken, retriesLeft - 1);
      }
      throw err;
    } finally {
      clearTimeout(timeout);
    }
  };

  return attempt(true, 1);
}

async function fetchAllPublicRepos(username: string): Promise<RawGitHubRepo[]> {
  const allRepos: RawGitHubRepo[] = [];
  let nextUrl: string | null = `https://api.github.com/users/${encodeURIComponent(
    username,
  )}/repos?type=owner&sort=updated&direction=desc&per_page=100`;
  let pageGuard = 0;

  while (nextUrl && pageGuard < 5) {
    pageGuard += 1;
    const { data, headers } = await fetchJsonWithRetry<RawGitHubRepo[]>(nextUrl);
    if (Array.isArray(data)) {
      allRepos.push(...data);
    }
    nextUrl = parseNextLink(headers.get('link'));
  }

  return allRepos;
}

async function fetchReposViaSearchFallback(username: string): Promise<RawGitHubRepo[]> {
  const url = `https://api.github.com/search/repositories?q=user:${encodeURIComponent(
    username,
  )}&sort=updated&order=desc&per_page=100`;
  const { data } = await fetchJsonWithRetry<{ items?: RawGitHubRepo[] }>(url);
  return Array.isArray(data.items) ? data.items : [];
}

/**
 * Fetches raw README markdown from raw.githubusercontent.com CDN.
 * Does NOT consume GitHub's 60 req/hr REST API quota.
 */
async function fetchRawReadmeFromCdn(
  fullName: string,
  defaultBranch: string,
): Promise<string | null> {
  const candidates = ['README.md', 'readme.md', 'README.MD'];
  for (const filename of candidates) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    try {
      const url = `https://raw.githubusercontent.com/${fullName}/${encodeURIComponent(
        defaultBranch || 'main',
      )}/${filename}`;
      const res = await fetch(url, { signal: controller.signal });
      if (res.ok) {
        return await res.text();
      }
    } catch {
      // Ignore individual candidate failure
    } finally {
      clearTimeout(timeout);
    }
  }
  return null;
}

function slugifyRepoName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function mapRawRepoToProject(repo: RawGitHubRepo): GitHubProject {
  const override = PROJECT_OVERRIDES[repo.name.toLowerCase()];
  const initialLangs = repo.language
    ? [{ name: repo.language, bytes: 1, percentage: 100 }]
    : [];
  const technologies = detectTechnologies(
    repo,
    repo.language ? [repo.language] : [],
    '',
    override?.extraTechnologies ?? [],
  );
  const category = classifyProjectCategory(repo, technologies);

  const manualScreenshots = (override?.screenshots ?? [])
    .map((s) => (s.startsWith('/') ? s : sanitizeExternalUrl(s)))
    .filter((s): s is string => Boolean(s));

  const cachedDetail = detailCache.get(repo.name.toLowerCase());
  const isDetailFresh =
    cachedDetail && Date.now() - cachedDetail.fetchedAtMs < GITHUB_SYNC_CONFIG.detailCacheTtlMs;

  const screenshots =
    manualScreenshots.length > 0
      ? manualScreenshots
      : isDetailFresh && cachedDetail?.readme?.extractedImages.length
        ? cachedDetail.readme.extractedImages
        : [];

  return {
    id: repo.id,
    name: repo.name,
    displayTitle: override?.displayTitle ?? formatReadableTitle(repo.name),
    slug: slugifyRepoName(repo.name),
    category,
    description: repo.description ? stripUnsafeText(repo.description) : null,
    customDescription: override?.customDescription,
    problemSolved: override?.problemSolved,
    architectureNotes: override?.architectureNotes,
    highlights: override?.highlights,
    primaryLanguage: repo.language ?? null,
    languages: isDetailFresh ? cachedDetail.languages : initialLangs,
    technologies: isDetailFresh && cachedDetail.technologies.length
      ? cachedDetail.technologies
      : technologies,
    topics: Array.isArray(repo.topics) ? repo.topics.slice(0, 10) : [],
    stars: repo.stargazers_count ?? 0,
    forks: repo.forks_count ?? 0,
    sizeKb: repo.size ?? 0,
    defaultBranch: repo.default_branch || 'main',
    createdAt: repo.created_at,
    updatedAt: repo.updated_at,
    pushedAt: repo.pushed_at,
    htmlUrl: sanitizeExternalUrl(repo.html_url) ?? `https://github.com/${repo.full_name}`,
    demoUrl:
      sanitizeExternalUrl(override?.demoUrl) ??
      sanitizeExternalUrl(repo.homepage) ??
      (isDetailFresh ? cachedDetail?.readme?.extractedDemoUrl ?? null : null),
    screenshots,
    featured: Boolean(override?.featured),
    featuredOrder: override?.featuredOrder ?? 999,
    readme: isDetailFresh ? cachedDetail.readme : null,
    detailLoaded: Boolean(isDetailFresh),
  };
}

function selectFeaturedProjects(projects: GitHubProject[]): void {
  const manualOverrides = projects.filter((p) => PROJECT_OVERRIDES[p.name.toLowerCase()]?.featured);
  if (manualOverrides.length >= 4) {
    return;
  }

  const scoreProject = (p: GitHubProject): number => {
    let score = 0;
    const lower = p.name.toLowerCase();

    if (!p.primaryLanguage) score -= 35;
    else score += 12;

    if (p.sizeKb > 200) score += 24;
    else if (p.sizeKb > 50) score += 14;
    else if (p.sizeKb === 0) score -= 25;

    if (p.description && p.description.length > 15) score += 28;
    if (p.stars > 0) score += Math.min(20, p.stars * 5);
    if (p.topics.length > 0) score += 12;
    if (p.demoUrl) score += 15;
    if (p.technologies.length >= 2) score += 10;

    // Bonus for full-featured application repositories
    if (
      /(schol|scholar|employ|springbootgestion|lumina|taskflow|jobplatform|sa-backend|commerce)/.test(
        lower,
      )
    ) {
      score += 20;
    }

    // Penalize bare starter/exercise repos so complete applications surface first
    if (/(^untitled|^print$|^premier|^etude|^exercice|^learning|^page$|^web1?$)/.test(lower)) {
      score -= 40;
    }

    const daysSincePush =
      (Date.now() - new Date(p.pushedAt || p.updatedAt).getTime()) / (1000 * 60 * 60 * 24);
    if (daysSincePush < 90) score += 10;
    else if (daysSincePush < 365) score += 5;

    return score;
  };

  const sortedByScore = [...projects].sort((a, b) => scoreProject(b) - scoreProject(a));

  // Pick up to 6 diverse projects across categories
  const chosen: GitHubProject[] = [...manualOverrides];
  const chosenIds = new Set(chosen.map((c) => c.id));
  const desiredCategories: ProjectCategory[] = ['Full-Stack', 'Backend', 'Frontend', 'Mobile'];

  for (const cat of desiredCategories) {
    if (chosen.length >= GITHUB_SYNC_CONFIG.maxFeaturedCount) break;
    const match = sortedByScore.find(
      (p) => !chosenIds.has(p.id) && p.category === cat && p.primaryLanguage !== null && p.sizeKb > 0,
    );
    if (match) {
      chosen.push(match);
      chosenIds.add(match.id);
    }
  }

  for (const candidate of sortedByScore) {
    if (chosen.length >= GITHUB_SYNC_CONFIG.maxFeaturedCount) break;
    if (!chosenIds.has(candidate.id)) {
      chosen.push(candidate);
      chosenIds.add(candidate.id);
    }
  }

  const manualCount = manualOverrides.length;
  const autoPicked = chosen.slice(manualCount).sort((a, b) => scoreProject(b) - scoreProject(a));
  const finalSelection = [...manualOverrides, ...autoPicked];

  finalSelection.forEach((proj, idx) => {
    proj.featured = true;
    proj.featuredOrder = idx + 1;
  });
}

async function enrichFeaturedReadmesViaCdn(projects: GitHubProject[]): Promise<void> {
  const featured = projects.filter((p) => p.featured).slice(0, GITHUB_SYNC_CONFIG.maxFeaturedCount);
  await Promise.all(
    featured.map(async (proj) => {
      if (proj.readme) return;
      const fullName = `${GITHUB_SYNC_CONFIG.username}/${proj.name}`;
      const md = await fetchRawReadmeFromCdn(fullName, proj.defaultBranch);
      if (!md) return;

      const readme = parseAndSanitizeReadme(md, fullName, proj.defaultBranch);
      proj.readme = readme;
      if (proj.screenshots.length === 0 && readme.extractedImages.length > 0) {
        proj.screenshots = readme.extractedImages;
      }
      if (!proj.demoUrl && readme.extractedDemoUrl) {
        proj.demoUrl = readme.extractedDemoUrl;
      }
      const enrichedTech = detectTechnologies(
        {
          id: proj.id,
          name: proj.name,
          full_name: fullName,
          private: false,
          fork: false,
          archived: false,
          html_url: proj.htmlUrl,
          description: proj.description,
          homepage: proj.demoUrl,
          language: proj.primaryLanguage,
          topics: proj.topics,
          stargazers_count: proj.stars,
          forks_count: proj.forks,
          size: proj.sizeKb,
          created_at: proj.createdAt,
          updated_at: proj.updatedAt,
          pushed_at: proj.pushedAt,
          default_branch: proj.defaultBranch,
        },
        proj.technologies,
        md,
      );
      proj.technologies = enrichedTech;
    }),
  );
}

function saveDiskSnapshot(payload: ProjectsApiResponse): void {
  try {
    fs.writeFileSync(DISK_CACHE_PATH, JSON.stringify(payload), 'utf8');
  } catch {
    // Non-fatal if /tmp is read-only
  }
}

function loadDiskSnapshot(): ProjectsApiResponse | null {
  try {
    if (!fs.existsSync(DISK_CACHE_PATH)) return null;
    const raw = fs.readFileSync(DISK_CACHE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as ProjectsApiResponse;
    if (parsed && Array.isArray(parsed.projects) && parsed.projects.length > 0) {
      parsed.projects = parsed.projects.map((p) => {
        const override = PROJECT_OVERRIDES[p.name.toLowerCase()];
        if (!override) return p;
        return {
          ...p,
          displayTitle: override.displayTitle ?? p.displayTitle,
          demoUrl: sanitizeExternalUrl(override.demoUrl) ?? p.demoUrl,
        };
      });
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

async function performGitHubSync(): Promise<ProjectsApiResponse> {
  const now = Date.now();
  const username = GITHUB_SYNC_CONFIG.username;

  let rawProfile: RawGitHubUser | null = null;
  let rawRepos: RawGitHubRepo[] = [];

  try {
    const [userRes, reposList] = await Promise.all([
      fetchJsonWithRetry<RawGitHubUser>(`https://api.github.com/users/${encodeURIComponent(username)}`).catch(
        () => null,
      ),
      fetchAllPublicRepos(username),
    ]);
    rawProfile = userRes?.data ?? null;
    rawRepos = reposList;
  } catch (err) {
    // If primary endpoint hit rate limit (403/429), attempt GitHub Search API (separate bucket)
    if (err instanceof GitHubHttpError && (err.status === 403 || err.status === 429)) {
      try {
        rawRepos = await fetchReposViaSearchFallback(username);
      } catch (searchErr) {
        const msg = searchErr instanceof Error ? searchErr.message : 'GitHub API rate limit';
        const fallbackData = cache.data ?? loadDiskSnapshot();
        if (fallbackData) {
          cache.data = fallbackData;
          return {
            ...fallbackData,
            stale: true,
            source: 'stale-cache',
            rateLimited: true,
            warning: msg,
          };
        }
        return {
          profile: null,
          projects: [],
          totalPublicRepos: 0,
          lastSyncedAt: new Date(now).toISOString(),
          stale: true,
          source: 'unavailable',
          rateLimited: true,
          warning: msg,
        };
      }
    } else {
      const msg = err instanceof Error ? err.message : 'GitHub API unavailable';
      const fallbackData = cache.data ?? loadDiskSnapshot();
      if (fallbackData) {
        cache.data = fallbackData;
        return {
          ...fallbackData,
          stale: true,
          source: 'stale-cache',
          warning: msg,
        };
      }
      return {
        profile: null,
        projects: [],
        totalPublicRepos: 0,
        lastSyncedAt: new Date(now).toISOString(),
        stale: true,
        source: 'unavailable',
        warning: msg,
      };
    }
  }

  const excludedSet = new Set(GITHUB_SYNC_CONFIG.excludedRepos.map((r) => r.toLowerCase()));
  const seenIds = new Set<number>();
  const seenNames = new Set<string>();

  const filteredRepos = rawRepos.filter((repo) => {
    if (repo.private) return false;
    if (GITHUB_SYNC_CONFIG.excludeForks && repo.fork) return false;
    if (GITHUB_SYNC_CONFIG.excludeArchived && repo.archived) return false;

    const lowerName = repo.name.toLowerCase();
    if (excludedSet.has(lowerName)) return false;

    const override = PROJECT_OVERRIDES[lowerName];
    if (override?.hidden) return false;

    if (seenIds.has(repo.id) || seenNames.has(lowerName)) return false;
    seenIds.add(repo.id);
    seenNames.add(lowerName);
    return true;
  });

  const projects = filteredRepos.map(mapRawRepoToProject);
  selectFeaturedProjects(projects);

  // Only enrich the 6 featured projects' READMEs via raw.githubusercontent.com (zero REST quota cost!)
  await enrichFeaturedReadmesViaCdn(projects);

  const profile: GitHubOwnerProfile | null = rawProfile
    ? {
        login: rawProfile.login,
        name: rawProfile.name,
        avatarUrl: sanitizeExternalUrl(rawProfile.avatar_url) ?? '',
        htmlUrl: sanitizeExternalUrl(rawProfile.html_url) ?? `https://github.com/${username}`,
        bio: rawProfile.bio,
        location: rawProfile.location,
        publicRepos: rawProfile.public_repos,
        followers: rawProfile.followers,
        following: rawProfile.following,
      }
    : {
        login: username,
        name: 'Onobiono Dave',
        avatarUrl: '',
        htmlUrl: `https://github.com/${username}`,
        bio: null,
        location: 'Douala, Cameroun',
        publicRepos: projects.length,
        followers: 0,
        following: 0,
      };

  const payload: ProjectsApiResponse = {
    profile,
    projects,
    totalPublicRepos: projects.length,
    lastSyncedAt: new Date(now).toISOString(),
    stale: false,
    source: 'live',
  };

  cache.data = payload;
  cache.fetchedAtMs = now;
  saveDiskSnapshot(payload);
  return payload;
}

export async function getGitHubProjects(options?: {
  forceRefresh?: boolean;
}): Promise<ProjectsApiResponse> {
  const now = Date.now();
  const isCacheFresh =
    cache.data !== null && now - cache.fetchedAtMs < GITHUB_SYNC_CONFIG.cacheTtlMs;

  if (!options?.forceRefresh && isCacheFresh && cache.data) {
    return {
      ...cache.data,
      source: 'cache',
      stale: false,
    };
  }

  // Throttle manual refreshes (30s cooldown) to protect GitHub API limits
  if (options?.forceRefresh && cache.data && now - cache.lastManualRefreshMs < 30000) {
    return {
      ...cache.data,
      source: 'cache',
      stale: false,
    };
  }

  if (options?.forceRefresh) {
    cache.lastManualRefreshMs = now;
  }

  // Deduplicate concurrent in-flight requests
  if (cache.inflightListPromise) {
    return cache.inflightListPromise;
  }

  cache.inflightListPromise = performGitHubSync().finally(() => {
    cache.inflightListPromise = null;
  });

  return cache.inflightListPromise;
}

export async function getGitHubProjectBySlug(slug: string): Promise<{
  project: GitHubProject | null;
  lastSyncedAt: string;
  stale: boolean;
}> {
  const data = await getGitHubProjects();
  const normalizedSlug = slug.trim().toLowerCase();
  const baseProject =
    data.projects.find(
      (p) => p.slug === normalizedSlug || p.name.toLowerCase() === normalizedSlug,
    ) ?? null;

  if (!baseProject) {
    return {
      project: null,
      lastSyncedAt: data.lastSyncedAt,
      stale: data.stale,
    };
  }

  const key = baseProject.name.toLowerCase();
  const existingDetail = detailCache.get(key);
  if (
    existingDetail &&
    Date.now() - existingDetail.fetchedAtMs < GITHUB_SYNC_CONFIG.detailCacheTtlMs
  ) {
    return {
      project: {
        ...baseProject,
        languages: existingDetail.languages.length ? existingDetail.languages : baseProject.languages,
        readme: existingDetail.readme,
        technologies: existingDetail.technologies.length
          ? existingDetail.technologies
          : baseProject.technologies,
        screenshots:
          baseProject.screenshots.length > 0
            ? baseProject.screenshots
            : existingDetail.readme?.extractedImages ?? [],
        demoUrl: baseProject.demoUrl ?? existingDetail.readme?.extractedDemoUrl ?? null,
        detailLoaded: true,
      },
      lastSyncedAt: data.lastSyncedAt,
      stale: data.stale,
    };
  }

  const inflight = inflightDetailMap.get(key);
  if (inflight) {
    const resolved = await inflight;
    return {
      project: resolved,
      lastSyncedAt: data.lastSyncedAt,
      stale: data.stale,
    };
  }

  const detailPromise = (async (): Promise<GitHubProject | null> => {
    const fullName = `${GITHUB_SYNC_CONFIG.username}/${baseProject.name}`;

    // 1. Fetch secondary languages lazily (1 API call on detail open only)
    let languageEntries = baseProject.languages;
    try {
      const { data: langMap } = await fetchJsonWithRetry<Record<string, number>>(
        `https://api.github.com/repos/${fullName}/languages`,
      );
      const totalBytes = Object.values(langMap).reduce((sum, n) => sum + n, 0);
      if (totalBytes > 0) {
        languageEntries = Object.entries(langMap)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 8)
          .map(([name, bytes]) => ({
            name,
            bytes,
            percentage: Math.round((bytes / totalBytes) * 1000) / 10,
          }));
      }
    } catch {
      // Keep primary language breakdown gracefully on rate limit
    }

    // 2. Fetch README via raw.githubusercontent.com first (0 API quota cost), falling back to /readme API
    let rawMarkdown = await fetchRawReadmeFromCdn(fullName, baseProject.defaultBranch);
    if (!rawMarkdown) {
      try {
        const { data: readmeObj } = await fetchJsonWithRetry<{
          content?: string;
          encoding?: string;
        }>(`https://api.github.com/repos/${fullName}/readme`);
        if (readmeObj?.content && readmeObj.encoding === 'base64') {
          rawMarkdown = Buffer.from(readmeObj.content, 'base64').toString('utf8');
        }
      } catch {
        rawMarkdown = null;
      }
    }

    const readmeAnalysis = rawMarkdown
      ? parseAndSanitizeReadme(rawMarkdown, fullName, baseProject.defaultBranch)
      : baseProject.readme;

    const mergedTech = detectTechnologies(
      {
        id: baseProject.id,
        name: baseProject.name,
        full_name: fullName,
        private: false,
        fork: false,
        archived: false,
        html_url: baseProject.htmlUrl,
        description: baseProject.description,
        homepage: baseProject.demoUrl,
        language: baseProject.primaryLanguage,
        topics: baseProject.topics,
        stargazers_count: baseProject.stars,
        forks_count: baseProject.forks,
        size: baseProject.sizeKb,
        created_at: baseProject.createdAt,
        updated_at: baseProject.updatedAt,
        pushed_at: baseProject.pushedAt,
        default_branch: baseProject.defaultBranch,
      },
      [...languageEntries.map((l) => l.name), ...baseProject.technologies],
      rawMarkdown ?? '',
    );

    detailCache.set(key, {
      languages: languageEntries,
      readme: readmeAnalysis,
      technologies: mergedTech,
      fetchedAtMs: Date.now(),
    });

    return {
      ...baseProject,
      languages: languageEntries,
      readme: readmeAnalysis,
      technologies: mergedTech,
      screenshots:
        baseProject.screenshots.length > 0
          ? baseProject.screenshots
          : readmeAnalysis?.extractedImages ?? [],
      demoUrl: baseProject.demoUrl ?? readmeAnalysis?.extractedDemoUrl ?? null,
      detailLoaded: true,
    };
  })().finally(() => {
    inflightDetailMap.delete(key);
  });

  inflightDetailMap.set(key, detailPromise);
  const enriched = await detailPromise;

  return {
    project: enriched,
    lastSyncedAt: data.lastSyncedAt,
    stale: data.stale,
  };
}
