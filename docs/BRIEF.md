# Build brief — melvinhoyer-iii

The shared contract. Every contributor (human or agent) reads this before writing a line.

---

## 1. The assignment

A portfolio and digital résumé for **Melvin Hoyer III** that reads as though a
full marketing agency built it, with one goal: introduce the world to him as a
pivotal voice in aerospace engineering for the next fifty years.

**Three jobs, in priority order:**

1. **Technical portfolio** — deep, evidence-bearing case studies aimed at
   engineers and technical peers. This is the credibility engine.
2. **Authority platform** — establish him as a defining voice on autonomy,
   navigation, and provable safety.
3. **Consulting inbound** — a real funnel for advisory, speaking, and practice-
   building engagements.

**Explicitly _not_** a job-hunt site. He is employed and senior. Never write
"seeking opportunities", "open to work", "looking for my next role", or anything
that reads as availability-for-hire. The register is *established authority*,
not *candidate*.

---

## 2. Voice

The hardest and most important part. Get this wrong and the whole thing reads
like a template.

**Write like:** a very good longform technology magazine profiling a serious
engineer. Confident, specific, unhurried. Short declarative sentences carrying
real technical weight. Concrete nouns and real numbers.

**Never write:** "passionate about", "results-driven", "leveraging cutting-edge
solutions", "innovative synergies", "in today's fast-paced world", "the future
is here", "game-changing", "revolutionize", "seamless", "unlock", "delve",
"tapestry", "testament to". No exclamation marks. No em-dash-and-rhetorical-
question filler. No sentence that begins "It's not just X — it's Y."

**The specificity test.** Every claim must survive a hostile engineer reading
it. Not "improved navigation accuracy" but "7-day LEO position RMS of 0.015 m
against frozen GMAT truth". Not "led a team" but "led the Root Cause Corrective
Action after a development-test failure and secured NASA concurrence to restart
testing". If a sentence would be equally true of a thousand other engineers,
cut it and find the number.

**Calibration is the flex.** The site is more credible, not less, when it says a
thing is early-stage. `star_reacher` publishes which of its own Phase 6 gates an
internal audit found weak. `money_printer` records that the corrected system has
no demonstrated edge and is a hard no-go for real capital. **Keep that honesty.**
An engineer who publishes his own negative results is enormously more
trustworthy than one who does not. Do not sand it off, and do not spin it.

---

## 3. Disclosure boundary — non-negotiable

Everything on this site comes from exactly two places:

- **Melvin's own distributed résumé** (`provenance: resume`) — this is what he
  hands to recruiters and customers, so program names as listed there (GBSD,
  OPIR, HAWKEYE, SLS, KESTRAL) are fine to use.
- **His public GitHub repositories** at `github.com/JusHoya` and his own
  published writing (`provenance: public-repo` / `published`).

A third label, `provenance: personal`, exists for projects that are genuinely his
but whose repository is **private** — so a reader cannot go and check. Use it
honestly. `public-repo` is a promise that the link resolves; do not use it for a
private repository. As of the December 2026 audit the public engineering repositories are exactly:
`star_reacher`, `slow_wave`, `money_printer`, `intel_dashboard`, `Skippy_space`,
`pi_boy`, `bb_rocket`, `chekov`, `stellaris`, `star_tracer`. **`selene` went private in
August 2026.** `hypoCamp`, `Hoya_Box`, `uplift`, `eris`, `alexandria`, `prometheus`,
`gods-eye-view`, and `creator-loop-kit` are private.

**Hard rules:**

- ❌ No street address. City and state only: "Huntsville, Alabama".
- ❌ Never reproduce internal Boeing documents. The Associate Technical Fellow
  nomination is an internal document — do not quote it, paraphrase its rhetoric,
  or use phrases like "premier authority" lifted from it. Facts that _also_
  appear on the résumé or in his own public-tier portfolio page are fine, stated
  in our own voice.
- ❌ Never state or imply a nomination outcome, award, or title he does not hold.
- ❌ No technical detail about any program beyond what the résumé states. No
  performance figures, no design specifics, no customer identities.
- ❌ Never invent a metric. If a number is not in the sources, omit the number.
- ✅ Every content entry carries a `provenance` field. The schema enforces it.

---

## 4. Sources (read-only — never modify)

