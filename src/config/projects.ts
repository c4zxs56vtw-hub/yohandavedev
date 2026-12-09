import type { ProjectOverride } from '../types/portfolio.ts';

export const GITHUB_SYNC_CONFIG = {
  username: 'c4zxs56vtw-hub',
  cacheTtlMs: 15 * 60 * 1000, // 15 minutes
  detailCacheTtlMs: 15 * 60 * 1000,
  excludeForks: true,
  excludeArchived: true,
  /**
   * Dépôts exclus (dépôts de profil, brouillons minimaux ou dépôt du portfolio).
   */
  excludedRepos: [
    'c4zxs56vtw-hub',
    'portfolio',
    'porfolio',
    'test',
    'sandbox',
    'untitled',
  ],
  maxFeaturedCount: 6,
} as const;

/**
 * Configuration optionnelle pour personnaliser ultérieurement les projets à mettre en avant,
 * ajouter des captures d'écran réelles ou un lien de démonstration.
 * Sans sélection manuelle, les 6 dépôts publics les plus complets sont sélectionnés automatiquement.
 */
export const PROJECT_OVERRIDES: Record<string, ProjectOverride> = {
  scholfrind: {
    repoName: 'Scholfrind',
    demoUrl: 'https://scholarfind-1.ai.studio/',
  },
  emplyeecare: {
    repoName: 'EmplyeeCAre',
    demoUrl: 'https://employeecare-espace-responsable.ai.studio/',
  },
  piihcommerce: {
    repoName: 'piihcommerce',
    demoUrl: 'https://piihcommerce.vercel.app/',
  },
};
