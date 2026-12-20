import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

/* The shape of a case study file. Everything here is edited in
   src/content/work/*.mdx — never in a layout. If you add a field, add it here
   too or the build will tell you the file is invalid. */

const work = defineCollection({
  loader: glob({ base: './src/content/work', pattern: '**/*.mdx' }),
  schema: z.object({
    number: z.string(),            // '01' — drives the rail and the listing
    title: z.string(),
    shortTitle: z.string(),        // used in nav and the rail where space is tight
    accent: z.enum(['oops', 'vesper', 'signage', 'saveeat', 'patchwork', 'steel', 'arena', 'tooth']),
    dates: z.string(),             // exactly as on the source deck
    projectType: z.string(),
    // Where the project was done, shown on /work/ as the quiet line under the
    // description: "MIT Media Lab, MAS.834 Tangible Interfaces". Since
    // 2026-12-19 it replaces both projectType and dates on the wall.
    // Optional only so the build passes while Elina fills them in; a project
    // without one shows a visible TODO on the wall.
    venue: z.string().optional(),
    role: z.string(),
    // What the project IS, in one or two plain sentences. This is the first
    // thing a reader meets on /work/, so it should describe the thing rather
    // than the method — the method is inside the project page.
    about: z.string(),
    // One line, under the title: what this project DEMONSTRATES, not what it
    // was. A reader who stops after the masthead should still leave knowing
    // what the project says about the person who made it. Optional, because a
    // project with nothing distinctive to claim is better off saying nothing.
    takeaway: z.string().optional(),
    // Who else was on it. All three reference portfolios name collaborators
    // explicitly; this site only ever said "group". Omit it rather than
    // guess: a project with no named team simply does not show the row.
    team: z.string().optional(),
    // Optional preview shown on /work/. 16:9. Omit and the entry shows a
    // marked placeholder instead.
    thumb: z.string().optional(),
    thumbAlt: z.string().optional(),
    // How the thumbnail sits in its tile on /work/.
    //   'mount' (default) — the artwork is inset on a muted ground mixed from
    //      this project's accent. Right for diagrams, slides and screenshots,
    //      which is most of them.
    //   'bleed' — the image fills the tile edge to edge. Only for a photograph
    //      good enough to carry a whole tile on its own.
    thumbFit: z.enum(['mount', 'bleed']).default('mount'),
    // The three labelled groups shown under each entry on /work/.
    // Only list what the project actually used — leave a group out rather than
    // padding it.
    concepts: z.array(z.string()).default([]),
    skills: z.array(z.string()).default([]),
    tools: z.array(z.string()).default([]),
    question: z.string(),          // the framing question, rendered at size
    // Section names for the orientation rail, in reading order.
    sections: z.array(z.object({ id: z.string(), label: z.string() })),
    order: z.number(),
  }),
});

export const collections = { work };
