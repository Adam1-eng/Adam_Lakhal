/**
 * Tests du site Nomar Press-on Nails — `npm test` (construit puis vérifie dist/).
 * Contenu interdit, bandeau, photos de la config, liens Instagram, SEO,
 * accessibilité axe (0 violation), débordement 360/390/768/1440,
 * aucune requête externe, filtres, visionneuse photo.
 */
import { execSync } from 'node:child_process';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { join, extname } from 'node:path';
import { createRequire } from 'node:module';
import { identity, status, collection, paletteLabels } from '../src/config/site.ts';

const require = createRequire('/opt/node-tools/node_modules/');
const { chromium } = require('playwright');
const { AxeBuilder } = await import('@axe-core/playwright');

const DIST = new URL('../dist/', import.meta.url).pathname;
let failures = 0, passes = 0;
const ok = (c, m) => { if (c) passes++; else { failures++; console.log('  ✗ ' + m); } };
const section = (t) => console.log('\n▶ ' + t);

if (!process.argv.includes('--no-build')) { section('Build'); execSync('npx astro build', { stdio: 'pipe' }); console.log('  ✓ build OK'); }

const files = [];
(function walk(d) { for (const f of readdirSync(d)) { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : f.endsWith('.html') && files.push(p); } })(DIST);
const html = Object.fromEntries(files.map((p) => ['/' + p.slice(DIST.length).replace(/index\.html$/, '').replace(/\.html$/, '').replace(/\/$/, ''), readFileSync(p, 'utf8')]));
const decode = (s) => s.replace(/&#39;|&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;|&#160;/g, ' ');
const textOf = (h) => decode(h.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');

section('Contenu');
for (const [r, h] of Object.entries(html)) {
  const t = textOf(h);
  ok(!/lorem|XXX|\[À compléter\]|undefined|null\b|NaN/i.test(t), `${r} : texte de remplissage ou valeur vide`);
  ok(t.includes(status.demoBanner), `${r} : bandeau de démo absent`);
  ok((h.match(/<h1[\s>]/g) || []).length === 1, `${r} : doit avoir un seul H1`);
  ok(!/cils|lash|Miya|Laval|Québec|Acuity|\$/i.test(t), `${r} : reste de l'ancien site (cils/Miya/Laval/$)`);
  ok(!/instagram\.com\/[^"]+\.(jpg|png|webp)|cdninstagram|fbcdn/i.test(h), `${r} : image hébergée par Instagram`);
  ok(/<meta name="robots" content="noindex, nofollow"/.test(h) === status.demo, `${r} : robots incohérent avec le mode démo`);
  for (const img of h.match(/<img[^>]*>/g) || []) ok(/\balt="[^"]{10,}"/.test(img), `${r} : image sans texte alternatif : ${img.slice(0, 80)}`);
}
const home = html['/'];
const homeText = textOf(home);
ok(/<h1[^>]*>[\s\S]*press-on nails[\s\S]*Béjaïa[\s\S]*<\/h1>/i.test(home), 'H1 : doit contenir « press-on nails » et « Béjaïa »');
for (const s of collection) {
  ok(homeText.includes(s.title) && homeText.includes(s.description), `Collection : « ${s.title} » absent`);
  ok(existsSync(new URL(`../src/assets/collection/${s.photo}`, import.meta.url)), `Photo manquante : ${s.photo}`);
  ok(home.includes(`alt="${s.alt.replace(/'/g, '&#39;')}"`) || decode(home).includes(`alt="${s.alt}"`), `Texte alternatif absent pour ${s.id}`);
  if (s.price == null) ok(!new RegExp(`${s.title}[^<]*\\d+\\s*DA`).test(homeText), `Prix affiché sans source pour ${s.id}`);
}
ok(new Set(collection.map((s) => s.photo)).size === collection.length, 'Chaque photo ne doit apparaître qu’une fois dans la collection');
ok(!/\d[\d\s]*DA\b/.test(homeText) || collection.some((s) => s.price != null), 'Aucun prix ne doit être affiché tant qu’ils sont inconnus');
const ld = [...home.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
ok(ld.length === 1 && ld[0].sameAs?.[0] === identity.instagram.url, 'JSON-LD : Store avec lien Instagram');
ok(ld[0].address?.addressLocality === identity.location.city, 'JSON-LD : ville = config');
ok(!JSON.stringify(ld).match(/telephone|openingHours|streetAddress|geo|aggregateRating|review/), 'JSON-LD : aucune info inconnue (tél, horaires, adresse, avis)');
const title = decode(home.match(/<title>([^<]+)/)[1]);
const desc = decode(home.match(/name="description" content="([^"]+)/)[1]);
ok(title.length >= 15 && title.length <= 70, `SEO : titre de ${title.length} caractères`);
ok(desc.length >= 70 && desc.length <= 170, `SEO : description de ${desc.length} caractères`);
ok(/<html lang="fr"/.test(home), 'SEO : lang="fr"');

section('Liens');
const allowed = [identity.instagram.url, identity.instagram.dmUrl];
const isMaps = (u) => u.startsWith('https://www.google.com/maps/');
for (const [r, h] of Object.entries(html)) {
  for (const [, href] of h.matchAll(/href="([^"]+)"/g)) {
    if (/^https?:/.test(href)) ok(allowed.includes(href) || isMaps(href), `${r} : lien externe non prévu ${href}`);
    else if (href.startsWith('/#')) ok(home.includes(`id="${href.slice(2)}"`), `${r} : ancre introuvable ${href}`);
    else if (href.startsWith('#')) ok(h.includes(`id="${href.slice(1)}"`), `${r} : ancre introuvable ${href}`);
    else if (href.startsWith('/') && !/\.(svg|png|css)$/.test(href)) ok(href === '/' || html[href.replace(/\/$/, '')], `${r} : lien interne cassé ${href}`);
  }
  for (const a of h.match(/<a [^>]*target="_blank"[^>]*>/g) || []) ok(/rel="noopener"/.test(a), `${r} : target=_blank sans noopener`);
}

section('Navigateur (axe, débordement, requêtes)');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg' };
const server = createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  let f = join(DIST, p);
  if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
  if (!existsSync(f)) { res.writeHead(404, { 'content-type': 'text/html' }); return res.end(readFileSync(join(DIST, '404.html'))); }
  res.writeHead(200, { 'content-type': types[extname(f)] || 'application/octet-stream' });
  res.end(readFileSync(f));
});
await new Promise((r) => server.listen(4398, r));
const base = 'http://localhost:4398';
const browser = await chromium.launch();
for (const width of [360, 390, 768, 1440]) {
  const ctx = await browser.newContext({ viewport: { width, height: 860 } });
  const page = await ctx.newPage();
  const external = [], errors = [];
  page.on('request', (q) => { if (!q.url().startsWith(base) && !q.url().startsWith('data:')) external.push(q.url()); });
  page.on('pageerror', (e) => errors.push(e.message));
  for (const r of Object.keys(html)) {
    await page.goto(base + (r === '/404' ? '/nexiste-pas' : r), { waitUntil: 'networkidle' });
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { window.scrollTo(0, y); await new Promise((x) => setTimeout(x, 30)); } window.scrollTo(0, 0); });
    const sw = await page.evaluate(() => document.documentElement.scrollWidth);
    ok(sw <= width, `${r} @${width}px : débordement horizontal (${sw}px)`);
    const broken = await page.evaluate(() => [...document.images].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src));
    ok(broken.length === 0, `${r} @${width}px : images cassées ${broken.join(', ')}`);
    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice']).analyze();
    ok(axe.violations.length === 0, `${r} @${width}px : axe → ${axe.violations.map((v) => `${v.id} (${v.nodes.length})`).join(', ')}`);
  }
  ok(external.length === 0, `@${width}px : requêtes externes ${external.join(', ')}`);
  ok(errors.length === 0, `@${width}px : erreurs JS ${errors.join(' | ')}`);
  await ctx.close();
}

