# unfoldingword.org

The website of [unfoldingWord](https://unfoldingword.org). A static [Astro](https://astro.build) site served by Cloudflare Workers, in 16 languages, replacing the WordPress site in January 2027 (plan: `docs/plans/2026-11-24-website-migration-plan.md`).

**Editing the site?** Ask Claude Code in this repository ("add a giving page for…", "publish this story…"). `CLAUDE.md` and the skills in `.claude/skills/` walk it through each kind of change, with a preview link before anything goes live.

## Run it

Needs Node 22.23.4+.

```bash
npm install
```

```bash
npm run dev
```

Opens at http://localhost:4321/. `npm run build` writes the site to `dist/` and generates `dist/_redirects`; `npm run preview` serves `dist/` through the real Worker (A/B tests included) at http://localhost:8787/.

```bash
npm run build && npm run check && npm test
```

## How it fits together

| Part | Where |
|---|---|
| Content (pages, stories, prayer requests, people, Sweet Publishing) | `src/content/<collection>/<locale>/` — schema in `src/content.config.ts`, guide in `docs/content-guide.md` |
| Design system (colors, type, spacing) | `src/styles/global.css`; every component on `/styleguide/` |
| Blocks and templates | `src/components/blocks/`, `src/components/templates/` |
| Every URL the site builds | `src/lib/routes.ts` (one catch-all route: `src/pages/[...path].astro`) |
| Languages | `src/i18n/locales.mjs` (16, same as openbiblestories.org); interface strings `src/i18n/ui/<code>.json` |
| Redirects | `redirects/legacy.txt` + each file's `redirectFrom` → `dist/_redirects` (`scripts/postbuild.mjs`); `redirects/old-urls.txt` must all resolve. WordPress numeric shortlinks use `redirects/wordpress-ids.json` in the Worker. Addresses are case-insensitive, as on the old site: see below. |
| Site search | The header's search field (`src/components/site/HeaderSearch.astro`) with a [Pagefind](https://pagefind.app) index built after `astro build`; there is no search page (`/search/` redirects to `/`, and `?q=…` on any page opens the field with that query) |
| SEO / AI discovery | JSON-LD (`src/lib/jsonld.ts`), sitemaps, `robots.txt`, `llms.txt`, `llms-full.txt`, `/ai/*.json`, `/.well-known/ai.txt`, `/stories/rss.xml` |
| Analytics | GTM `GTM-KS32FPTM`, production host only — `docs/analytics.md` |
| A/B tests | `src/data/experiments.json` + `worker/` — `docs/ab-testing.md` |
| Images | page images in `src/assets/images/` (optimized at build); Sweet Publishing and uploads in R2 bucket `unfoldingword-media` (`src/data/media.json`, `scripts/sweet/`) |

## Capital letters in addresses

The WordPress site ignored capital letters, so `/Give`, `/DONATE` and `/Stories/Some-Slug` still appear on printed cards and in old emails. Workers serves a file or a `_redirects` rule only on an exact match, without running any code. A request that matches neither reaches the Worker (`wrangler.jsonc`: `not_found_handling: "none"`), and `worker/case.ts` handles it:

- a path with capitals is looked up in lowercase; if that is a page or a redirect, the visitor gets **one** 301 to where it ends up, with the query string kept (`/Give?utm_source=card` → `/give/?utm_source=card`);
- anything else gets `dist/404.html` with a 404 status, as before.

`scripts/postbuild.mjs` gives every redirect whose source has capitals (`/GNYearEnd`) a lowercase twin, so any capitalization of it works, and `npm run check:redirects` checks every old URL in capitals too. Files whose real names have capitals (`/_astro/…`) are served before the Worker runs and are never touched. Try it with `npm run preview`: `/Give`, `/DONATE` and `/About-Us` redirect; `/give/` is served directly.

## Deploy

Cloudflare **Workers Builds** is connected to this repository (Worker `unfoldingword-web`, unfoldingWord account):

- push to `main` → `npm run build`, then `npx wrangler deploy` → production (until cutover that is the staging address https://unfoldingword-web.unfoldingword.workers.dev, kept out of search engines by a `_headers` rule)
- any other branch → `npx wrangler preview` → a **Preview** at `https://<branch>-unfoldingword-web.unfoldingword.workers.dev`, also posted as a comment on the pull request (`noindex`; analytics off). Preview variables come from the `previews` block in `wrangler.jsonc`.
- Build cache (Settings → Builds → Build cache) keeps optimized images in `node_modules/.astro`, so only new or changed images are encoded. It is a separate switch for **Production** and for **Previews Base**; both should be on. Without the cache, a Cloudflare build re-encodes every image (about 1,400 files, a few minutes). Cloudflare stops any build that runs past its time limit, so keep `src/components/ui/Picture.astro` to one output format (WebP): with AVIF and a JPEG fallback as well, an uncached build took 25 minutes and timed out.
- Virtuous giving forms only render on domains registered in Virtuous (Page & Form Settings). Register `unfoldingword-web.unfoldingword.workers.dev` and the preview pattern if editors should see working forms on previews.

GitHub Actions (`.github/workflows/ci.yml`) runs the build, unit tests and all checks on every push and pull request.

Launch steps (DNS, domains, Search Console): `docs/cutover.md`.

## Checking search and AI readiness

```bash
npm run geo -- --url https://unfoldingword.org
```

The audit uses `uvx` from uv. The goal is 90+. Run it against production: previews send `X-Robots-Tag: noindex`, which costs points production does not lose.

## Repository is public

The site is public, so the code is too. Two consequences, enforced by the skills: content about people in security-sensitive places is reviewed **before** it is committed (git history is permanent), and secrets live only in Cloudflare and GitHub secret stores, never in files.
