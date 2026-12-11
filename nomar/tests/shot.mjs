import { createRequire } from 'node:module';
const require = createRequire('/opt/node-tools/node_modules/');
const { chromium } = require('playwright');
const b = await chromium.launch();
for (const [name, w, h, full] of [['accueil-mobile', 390, 844, true], ['accueil-bureau', 1440, 900, true]]) {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
  const p = await c.newPage();
  await p.goto('http://localhost:4397/', { waitUntil: 'networkidle' });
  await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 300) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); } scrollTo(0, 0); });
  await p.screenshot({ path: `captures/${name}.png`, fullPage: full });
  if (w > 1000) { await p.click('[data-zoom="french-leopard"]'); await p.waitForTimeout(300); await p.screenshot({ path: 'captures/visionneuse.png' }); }
  await c.close();
}
await b.close();
