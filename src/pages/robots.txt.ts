/* Tells crawlers, including AI assistants' crawlers, that the whole site is
   open to them, and where the sitemap is.

   Crawlers only ever read robots.txt from the root of a domain. On GitHub
   Pages this site lives at /elina-portfolio/, so this file is only read once
   the site has its own domain (Netlify, or a custom domain later). It costs
   nothing until then. */
import type { APIRoute } from 'astro';
import { href } from '../lib/url.js';

export const GET: APIRoute = ({ site }) => {
  const body = `User-agent: *
Allow: /

Sitemap: ${new URL(href('/sitemap.xml'), site).href}
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
