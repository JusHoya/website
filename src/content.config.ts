import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

/* ===========================================================================
   CONTENT CONTRACT
   ---------------------------------------------------------------------------
   Every fact on this site is either (a) disclosed on Melvin's own résumé, or
   (b) published in one of his public GitHub repositories. The `provenance`
   field records which, on every entry, and the build fails if it is missing.
   Nothing internal, proprietary, or classified enters this collection.
   =========================================================================== */

const provenance = z.enum([
  'public-repo', // Documented in a public github.com/JusHoya repository
  'resume', // Disclosed on Melvin's own distributed résumé
  'published', // Published publicly by Melvin (LinkedIn, whitepaper)
  'academic', // Degree, thesis, or coursework of public record
  'personal', // Melvin's own personal project records — not employer material,
  // but also not externally verifiable. Used where a project is
  // real and his, yet its repository is private.
]);

const metric = z.object({
  value: z.string(),
  label: z.string(),
  note: z.string().optional(),
});

const work = defineCollection({
  loader: glob({ base: './src/content/work', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    /** Short line under the title. Sentence case, no period. */
    tagline: z.string(),
    /**
     * program    — delivered flight/defense program work at Boeing
     * instrument — a tool or system he built and published
     * research   — an investigation whose product is a finding
     */
    kind: z.enum(['program', 'instrument', 'research']),
    org: z.string().optional(),
    role: z.string(),
    period: z.string(),
    /** Sort key: higher = more recent. Used for the timeline axis. */
    year: z.number(),
    status: z.enum(['Active', 'Delivered', 'Shipped', 'In development', 'Archived']),
    /** 2–3 sentences. Used on cards and in meta descriptions. */
    summary: z.string(),
    domains: z.array(z.string()).min(1),
    stack: z.array(z.string()).default([]),
    metrics: z.array(metric).max(4).default([]),
    repo: z.string().url().optional(),
    external: z.string().url().optional(),
    featured: z.boolean().default(false),
    /** Display order within a kind. Lower sorts first. */
    order: z.number().default(50),
    provenance,
    draft: z.boolean().default(false),
  }),
});

const writing = defineCollection({
  loader: glob({ base: './src/content/writing', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    kind: z.enum(['whitepaper', 'essay', 'brief']),
    summary: z.string(),
    topics: z.array(z.string()).min(1),
    /** Canonical location if it was published off-site. */
    url: z.string().url().optional(),
    featured: z.boolean().default(false),
    provenance,
    draft: z.boolean().default(false),
  }),
});

export const collections = { work, writing };
