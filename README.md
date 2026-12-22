# Elina J. Lee: portfolio

**Live: https://shuiee.github.io/elina-portfolio/**

An Astro 5 site with hand-written CSS. No Tailwind, no database, no server: every
page is built ahead of time into plain HTML and served by GitHub Pages.

Before changing any styling, read `STYLEGUIDE.md`. `CLAUDE.md` holds the hard rules.

---

## Run it

You need [Node.js](https://nodejs.org) 20 or newer (`node -v` to check).

```bash
npm install
npm run dev        # local site at http://localhost:4321/elina-portfolio/
npm test           # every check the deploy runs (see "What stops a bad deploy")
```

On this Mac `npx` hangs forever. If a command sits doing nothing, call the Astro
binary directly instead:

```bash
ASTRO_TELEMETRY_DISABLED=1 node ./node_modules/astro/astro.js dev --port 4321
ASTRO_TELEMETRY_DISABLED=1 node ./node_modules/astro/astro.js build
```

---

## Where everything is

```
src/
  content/work/          ONE FILE PER PROJECT. Edit these.
    01-oops.mdx  02-signage.mdx  03-saveeat.mdx  04-steel-concrete.mdx
    05-tooth.mdx  06-patchwork.mdx  07-arena.mdx
  content.config.ts      the fields a project file must (and may) have
  pages/
    index.astro          landing: name, line, and the projects in a ring
    work/index.astro     the Work wall, one tile per project
    work/[...slug].astro renders each project file into a page
    about.astro  more.astro  404.astro
    sitemap.xml.ts       list of pages for search engines (automatic)
    robots.txt.ts        tells crawlers the site is open (automatic)
  layouts/
    Base.astro           every page's <head>: title, previews, structured data
    CaseStudy.astro      the frame around a project page
  components/            pieces used inside project files (Figure, Pair, Gallery, ...)
  styles/
    tokens.css           EVERY design value: colour, type, spacing, motion
    base.css             element styles; reads tokens only
  lib/url.js             href() / asset(): every internal link goes through these
public/
  fonts/                 Figtree, Beth Ellen, Optician Sans, each with its licence
  images/                project images; images/og/ holds the link previews
  portfolio/             the old deck pages. An archive: keep it (see CLAUDE.md)
scripts/
  check-tokens.mjs       fails if a component uses a raw colour or size
  smoke.mjs              fails if the built site has a broken page, link or redirect
.parked/                 work in progress and originals, never deployed
                         (VESPER waits here as 02-vesper.mdx)
```

---

## Edit a project

Each project is one `.mdx` file in `src/content/work/`: Markdown that can also hold
components. The file name is the page address, so `01-oops.mdx` is `/work/01-oops/`.

**The frontmatter** (between the two `---` lines) is the structured part: `title`,
`venue` (the "where" line on the wall and under the title), `about` (the tile text),
`role`, `dates`, `concepts`, `skills`, `tools`, `question`, `sections`, `thumb` and so
on. `src/content.config.ts` lists every field with a comment saying what it is for.
Mistype one and the build stops and names the file and field.

**The body** is the page itself, in `<Section>` blocks whose ids match `sections` in
the frontmatter. Components need no import line. Copy a usage from an existing project
rather than writing one from scratch.

Where something is not known yet, write `TODO(elina): ...` in the text rather than a
guess. It shows on the page, and the deploy check lists it as a warning.

### Images

Put the file in `public/images/<project>/` and point a `<Figure>` at it:

```mdx
<Figure src="/images/oops/rig.jpg" ratio="auto" w={1024} h={576}
  alt="What is actually in the picture, for someone who cannot see it." />
```

`ratio="auto"` keeps the image's own shape and needs its real `w` and `h`, so the page
does not jump while it loads. There are no visible captions; the `alt` carries the
description. Keep files small: JPG for photographs, WebP when you need transparency.
Anything over about 300 KB is worth shrinking.

### Link previews

When a page is pasted into LinkedIn or iMessage, the preview picture is
`public/images/og/<accent>.jpg` (1200 x 630), named after the project's `accent`, not
its number, so renumbering never breaks it. A project without one uses the site card,
`public/images/og-card.png`.

---

## Renumber or add a project

Project numbers are in the file names, so moving one changes its address. Old addresses
must keep working:

1. Rename with `git mv` and update `number` and `order` in each file.
2. In `astro.config.mjs`, under `redirects`, point every old address at the new one.
   A redirect may never use the address of a page that exists.
3. Run `npm test`. The smoke check fails if any old address leads nowhere.

---

## Change a design value

Everything lives in `src/styles/tokens.css`, with the reasoning beside each value. A
component never holds a raw colour or size; the token check enforces it. The few
justified exceptions carry a `/* literal-ok: why */` comment.

Body text is at **7:1 contrast or better** against its background, stricter than the
usual standard. The measured ratio is recorded next to each colour. Change a colour
that touches text and you must recompute and update that number.

---

## What stops a bad deploy

Every push to `main` runs `.github/workflows/deploy.yml`, which does this in order:

1. **Token check**: no raw colours or sizes in components.
2. **Build**: every page renders.
3. **Smoke test** (`scripts/smoke.mjs`) on the built site:
   - every internal link, image, video and font points at a real file
   - every old project address still forwards to a live page
   - every page has a language, title, description and exactly one main heading
   - every image has alt text
   - the structured data is valid and the sitemap lists only real pages
   - no em dash in text a reader sees

If any step fails, nothing is published and the live site stays as it was. The failure
and its reason are in the repo's **Actions** tab.

---

## Undo a bad deploy

If something wrong did go live, put the previous version back:

```bash
git revert HEAD          # makes a new commit that undoes the last one
git push                 # the site rebuilds from it within a few minutes
```

To undo more than the last commit, `git log --oneline` to find the last good one, then
`git revert <its-id>..HEAD`. Revert never deletes history, so the undone work can be
brought back later. Do not use `git reset --hard` on `main`.

You can also re-run an older deploy from the Actions tab (open the run, then
"Re-run all jobs"), but the next push will replace it again.

---

## Search engines and AI assistants

- **`/sitemap.xml`** lists every real page and updates itself from the project files.
- **`/robots.txt`** says the whole site may be read. Crawlers only read it at the root
  of a domain, so on GitHub Pages it takes effect once the site has its own domain.
- **Structured data**: every page carries a hidden block saying whose site this is
  (name, LinkedIn, GitHub), and each project page adds the project's title,
  description, picture and concepts. It is built in `layouts/Base.astro` and
  `layouts/CaseStudy.astro` from the same frontmatter as the page, so it cannot drift.
  Only facts already on the site go in.
- The 404 page asks not to be listed.

---

## Deploy settings

`astro.config.mjs` works out the address for each host:

- **GitHub Pages** (live): served from `/elina-portfolio/`. Every internal link must
  go through `href()` in `src/lib/url.js`, or it will 404 there. In `.mdx` files,
  link to another project with a relative path such as `../03-saveeat/`.
- **Netlify** (`netlify.toml`) builds the same commit at the root of its own domain.
  Set `PUBLIC_SITE` there if a custom domain is attached.

GitHub Pages is set up once in the repo: Settings, Pages, Source: "GitHub Actions".
