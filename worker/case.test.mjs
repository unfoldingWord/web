import assert from 'node:assert/strict';
import { test } from 'node:test';
import { caseRedirect, lowercasePath, notFound } from './case.ts';

const ORIGIN = 'https://example.org';

// A stand-in for the ASSETS binding: pages, _redirects rules and html_handling's
// /x → /x/ slash redirect, all case-sensitive like the real thing.
const PAGES = new Set(['/give/', '/about/', '/stories/some-slug/', '/404']);
const RULES = new Map([
  ['/donate', '/give/'],
  ['/donate/', '/give/'],
  ['/gnyearend', '/give/?segment=GN'],
  ['/media/file.pdf', 'https://media.example.org/file.pdf'],
]);
const TEMP = new Map([['/wp-content/uploads/a.pdf', 'https://media.example.org/uploads/a.pdf']]);
const seen = [];
const assets = {
  async fetch(request) {
    const { pathname } = new URL(request.url);
    seen.push(pathname);
    if (PAGES.has(pathname)) return new Response(pathname === '/404' ? 'not found page' : 'page', { status: 200, headers: { 'Content-Type': 'text/html', ETag: '"x"' } });
    if (RULES.has(pathname)) return new Response(null, { status: 301, headers: { Location: RULES.get(pathname) } });
    if (TEMP.has(pathname)) return new Response(null, { status: 302, headers: { Location: TEMP.get(pathname) } });
    if (PAGES.has(`${pathname}/`)) return new Response(null, { status: 307, headers: { Location: `${pathname}/` } });
    return new Response(null, { status: 404 });
  },
};
const get = (path, method = 'GET') => caseRedirect(new Request(ORIGIN + path, { method }), assets);

test('capitals go to the lowercase page in one hop, keeping the query string', async () => {
  for (const [from, to] of [
    ['/Give', '/give/'],
    ['/GIVE/', '/give/'],
    ['/About/?utm_source=card', '/about/?utm_source=card'],
    ['/Stories/Some-Slug/', '/stories/some-slug/'],
    ['/DONATE', '/give/'],
    ['/Donate/?utm_source=email', '/give/?utm_source=email'],
    ['/GNYearEnd', '/give/?segment=GN'], // a rule's own query wins
    ['/Media/File.PDF', 'https://media.example.org/file.pdf'],
  ]) {
    const res = await get(from);
    assert.equal(res?.status, 301, from);
    assert.equal(res.headers.get('Location'), new URL(to, ORIGIN).href, from);
  }
});

test('a temporary rule stays temporary; HEAD works too', async () => {
  const res = await get('/WP-Content/Uploads/A.pdf', 'HEAD');
  assert.equal(res.status, 302);
  assert.equal(res.headers.get('Location'), 'https://media.example.org/uploads/a.pdf');
});

test('lowercase paths, unknown paths and other methods are left alone (no loops)', async () => {
  seen.length = 0;
  for (const path of ['/give/', '/give', '/nothing-here/', '/%E2%80%99/']) assert.equal(await get(path), undefined, path);
  assert.deepEqual(seen, [], 'a path without capitals is never probed');
  assert.equal(await get('/Nothing-Here/'), undefined);
  assert.equal(await caseRedirect(new Request(`${ORIGIN}/Give`, { method: 'POST' }), assets), undefined);
});

test('lowercasePath decodes before comparing and ignores malformed escapes', () => {
  assert.equal(lowercasePath('/Give'), '/give');
  assert.equal(lowercasePath('/give'), undefined);
  assert.equal(lowercasePath('/caf%C3%A9'), undefined); // uppercase hex is not a capital letter
  assert.equal(lowercasePath('/CAF%C3%89'), '/café');
  assert.equal(lowercasePath('/%E0%A4%A'), undefined);
});

test('the 404 page keeps its HTML and gets a 404 status', async () => {
  const res = await notFound(new Request(`${ORIGIN}/nothing`), assets);
  assert.equal(res.status, 404);
  assert.equal(await res.text(), 'not found page');
  assert.equal(res.headers.get('Content-Type'), 'text/html');
  assert.equal(res.headers.get('ETag'), null);
  const head = await notFound(new Request(`${ORIGIN}/nothing`, { method: 'HEAD' }), assets);
  assert.equal(head.status, 404);
});