| What | Path |
| --- | --- |
| Curated identity core (profile / portfolio / skills / working style) | `W:\Hoya_Space\Projects\hypoCamp\wiki\user\` |
| Per-project dossiers — the richest source | `W:\Hoya_Space\Projects\hypoCamp\wiki\projects\` |
| Concept pages (technical explainers) | `W:\Hoya_Space\Projects\hypoCamp\wiki\concepts\` |
| Cross-project engineering insights | `W:\Hoya_Space\Projects\hypoCamp\wiki\insights\` |
| Résumé (current, long form) | `W:\Hoya_Space\Projects\hypoCamp\raw\imported\resume-2026-long.md` |
| LinkedIn essays (~19, Feb–Jun 2026) | `W:\Hoya_Space\Projects\hypoCamp\raw\imported\linkedin-posts\` |
| Whitepapers | `W:\Hoya_Space\Projects\hypoCamp\raw\imported\whitepaper-*.md` |
| M.S. thesis | `W:\Hoya_Space\Projects\hypoCamp\raw\imported\thesis-{draft,outline}.md` |
| star_reacher README (headline evidence) | `W:\Hoya_Space\Projects\star_reacher\README.md` |
| hypoCamp README | `W:\Hoya_Space\Projects\hypoCamp\README.md` |

`atf-nomination.md` is **off limits** as a quotable source — see §3.

**Public repositories** (github.com/JusHoya): `star_reacher` (Apache-2.0),
`slow_wave` (Apache-2.0), `money_printer`, `intel_dashboard`, `Skippy_space`,
`pi_boy`, `bb_rocket`, `chekov`, `stellaris`, `star_tracer` (no license assigned).

---

## 5. Design system

Tokens live in `src/styles/global.css`. **Use the tokens. Never hardcode a hex.**

**Palette.** Deep-space surfaces (`--color-void` → `--color-panel`), one
dominant accent `--color-violet` `#6E56CF` (carried from the star_reacher and
hypoCamp banners so site, repos, and papers read as one identity), one data
accent `--color-cyan` for telemetry and numerics. `--color-ember` is **reserved
exclusively** for burn/thrust moments in the WebGL scene — nothing in the DOM
may use it.

**Type.** Space Grotesk (display) · Inter (body) · JetBrains Mono (labels,
telemetry, numerics). Self-hosted via Fontsource; zero external requests, ever.

**Available primitives** — compose these, don't reinvent:

`.shell` (page container) · `.measure` (reading column) · `.eyebrow` (the small
mono label prefixing nearly every section) · `.rule` (hairline) · `.panel` +
`.panel-hover` · `[data-ticks]` (corner registration marks) · `.btn`
`.btn-primary` `.btn-ghost` · `.link-underline` · `.grid-field` (blueprint grid)
· `.section` / `.section-tight` · `.text-gradient` / `.text-gradient-violet` ·
`.mask-fade-b` / `.mask-fade-edges` · `.tnum` (tabular numerals).

**Scale.** `text-micro` `text-label` `text-display-sm` `text-display`
`text-display-lg`. Big jumps between mono labels and display lines are the
typographic idea — lean into the contrast.

**Layout instincts.** Generous vertical rhythm. Asymmetric 12-column grids beat
centered stacks. Hairline rules as structure. Let big type be *big*.

---

## 6. Motion

- Scroll reveal is already wired: add `data-reveal` to any element; stagger with
  `style="--reveal-delay: 120ms"`. Do not build a second reveal system.
- `prefers-reduced-motion` is honored globally in CSS **and must be re-checked
  at runtime** by anything using `requestAnimationFrame`.
- Motion serves comprehension. No animation that only says "look, animation".

---

## 7. Technical rules

- **Every internal link goes through `url()`** from `@/lib/url` — the site may
  be served from a GitHub Pages sub-path. A raw `href="/work"` is a bug.
- Import aliases: `@/` → `src/`.
- **The Astro compiler parses `<` inside template expressions as JSX.** Build
  raw SVG/HTML strings in the frontmatter (`---` block), never inline in the
  template. This already bit us once in `Base.astro`.
- Astro 5 content layer: `getCollection('work')`, entries expose `id` (not
  `slug`) and render via `const { Content } = await render(entry)`.
- Ship as little JS as possible. Astro components by default; a client script
  only where there is genuine interactivity.
- No external network requests at runtime — no CDN fonts, scripts, or images.
- Semantic HTML. One `<h1>` per page. Real landmarks. `alt` on everything
  meaningful. AA contrast minimum against the dark ground.
- Responsive at 375 / 768 / 1440. Nothing may cause horizontal body scroll;
  wide content scrolls inside its own container.

---

## 8. Site map

| Route | Purpose |
| --- | --- |
| `/` | Kinetic WebGL hero, positioning, headline stats, selected work, capability model, writing teaser, CTA |
| `/work` | Portfolio index — programs, instruments, research |
| `/work/[slug]` | Case study |
| `/writing` | Essays, whitepapers, briefs |
| `/writing/[slug]` | Long-form piece |
| `/about` | Career arc, education, thesis, recognition |
| `/resume` | Structured résumé, print-optimized (print CSS is already written) |
| `/contact` | Engagement funnel |
