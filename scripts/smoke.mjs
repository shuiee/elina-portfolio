#!/usr/bin/env node
/* smoke — checks the BUILT site before it is allowed to go live.
 *
 * Run:  npm run build && npm run test:smoke
 * Exit: 0 clean, 1 something a visitor would hit is broken.
 *
 * The deploy workflow runs this between building and publishing, so a broken
 * page never replaces a working one. It reads dist/, not the source, because
 * dist/ is exactly what visitors get.
 *
 * What fails the deploy:
 *   - an internal link, image, video or font that points at nothing
 *   - an old project address that no longer forwards to a live page
 *   - a page without a language, title, description, canonical link (error
 *     pages say noindex instead) or exactly one main heading
 *   - an image with no alt attribute (alt="" is fine: it marks decoration)
 *   - structured data that is not valid JSON
 *   - a missing sitemap or robots.txt, or a sitemap entry that is not a page
 *   - an em dash in text a reader sees (her rule; date ranges use an en dash,
 *     which is allowed)
 *
 * What only warns: a visible TODO(elina). Drafts are allowed to show them.
 */
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, extname } from 'node:path';
import config from '../astro.config.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const DIST = join(ROOT, 'dist');
const BASE = config.base ?? '/';
const SITE = new URL(BASE, config.site).href;

const errors = [];
const warnings = [];
const fail = (page, msg) => errors.push(`${page}: ${msg}`);

if (!existsSync(DIST)) {
  console.error('smoke: dist/ is missing. Run `npm run build` first.');
  process.exit(1);
}

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

/* A site-relative URL ("/elina-portfolio/work/") to the file in dist/ that
   would serve it, or null when it is not ours to check. */
function toFile(url) {
  if (url.startsWith(SITE)) url = BASE + url.slice(SITE.length);
  if (!url.startsWith('/') || url.startsWith('//')) return null;
  url = decodeURIComponent(url.split('#')[0].split('?')[0]);
  if (!url.startsWith(BASE)) return { missing: true, why: `outside the base path ${BASE}` };
  let rel = url.slice(BASE.length);
  if (rel === '' || rel.endsWith('/')) rel += 'index.html';
  else if (!extname(rel)) rel += '/index.html';
  return { file: join(DIST, rel) };
}

const isRedirect = (html) => /<meta\s+http-equiv="refresh"/i.test(html);
const attr = (tag, name) => tag.match(new RegExp(`\\s${name}\\s*=\\s*"([^"]*)"`, 'i'))?.[1];

const htmlFiles = walk(DIST).filter((f) => f.endsWith('.html'));
const pages = htmlFiles.filter((f) => !isRedirect(readFileSync(f, 'utf8')));

for (const file of pages) {
  const page = '/' + relative(DIST, file);
  const html = readFileSync(file, 'utf8');

  /* --- the head a search engine and a screen reader both need */
  if (!/<html[^>]*\slang="[^"]+"/i.test(html)) fail(page, 'no lang on <html>');
  if (!/<title>[^<]+<\/title>/i.test(html)) fail(page, 'no <title>');
  if (!/<meta\s+name="description"\s+content="[^"]+"/i.test(html)) fail(page, 'no meta description');
  const noindex = /<meta\s+name="robots"\s+content="noindex"/i.test(html);
  if (!noindex && !/<link\s+rel="canonical"/i.test(html)) fail(page, 'no canonical link');
  const h1s = (html.match(/<h1[\s>]/gi) ?? []).length;
  if (h1s !== 1) fail(page, `${h1s} <h1> elements, expected exactly 1`);

  /* --- images need alt text, even if empty */
  for (const img of html.match(/<img\b[^>]*>/gi) ?? []) {
    if (!/\salt\s*=/i.test(img)) fail(page, `image without alt: ${attr(img, 'src')}`);
  }

  /* --- structured data must parse */
  for (const m of html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
    try { JSON.parse(m[1]); } catch (e) { fail(page, `structured data is not valid JSON (${e.message})`); }
  }

  /* --- every internal reference must exist */
  const refs = new Set();
  for (const m of html.matchAll(/\s(?:href|src|poster)\s*=\s*"([^"]+)"/gi)) refs.add(m[1]);
  for (const m of html.matchAll(/\ssrcset\s*=\s*"([^"]+)"/gi)) {
    for (const part of m[1].split(',')) refs.add(part.trim().split(/\s+/)[0]);
  }
  for (const m of html.matchAll(/<meta\s+(?:property|name)="(?:og|twitter):image"\s+content="([^"]+)"/gi)) refs.add(m[1]);
  for (const m of html.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/gi)) refs.add(m[1]);
  for (const ref of refs) {
    if (ref.startsWith('data:')) continue;
    const t = toFile(ref);
    if (!t) continue;
    if (t.missing) fail(page, `${ref} is ${t.why}`);
    else if (!existsSync(t.file)) fail(page, `broken link or file: ${ref}`);
  }

  /* --- visible text rules */
  const text = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ');
  const title = html.match(/<title>([^<]*)<\/title>/i)?.[1] ?? '';
  for (const [where, s] of [['text', text], ['title', title]]) {
    const i = s.indexOf('—');
    if (i !== -1) fail(page, `em dash in visible ${where}: "...${s.slice(Math.max(0, i - 40), i + 20).replace(/\s+/g, ' ').trim()}..."`);
  }
  if (text.includes('TODO(elina)')) warnings.push(`${page}: shows a TODO(elina)`);
}

/* --- every old address still forwards to a page that exists */
for (const [from, to] of Object.entries(config.redirects ?? {})) {
  const target = typeof to === 'string' ? to : to.destination;
  const src = toFile(BASE + from.replace(/^\//, ''));
  if (!src || src.missing || !existsSync(src.file)) { fail(from, 'redirect page was not built'); continue; }
  if (!isRedirect(readFileSync(src.file, 'utf8'))) fail(from, 'is a real page, but is also listed as a redirect');
  const dest = toFile(target);
  if (!dest || dest.missing || !existsSync(dest.file)) fail(from, `redirects to ${target}, which does not exist`);
}

/* --- every project in the content folder has a page */
for (const name of readdirSync(join(ROOT, 'src/content/work'))) {
  if (!name.endsWith('.mdx')) continue;
  const slug = name.replace(/\.mdx$/, '');
  if (!existsSync(join(DIST, 'work', slug, 'index.html'))) fail(`/work/${slug}/`, 'project has no built page');
}

/* --- sitemap and robots */
const sitemap = join(DIST, 'sitemap.xml');
if (!existsSync(sitemap)) fail('/sitemap.xml', 'missing');
else {
  for (const m of readFileSync(sitemap, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const t = toFile(m[1]);
    if (!t || t.missing || !existsSync(t.file)) fail('/sitemap.xml', `lists ${m[1]}, which is not a page`);
  }
}
if (!existsSync(join(DIST, 'robots.txt'))) fail('/robots.txt', 'missing');
if (!existsSync(join(DIST, '404.html'))) fail('/404.html', 'missing');

/* --- report */
for (const w of warnings) console.log(`  warn  ${w}`);
if (errors.length) {
  console.error(`\nsmoke: ${errors.length} problem(s) in the built site:\n`);
  for (const e of errors) console.error(`  ${e}`);
  process.exit(1);
}
console.log(`smoke: clean. ${pages.length} pages, ${htmlFiles.length - pages.length} redirects, every link and file found.`);
