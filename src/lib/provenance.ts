import type { CollectionEntry } from 'astro:content';

export type Provenance = CollectionEntry<'work'>['data']['provenance'];

/**
 * Reader-facing label for each provenance value.
 *
 * Typed as a total Record over the schema enum on purpose: adding a value to
 * `content.config.ts` without adding a label here is a TypeScript error, not a
 * raw enum token leaking into the DOM. That is exactly how `personal` once
 * shipped as the literal string "personal" in a provenance chip.
 */
export const provenanceLabel: Record<Provenance, string> = {
  resume: 'Résumé-disclosed',
  'public-repo': 'Public repository',
  published: 'Published',
  academic: 'Academic record',
  personal: 'Private project',
};

/**
 * The longer gloss, used where there is room to be precise about what the
 * label promises — `public-repo` means the link resolves; `personal` means it
 * deliberately does not.
 */
export const provenanceNote: Record<Provenance, string> = {
  resume: "Disclosed on Melvin Hoyer III's own résumé.",
  'public-repo': 'Documented in a public repository, linked from this page.',
  published: 'Published publicly by the author.',
  academic: 'Degree, thesis, or coursework of public record.',
  personal: 'A personal project in a private repository. Described here, not independently verifiable.',
};
