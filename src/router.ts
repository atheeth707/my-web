import { useEffect, useState } from 'react';

export interface Route {
  path: string; // e.g. "/", "/view/abc", "/admin", "/download/abc"
  params: Record<string, string>;
  query: Record<string, string>;
}

function parseHash(): Route {
  const hash = window.location.hash.slice(1) || '/';
  const [pathPart, queryPart = ''] = hash.split('?');
  const query: Record<string, string> = {};
  new URLSearchParams(queryPart).forEach((v, k) => (query[k] = v));

  // Match /view/:id or /download/:id
  const viewMatch = pathPart.match(/^\/view\/(.+)$/);
  if (viewMatch) {
    return { path: '/view', params: { id: viewMatch[1] }, query };
  }
  const dlMatch = pathPart.match(/^\/download\/(.+)$/);
  if (dlMatch) {
    return { path: '/download', params: { id: dlMatch[1] }, query };
  }
  return { path: pathPart, params: {}, query };
}

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(parseHash());
  useEffect(() => {
    const handler = () => {
      setRoute(parseHash());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', handler);
    return () => window.removeEventListener('hashchange', handler);
  }, []);
  return route;
}

export function navigate(path: string) {
  window.location.hash = path;
}
