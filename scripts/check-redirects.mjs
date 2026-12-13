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
import { localeCodes, defaultLocale } from '../src/i18n/locales.mjs';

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
// Retired pages were built in every language (/es/careers/…): each language's
// address must reach that language's page (or the English one when it was
// not built), keeping the English rule's #section, in one hop.
const retired = readFileSync(join(ROOT, 'redirects/retired-pages.txt'), 'utf8').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
let retiredChecked = 0;
for (const page of retired) {
  const en = exact.get(page);
  if (!en) { bad.push(`${page}  retired page without an English rule`); continue; }
  const enPath = en.to.split(/[?#]/, 1)[0];
  const rest = en.to.slice(enPath.length);
  for (const loc of localeCodes) {
    if (loc === defaultLocale) continue;
    const local = `/${loc}${enPath}`;
    const want = enPath.startsWith('/') && isPage(local) ? local + rest : en.to;
    for (const from of [`/${loc}${page}`, `/${loc}${page.slice(0, -1)}`]) {
      retiredChecked++;
      const r = resolve(from);
      const got = exact.get(from)?.to;
      if (!r.ok) bad.push(`${from}  ${r.how}`);
      else if (got !== want) bad.push(`${from}  → ${got ?? r.how}, expected → ${want}`);
      const upper = from.toUpperCase();
      if (!resolveAnyCase(upper).ok) bad.push(`${upper}  404 (capitals: no lowercase page or rule)`);
    }
  }
}
// Spot checks, written out by hand so a mistake in the generator shows.
const expected = [
  ['/es/vision-mission/', '/es/about/#vision'],
  ['/nl/our-core-values', '/nl/about/#values'],
  ['/fr/careers/', '/fr/our-team/#careers'],
  ['/de/give/staff/', null], // de is not a site language: no rule
  ['/ru/give/staff/', '/ru/our-team/#give-band-title'],
  ['/pt/open-bible-stories/', '/pt/obs/'],
];
for (const [from, to] of expected) {
  const got = exact.get(from)?.to ?? null;
  if (got !== to) bad.push(`${from}  → ${got ?? 'no rule'}, expected → ${to ?? 'no rule'}`);
}
if (bad.length) {
  console.error(`check:redirects — ${bad.length} legacy URL problem(s):\n  ${bad.join('\n  ')}`);
  process.exit(1);
}
console.log(`check:redirects — all ${urls.length} legacy paths (in any capitalization), ${retiredChecked} other-language addresses of ${retired.length} retired pages and ${Object.keys(ids).length} WordPress ID targets resolve`);
