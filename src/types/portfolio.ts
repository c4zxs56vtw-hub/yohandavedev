export type Language = 'fr' | 'en';

export interface LocalizedText {
  fr: string;
  en: string;
}

export type ProjectCategory = 'Backend' | 'Frontend' | 'Full-Stack' | 'Mobile';

export interface ExperienceItem {
  id: string;
  company: string;
  role: LocalizedText;
  period: LocalizedText;
  location?: string;
  stack: string[];
  missions: {
    fr: string[];
    en: string[];
  };
}

export interface EducationItem {
  id: string;
  degree: LocalizedText;
  institution: LocalizedText;
  period: LocalizedText;
  status: LocalizedText;
  isCurrent: boolean;
  field?: LocalizedText;
  domains?: {
    fr: string[];
    en: string[];
  };
}

export interface SkillCategory {
  id: string;
  label: LocalizedText;
  items: {
    name: string;
    featured?: boolean;
    detail?: LocalizedText;
  }[];
}

export interface ProjectOverride {
  repoName: string;
  featured?: boolean;
  featuredOrder?: number;
  hidden?: boolean;
  displayTitle?: string;
  category?: ProjectCategory;
  customDescription?: LocalizedText;
  problemSolved?: LocalizedText;
  architectureNotes?: LocalizedText;
  highlights?: {
    fr: string[];
    en: string[];
  };
  demoUrl?: string;
  screenshots?: string[];
  extraTechnologies?: string[];
}

export interface ReadmeSection {
  heading: string;
  content: string[];
}

export interface ReadmeAnalysis {
  summary: string | null;
  problemStatement: string | null;
  architecture: string | null;
  features: string[];
  extractedImages: string[];
  extractedDemoUrl: string | null;
  sections: ReadmeSection[];
}

export interface GitHubProject {
  id: number;
  name: string;
  displayTitle: string;
  slug: string;
  category: ProjectCategory;
  description: string | null;
  customDescription?: LocalizedText;
  problemSolved?: LocalizedText;
  architectureNotes?: LocalizedText;
  highlights?: {
    fr: string[];
    en: string[];
  };
  primaryLanguage: string | null;
  languages: { name: string; bytes: number; percentage: number }[];
  technologies: string[];
  topics: string[];
  stars: number;
  forks: number;
  sizeKb: number;
  defaultBranch: string;
  createdAt: string;
  updatedAt: string;
  pushedAt: string;
  htmlUrl: string;
  demoUrl: string | null;
  screenshots: string[];
  featured: boolean;
  featuredOrder: number;
  readme: ReadmeAnalysis | null;
  detailLoaded?: boolean;
}

export interface GitHubOwnerProfile {
  login: string;
  name: string | null;
  avatarUrl: string;
  htmlUrl: string;
  bio: string | null;
  location: string | null;
  publicRepos: number;
  followers: number;
  following: number;
}

export interface ProjectsApiResponse {
  profile: GitHubOwnerProfile | null;
  projects: GitHubProject[];
  totalPublicRepos: number;
  lastSyncedAt: string;
  stale: boolean;
  source: 'live' | 'cache' | 'stale-cache' | 'unavailable';
  warning?: string;
  rateLimited?: boolean;
}

export interface ContactPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
  website?: string;
}

export interface ContactResponse {
  ok: boolean;
  code:
    | 'sent'
    | 'mailto_ready'
    | 'not_configured'
    | 'validation_error'
    | 'rate_limited'
    | 'send_failed';
  message: string;
  mailtoFallback?: string;
}

export interface ContactStatus {
  configured: boolean;
  provider: 'resend' | 'smtp' | null;
  recipientEmail: string;
}
