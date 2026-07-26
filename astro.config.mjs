// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// Deployment is env-driven so the same build serves a GitHub Pages project site,
// a user site, or a custom domain without touching source.
//
//   Project site  (default)  SITE=https://jushoya.github.io  BASE=/website
//   User site                SITE=https://jushoya.github.io  BASE=/
//   Custom domain            SITE=https://melvinhoyer.com    BASE=/
//
// Every internal link goes through `url()` in src/lib/url.ts, which prefixes
// BASE — so switching deployment target is a one-line change, not a sweep.
const SITE = process.env.SITE ?? 'https://jushoya.github.io';
const BASE = process.env.BASE ?? '/website';

export default defineConfig({
  site: SITE,
  base: BASE,
  trailingSlash: 'ignore',
  output: 'static',
  integrations: [mdx(), sitemap()],
  markdown: {
    shikiConfig: {
      // `css-variables` makes Shiki emit var(--astro-code-token-*) instead of
      // baking hexes into the markup. Token colours then live in global.css
      // with the rest of the design system, and are held to AA — the stock
      // github-dark comment colour measured only 3.05:1.
      theme: 'css-variables',
      wrap: false,
    },
  },
  vite: {
    // Cast: @tailwindcss/vite resolves against the top-level `vite`, while Astro
    // bundles its own copy. The two Plugin types are structurally incompatible
    // even though the plugin works correctly — a types-only clash.
    plugins: [/** @type {any} */ (tailwindcss())],
  },
  build: {
    inlineStylesheets: 'auto',
  },
  image: {
    // No remote image sources; everything is local or generated.
    remotePatterns: [],
  },
});
