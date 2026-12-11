// Contrôles SEO page par page (> 350).
import { readFileSync, existsSync } from 'node:fs';
import { suite, pages, textOf, meta, decode, DIST } from './lib.mjs';
import { identity, status, collection, faq, reviews } from '../src/config/site.ts';

export function run() {
  const t = suite('SEO');
  const html = pages();
  const routes = Object.keys(html).filter((r) => r !== '/offline');
  const titles = new Map(), descs = new Map();
  const expected = ['/', '/collection', ...collection.map((s) => `/collection/${s.id}`), '/contact', '/faq', '/mentions-legales', '/confidentialite', '/conditions-utilisation', '/cookies', '/404', '/500'];
  for (const r of expected) t.ok(routes.includes(r), `Page attendue absente : ${r}`);

  for (const r of routes) {
    const h = html[r];
    const title = decode((h.match(/<title>([^<]*)<\/title>/) || [])[1] || '');
    const desc = meta(h, 'name', 'description') || '';
    t.ok(title.length >= 15 && title.length <= 70, `${r} : titre de ${title.length} caractères (15-70)`);
    t.ok(desc.length >= 70 && desc.length <= 170, `${r} : description de ${desc.length} caractères (70-170)`);
    t.ok(!titles.has(title), `${r} : titre en double avec ${titles.get(title)}`); titles.set(title, r);
    t.ok(!descs.has(desc), `${r} : description en double avec ${descs.get(desc)}`); descs.set(desc, r);
    t.ok(title.includes(identity.brand), `${r} : le titre doit contenir la marque`);
    t.ok(/^<!DOCTYPE html>/i.test(h), `${r} : doctype`);
    t.ok(/<html lang="fr"/.test(h), `${r} : lang="fr"`);
    t.ok(/<meta charset="utf-8"/.test(h), `${r} : charset`);
    t.ok(/name="viewport" content="[^"]*viewport-fit=cover/.test(h), `${r} : viewport avec viewport-fit=cover`);
    const h1s = h.match(/<h1[\s>]/g) || [];
    t.ok(h1s.length === 1, `${r} : ${h1s.length} H1 (1 attendu)`);
    const robots = meta(h, 'name', 'robots');
    const mustNoindex = status.demo || r === '/404' || r === '/500';
    t.ok(mustNoindex ? robots === 'noindex, nofollow' : /^index/.test(robots || ''), `${r} : robots « ${robots} »`);
    t.ok(identity.siteUrl ? /<link rel="canonical" href="https:\/\//.test(h) : !/rel="canonical"/.test(h), `${r} : canonique incohérente avec le domaine`);
    for (const og of ['og:title', 'og:description', 'og:image', 'og:type', 'og:site_name', 'og:locale']) t.ok(meta(h, 'property', og), `${r} : ${og} manquant`);
    t.ok(meta(h, 'property', 'og:title') === title, `${r} : og:title différent du titre`);
    t.ok(meta(h, 'name', 'twitter:card') === 'summary_large_image', `${r} : twitter:card`);
    t.ok(/<link rel="manifest" href="\/manifest.webmanifest"/.test(h), `${r} : manifest`);
    t.ok(/<link rel="icon"/.test(h), `${r} : favicon`);
    t.ok(/name="theme-color"/.test(h), `${r} : theme-color`);
    t.ok(/<link rel="preload" href="[^"]+\.woff2" as="font"/.test(h), `${r} : police préchargée`);
    // JSON-LD
    const lds = [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => { try { return JSON.parse(m[1]); } catch { return null; } });
    t.ok(lds.every(Boolean), `${r} : JSON-LD invalide`);
    const ldStr = JSON.stringify(lds);
    t.ok(!/aggregateRating|"review"/i.test(ldStr) || reviews.length > 0, `${r} : note/avis déclarés sans avis réels`);
    t.ok(!/telephone|openingHours|streetAddress|"geo"/.test(ldStr), `${r} : JSON-LD avec info inconnue`);
    t.ok(identity.siteUrl || !/https?:\/\/(?!schema\.org|www\.instagram)/.test(ldStr), `${r} : URL absolue inventée dans le JSON-LD`);
    // fil d'Ariane visible = JSON-LD
    if (r !== '/' && r !== '/404' && r !== '/500') {
      const bc = lds.find((d) => d['@type'] === 'BreadcrumbList');
      t.ok(bc && /aria-label="Fil d’Ariane"/.test(h), `${r} : fil d’Ariane absent`);
      if (bc) t.ok(bc.itemListElement.at(-1).name === textOf((h.match(/<span aria-current="page"[^>]*>([\s\S]*?)<\/span>/) || [])[1] || ''), `${r} : fil d’Ariane JSON-LD ≠ visible`);
    }
    // ids uniques
    const ids = [...h.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    t.ok(new Set(ids).size === ids.length, `${r} : id en double ${ids.filter((x, i) => ids.indexOf(x) !== i).join(', ')}`);
    // images
    const imgs = h.match(/<img [^>]*>/g) || [];
    t.ok(imgs.every((i) => /\swidth="\d+"/.test(i) && /\sheight="\d+"/.test(i)), `${r} : image sans dimensions`);
    t.ok(imgs.every((i) => /\salt(="|[\s>])/.test(i)), `${r} : image sans attribut alt`);
    t.ok(imgs.filter((i) => /fetchpriority="high"/.test(i)).length <= 1, `${r} : plusieurs images prioritaires`);
    t.ok(imgs.every((i) => /fetchpriority="high"/.test(i) || /loading="lazy"/.test(i)), `${r} : image non prioritaire sans lazy`);
    // titres : pas de saut de niveau
    const levels = [...h.matchAll(/<h([1-6])[\s>]/g)].map((m) => +m[1]);
    t.ok(levels.every((l, i) => i === 0 || l <= levels[i - 1] + 1), `${r} : saut de niveau de titre ${levels.join(',')}`);
    // contenu
    const txt = textOf(h);
    t.ok(!/lorem|\[À compléter\]|\[object/i.test(txt) && !/XXX|undefined|\bnull\b|\bNaN\b/.test(txt), `${r} : texte de remplissage ou valeur vide`);
    t.ok(txt.includes(status.demo ? status.demoBanner : identity.name), `${r} : bandeau de démo absent`);
    t.ok(!/cils|lash|Miya|Laval|Québec|Acuity|\$ CAD/i.test(txt), `${r} : reste de l’ancien site`);
    t.ok(/<a [^>]*href="\/contact"/.test(h) || r === '/contact', `${r} : pas d’appel à l’action vers Commander`);
    // liens internes
    for (const [, href] of h.matchAll(/href="(\/[^"#?]*)(?:[?#][^"]*)?"/g)) {
      if (/\.(svg|png|css|webmanifest|woff2|xml)$/.test(href) || href.startsWith('/_astro')) continue;
      t.ok(href === '/' || routes.includes(href.replace(/\/$/, '')), `${r} : lien interne cassé ${href}`);
    }
    for (const [, id] of h.matchAll(/href="#([^"]+)"/g)) t.ok(ids.includes(id), `${r} : ancre introuvable #${id}`);
  }
  // Pages spécifiques
  const home = html['/'];
  t.ok(/<h1[^>]*>[\s\S]*press-on nails[\s\S]*Béjaïa[\s\S]*<\/h1>/i.test(home), 'Accueil : H1 avec « press-on nails » et « Béjaïa »');
  const homeTxt = textOf(home.match(/<main[\s\S]*<\/main>/)[0]);
  t.ok((homeTxt.match(/press-on nails/gi) || []).length <= 3, 'Accueil : mot-clé répété de façon excessive');
  for (const s of collection) {
    const p = html[`/collection/${s.id}`] || '';
    t.ok(textOf(p).includes(s.title) && textOf(p).includes(s.description), `Fiche ${s.id} : titre/description`);
    t.ok(p.includes(`/contact?modele=${s.id}`), `Fiche ${s.id} : lien Commander ce modèle`);
    t.ok(textOf(html['/collection']).includes(s.title), `Collection : ${s.title} absent`);
    t.ok(existsSync(new URL(`../src/assets/collection/${s.photo}`, import.meta.url)), `Photo absente : ${s.photo}`);
    if (s.price == null) t.ok(/sur demande/.test(textOf(p)), `Fiche ${s.id} : prix inconnu doit dire « sur demande »`);
  }
  const faqHtml = html['/faq'];
  const faqLd = JSON.parse(faqHtml.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  t.ok(faqLd['@type'] === 'FAQPage' && faqLd.mainEntity.length === faq.length, 'FAQ : JSON-LD FAQPage complet');
  for (const f of faq) t.ok(textOf(faqHtml).includes(f.q) && textOf(faqHtml).includes(f.a), `FAQ : « ${f.q} » ≠ config`);
  // robots / sitemap / manifest
  const robots = readFileSync(DIST + 'robots.txt', 'utf8');
  t.ok(status.demo ? /Disallow: \/\s*$/.test(robots) : /Allow: \//.test(robots), 'robots.txt incohérent avec le mode démo');
  const sm = readFileSync(DIST + 'sitemap.xml', 'utf8');
  t.ok(/<urlset/.test(sm), 'sitemap.xml présent');
  t.ok(identity.siteUrl ? (sm.match(/<loc>/g) || []).length === collection.length + 8 : !/<loc>/.test(sm), 'sitemap : pages + modèles (vide sans domaine)');
  const man = JSON.parse(readFileSync(DIST + 'manifest.webmanifest', 'utf8'));
  t.ok(man.display === 'standalone' && man.theme_color && man.icons.length >= 2, 'manifest : standalone, couleur, icônes');
  t.ok(existsSync(DIST + 'og.png') && existsSync(DIST + 'icon-512.png'), 'Image de partage et icônes présentes');
  return t.done();
}
if (import.meta.url === `file://${process.argv[1]}`) process.exit(run().fail ? 1 : 0);
