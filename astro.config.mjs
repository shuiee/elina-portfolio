// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';

/* ---------------------------------------------------------------------------
   TWO VALUES TO SET BEFORE YOU DEPLOY. Both are explained in README.md.

   If your repo is named  <username>.github.io   ->  site: 'https://<username>.github.io'
                                                    base: '/'
   If your repo is named  anything else          ->  site: 'https://<username>.github.io'
                                                    base: '/<repo-name>/'
   --------------------------------------------------------------------------- */

/* Netlify serves the site at the root of its own domain, GitHub Pages serves
   it from /elina-portfolio/. Netlify sets NETLIFY=true in its build, so the
   same commit produces correct links on both and neither host has to be
   switched off while the other is set up. SITE only affects absolute URLs in
   the sitemap and the social tags; override it on Netlify by setting a
   PUBLIC_SITE environment variable once the custom domain is attached. */
const ON_NETLIFY = process.env.NETLIFY === 'true';
const SITE = process.env.PUBLIC_SITE || (ON_NETLIFY ? 'https://celebrated-pegasus-955a8a.netlify.app' : 'https://shuiee.github.io');
const BASE = ON_NETLIFY ? '/' : '/elina-portfolio/';

export default defineConfig({
  site: SITE,
  base: BASE,
  trailingSlash: 'always',
  integrations: [mdx()],

  /* Inserting the tooth project at 03 pushed the three projects below it down
     by one, and the slug carries the number, so their published URLs changed.
     These keep the old links working for anyone who already has one. Astro
     writes each as a small page that forwards to the new address. Delete a
     line only when you are content for that old URL to 404.
     The destinations carry BASE themselves. Astro applies base to the key,
     so the redirect page lands at the right address, but it does NOT apply it
     to the target, and a bare '/work/...' would send the reader to the domain
     root and a 404. */
  redirects: {
    /* /cv/ became /more/ on 2026-11-27. Anyone who has the old link, or a CV
       sent with that URL on it, still lands in the right place. */
    '/cv/': BASE + 'more/',

    /* On 2026-12-20 Oops! went in at the top as 01, which pushed every other
       project down by one. Each line below points at the project's current
       address. A key may never be the address of a live page:
       /work/04-steel-concrete/ is now the real page, so it is not a key.
       VESPER is parked in .parked/02-vesper.mdx until it is ready; when it
       goes in as 02, everything from transport down moves again and these
       lines need updating with it. */

    // transport signage: 01 -> 02
    '/work/01-signage/':        BASE + 'work/02-signage/',
    // saveeat: 02 -> 03
    '/work/02-saveeat/':        BASE + 'work/03-saveeat/',
    // steel concrete: 04 -> 05 -> 03 -> 04
    '/work/03-steel-concrete/': BASE + 'work/04-steel-concrete/',
    '/work/05-steel-concrete/': BASE + 'work/04-steel-concrete/',
    // the tooth: 03 -> 04 -> 05
    '/work/03-tooth/':          BASE + 'work/05-tooth/',
    '/work/04-tooth/':          BASE + 'work/05-tooth/',
    // patchwork: 03 -> 04 -> 05 -> 06
    '/work/03-patchwork/':      BASE + 'work/06-patchwork/',
    '/work/04-patchwork/':      BASE + 'work/06-patchwork/',
    '/work/05-patchwork/':      BASE + 'work/06-patchwork/',
    // the arena: 05 -> 06 -> 07
    '/work/05-arena/':          BASE + 'work/07-arena/',
    '/work/06-arena/':          BASE + 'work/07-arena/',
  },
  build: { format: 'directory' },
});
