#!/usr/bin/env node
// No old URL may 404. Reads redirects/old-urls.txt (every URL the WordPress
// site served or linked to) and checks each one against the BUILT site:
// it must be a page in dist/, or a rule in dist/_redirects that reaches a page
// in ONE hop. Run after `npm run build`.
//
// Mirrors how Workers serves requests: html_handling "auto-trailing-slash"
// turns /x into /x/ when /x/index.html exists; _redirects rules match the
// path exactly (both slash forms are generated), then splat rules.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const DIST = join(ROOT, 'dist');
const rules = readFileSync(join(DIST, '_redirects'), 'utf8').split('\n').filter((l) => l && !l.startsWith('#')).map((l) => l.split(/\s+/));
const exact = new Map(rules.filter(([f]) => !f.includes('*')).map(([f, t, s]) => [f, { to: t, status: s }]));
const splats = rules.filter(([f]) => f.includes('*')).map(([f, t, s]) => ({ re: new RegExp('^' + f.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '(.*)') + '$'), to: t, status: s }));

const isPage = (p) => {
  const clean = decodeURI(p.split('#')[0].split('?')[0]);
  if (clean.endsWith('/')) return existsSync(join(DIST, clean, 'index.html'));
  return existsSync(join(DIST, clean)) || existsSync(join(DIST, clean, 'index.html')) || existsSync(join(DIST, `${clean}.html`));
};
function resolve(path) {
  if (isPage(path)) return { ok: true, how: 'page' };
  const r = exact.get(path) ?? exact.get(decodeURI(path));
  if (r) return /^https?:/.test(r.to) ? { ok: true, how: `→ ${r.to} (external)` } : isPage(r.to) ? { ok: true, how: `→ ${r.to}` } : { ok: false, how: `→ ${r.to} which is not a page` };
  for (const s of splats) {
    const m = path.match(s.re);
    if (m) {
      const to = s.to.replace(':splat', m[1] ?? '');
      return /^https?:/.test(to) || isPage(to) ? { ok: true, how: `→ ${to} (pattern)` } : { ok: false, how: `→ ${to} (pattern) which is not a page` };
    }
  }
  return { ok: false, how: '404' };
}

const urls = readFileSync(join(ROOT, 'redirects/old-urls.txt'), 'utf8').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
const bad = [];
const ids = JSON.parse(readFileSync(join(ROOT, 'redirects/wordpress-ids.json'), 'utf8'));
for (const [id, target] of Object.entries(ids)) {
  if (!/^\d+$/.test(id) || !isPage(target)) bad.push(`/?p=${id} → ${target} is not a valid shortlink`);
}
// The old site ignored capital letters; worker/case.ts does too: a path that
// is neither a page nor a rule is retried in lowercase. /GIVE, /S/FILE.PDF…
// must work as well as the address as written.
function resolveAnyCase(path) {
  const r = resolve(path);
  if (r.ok) return r;
  const lower = decodeURI(path.split(/[?#]/)[0]).toLowerCase();
  return lower !== decodeURI(path.split(/[?#]/)[0]) ? resolve(lower) : r;
}
for (const u of urls) {
  const r = resolve(u);
  if (!r.ok) bad.push(`${u}  ${r.how}`);
  const upper = u.split(/[?#]/)[0].toUpperCase();
  if (r.ok && !resolveAnyCase(upper).ok) bad.push(`${upper}  404 (capitals: no lowercase page or rule)`);
}
// A redirect to the top of the right page still loses the intended section.
for (const line of readFileSync(join(ROOT, 'redirects/legacy.txt'), 'utf8').split('\n')) {
  const [from, to] = line.trim().split(/\s+/);
  if (from.startsWith('/') && to?.includes('#')) {
    const expected = to.slice(to.indexOf('#'));
    if (!exact.get(from)?.to.endsWith(expected)) bad.push(`${from}  missing redirect fragment ${expected}`);
  }
}
if (bad.length) {
  console.error(`check:redirects — ${bad.length} legacy URL problem(s):\n  ${bad.join('\n  ')}`);
  process.exit(1);
}
console.log(`check:redirects — all ${urls.length} legacy paths (in any capitalization) and ${Object.keys(ids).length} WordPress ID targets resolve`);
