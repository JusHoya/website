#!/usr/bin/env node
/**
 * Post-build verification over dist/.
 *
 * Catches the failure modes a static build will happily ship:
 *   1. Internal links that 404 (the classic symptom of a raw href that skipped url()).
 *   2. Raw hex colours in markup, which mean someone bypassed the design tokens.
 *   3. External runtime requests — CDN scripts, remote fonts, remote images.
 *   4. Missing or duplicated <h1>, missing <title>, images without alt.
 *
 * Usage: node scripts/check-build.mjs [distDir] [--base=/website]
 * Exits non-zero if any ERROR-level finding is present.
 */

import { readdir, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

const DIST = path.resolve(process.argv[2]?.startsWith('--') ? 'dist' : (process.argv[2] ?? 'dist'));

// Base resolution order: --base flag, then the BASE env var the deploy workflow
// sets, then the project-site default. Kept out of the npm script because
// POSIX ${VAR:-default} expansion does not work on Windows.
const BASE = (
  process.argv.find((a) => a.startsWith('--base='))?.split('=')[1] ??
  process.env.BASE ??
  '/website'
).replace(/\/$/, '');

if (!existsSync(DIST)) {
  console.error(`✗ dist directory not found at ${DIST} — run \`npm run build\` first.`);
  process.exit(1);
}

/** Recursively collect files under dir. */
async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full)));
    else out.push(full);
  }
  return out;
}

const all = await walk(DIST);
const pages = all.filter((f) => f.endsWith('.html'));
const assets = new Set(all.map((f) => '/' + path.relative(DIST, f).split(path.sep).join('/')));

const errors = [];
const warnings = [];

/** Map a site-absolute href to the file dist/ would serve for it. */
function resolveHref(href) {
  let p = href.split('#')[0].split('?')[0];
  if (!p) return null;
  if (!p.startsWith(BASE + '/') && p !== BASE) return { outsideBase: true, path: p };
  p = p.slice(BASE.length) || '/';
  const candidates =
    p.endsWith('/') ? [`${p}index.html`] : [p, `${p}/index.html`, `${p}.html`];
  return { outsideBase: false, path: p, ok: candidates.some((c) => assets.has(c.replace(/\/{2,}/g, '/'))) };
}

for (const file of pages) {
  const rel = path.relative(DIST, file).split(path.sep).join('/');
  const html = await readFile(file, 'utf8');

  // --- 1. Internal links -----------------------------------------------
  const hrefs = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => m[1]);
  for (const href of hrefs) {
    if (/^(https?:|mailto:|tel:|data:|#|\/\/)/i.test(href)) continue;
    if (!href.startsWith('/')) continue; // relative links resolve fine

    const r = resolveHref(href);
    if (!r) continue;
    if (r.outsideBase) {
      errors.push(`${rel}: link "${href}" does not start with base "${BASE}" — it skipped url()`);
    } else if (!r.ok) {
      errors.push(`${rel}: broken internal link "${href}"`);
    }
  }

  // --- 2. Raw hex colours in markup -------------------------------------
  // Inline styles only; the compiled CSS legitimately holds hexes. Shiki
  // syntax-highlighted code blocks are excluded — their per-token colours come
  // from the highlighter theme, not from anyone bypassing the design tokens.
  const authored = html.replace(/<pre class="astro-code[\s\S]*?<\/pre>/g, '');
  const inlineStyles = [...authored.matchAll(/style="([^"]*)"/g)].map((m) => m[1]);
  for (const s of inlineStyles) {
    const hex = s.match(/#[0-9a-f]{3,8}\b/i);
    if (hex) warnings.push(`${rel}: inline style uses raw hex ${hex[0]} — use a design token`);
  }

  // --- 3. External runtime requests --------------------------------------
  for (const href of hrefs) {
    if (/^https?:\/\//i.test(href)) {
      // Anchors to external sites are expected; asset loads are not.
      const isAsset = new RegExp(`(?:src)="${href.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`).test(html);
      if (isAsset) errors.push(`${rel}: loads external asset at runtime: ${href}`);
    }
  }
  if (/<link[^>]+href="https?:\/\/(fonts|cdn)/i.test(html)) {
    errors.push(`${rel}: references a remote font/CDN stylesheet`);
  }

  // --- 4. Document semantics --------------------------------------------
  const h1s = html.match(/<h1[\s>]/g) ?? [];
  if (h1s.length === 0) warnings.push(`${rel}: no <h1>`);
  if (h1s.length > 1) warnings.push(`${rel}: ${h1s.length} <h1> elements — should be exactly 1`);

  if (!/<title>[^<]+<\/title>/.test(html)) errors.push(`${rel}: missing or empty <title>`);

  for (const img of html.match(/<img\b[^>]*>/g) ?? []) {
    if (!/\balt=/.test(img)) errors.push(`${rel}: <img> without alt attribute`);
  }
}

// --- Report --------------------------------------------------------------
const line = '─'.repeat(64);
console.log(line);
console.log(`Build check — ${pages.length} pages, ${assets.size} files, base "${BASE}"`);
console.log(line);

const dedupe = (xs) => [...new Set(xs)];
const errs = dedupe(errors);
const warns = dedupe(warnings);

for (const w of warns) console.log(`  WARN   ${w}`);
for (const e of errs) console.log(`  ERROR  ${e}`);

if (!errs.length && !warns.length) console.log('  All checks passed.');

console.log(line);
console.log(`${errs.length} error(s), ${warns.length} warning(s)`);

process.exit(errs.length ? 1 : 0);
