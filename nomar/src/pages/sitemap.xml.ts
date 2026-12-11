import { identity, collection } from '../config/site';
/** Sitemap : pages + modèles publiés. Vide tant que le domaine n'est pas connu. */
export function GET() {
  const paths = ['/', '/collection', ...collection.map((s) => `/collection/${s.id}`), '/contact', '/faq', '/mentions-legales', '/confidentialite', '/conditions-utilisation', '/cookies'];
  const urls = identity.siteUrl ? paths.map((p) => `<url><loc>${new URL(p, identity.siteUrl!).href.replace(/\/$/, p === '/' ? '/' : '')}</loc></url>`) : [];
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join('')}</urlset>\n`, { headers: { 'content-type': 'application/xml; charset=utf-8' } });
}
