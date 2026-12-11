import { identity, status } from '../config/site';
export function GET() {
  const lines = status.demo
    ? ['User-agent: *', 'Disallow: /']
    : ['User-agent: *', 'Allow: /', ...(identity.siteUrl ? [`Sitemap: ${new URL('/sitemap.xml', identity.siteUrl).href}`] : [])];
  return new Response(lines.join('\n') + '\n', { headers: { 'content-type': 'text/plain; charset=utf-8' } });
}
