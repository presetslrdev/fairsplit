export type RouteMatch =
  | { readonly name: 'about' }
  | { readonly name: 'groups' }
  | { readonly name: 'group'; readonly groupId: string };

export function parseHashRoute(hash: string): RouteMatch {
  const cleaned = hash.replace(/^#/, '').trim();
  if (!cleaned || cleaned === '/' || cleaned === '/about') {
    return { name: 'about' };
  }
  if (cleaned === '/groups') {
    return { name: 'groups' };
  }
  const groupMatch = /^\/groups\/([^/]+)$/.exec(cleaned);
  if (groupMatch?.[1]) {
    return { name: 'group', groupId: decodeURIComponent(groupMatch[1]) };
  }
  return { name: 'about' };
}

export function navigateTo(path: string): void {
  window.location.hash = path.startsWith('#') ? path : `#${path}`;
}

export function subscribeRoute(onChange: (route: RouteMatch) => void): () => void {
  const handleHashChange = (): void => {
    onChange(parseHashRoute(window.location.hash));
  };
  window.addEventListener('hashchange', handleHashChange);
  return () => {
    window.removeEventListener('hashchange', handleHashChange);
  };
}
