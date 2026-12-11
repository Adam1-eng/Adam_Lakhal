// Génère og.png (1200×630) et les icônes PNG à partir des vraies photos et du logo.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const require = createRequire('/opt/node-tools/node_modules/');
const { chromium } = require('playwright');
const root = new URL('../', import.meta.url).pathname;
const b64 = (f) => 'data:image/jpeg;base64,' + readFileSync(root + 'src/assets/collection/' + f).toString('base64');
const svg = readFileSync(root + 'public/favicon.svg', 'utf8');
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
await p.setContent(`<style>body{margin:0;width:1200px;height:630px;display:grid;grid-template-columns:1fr 1fr 1fr 1.25fr;background:#fbf6f1;font-family:Georgia,serif}
img{width:100%;height:630px;object-fit:cover}.t{display:flex;flex-direction:column;justify-content:center;padding:40px;background:#4d0c18;color:#fff}
.n{font-style:italic;font-size:84px;line-height:1}.s{letter-spacing:.2em;text-transform:uppercase;font:500 20px sans-serif;margin-top:14px;color:#f3c9c1}.l{font:22px sans-serif;margin-top:34px;line-height:1.4}</style>
<img src="${b64('04.jpg')}"><img src="${b64('08.jpg')}"><img src="${b64('03.jpg')}"><div class="t"><div class="n">Nomar</div><div class="s">Press-on nails</div><div class="l">Faits main à Seddouk, Béjaïa</div></div>`);
await p.evaluate(() => Promise.all([...document.images].map((i) => i.decode())));
await p.screenshot({ path: root + 'public/og.png' });
for (const size of [192, 512]) {
  await p.setViewportSize({ width: size, height: size });
  await p.setContent(`<style>body{margin:0}svg{width:${size}px;height:${size}px;display:block}</style>${svg.replace('rx="14"', 'rx="0"')}`);
  await p.screenshot({ path: root + `public/icon-${size}.png` });
}
await b.close();
console.log('images OK');
