// Case-insensitive URLs, and the 404 page.
//
// The old WordPress site ignored capital letters: /Give, /DONATE and
// /Stories/Some-Slug all worked, and printed material and old emails still
// use them. Workers static assets match paths exactly, so this Worker only
// sees a request when no file and no _redirects rule matched it
// (wrangler.jsonc: not_found_handling "none"). Then:
//
//   1. If the path has capital letters, ask the assets for the lowercase path.
//      When that is a page (or a _redirects rule, or html_handling's /x → /x/)
//      answer with ONE redirect to where it ends up, keeping the query string.
//   2. Otherwise serve dist/404.html with a real 404 status, as
//      not_found_handling "404-page" did before.
//
// No loops: a lowercase path is never redirected again (step 1 only runs
// when the path has capitals), and a redirect to the same URL is refused.
// Files whose real names have capitals (/_astro/Chad.hash.webp) are served by
// the assets before the Worker runs, so they are never touched.

export interface Assets {
  fetch(request: Request): Promise<Response>;
}

/** The path in lowercase, or undefined when it has no capital letters. */
export function lowercasePath(pathname: string): string | undefined {
  let decoded: string;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return undefined; // malformed %-escapes: leave it to the 404 page
  }
  const lower = decoded.toLowerCase();
  return lower === decoded ? undefined : lower;
}

export async function caseRedirect(request: Request, assets: Assets): Promise<Response | undefined> {
  if (request.method !== 'GET' && request.method !== 'HEAD') return;
  const url = new URL(request.url);
  const lower = lowercasePath(url.pathname);
  if (!lower) return;

  const probe = new URL(url.origin);
  probe.pathname = lower; // re-encodes anything that needs it
  const res = await assets.fetch(new Request(probe.href, { method: 'HEAD', redirect: 'manual' }));

  let target: URL;
  let status = 301;
  if (res.ok) {
    target = probe;
  } else if (res.status >= 300 && res.status < 400 && res.headers.get('Location')) {
    target = new URL(res.headers.get('Location')!, probe);
    // A temporary rule (302) stays temporary; html_handling's slash redirect
    // (307) and permanent rules become one permanent redirect.
    if (res.status === 302) status = 302;
  } else {
    return;
  }
  if (target.origin === url.origin && !target.search && url.search) target.search = url.search;
  if (target.href === url.href) return;
  return new Response(null, { status, headers: { Location: target.href } });
}

/** dist/404.html with a 404 status (the body of a GET; headers only for HEAD). */
export async function notFound(request: Request, assets: Assets): Promise<Response> {
  const page = await assets.fetch(new Request(new URL('/404', request.url).href, { method: 'GET' }));
  const headers = new Headers(page.headers);
  headers.delete('ETag');
  headers.set('Cache-Control', 'public, max-age=0, must-revalidate');
  return new Response(request.method === 'HEAD' ? null : page.body, { status: 404, headers });
}
