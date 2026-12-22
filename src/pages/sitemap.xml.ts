/* The list of every real page, for search engines. Redirects and the 404 page
   are left out on purpose: they are not pages anyone should land on from a
   search. Project pages come from the content collection, so a new project
   appears here without editing this file. */
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { href } from '../lib/url.js';

export const GET: APIRoute = async ({ site }) => {
  const work = (await getCollection('work')).sort((a, b) => a.data.order - b.data.order);
  const paths = ['/', '/about/', '/work/', '/more/', ...work.map((p) => `/work/${p.id}/`)];
  const urls = paths
    .map((p) => `  <url><loc>${new URL(href(p), site).href}</loc></url>`)
    .join('\n');
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
