# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: donors and partners — families, churches, businesses and foundations, mostly in the United States, deciding whether to give, give again or pray. (Confirmed by Jesse, 2026-12-06.)

Strong second audience: church leaders, translators and trainers in the global church who come for open-licensed content, software (translationCore, BT Servant), training and the Church-Centric Bible Translation (CCBT) material.

The people who maintain the site are editors, not developers: they describe a change in plain words and an agent makes it (`CLAUDE.md`).

## Product Purpose

unfoldingword.org is the public website of unfoldingWord, a nonprofit that equips the global church to translate the Bible. It explains the work, invites people to give (Virtuous giving forms) and pray (monthly prayer calendar, prayer requests), tells stories from the field, and points church leaders and translators to content, tools and training. Success: visitors understand that the local church leads the work, and partners give, especially to where-most-needed (Equipping Partners).

## Positioning

The local church leads Bible translation for its own people, equipped with open-licensed content, tools and training (Church-Centric Bible Translation), so the work endures after unfoldingWord steps back. (Confirmed by Jesse, 2026-12-06.)

The work is presented as four portfolios: Transformation, Innovation (Tools and Technology plus Servant.Bible, the program the strategic language resources nest into), Catalyzation, and Equipping Partners (where-most-needed giving, the default ask). Source: `src/lib/portfolios.ts`, `docs/design-system/README.md`.

## Operating Context

- Static Astro site on Cloudflare Workers; content is Markdown/YAML in `src/content/`, built from typed blocks (`src/content.config.ts`, `docs/content-guide.md`).
- Every change goes through a branch, a pull request and a preview the editor has looked at; `main` is live.
- Giving runs through embedded Virtuous forms; form ids come from the editor or Virtuous, never from memory or another page.
- 16 interface languages (`src/i18n/`), with right-to-left locales; untranslated pages fall back to English.
- Old URLs from the WordPress site must keep working (`redirects/`, `npm run check:redirects`).

## Capabilities and Constraints

Binding in the repository today (source in parentheses):

- Names, photos and places in stories and prayer requests get a security review before they are written to any file; the repository is public (`CLAUDE.md`).
- Every image has alt text written from looking at the image (`CLAUDE.md`).
- A page that moves keeps its old URL working (`CLAUDE.md`).
- The look lives in `src/styles/global.css` and `src/components/`; pages carry no one-off styling (`CLAUDE.md`).
- Copy comes from the existing content files; the design-system designs are canon for look only (Jesse, 2026-11-27; `docs/design-system/README.md`).
- Stories and the footer carry: "Names, locations, and images may have been altered or obscured for security purposes." (`docs/design-system/README.md`).

Open, not yet confirmed as binding: a formal accessibility standard, a performance budget for low-bandwidth regions, and which stories belong to which portfolio.

## Brand Commitments

- Name: **unfoldingWord**, always camelCase. Official logo files only (`src/assets/brand/`, `docs/design-system/assets/`); the name is never typeset as a logo.
- Voice, "The Trusted Guide": humble, clear, faithful, relational, hopeful. Local churches are the heroes, never unfoldingWord. "Your generosity equips…", not "Your donation funds our programs". Hopeful, never an emergency.
- "Equipping Partners" is the public name for where-most-needed giving; never call giving "unrestricted".
- Islands-Asia is always hyphenated. Featured and worked examples use Benin, South Sudan or Islands-Asia; Iran is never the lead or featured example.
- The brand mark and angled color layers never sit over a person's face.
- Visual system: `docs/design-system/` (spec and reference designs), implemented in `src/styles/global.css`.

## Evidence on Hand

- Stories from the field: `src/content/stories/en/` (some are security-sensitive).
- Field and leader testimonials with photos: home page content (`src/content/pages/en/index.md`), project pages (`src/content/pages/en/wbwn/`).
- Impact figures as stated in content files (for example Benin population and people groups, Islands-Asia 34 complete Bibles for 700+ language groups, 130 language groups served).
- Accountability: ECFA, Candid Platinum Seal, MinistryWatch rating (`src/lib/site.ts`).
- Partner logos (illumiNations alliance): `src/assets/images/home/partners/`.
- People cut out from site photos for brand-mark compositions: `src/assets/images/home/cutouts/`.

Do not fabricate testimonials, quotes, statistics, impact numbers, donor counts or partner claims; use only what the content files hold.

## Product Principles

1. The church is the hero; unfoldingWord equips. Lead with church and gospel impact; tools are the means.
2. Every page can lead to giving, and the default ask is Equipping Partners (where most needed).
3. Protect people in the field before telling their story.
4. Keep what editors wrote: design changes the look, not the message.
5. Work everywhere the church is: translated, right-to-left, and on modest phones and connections.
