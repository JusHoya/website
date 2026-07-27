<a id="top"></a>

<div align="center">

# melvinhoyer.iii

**Portfolio and digital résumé — Melvin Hoyer III, Guidance, Navigation & Control**

[![astro](https://img.shields.io/badge/Astro-5-6E56CF?style=flat-square)](https://astro.build)
[![tailwind](https://img.shields.io/badge/Tailwind-4-6E56CF?style=flat-square)](https://tailwindcss.com)
[![three.js](https://img.shields.io/badge/three.js-WebGL-6E56CF?style=flat-square)](https://threejs.org)

[Quickstart](#quickstart) · [Deploying](#deploying) · [Editing content](#editing-content) · [Architecture](#architecture) · [Conventions](#conventions)

</div>

---

> A statically-generated portfolio site with a scroll-driven WebGL trajectory hero. Ships
> near-zero JavaScript outside the hero, makes zero external network requests at runtime, and
> builds to a folder you can host anywhere.

## Quickstart

Requires Node 20+.

```bash
npm install     # first run only
npm run dev     # http://localhost:4321
npm run build   # type-check + static build to dist/
npm run preview # serve the built output
```

`npm run build` runs `astro check` first, so a type error or a bad content frontmatter field
fails the build rather than shipping broken.

## Deploying

Push to `main` and GitHub Actions builds and publishes to GitHub Pages
(`.github/workflows/deploy.yml`). Enable it once under **Settings → Pages → Source →
GitHub Actions**.

The deployment target is two environment variables, set in one place — the `env:` block of
the workflow's `build` job:

| Target | `SITE` | `BASE` |
| --- | --- | --- |
| Project site (repo named `website`) | `https://jushoya.github.io` | `/website` |
| User site (repo named `JusHoya.github.io`) | `https://jushoya.github.io` | `/` |
| Custom domain | `https://your-domain.com` | `/` |

For a custom domain, also add a `CNAME` file containing the bare domain to `public/`.

Because every internal link goes through `url()` in [`src/lib/url.ts`](src/lib/url.ts),
switching target is that one change — there is no repo-wide href sweep.

## Editing content

Content is Markdown/MDX under `src/content/`, validated against schemas in
[`src/content.config.ts`](src/content.config.ts). A missing or malformed field fails the build.

- **`src/content/work/`** — case studies. `kind` is `program` (delivered Boeing work),
  `instrument` (a system built and published), or `research` (an investigation whose product
  is a finding). `featured: true` surfaces it on the home page; `order` sorts within a band.
- **`src/content/writing/`** — essays, whitepapers, and briefs.

Facts that appear in more than one place — the career timeline, capabilities, headline stats,
education, recognition — live in [`src/data/site.ts`](src/data/site.ts), not in page markup.
The `/resume` route renders from those same exports, so it can never drift from the rest of
the site.

### Provenance

Every content entry carries a required `provenance` field, and the schema rejects an entry
without one:

| Value | Meaning |
| --- | --- |
| `resume` | Disclosed on Melvin's own distributed résumé |
| `public-repo` | Documented in a public `github.com/JusHoya` repository |
| `published` | Published publicly by Melvin (LinkedIn, whitepaper) |
| `academic` | Degree, thesis, or coursework of public record |
| `personal` | Melvin's own project records — real and his, but the repository is private, so a reader cannot independently verify it |

Nothing proprietary, export-controlled, or classified appears anywhere in this repository.
The disclosure boundary is written out in full in [`docs/BRIEF.md`](docs/BRIEF.md) §3.

## Architecture

```text
src/
├── content.config.ts    # collection schemas — the content contract
├── content/
│   ├── work/            # case studies (MDX)
│   └── writing/         # essays, whitepapers, briefs
├── data/site.ts         # identity, timeline, capabilities, stats — single source of truth
├── lib/url.ts           # base-aware URL helper; ALL internal links go through it
├── styles/global.css    # design tokens + component primitives + print + reduced-motion
├── layouts/Base.astro   # document shell, SEO, JSON-LD, share image, scroll-reveal
├── assets/
│   ├── portrait.jpg     # optional; the hero plate and the share image both key off it
│   ├── textures/        # NASA imagery for the hero scene (see below)
│   └── models/          # NASA ESAS crew module, the vehicle in the scene
├── components/
│   ├── OrbitalHero.astro
│   └── …                # per-section components, grouped by page
├── scripts/             # client-side modules (the WebGL scene)
└── pages/               # routes
```

### Scene assets

The hero renders real NASA imagery. Everything is **public domain**, downsampled at
author time and **bundled** — the site makes no external runtime requests, and
`scripts/check-build.mjs` fails the build if one appears.

| Bundled file | Source | Original |
| --- | --- | --- |
| `textures/earth-color.webp` | NASA Visible Earth — Blue Marble Next Generation, Jul 2004 | `world.topo.bathy.200407.3x5400x2700.jpg`, 5400×2700 |
| `textures/earth-night.webp` | NASA Visible Earth — Earth's City Lights (DMSP) | `earth_lights_lrg.jpg`, 2400×1200 |
| `textures/moon-color.webp` | NASA SVS — LRO CGI Moon Kit (LROC colour) | `lroc_color_poles_2k.tif` |
| `textures/moon-height.webp` | NASA SVS — LOLA elevation, drives `bumpMap` | `ldem_4_uint.tif`, 16-bit |
| `models/esas-crew-module.glb` | NASA 3D Resources — ESAS Crew Module | Draco-compressed GLB |

All four textures are resampled to 2048×1024 equirectangular WebP, which is the UV
layout `THREE.SphereGeometry` expects. The set is 727 KB.

The model ships **decompressed**. NASA's GLB uses `KHR_draco_mesh_compression`, which
would drag a ~300 KB Draco decoder into the bundle to save 10 KB on a 650-triangle
mesh. Decode once at author time instead:

```sh
npx --yes @gltf-transform/cli cp source.glb src/assets/models/esas-crew-module.glb
```

If you re-fetch any of these, keep the credit line in `OrbitalHero.astro` accurate.

`docs/BRIEF.md` is the build brief: voice, disclosure boundary, design system, and the
technical rules. Read it before making a substantive change.

[`docs/FUTURE-WORK.md`](docs/FUTURE-WORK.md) lists the known, deliberate gaps — what is
wrong, why it is still open, and what "done" looks like. The live one that matters: ten
writing entries link "Originally published on LinkedIn" at the profile rather than at the
article.

## Conventions

- **Design tokens, never hex.** Colour, type, spacing, and easing are CSS custom properties
  in `global.css`. One dominant accent (violet, carried over from the `star_reacher` and
  `hypoCamp` banners so the site and the repositories read as one identity), one data accent
  (cyan) for telemetry and numerics, and an ember reserved exclusively for the burn moment in
  the WebGL scene.
- **Composed primitives.** `.shell`, `.eyebrow`, `.panel`, `.rule`, `.btn`, `.grid-field`,
  `[data-ticks]` — compose them rather than reinventing them per page.
- **Motion is additive.** Scroll reveal is opt-in per element via `data-reveal`; content is
  visible by default and only hidden once JS confirms it can animate it back in, so a script
  failure can never blank the page.
- **`prefers-reduced-motion` is honored globally in CSS and re-checked at runtime** by the
  WebGL hero, which renders a single static frame instead of starting an animation loop.
- **No runtime network requests.** Fonts are self-hosted via Fontsource; there are no CDN
  scripts, remote images, or analytics.
- **The Astro compiler parses `<` inside template expressions as JSX.** Build raw SVG or HTML
  strings in the frontmatter block, never inline in the template.

---

<div align="center">
<sub><a href="#top">back to top ↑</a></sub>
</div>
