// Navigateur : accessibilité (axe), débordement, mesures mobile, interactions, parcours complet, sans JS.
import { suite, pages, serve, require } from './lib.mjs';
import { collection, faq, paletteLabels, identity } from '../src/config/site.ts';
const { chromium } = require('playwright');
const { AxeBuilder } = await import('@axe-core/playwright');

export async function run() {
  const t = suite('Navigateur, mobile et accessibilité');
  const routes = Object.keys(pages()).filter((r) => r !== '/offline');
  const srv = await serve();
  const { base } = srv;
  const browser = await chromium.launch();
  const settle = (page) => page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 15)); } scrollTo(0, 0); await Promise.race([Promise.all([...document.images].filter((i) => !i.closest('dialog')).map((i) => i.decode().catch(() => {}))), new Promise((r) => setTimeout(r, 1500))]); });

  for (const width of [360, 375, 390, 430, 768, 1440]) {
    const ctx = await browser.newContext({ viewport: { width, height: 860 } });
    const page = await ctx.newPage();
    const external = [], errors = [];
    page.on('request', (q) => { if (!q.url().startsWith(base) && !q.url().startsWith('data:')) external.push(q.url()); });
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error' && !(/status of 404/.test(m.text()) && /nexiste-pas/.test(m.location().url))) errors.push(m.text()); });
    for (const r of routes) {
      await page.goto(base + (r === '/404' ? '/nexiste-pas' : r), { waitUntil: 'networkidle' });
      await settle(page);
      const m = await page.evaluate(() => {
        const vis = (el) => { const s = getComputedStyle(el); const b = el.getBoundingClientRect(); return s.visibility !== 'hidden' && s.display !== 'none' && b.width > 0 && b.height > 0 && !el.closest('[hidden], .sr-only, dialog:not([open]), .mbar:not(.is-shown)'); };
        const small = [], shortP = [], taps = [];
        for (const el of document.querySelectorAll('body *')) {
          if (!vis(el)) continue;
          const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
          const fs = parseFloat(getComputedStyle(el).fontSize);
          if (own && fs < 12) small.push(`${el.tagName}.${el.className} ${fs}px`);
          if (el.tagName === 'P' && el.closest('main') && own && fs < 15.9 && !el.matches('.eyebrow, .map__hint')) shortP.push(`${el.className || el.textContent.slice(0, 30)} ${fs}px`);
          if (el.matches('a, button, select, input, textarea, [tabindex="0"]') && !el.matches('.skip-link') && !el.closest('p, dd, .prose dd, .demo')) {
            const b = el.getBoundingClientRect();
            if (b.height < 43.5 || b.width < 43.5) taps.push(`${el.tagName} « ${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 25)} » ${Math.round(b.width)}×${Math.round(b.height)}`);
          }
        }
        const header = getComputedStyle(document.querySelector('.top')).backgroundColor;
        return { sw: document.documentElement.scrollWidth, small, shortP, taps, header, broken: [...document.images].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src) };
      });
      t.ok(m.sw <= width, `${r} @${width} : défilement horizontal (${m.sw}px)`);
      t.ok(m.broken.length === 0, `${r} @${width} : image cassée`);
      t.ok(m.small.length === 0, `${r} @${width} : texte sous 12 px → ${m.small.slice(0, 3).join(' | ')}`);
      if (width <= 430) {
        t.ok(m.shortP.length === 0, `${r} @${width} : paragraphe sous 16 px → ${m.shortP.slice(0, 3).join(' | ')}`);
        t.ok(m.taps.length === 0, `${r} @${width} : zone tactile < 44 px → ${m.taps.slice(0, 4).join(' | ')}`);
      }
      t.ok(/^rgb\(/.test(m.header), `${r} @${width} : en-tête non opaque (${m.header})`);
      const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
      t.ok(axe.violations.length === 0, `${r} @${width} : axe → ${axe.violations.map((v) => `${v.id} (${v.nodes.length}: ${v.nodes[0].target})`).join(', ')}`);
    }
    console.log(`    … ${width}px vérifié`);
    t.ok(external.length === 0, `@${width} : requêtes externes ${[...new Set(external)].slice(0, 3).join(', ')}`);
    t.ok(errors.length === 0, `@${width} : erreurs ${[...new Set(errors)].slice(0, 3).join(' | ')}`);
    await ctx.close();
  }

  // --- Interactions (téléphone) ---
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, permissions: ['clipboard-read', 'clipboard-write'] });
  const page = await ctx.newPage();
  // Barre d'action mobile
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  const barShown = () => page.$eval('[data-mbar]', (b) => b.classList.contains('is-shown'));
  t.ok(!(await barShown()), 'Barre mobile cachée en haut de l’accueil');
  await page.evaluate(() => scrollTo(0, innerHeight * 1.5)); await page.waitForTimeout(150);
  t.ok(await barShown(), 'Barre mobile visible après défilement');
  const barH = await page.$eval('[data-mbar] .mbar__main', (a) => [a.getBoundingClientRect().height, a.getAttribute('href')]);
  t.ok(barH[0] >= 44 && barH[1] === '/contact', 'Barre mobile : action principale « Commander » (≥ 44 px)');
  // Carrousel
  const before = await page.$eval('.caro__track', (e) => e.scrollLeft);
  await page.click('.caro__btn[data-dir="1"]'); await page.waitForTimeout(700);
  t.ok((await page.$eval('.caro__track', (e) => e.scrollLeft)) > before, 'Carrousel : bouton « suivant » fait défiler');
  t.ok((await page.$$('.caro__track > li')).length === collection.length, 'Carrousel : tous les modèles');
  // Collection et filtres
  await page.goto(base + '/collection', { waitUntil: 'networkidle' });
  for (const p of Object.keys(paletteLabels)) {
    await page.click(`[data-filter="${p}"]`);
    const n = await page.$$eval('.grid__item', (cs) => cs.filter((c) => !c.hidden).length);
    t.ok(n === collection.filter((s) => s.palette.includes(p)).length, `Filtre ${p} : ${n} modèles`);
    t.ok(new URL(page.url()).searchParams.get('style') === p, `Filtre ${p} : adresse mise à jour`);
  }
  const fw = await page.$eval('.filters', (f) => f.getBoundingClientRect().right);
  t.ok(fw <= 390, 'Filtres : ne dépassent pas de l’écran');
  await page.goto(base + '/collection?style=bordeaux', { waitUntil: 'networkidle' });
  t.ok((await page.getAttribute('[data-filter="bordeaux"]', 'aria-pressed')) === 'true', 'Filtre pré-sélectionné par l’adresse');
  // Fiche + visionneuse
  const s = collection[2];
  await page.goto(base + `/collection/${s.id}`, { waitUntil: 'networkidle' });
  await page.click('[data-zoom]');
  t.ok(await page.evaluate(() => document.querySelector('dialog').open), 'Visionneuse : s’ouvre');
  await page.evaluate(() => scrollTo(0, 2000)); await page.waitForTimeout(100);
  t.ok(!(await barShown()), 'Barre mobile cachée quand la visionneuse est ouverte');
  const axeD = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  t.ok(axeD.violations.length === 0, `Visionneuse : axe → ${axeD.violations.map((v) => v.id)}`);
  await page.keyboard.press('Escape');
  t.ok(!(await page.evaluate(() => document.querySelector('dialog').open)), 'Visionneuse : se ferme avec Échap');
  // FAQ : une seule réponse ouverte
  await page.goto(base + '/faq', { waitUntil: 'networkidle' });
  const qs = await page.$$('.faq__q');
  t.ok(qs.length === faq.length, 'FAQ : toutes les questions');
  t.ok((await page.$$eval('.faq__a', (a) => a.filter((x) => !x.hidden).length)) === 0, 'FAQ : fermée au départ (avec JS)');
  await qs[0].click(); await qs[2].click();
  t.ok((await page.$$eval('.faq__a', (a) => a.filter((x) => !x.hidden).length)) === 1, 'FAQ : une seule réponse ouverte');
  t.ok((await qs[2].getAttribute('aria-expanded')) === 'true' && (await qs[0].getAttribute('aria-expanded')) === 'false', 'FAQ : aria-expanded à jour');
  await qs[2].click();
  t.ok((await qs[2].getAttribute('aria-expanded')) === 'false', 'FAQ : se referme');
  // Commander : barre absente, erreur, message
  await page.goto(base + '/contact', { waitUntil: 'networkidle' });
  t.ok((await page.$$('[data-mbar]')).length === 0, 'Barre mobile absente sur la page Commander');
  await page.click('form [type=submit]');
  t.ok(await page.isVisible('[data-err]'), 'Formulaire : erreur si aucun modèle');
  t.ok((await page.getAttribute('#f-modele', 'aria-invalid')) === 'true', 'Formulaire : champ marqué invalide');
  t.ok((await page.$$eval('form', (f) => f.length)) === 1 && (await page.$eval('#f-prenom', (i) => i.autocomplete)) === 'given-name', 'Formulaire : autocomplete prénom');
  // Carte
  t.ok((await page.$$('#carte iframe')).length === 0, 'Carte : rien avant le clic');
  await page.click('.map__load');
  t.ok((await page.$$('#carte iframe')).length === 1, 'Carte : iframe après le clic');
  const mb = await page.$eval('.map__frame', (f) => f.getBoundingClientRect().right);
  t.ok(mb <= 390, 'Carte : pas coupée sur téléphone');

  // --- Parcours complet : accueil → collection → fiche → commander → message ---
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  await page.click('.top nav a[href="/collection"]');
  await page.waitForURL('**/collection');
  await page.click(`a[href="/collection/${s.id}"]`);
  await page.waitForURL(`**/collection/${s.id}`);
  await page.click(`a[href="/contact?modele=${s.id}"]`);
  await page.waitForURL('**/contact?modele=*');
  t.ok((await page.$eval('#f-modele', (e) => e.value)) === s.id, 'Parcours : modèle pré-rempli');
  await page.fill('#f-prenom', 'Lina');
  await page.fill('#f-msg', 'Quelle taille choisir ?');
  await page.click('form [type=submit]');
  const msg = await page.$eval('#f-out', (e) => e.value);
  t.ok(msg.includes(s.title) && msg.includes('Lina') && msg.includes('Quelle taille'), 'Parcours : message préparé complet');
  t.ok((await page.evaluate(() => navigator.clipboard.readText())) === msg, 'Parcours : message copié dans le presse-papiers');
  t.ok((await page.getAttribute('[data-out] a.btn--solid', 'href')) === identity.instagram.dmUrl, 'Parcours : bouton vers la conversation Instagram');
  await page.fill('#f-prenom', '<img src=x onerror=alert(1)>');
  await page.click('form [type=submit]');
  t.ok((await page.$$('[data-out] img')).length === 0, 'Formulaire : pas d’injection HTML');
  await ctx.close();

  // --- Sans JavaScript : le contenu reste visible ---
  const nojs = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const np = await nojs.newPage();
  await np.goto(base + '/faq');
  t.ok((await np.$$eval('.faq__a', (a) => a.filter((x) => x.offsetHeight > 0).length)) === faq.length, 'Sans JS : réponses FAQ visibles');
  await np.goto(base + '/collection');
  t.ok((await np.$$eval('.grid__item', (a) => a.filter((x) => x.offsetHeight > 0).length)) === collection.length, 'Sans JS : collection visible');
  await np.goto(base + '/contact');
  t.ok(await np.isVisible('.direct__list a[href="' + identity.instagram.dmUrl + '"]'), 'Sans JS : lien Instagram direct');
  await nojs.close();

  // --- Mouvement réduit ---
  const rm = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1280, height: 800 } });
  const rp = await rm.newPage();
  await rp.goto(base + '/', { waitUntil: 'networkidle' });
  const dur = await rp.$eval('.nail__img img', (i) => getComputedStyle(i).transitionDuration);
  t.ok(/^0s|^1e-/.test(dur) || parseFloat(dur) === 0, `Mouvement réduit : transitions coupées (${dur})`);
  await rm.close();

  await browser.close();
  srv.close();
  return t.done();
}
if (import.meta.url === `file://${process.argv[1]}`) process.exit((await run()).fail ? 1 : 0);
