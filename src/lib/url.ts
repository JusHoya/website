/**
 * Base-aware URL helper.
 *
 * The site may be served from a GitHub Pages sub-path (`/website`), from a user
 * site root (`/`), or from a custom domain. Every internal href, src, and
 * canonical must go through this function so switching deployment target stays
 * a one-line change in astro.config.mjs rather than a repo-wide sweep.
 *
 *   url('/work')            -> '/website/work/'
 *   url('/work/')           -> '/website/work/'
 *   url('/')                -> '/website/'
 *   url('/sitemap.xml')     -> '/website/sitemap.xml'   (real files stay bare)
 *   url('/contact#form')    -> '/website/contact/#form' (slash before the hash)
 *   url('#contact')         -> '#contact'      (fragments pass through)
 *   url('https://x.com')    -> unchanged       (absolute URLs pass through)
 */
const BASE = import.meta.env.BASE_URL;
const FALLBACK_ORIGIN = 'https://jushoya.github.io';

export function url(path: string): string {
  if (!path) return BASE;

  // External, protocol-relative, mailto/tel, and pure fragments pass through.
  if (/^([a-z][a-z0-9+.-]*:|\/\/|#)/i.test(path)) return path;

  const base = BASE.endsWith('/') ? BASE.slice(0, -1) : BASE;
  const rel = path.startsWith('/') ? path : `/${path}`;

  // Root stays a directory reference so relative assets resolve correctly.
  if (rel === '/') return `${base}/`;

  // A fragment or query has to survive on the far side of the trailing slash,
  // or '/contact#form' would come back as '/website/contact#form/'.
  const cut = rel.search(/[#?]/);
  const pathname = cut === -1 ? rel : rel.slice(0, cut);
  const suffix = cut === -1 ? '' : rel.slice(cut);

  const clean = pathname.replace(/\/+$/, '');

  // The build is directory-format: every route ships as `<route>/index.html`.
  // A static host answers a directory request that lacks the trailing slash
  // with a 301 to the slashed form, so linking bare costs an extra round trip
  // on first visit and makes the emitted href disagree with the canonical and
  // the sitemap, which both use the slashed spelling. Anything with a file
  // extension ('/sitemap-index.xml') is a real file and must stay bare.
  const last = clean.slice(clean.lastIndexOf('/') + 1);
  const isFile = /\.[a-z0-9]+$/i.test(last);

  return `${base}${clean}${isFile ? '' : '/'}${suffix}`;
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
  const origin = site ?? FALLBACK_ORIGIN;

  // On a sub-path deployment `Astro.url.pathname` for the home route is the
  // bare base with no trailing slash ('/website'). Left alone it made the home
  // page emit two spellings of its own URL in one document — canonical and
  // og:url without the slash, its own JSON-LD Person node and the sitemap with
  // it — so the self-canonical pointed at a host redirect. Normalise it here;
  // it cannot go through url(), which would prefix the base a second time.
  if (base !== '' && path === base) return new URL(`${base}/`, origin).toString();

  const alreadyBased = base !== '' && path.startsWith(`${base}/`);
  const rel = alreadyBased ? path : url(path);

  return new URL(rel, origin).toString();
}

/** True when `href` is the current page (or an ancestor section of it). */
export function isActive(href: string, pathname: string): boolean {
  const target = url(href).replace(/\/$/, '');
  const current = pathname.replace(/\/$/, '');
  if (target === url('/').replace(/\/$/, '')) return current === target;
  return current === target || current.startsWith(`${target}/`);
}
