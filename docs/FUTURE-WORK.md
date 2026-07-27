# Future work

Known, deliberate gaps. Each entry states what is wrong, why it is still open,
and what "done" looks like — so none of them has to be rediscovered.

Anything fixed here should be removed from this file in the same commit.

---

## 1. Writing entries link to the LinkedIn profile, not the article

**Status:** blocked — needs a human with a signed-in browser.
**Severity:** medium. It is the only place on the site that makes a promise the
link does not keep, which matters more here than elsewhere because provenance is
the site's whole argument.

Ten entries in `src/content/writing/` set:

```yaml
url: 'https://www.linkedin.com/in/MelvinAHoyerIII'
```

That is byte-identical to `site.linkedin` in `src/data/site.ts` — the profile,
not a permalink. `src/pages/writing/[...slug].astro` derives the publisher label
from the URL's hostname and renders, for example:

```html
<a href="https://www.linkedin.com/in/MelvinAHoyerIII"
   aria-label="The Tyranny of Drift — originally published on LinkedIn, opens in a new tab">
  Originally published on LinkedIn
</a>
```

The `aria-label` names the specific article. The link delivers a profile page.
`dist/writing/index.html` repeats the same URL ten times.

### The ten files

| File | Title | Date |
| --- | --- | --- |
| `an-api-key-is-not-an-architecture.md` | An API Key Is Not an Architecture | 2026-06-16 |
| `bootstrapping-a-lunar-industrial-base.md` | Bootstrapping a Lunar Industrial Base | 2026-03-22 |
| `compute-at-a-saddle-point.md` | Compute at a Saddle Point | 2026-02-16 |
| `execution-was-never-the-job.md` | Execution Was Never the Job | 2026-02-21 |
| `physics-informed-world-models.md` | What Grounding Actually Requires | 2026-04-05 |
| `power-density-is-the-constraint.md` | Power Density Is the Constraint | 2026-06-08 |
| `the-end-of-egocentric-navigation.md` | The End of Egocentric Navigation | 2026-02-16 |
| `the-space-economy-is-a-sensor-fusion-problem.md` | The Space Economy Is a Sensor-Fusion Problem | 2026-02-09 |
| `the-tyranny-of-drift.md` | The Tyranny of Drift | 2026-02-09 |
| `what-the-filter-believes.md` | What the Filter Believes | 2026-05-05 |

Note the fifth row: the file slug and the published title diverge, so match on
title, not filename.

### Why it is blocked

Collecting the permalinks means walking
`linkedin.com/in/MelvinAHoyerIII/recent-activity/articles/` while signed in.
LinkedIn is not in the Claude-in-Chrome extension's allowed-sites list and the
permission could not be granted, so the browser returns
`Navigation to this domain is not allowed`. There is no public API for a
member's own article list.

### Done looks like

Replace each `url:` with that article's permalink (LinkedIn articles are
`https://www.linkedin.com/pulse/<slug>`). Then:

```sh
npm run build && npm run check
grep -rc "linkedin.com/in/MelvinAHoyerIII" dist/writing/index.html   # expect 0
```

If a piece was never published anywhere, **delete the `url:` key** rather than
pointing it at the profile. `url` is optional in the schema
(`src/content.config.ts`), and `SourceLink` simply does not render without it —
which is correct. An absent link is honest; a wrong one is not.

---

## 2. Footer repository count is unqualified

**Status:** open by decision, not oversight.
**Severity:** low.

`src/components/Footer.astro` renders `GitHub — 10 public repositories`. The
GitHub API reports `public_repos: 11` for `JusHoya`. The count is defensible —
the eleventh is this website repo — and the rest of the site says "ten public
**engineering** repositories" (`src/data/site.ts`, `src/pages/resume.astro`),
where the qualifier is what makes it precise. The footer drops it.

Adding the word `engineering` would make the footer survive a reader who counts
on the page it links to. Left as-is deliberately.

Separately, the number is hand-written in two places. `headlineStats[2].value`
in `src/data/site.ts` is also the literal `'10'`, so importing it would not make
the footer derived — only co-located.

---

## 3. Home-page writing teaser uses a third date format

**Status:** deliberate.
**Severity:** cosmetic.

`src/components/home/WritingTeaser.astro` formats dates as `16 JUN 2026`
(`en-GB`, uppercased), while `/writing` and the article pages use
`June 16, 2026`. Two formats on a *single page* was a real defect and is fixed;
this is a compact treatment in a dense meta row, where the long form would break
the layout. Revisit only if the teaser is redesigned.

---

## 4. Mobile is verified by proxy, not on a device

**Status:** open.
**Severity:** low, but it is a real coverage gap.

The hero's responsive behaviour was measured in a same-origin iframe sized to
phone dimensions, because the browser-automation tooling could not resize the
actual window. Media queries and layout resolve against the frame, so that part
is faithful — zero overflow was confirmed across eleven viewports from
`320x568` to `1024x768`.

What the rig **cannot** reproduce:

- **Touch.** Flight mode's control is only ever click-tested.
- **`svh` under browser chrome.** On a real phone the URL bar shrinks the visual
  viewport below the nominal height; `100svh` is designed for this, but the rig
  always reports the nominal value.
- **Device pixel ratio.** The renderer caps at 2; untested above 1.
- **Mobile GPU.** The scene now carries four 2048×1024 textures.

Worth one pass on a real handset, portrait and landscape, watching for clipping
of the telemetry readout at the bottom of the pinned stage.

---

## 5. The share image is a crop, not a card

**Status:** open.
**Severity:** low.

`src/layouts/Base.astro` generates `og:image` by cropping the square portrait to
1200×630 with an upward bias. It satisfies `summary_large_image` and unfurls
correctly, but it is a headshot with the top and bottom cut off rather than a
designed card. A purpose-made 1200×630 asset — wordmark, role, the orbital mark —
would read better in a LinkedIn or Slack unfurl.

If a portrait is ever removed from `src/assets/`, the image tags drop out
automatically and `twitter:card` degrades to `summary`. That path is intentional
and needs no work.
