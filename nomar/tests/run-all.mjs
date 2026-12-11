/**
 * Tous les tests de Nomar Press-on Nails.
 *   npm test                → build + SEO + sécurité + navigateur
 *   npm test -- --lighthouse → + Lighthouse (plus long)
 */
import { execSync } from 'node:child_process';
const results = [];
if (!process.argv.includes('--no-build')) {
  console.log('▶ Build');
  const out = execSync('npx astro build 2>&1', { encoding: 'utf8' });
  const warns = out.split('\n').filter((l) => /\[WARN\]|warning|error/i.test(l));
  console.log(warns.length ? '  ✗ avertissements :\n' + warns.join('\n') : '  ✓ build sans erreur ni avertissement');
  results.push({ name: 'Build', pass: warns.length ? 0 : 1, fail: warns.length ? 1 : 0 });
}
results.push((await import('./seo.mjs')).run());
results.push((await import('./security.mjs')).run());
results.push(await (await import('./browser.mjs')).run());
if (process.argv.includes('--lighthouse')) results.push(await (await import('./lighthouse.mjs')).run());
const fail = results.reduce((n, r) => n + r.fail, 0), pass = results.reduce((n, r) => n + r.pass, 0);
console.log('\n' + results.map((r) => `${r.fail ? '✗' : '✓'} ${r.name} : ${r.pass} / ${r.pass + r.fail}`).join('\n'));
console.log(fail ? `\n✗ ${fail} échec(s) sur ${pass + fail}` : `\n✓ ${pass} vérifications réussies, 0 échec`);
process.exit(fail ? 1 : 0);
