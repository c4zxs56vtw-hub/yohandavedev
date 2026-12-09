import { useCallback, useEffect, useState } from 'react';
import type { ProjectsApiResponse } from '../types/portfolio.ts';

interface UseGitHubProjectsResult {
  data: ProjectsApiResponse | null;
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export function useGitHubProjects(): UseGitHubProjectsResult {
  const [data, setData] = useState<ProjectsApiResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (forceRefresh = false) => {
    if (forceRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      const url = forceRefresh ? '/api/github/repos?refresh=1' : '/api/github/repos';
      const response = await fetch(url);
      const json = (await response.json()) as ProjectsApiResponse;

      if (!response.ok && json.source === 'unavailable') {
        setData(json);
        setError(json.warning || 'GitHub API unavailable');
      } else {
        setData(json);
        if (json.stale && json.warning) {
          setError(json.warning);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load(false);
  }, [load]);

  const refresh = useCallback(async () => {
    await load(true);
  }, [load]);

  return { data, loading, refreshing, error, refresh };
}
