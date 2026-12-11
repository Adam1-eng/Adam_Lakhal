import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { join, extname } from 'node:path';
import { createRequire } from 'node:module';

export const ROOT = new URL('../', import.meta.url).pathname;
export const DIST = ROOT + 'dist/';
export const require = createRequire('/opt/node-tools/node_modules/');

export function suite(name) {
  const s = { name, pass: 0, fail: 0, errors: [] };
  s.ok = (cond, msg) => { if (cond) s.pass++; else { s.fail++; s.errors.push(msg); console.log('  ✗ ' + msg); } };
  s.done = () => { console.log(`  ${s.fail ? '✗' : '✓'} ${name} : ${s.pass} réussis, ${s.fail} échec(s)`); return s; };
  console.log(`\n▶ ${name}`);
  return s;
}

/** Toutes les pages HTML construites : { '/route': html } */
export function pages() {
  const out = {};
  (function walk(d) {
    for (const f of readdirSync(d)) {
      const p = join(d, f);
      if (statSync(p).isDirectory()) walk(p);
      else if (f.endsWith('.html')) out['/' + p.slice(DIST.length).replace(/index\.html$/, '').replace(/\.html$/, '').replace(/\/$/, '')] = readFileSync(p, 'utf8');
    }
  })(DIST);
  return out;
}
export const decode = (s) => s.replace(/&#39;|&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;|&#160;/g, ' ');
export const textOf = (h) => decode(h.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<noscript[\s\S]*?<\/noscript>/g, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');
export const meta = (h, attr, name) => { const m = h.match(new RegExp(`<meta ${attr}="${name}" content="([^"]*)"`)); return m ? decode(m[1]) : null; };

const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.txt': 'text/plain', '.xml': 'application/xml', '.webmanifest': 'application/manifest+json' };
export async function serve(port = 4398) {
  const server = createServer((req, res) => {
    const p = decodeURIComponent(req.url.split('?')[0]);
    let f = join(DIST, p);
    if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
    else if (!existsSync(f) && existsSync(f + '.html')) f += '.html';
    if (!existsSync(f)) { res.writeHead(404, { 'content-type': types['.html'] }); return res.end(readFileSync(join(DIST, '404.html'))); }
    res.writeHead(200, { 'content-type': types[extname(f)] || 'application/octet-stream' });
    res.end(readFileSync(f));
  });
  await new Promise((r) => server.listen(port, r));
  return { base: `http://localhost:${port}`, close: () => server.close() };
}
