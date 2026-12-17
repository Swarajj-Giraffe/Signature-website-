import type { APIRoute } from 'astro';
import { SITE } from '../data/facts';
// Allow everyone, including AI crawlers (GPTBot, OAI-SearchBot, ClaudeBot, Claude-SearchBot, PerplexityBot, Google-Extended).
export const GET: APIRoute = () => new Response(
`User-agent: *
Allow: /
Disallow: /api/
Disallow: /admin/
Disallow: /wp-admin/
Disallow: /request-a-sample/thanks/

Sitemap: ${SITE}/sitemap.xml
`, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
