// Captures bureau + mobile des pages principales (dossier captures/).
import { mkdirSync } from 'node:fs';
import { serve, require, ROOT } from './lib.mjs';
const { chromium } = require('playwright');
mkdirSync(ROOT + 'captures', { recursive: true });
const srv = await serve(4395);
const b = await chromium.launch();
const shots = [['accueil', '/'], ['collection', '/collection'], ['fiche', '/collection/fleurs-bordeaux'], ['commander', '/contact?modele=fleurs-bordeaux'], ['faq', '/faq']];
for (const [dev, w, h] of [['mobile', 390, 844], ['bureau', 1440, 900]]) {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
  const p = await c.newPage();
  for (const [name, url] of shots) {
    await p.goto(srv.base + url, { waitUntil: 'networkidle' });
    await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); } scrollTo(0, 0); });
    await p.waitForTimeout(200);
    await p.screenshot({ path: `${ROOT}captures/${name}-${dev}.png`, fullPage: name !== 'accueil' || dev === 'bureau' ? true : false });
  }
  await c.close();
}
await b.close(); srv.close(); console.log('captures OK');
