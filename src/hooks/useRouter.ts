import { useCallback, useEffect, useState } from 'react';

export type RouteMatch =
  | { page: 'home' }
  | { page: 'projects' }
  | { page: 'project-detail'; slug: string }
  | { page: 'not-found' };

export function parseRoute(pathname: string): RouteMatch {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/') {
    return { page: 'home' };
  }
  if (clean === '/projects') {
    return { page: 'projects' };
  }
  if (clean.startsWith('/projects/')) {
    const slug = decodeURIComponent(clean.slice('/projects/'.length));
    if (slug && !slug.includes('/')) {
      return { page: 'project-detail', slug };
    }
  }
  return { page: 'not-found' };
}

export function useRouter() {
  const [pathname, setPathname] = useState<string>(() => window.location.pathname);

  useEffect(() => {
    const onPopState = () => {
      setPathname(window.location.pathname);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((to: string) => {
    const [rawPath, hashPart] = to.split('#');
    const targetPath = rawPath || '/';
    const pathChanged = window.location.pathname !== targetPath;

    if (pathChanged) {
      window.history.pushState({}, '', to);
      setPathname(targetPath);
    } else if (hashPart) {
      window.history.replaceState({}, '', to);
    }

    if (hashPart) {
      requestAnimationFrame(() => {
        setTimeout(() => {
          const el = document.getElementById(hashPart);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, pathChanged ? 120 : 20);
      });
    } else {
      window.scrollTo({ top: 0, behavior: pathChanged ? 'instant' : 'smooth' });
    }
  }, []);

  return {
    pathname,
    route: parseRoute(pathname),
    navigate,
  };
}
