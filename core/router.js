// Router theo hash: #/home, #/month/2026-11, #/settings/pin…
const routes = [];
export function route(pattern, handler) {
  const keys = [];
  const re = new RegExp(`^${pattern.replace(/:(\w+)/g, (_, k) => { keys.push(k); return '([^/]+)'; })}$`);
  routes.push({ re, keys, handler });
}
export function resolve(hash = location.hash) {
  const path = hash.replace(/^#/, '') || '/home';
  for (const r of routes) {
    const m = path.match(r.re);
    if (m) return { handler: r.handler, params: Object.fromEntries(r.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])])) };
  }
  return null;
}
export const go = path => { if (location.hash !== `#${path}`) location.hash = path; };
export const back = fallback => (history.length > 1 ? history.back() : go(fallback || '/home'));