section('Interactions');
const page = await (await browser.newContext({ viewport: { width: 390, height: 860 } })).newPage();
await page.goto(base + '/', { waitUntil: 'networkidle' });
for (const p of Object.keys(paletteLabels)) {
  await page.click(`[data-filter="${p}"]`);
  const visible = await page.$$eval('.card', (cs) => cs.filter((c) => !c.hidden).length);
  const expected = collection.filter((s) => s.palette.includes(p)).length;
  ok(visible === expected && expected > 0, `Filtre ${p} : ${visible} affichés, ${expected} attendus`);
  ok(await page.getAttribute(`[data-filter="${p}"]`, 'aria-pressed') === 'true', `Filtre ${p} : aria-pressed`);
}
await page.click('[data-filter="all"]');
ok((await page.$$eval('.card', (cs) => cs.filter((c) => !c.hidden).length)) === collection.length, 'Filtre « Tout » : toute la collection');
await page.click(`[data-zoom="${collection[2].id}"]`);
ok(await page.evaluate(() => document.querySelector('dialog').open), 'Visionneuse : s’ouvre au clic');
const shown = await page.$$eval('[data-view]', (fs) => fs.filter((f) => !f.hidden).map((f) => f.dataset.view));
ok(shown.length === 1 && shown[0] === collection[2].id, 'Visionneuse : affiche la bonne photo');
const axeDlg = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
ok(axeDlg.violations.length === 0, `Visionneuse : axe → ${axeDlg.violations.map((v) => v.id).join(', ')}`);
await page.keyboard.press('Escape');
ok(!(await page.evaluate(() => document.querySelector('dialog').open)), 'Visionneuse : se ferme avec Échap');
// Carte
const pt = identity.location.geo ?? identity.location.townGeo;
ok(homeText.includes(`${identity.location.city}, ${identity.location.wilaya}`), 'Carte : ville et wilaya affichées');
ok(home.includes(`marker=${pt.lat},${pt.lng}`), 'Carte : repère = coordonnées de la config');
ok(identity.location.geo || /pas une adresse précise/.test(homeText), 'Carte : doit dire que le repère n\u2019est pas une adresse précise');
for (const w of [360, 390, 768, 1440]) {
  const c = await browser.newContext({ viewport: { width: w, height: 860 } });
  const pg = await c.newPage();
  const ext = [];
  pg.on('request', (q) => { if (!q.url().startsWith(base)) ext.push(q.url()); });
  await pg.goto(base + '/#carte', { waitUntil: 'networkidle' });
  ok((await pg.$$('.map iframe')).length === 0 && ext.length === 0, `Carte @${w}px : rien de chargé avant le clic`);
  await pg.click('.map__load');
  await pg.waitForSelector('.map iframe');
  const box = await pg.$eval('.map__frame', (f) => { const r = f.getBoundingClientRect(); return { l: r.left, r: r.right }; });
  ok(box.l >= 0 && box.r <= w, `Carte @${w}px : cadre coupé (${box.l}-${box.r})`);
  ok((await pg.evaluate(() => document.documentElement.scrollWidth)) <= w, `Carte @${w}px : débordement`);
  await c.close();
}
await browser.close();
server.close();

console.log(failures ? `\n✗ ${failures} échec(s), ${passes} réussies` : `\n✓ ${passes} vérifications réussies, 0 échec(s)`);
process.exit(failures ? 1 : 0);
