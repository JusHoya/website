/**
 * Base-aware URL helper.
 *
 * The site may be served from a GitHub Pages sub-path (`/website`), from a user
 * site root (`/`), or from a custom domain. Every internal href, src, and
 * canonical must go through this function so switching deployment target stays
 * a one-line change in astro.config.mjs rather than a repo-wide sweep.
 *
 *   url('/work')            -> '/website/work'
 *   url('/work/')           -> '/website/work'
 *   url('/')                -> '/website/'
 *   url('#contact')         -> '#contact'      (fragments pass through)
 *   url('https://x.com')    -> unchanged       (absolute URLs pass through)
 */
const BASE = import.meta.env.BASE_URL;

export function url(path: string): string {
  if (!path) return BASE;

  // External, protocol-relative, mailto/tel, and pure fragments pass through.
  if (/^([a-z][a-z0-9+.-]*:|\/\/|#)/i.test(path)) return path;

  const base = BASE.endsWith('/') ? BASE.slice(0, -1) : BASE;
  const rel = path.startsWith('/') ? path : `/${path}`;

  // Root stays a directory reference so relative assets resolve correctly.
  if (rel === '/') return `${base}/`;

  return `${base}${rel.replace(/\/$/, '')}`;
}

/**
 * Absolute URL, for canonicals, Open Graph, and structured data.
 *
 * Accepts either a bare site path (`/work`) or an already-based pathname
 * (`/website/work`, which is what `Astro.url.pathname` gives you). Passing the
 * latter through `url()` blindly would prefix the base a second time and emit
 * `https://host/website/website/work` as the canonical on every page.
 */
export function absoluteUrl(path: string, site: URL | undefined): string {
  if (/^https?:\/\//i.test(path)) return path;

  const base = BASE.endsWith('/') ? BASE.slice(0, -1) : BASE;
  const alreadyBased = base !== '' && (path === base || path.startsWith(`${base}/`));
  const rel = alreadyBased ? path : url(path);

  return new URL(rel, site ?? 'https://jushoya.github.io').toString();
}

/** True when `href` is the current page (or an ancestor section of it). */
export function isActive(href: string, pathname: string): boolean {
  const target = url(href).replace(/\/$/, '');
  const current = pathname.replace(/\/$/, '');
  if (target === url('/').replace(/\/$/, '')) return current === target;
  return current === target || current.startsWith(`${target}/`);
}
