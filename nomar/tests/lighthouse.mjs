// Lighthouse : médiane de 3 passages, mobile et bureau. Objectifs : mobile ≥ 95, bureau ≥ 98.
import { suite, serve } from './lib.mjs';
import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';

const CHROME = '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
export async function run(routes = ['/', '/collection', `/collection/fleurs-bordeaux`, '/contact']) {
  const t = suite('Performance (Lighthouse, médiane de 3)');
  const srv = await serve(4399);
  const chrome = await chromeLauncher.launch({ chromePath: CHROME, chromeFlags: ['--headless=new', '--no-sandbox', '--disable-gpu'] });
  const report = [];
  for (const r of routes) {
    for (const [form, goal] of [['mobile', 95], ['desktop', 98]]) {
      const runs = [];
      for (let i = 0; i < 3; i++) {
        const res = await lighthouse(srv.base + r, { port: chrome.port, output: 'json', logLevel: 'error', onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'] },
          form === 'desktop' ? { extends: 'lighthouse:default', settings: { formFactor: 'desktop', screenEmulation: { mobile: false, width: 1350, height: 940, deviceScaleFactor: 1, disabled: false }, throttling: { rttMs: 40, throughputKbps: 10240, cpuSlowdownMultiplier: 1 } } } : undefined);
        const c = res.lhr.categories, a = res.lhr.audits;
        runs.push({ perf: Math.round(c.performance.score * 100), a11y: Math.round(c.accessibility.score * 100), bp: Math.round(c['best-practices'].score * 100), seo: Math.round(c.seo.score * 100), lcp: a['largest-contentful-paint'].numericValue, cls: a['cumulative-layout-shift'].numericValue, tbt: a['total-blocking-time'].numericValue });
      }
      const med = (k) => runs.map((x) => x[k]).sort((x, y) => x - y)[1];
      const row = { page: r, form, perf: med('perf'), a11y: med('a11y'), bp: med('bp'), seo: med('seo'), lcp: Math.round(med('lcp')), cls: +med('cls').toFixed(3), tbt: Math.round(med('tbt')) };
      report.push(row);
      console.log(`    ${r} ${form} : perf ${row.perf} · a11y ${row.a11y} · bonnes pratiques ${row.bp} · SEO ${row.seo} · LCP ${row.lcp} ms · CLS ${row.cls} · TBT ${row.tbt} ms`);
      t.ok(row.perf >= goal, `${r} ${form} : performance ${row.perf} < ${goal}`);
      t.ok(row.a11y === 100, `${r} ${form} : accessibilité ${row.a11y}`);
      t.ok(row.lcp < 2500, `${r} ${form} : LCP ${row.lcp} ms`);
      t.ok(row.cls < 0.1, `${r} ${form} : CLS ${row.cls}`);
    }
  }
  await chrome.kill();
  srv.close();
  t.report = report;
  return t.done();
}
if (import.meta.url === `file://${process.argv[1]}`) process.exit((await run()).fail ? 1 : 0);
