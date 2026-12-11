// Contrôles de sécurité (≈ 120).
import { readFileSync, existsSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { suite, pages, ROOT } from './lib.mjs';
import { identity } from '../src/config/site.ts';

export function run() {
  const t = suite('Sécurité');
  const html = pages();
  // En-têtes HTTP (vercel.json)
  const vj = JSON.parse(readFileSync(ROOT + 'vercel.json', 'utf8'));
  const all = Object.fromEntries((vj.headers.find((h) => h.source === '/(.*)')?.headers || []).map((h) => [h.key, h.value]));
  t.ok(/max-age=\d{8,}/.test(all['Strict-Transport-Security'] || ''), 'HSTS longue durée');
  t.ok(/includeSubDomains/.test(all['Strict-Transport-Security'] || ''), 'HSTS includeSubDomains');
  t.ok(all['X-Content-Type-Options'] === 'nosniff', 'X-Content-Type-Options');
  t.ok(all['X-Frame-Options'] === 'DENY', 'X-Frame-Options');
  t.ok(/strict-origin/.test(all['Referrer-Policy'] || ''), 'Referrer-Policy');
  for (const f of ['camera=()', 'microphone=()', 'geolocation=()', 'payment=()']) t.ok((all['Permissions-Policy'] || '').includes(f), `Permissions-Policy ${f}`);
  t.ok(/frame-ancestors 'none'/.test(all['Content-Security-Policy'] || ''), 'CSP frame-ancestors');
  t.ok(/object-src 'none'/.test(all['Content-Security-Policy'] || ''), 'CSP object-src (en-tête)');
  t.ok(all['Cross-Origin-Opener-Policy'] === 'same-origin', 'COOP');
  // Par page
  for (const [r, h] of Object.entries(html)) {
    if (r === '/offline') { t.ok(!/<script/.test(h), 'offline.html sans script'); continue; }
    const csp = (h.match(/<meta http-equiv="content-security-policy" content="([^"]+)"/) || [])[1] || '';
    t.ok(csp, `${r} : CSP absente`);
    t.ok(!/unsafe-inline|unsafe-eval|\*/.test(csp.replace(/\*\.?/g, (m) => m)), `${r} : CSP avec unsafe-inline/unsafe-eval/joker`);
    t.ok(/default-src 'self'/.test(csp) && /object-src 'none'/.test(csp) && /base-uri 'self'/.test(csp), `${r} : CSP de base incomplète`);
    const firstExec = h.search(/<script(?![^>]*application\/ld\+json)/);
    t.ok(firstExec === -1 || h.indexOf('content-security-policy') < firstExec, `${r} : CSP doit précéder les scripts`);
    for (const [, body] of h.matchAll(/<script(?![^>]*type="application\/ld\+json")(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g)) {
      const hash = createHash('sha256').update(body).digest('base64');
      t.ok(csp.includes(`'sha256-${hash}'`), `${r} : script en ligne non autorisé par la CSP`);
    }
    t.ok(!/\son[a-z]+="/i.test(h), `${r} : gestionnaire d’événement en ligne (onclick…)`);
    t.ok(!/\sstyle="/.test(h), `${r} : attribut style en ligne`);
    t.ok(!/<iframe/i.test(h), `${r} : iframe chargée sans clic`);
    t.ok(!/(src|href)="http:\/\//.test(h), `${r} : ressource en http (non sécurisé)`);
    t.ok(!/javascript:/i.test(h), `${r} : lien javascript:`);
    for (const a of h.match(/<a [^>]*target="_blank"[^>]*>/g) || []) t.ok(/rel="noopener/.test(a), `${r} : target=_blank sans noopener`);
    for (const f of h.match(/<(input|textarea)[^>]*>/g) || []) if (!/readonly/.test(f)) t.ok(/maxlength="\d+"/.test(f), `${r} : champ sans longueur maximale`);
    t.ok(!/<form[^>]*action="https?:/.test(h), `${r} : formulaire envoyé vers un tiers`);
  }
  // Sources : aucune injection HTML, eval, secret
  const files = execSync('git ls-files -co --exclude-standard', { cwd: ROOT }).toString().trim().split('\n').filter((f) => !/\.(png|jpg|webp|woff2?)$/.test(f) && !f.startsWith('captures/') && f !== 'package-lock.json' && !f.startsWith('tests/'));
  t.ok(files.length > 10, 'Liste des fichiers du projet');
  for (const f of files) {
    const src = readFileSync(ROOT + f, 'utf8');
    t.ok(!/(sk_live|sk_test|AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{20,}|xox[bp]-|-----BEGIN [A-Z ]*PRIVATE KEY|vercel_[A-Za-z0-9]{20,}|postgres(ql)?:\/\/[^\s'"]+:[^\s'"]+@)/.test(src), `${f} : secret probable`);
    if (/\.(astro|ts|js|mjs)$/.test(f)) t.ok(!/\beval\(|new Function\(|\.innerHTML\s*=|document\.write\(/.test(src), `${f} : eval / innerHTML / document.write`);
  }
  const gi = readFileSync(ROOT + '.gitignore', 'utf8');
  t.ok(/node_modules/.test(gi) && /dist/.test(gi), '.gitignore : node_modules et dist');
  t.ok(/\.env/.test(gi), '.gitignore : fichiers .env');
  t.ok(!existsSync(ROOT + '.env') || /\.env/.test(gi), 'Aucun .env suivi');
  const hist = execSync('git log --all -p -- . 2>/dev/null | grep -E "^\\+" | grep -E "(sk_live|ghp_[A-Za-z0-9]{20,}|PRIVATE KEY|AKIA[0-9A-Z]{16})" | head -1 || true', { cwd: ROOT }).toString().trim();
  t.ok(!hist, 'Historique Git sans secret');
  let audit = { metadata: { vulnerabilities: {} } };
  try { audit = JSON.parse(execSync('npm audit --omit=dev --json', { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString()); }
  catch (e) { try { audit = JSON.parse(e.stdout.toString()); } catch { audit = null; } }
  t.ok(audit, 'npm audit exécuté');
  if (audit) t.ok(!(audit.metadata.vulnerabilities.high || audit.metadata.vulnerabilities.critical), `Dépendances de production : ${JSON.stringify(audit.metadata.vulnerabilities)}`);
  // Service worker : réseau d'abord, ne met en cache que la page hors ligne
  const sw = readFileSync(ROOT + 'public/sw.js', 'utf8');
  t.ok(/fetch\(e\.request\)\.catch/.test(sw), 'Service worker : réseau d’abord');
  t.ok((sw.match(/\.add\(/g) || []).length === 1 && !/\.put\(/.test(sw), 'Service worker : seule la page hors ligne est mise en cache');
  t.ok(/mode !== 'navigate'/.test(sw), 'Service worker : ignore tout sauf la navigation');
  // Liens externes autorisés uniquement
  const allowed = [identity.instagram.url, identity.instagram.dmUrl, 'https://vercel.com'];
  for (const [r, h] of Object.entries(html)) for (const [, href] of h.matchAll(/href="(https?:[^"]+)"/g)) t.ok(allowed.includes(href) || href.startsWith('https://www.google.com/maps/'), `${r} : lien externe non prévu ${href}`);
  return t.done();
}
if (import.meta.url === `file://${process.argv[1]}`) process.exit(run().fail ? 1 : 0);
