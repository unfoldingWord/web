// Content model for unfoldingword.org.
//
// Every page, story, prayer request, person and Sweet Publishing book is a
// file under src/content/{collection}/{locale}/. English (en/) is the
// source; a file with the same name under another locale folder is its
// translation. The schemas below are what makes a broken entry fail the
// build with a readable message instead of publishing a broken page.
//
// Images are referenced by path under src/assets/images/, e.g.
//   image: stories/the-angry-imam.jpg
// (resolved by src/lib/images.ts; a missing file fails the build). Every
// image needs alt text — `imageAlt` / `alt` is required wherever an image is.
//
// Pages are built from `sections`: an ordered list of blocks, each one of the
// types below. Each block type is one component in
// src/components/blocks/. To add a block type: add its schema here, its
// component there, and its case in BlockRenderer.astro; document it in
// docs/content-guide.md.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { PORTFOLIO_KEYS } from './lib/portfolios';

// Entry ids are the file path without extension, e.g. 'en/give/monthly' —
// src/lib/routes.ts turns that into the URL /give/monthly/.
const idFromPath = ({ entry }: { entry: string }) => entry.replace(/\.(mdx?|ya?ml|json)$/, '');

// ---------- shared pieces ----------
const imagePath = z
  .string()
  .regex(/^[a-z0-9][a-z0-9/_\-.]*\.(jpe?g|png|webp|avif|gif|svg)$/i, 'Image paths are relative to src/assets/images/, e.g. "stories/my-photo.jpg"');

function hasImageAlt(data: { image?: string; imageAlt?: string }) {
  return !data.image || Boolean(data.imageAlt?.trim());
}
const missingAlt = { message: 'An image needs descriptive imageAlt text', path: ['imageAlt'] };

const href = z.string().min(1);

const action = z.object({
  label: z.string(),
  href,
  style: z.enum(['primary', 'secondary', 'give']).default('primary'),
  // A Give button for one campaign: the Virtuous form id (the `data-rd`
  // value from the editor or Virtuous, never from memory). The button stays
  // ours (rounded, with its own label) and opens that form in Virtuous's
  // modal once it loads (VirtuousDonate.astro); `href` is the link until
  // then and wherever it cannot load (previews, no script).
  formId: z.string().regex(/^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/, 'A Virtuous form id is the data-rd value from the embed code, like 16dec80a-ad5e-470e-ae62-4ed13821ccca').optional(),
});

// One of the four portfolios (src/lib/portfolios.ts): sets the portfolio
// color on heroes, number bands and labels.
const portfolioKey = z.enum(PORTFOLIO_KEYS);

const translationStatus = z.enum(['source', 'draft', 'reviewed']).default('source');

// Old URLs that should 301 to this entry (written to dist/_redirects).
const redirectFrom = z.array(z.string().regex(/^\//, 'Old URLs start with "/"')).default([]);

// ---------- blocks ----------
const hero = z.object({
  type: z.literal('hero'),
  eyebrow: z.string().optional(),
  title: z.string(),
  lead: z.string().optional(),
  image: imagePath.optional(),
  imageAlt: z.string().optional(),
  // banner — production's page-title band: photo under a 50% Ocean overlay,
  //   centered 32px title (the default opener for standard pages)
  // project — photo band with a text column (wbwn country pages)
  // heading — no band: a centered 40px title and line (donation confirmation)
  // feature — the old post layout (forms): a black band with a 42px title and
  //   the photo in a 920px column, then `lead` as Markdown text between
  //   100px spacers
  variant: z.enum(['photo', 'ocean', 'light', 'split', 'banner', 'project', 'heading', 'feature', 'home', 'portfolio', 'still']).default('ocean'),
  //   still — a quiet, wide photograph (no face) fading into Deep Ocean,
  //     the words on its calm side (pray).
  // Design system (docs/design-system/):
  //   home — the photograph at full size on a Deep Ocean ground, the words
  //     on its calm side (the person stands on the right of the photo). In
  //     the title, *italic* is Kindle.
  //   portfolio — the page's portfolio color as the hero panel, photo beside.
  //   photo / project / ocean — Deep Ocean grain panel with the photo beside.
  //   split / light — Mist panel, text beside a rounded photo.
  //   banner — Mist title band (photo beside when there is one).
  // Angled color layers over the photo (brand book). Only on photos where no
  // face sits under the color: check the photo first.
  angles: z.boolean().optional(),
  // A person's words on a white card over the photo (product, give).
  quote: z.object({ text: z.string(), name: z.string().optional(), place: z.string().optional() }).optional(),
  // split: `whole` shows the whole image at its own shape instead of
  // cropping it to the frame (a wide product screenshot: bt-servant). On
  // phones it shows a tall crop of the image's right end (the phone chat).
  imageFit: z.enum(['cover', 'whole']).optional(),
  // split: the program's own logo above the title (translationCore, BT Servant).
  logo: imagePath.optional(),
  logoAlt: z.string().optional(),
  // Small outline chips under the lead ("Open-source", "Works offline").
  chips: z.array(z.string()).optional(),
  actions: z.array(action).default([]),
  // banner: uppercase title (production does this on most pages, not ccbt/*)
  uppercase: z.boolean().optional(),
  // banner: more title lines in the same style (about, overview)
  lines: z.array(z.string()).optional(),
  // banner: a short Kindle rule between the title lines
  divider: z.boolean().optional(),
  // banner: a smaller line under the title
  subtitle: z.string().optional(),
  // project: which half of the band holds the text
  contentPosition: z.enum(['start', 'end']).optional(),
  // banner: which part of the photo the band shows (default: the middle)
  imagePosition: z.enum(['top', 'center', 'bottom']).optional(),
  // project: a Virtuous "button" form id (from the editor or Virtuous). The
  // first Give button in `actions` stays ours (rounded, its own label) and
  // opens that form in Virtuous's modal once it loads (VirtuousDonate.astro);
  // until then it is a link to its href.
  donateFormId: z.string().optional(),
  // project: the program's official logo (e.g. logos/wbwn-horizontal.png)
  // on a white plate above the place name, linking to the program
  // (`logoHref`). Never type the program's name as a logo. (`logo` and
  // `logoAlt` are declared above, with the split hero's.)
  logoHref: href.optional(),
}).refine(hasImageAlt, missingAlt).refine((h) => !h.logo || Boolean(h.logoAlt?.trim()), { message: 'A logo needs logoAlt text (what the logo reads)', path: ['logoAlt'] });

const prose = z.object({
  type: z.literal('prose'),
  eyebrow: z.string().optional(),
  title: z.string().optional(),
  body: z.string(),
  // narrow — production's 800px text column (vision and mission)
  width: z.enum(['prose', 'wide', 'narrow']).default('prose'),
  background: z.enum(['white', 'mist', 'ocean']).default('white'),
  serif: z.boolean().default(false),
  // title — only the title (and divider) centered, the text start-aligned
  //   (vision and mission "Our Mission")
  align: z.enum(['start', 'center', 'title']).optional(),
  // A centered 19.2px light line under the title, 20px above the next
  // section's heading (vision and mission "THE CHURCH IN EVERY PEOPLE GROUP")
  lead: z.string().optional(),
  // A short Kindle rule under the title (about "Our Strategy")
  divider: z.boolean().optional(),
  // Buttons centered under the text (production's "Donate Now")
  actions: z.array(action).optional(),
  // A white icon above the title (wbwn "Prayers" box), from ui/Icon.astro
  icon: z.string().optional(),
  // inset — production's 10px column padding around heading and text
  // (tools-technology, global-regional-forums)
  inset: z.boolean().optional(),
  // large — 19.36/29.04 text (global-regional-forums)
  textSize: z.enum(['normal', 'large']).optional(),
  // Production's Inspire accents (careers): **bold** text shows in Inspire,
  // and a `####` line is a 20px bold Inspire statement
  accent: z.boolean().optional(),
  // Lists indented 20px with no space under them (statement of faith)
  compactLists: z.boolean().optional(),
});

const cards = z.object({
  type: z.literal('cards'),
  // An anchor for in-page links (#tools)
  id: z.string().optional(),
  eyebrow: z.string().optional(),
  title: z.string().optional(),
  intro: z.string().optional(),
  columns: z.union([z.literal(2), z.literal(3), z.literal(4), z.literal(5)]).default(3),
  // kindle — the Kindle 25% tint band (wbwn region cards)
  background: z.enum(['white', 'mist', 'ocean', 'kindle']).default('white'),
  // plain — production's columns: no card, Inspire title, a Learn More button
  // centered — plain and centered (for-translators)
  // outlined — 1px Kindle border, centered title, outline + filled buttons (wbwn)
  // plain-centered — people cards: photo, 32px/400 Tech name, text and a
  //   button, centered, every row as tall as the tallest (give/staff)
  // legacy — production's old block-editor columns with dark pill buttons:
  //   with images, three centered tiles in a 1200px row (for-translators);
  //   without, start-aligned columns (open-bible-stories)
  // Design system: tiles — dark project tiles (photo, label, name, line)
  // with region filters built from item labels; voices — testimonial wall
  // (photo, quote, name); leaders — quotes with round photos on Deep Ocean.
  variant: z.enum(['card', 'plain', 'centered', 'outlined', 'plain-centered', 'legacy', 'tiles', 'voices', 'leaders']).optional(),
  // tiles: show filter buttons built from the items' labels
  filter: z.boolean().optional(),
  // heading — only the section heading centered (for-translators/content principles)
  align: z.enum(['start', 'center', 'heading']).optional(),
  items: z.array(
    z.object({
      title: z.string(),
      body: z.string().optional(),
      image: imagePath.optional(),
      imageAlt: z.string().optional(),
      icon: z.string().optional(),
      href: href.optional(),
      linkLabel: z.string().optional(),
      // tiles: the small label (a region); voices/leaders: the person's place or role
      label: z.string().optional(),
      // Kindle "Impact:" line (tools-technology)
      impact: z.string().optional(),
      // outlined: a second, filled button
      donateHref: href.optional(),
      donateLabel: z.string().optional(),
      // a small logo beside the title (tools-technology)
      logo: imagePath.optional(),
      logoAlt: z.string().optional(),
    }).refine(hasImageAlt, missingAlt).refine((i) => !i.logo || Boolean(i.logoAlt?.trim()), { message: 'A logo needs logoAlt text', path: ['logoAlt'] }),
  ),
  // wide — production's 20px column padding with no gap between columns; the
  // text keeps its last paragraph's margin (catalyzation, for-translators/content)
  padding: z.enum(['normal', 'wide']).optional(),
  // A 600px video centered under the columns, in the same band (catalyzation)
  video: z.object({ provider: z.enum(['youtube', 'vimeo']), id: z.string().regex(/^[\w-]+$/, 'Just the video id, e.g. 1232161297 — put an unlisted Vimeo video\'s h= value in `hash`'), hash: z.string().optional(), title: z.string(), poster: imagePath.optional() }).optional(),
});

const split = z.object({
  type: z.literal('split'),
  id: z.string().optional(),
  eyebrow: z.string().optional(),
  title: z.string().optional(),
  body: z.string(),
  image: imagePath.optional(),
  imageAlt: z.string().optional(),
  video: z.object({ provider: z.enum(['youtube', 'vimeo']), id: z.string().regex(/^[\w-]+$/, 'Just the video id, e.g. 1232161297 — put an unlisted Vimeo video\'s h= value in `hash`'), hash: z.string().optional(), title: z.string(), poster: imagePath.optional() }).optional(),
  imagePosition: z.enum(['start', 'end']).default('end'),
  background: z.enum(['white', 'mist', 'ocean']).default('white'),
  actions: z.array(action).default([]),
  // Kindle "Impact:" line under the text (overview programs)
  impact: z.string().optional(),
  uppercase: z.boolean().optional(),
  // The buttons centered under the image instead of under the text (bt-servant)
  actionsBelowMedia: z.boolean().optional(),
  // callout — production's old block-editor rows: image 55% and text 45% in
  //   a 1200px box with 48px padding, 42px light Tech title, 16px text
  //   (open-bible-stories)
  variant: z.enum(['default', 'callout']).optional(),
  // A program's official logo as the heading (the h2 is the logo, its alt
  // the heading text): Transformation's Whole Bible | Whole Nation.
  logo: imagePath.optional(),
  logoAlt: z.string().optional(),
}).refine(hasImageAlt, missingAlt).refine((s) => !s.logo || Boolean(s.logoAlt?.trim()), { message: 'A logo needs logoAlt text (what the logo reads)', path: ['logoAlt'] });

const stats = z.object({
  type: z.literal('stats'),
  eyebrow: z.string().optional(),
  title: z.string().optional(),
  background: z.enum(['white', 'mist', 'ocean']).default('ocean'),
  // bars — label above a full-width colored bar holding the number (wbwn)
  variant: z.enum(['grid', 'bars']).optional(),
  items: z.array(z.object({ value: z.string(), label: z.string(), color: z.enum(['ocean', 'kindle']).optional() })),
});

const quote = z.object({
  type: z.literal('quote'),
  quote: z.string(),
  attribution: z.string().optional(),
  role: z.string().optional(),
  image: imagePath.optional(),
  imageAlt: z.string().optional(),
}).refine(hasImageAlt, missingAlt);

const cta = z.object({
  type: z.literal('cta'),
  id: z.string().optional(),
  title: z.string(),
  body: z.string().optional(),
  // split — Ocean band, heading and button beside a photo (about)
  // legacy — production's old block-editor page hero: a full-width band with
  //   a 920px column of a 42px white title, an optional subtitle and the
  //   photo (for-translators, open-bible-stories); no buttons
  variant: z.enum(['ocean', 'kindle', 'mist', 'split', 'legacy']).default('ocean'),
  actions: z.array(action).default([]),
  image: imagePath.optional(),
  imageAlt: z.string().optional(),
  // legacy: the band's color
  background: z.enum(['ocean', 'black']).optional(),
  // kindle/mist: no top padding, so the panel sits under a white section
  // before it without the two sections' padding stacking
  flushTop: z.boolean().optional(),
}).refine(hasImageAlt, missingAlt).refine((c) => c.variant === 'legacy' || c.actions.length > 0, { message: 'A call to action needs at least one button in actions', path: ['actions'] });

const video = z.object({
  type: z.literal('video'),
  title: z.string(),
  provider: z.enum(['youtube', 'vimeo']),
  id: z.string().regex(/^[\w-]+$/, 'Just the video id, e.g. dQw4w9WgXcQ or 1232161297'),
  // Unlisted Vimeo videos only play with their privacy hash: the h= value in
  // the share link (https://vimeo.com/1232161297/b9a8b8aab2 → b9a8b8aab2).
  hash: z.string().optional(),
  caption: z.string().optional(),
  // A text transcript is what search and AI engines index; add one.
  transcript: z.string().optional(),
  // A photo shown behind the play button (Vimeo has no public still).
  // Decorative: the video title names it for screen readers.
  poster: imagePath.optional(),
  background: z.enum(['white', 'tint', 'ocean']).default('white'),
  // The heading shown above the video, when it should differ from `title`
  // (which names the video for screen readers and search).
  heading: z.string().optional(),
  // landing — production's give/* video band: an Inspire 6% band, an 800px
  // video and no visible heading (it stays for screen readers)
  variant: z.enum(['landing']).optional(),
});

const giving = z.object({
  type: z.literal('giving'),
  eyebrow: z.string().optional(),
  title: z.string().optional(),
  body: z.string().optional(),
  // The Virtuous form: the `data-rd` value from the embed snippet Virtuous
  // gives you (<script src=".../embed.js" data-rd="16dec80a-…">). The
  // organization id (41649) is fixed in src/lib/site.ts. See
  // docs/content-guide.md. `placeholder` draws a sample form (marked as
  // one) until Virtuous has the form; its Give now opens the general form.
  formId: z.union([
    z.literal('placeholder'),
    z.string().regex(/^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/, 'A Virtuous form id is the data-rd value from the embed code, like 16dec80a-ad5e-470e-ae62-4ed13821ccca (or placeholder for a sample form)'),
  ]),
  image: imagePath.optional(),
  imageAlt: z.string().optional(),
  // landing — the give/* landing pages: the title is the page's h1, and the
  // page gets the reduced landing header and footer (template: giving).
  variant: z.enum(['section', 'landing']).optional(),
  // compact — the 16px system-font paragraph some landing pages use.
  textStyle: z.enum(['default', 'compact']).optional(),
  // A line beside the form naming where the gift goes by default.
  designation: z.string().optional(),
  // landing: a line under the logo in the landing header ("Thank you! …"),
  // and a partner logo beside ours (GivingTuesday).
  tagline: z.string().optional(),
  partnerLogo: imagePath.optional(),
  partnerLogoAlt: z.string().optional(),
  // landing: the Ocean "Contact Us With Questions" band under the form.
  contact: z.object({ title: z.string(), body: z.string() }).optional(),
  // The program the gift goes to, as its official logo above the title
  // (Whole Bible | Whole Nation giving pages).
  logo: imagePath.optional(),
  logoAlt: z.string().optional(),
}).refine(hasImageAlt, missingAlt).refine((g) => !g.logo || Boolean(g.logoAlt?.trim()), { message: 'A logo needs logoAlt text (what the logo reads)', path: ['logoAlt'] }).refine((g) => !g.partnerLogo || Boolean(g.partnerLogoAlt?.trim()), { message: 'A partner logo needs partnerLogoAlt text', path: ['partnerLogoAlt'] });

const faq = z.object({
  type: z.literal('faq'),
  title: z.string().optional(),
  intro: z.string().optional(),
  items: z.array(z.object({ q: z.string(), a: z.string() })),
  // Markdown after the questions, in the same section (ccbt/faq "Related pages").
  body: z.string().optional(),
  // Production opens the first question on load.
  openFirst: z.boolean().optional(),
});

const peopleBlock = z.object({
  type: z.literal('people'),
  title: z.string().optional(),
  intro: z.string().optional(),
  group: z.string(),
  // board: two columns of photo-beside-text cards with a "Read More" bio
  // dialog (leadership); team: four columns of photo, name and role (our-team).
  layout: z.enum(['grid', 'list', 'board', 'team', 'leaders', 'mosaic']).default('grid'),
  // leaders: the person with this file name (e.g. david-reeves) opens the
  // section in a larger Deep Ocean panel; everyone else follows as rows.
  featured: z.string().optional(),
  // mosaic: short statements (Markdown) set as tiles among the portraits,
  // spread evenly through the wall, in order; `closing` fills the last row.
  notes: z.array(z.string()).optional(),
  closing: z.string().optional(),
  // mosaic: buttons that light up everyone whose role contains one of
  // `match` as whole words (case-ignored: "office manager" lights up an
  // Office Manager, never a Chief Strategy Officer), in place, so the rest of
  // the wall stays in view.
  highlights: z.array(z.object({ label: z.string(), match: z.array(z.string()).min(1) })).optional(),
});

// A group photo with the people in it named in order, from left to right
// (leadership "Equipping Team"). `person` (a file name in src/content/people)
// adds that person's portrait beside the name, and their name and role from
// that file when `name` or `role` is left out, so the title lives in one place.
const groupPhoto = z.object({
  type: z.literal('groupPhoto'),
  title: z.string().optional(),
  intro: z.string().optional(),
  image: imagePath,
  imageAlt: z.string().trim().min(1),
  members: z
    .array(
      z
        .object({ name: z.string().optional(), role: z.string().optional(), person: z.string().optional() })
        .refine((m) => m.name || m.person, { message: 'Give each member a `name` or a `person`.' }),
    )
    .min(1),
});

const storyList = z.object({
  type: z.literal('storyList'),
  eyebrow: z.string().optional(),
  title: z.string().optional(),
  // A line under the title (wbwn/se-asia)
  intro: z.string().optional(),
  limit: z.number().int().positive().optional(),
  region: z.string().optional(),
  // Hand-picked stories, in this order (file names without .md). Overrides
  // the default "newest first".
  slugs: z.array(z.string()).optional(),
  showFilter: z.boolean().default(false),
  background: z.enum(['white', 'mist', 'ocean']).default('white'),
  // grid: cards in columns. carousel: production's home card slider (3/2/1
  // per view). rows: production's story index (diagonal photo beside text,
  // nine per page).
  layout: z.enum(['grid', 'carousel', 'rows']).default('grid'),
});

const prayerList = z.object({
  type: z.literal('prayerList'),
  title: z.string().optional(),
  intro: z.string().optional(),
  limit: z.number().int().positive().optional(),
  // cards (default): featured panel, then a card grid. journal: the heading
  // beside the list, each request a calm row with its date as a calendar leaf.
  layout: z.enum(['cards', 'journal']).optional(),
});

const resources = z.object({
  type: z.literal('resources'),
  id: z.string().optional(),
  eyebrow: z.string().optional(),
  title: z.string().optional(),
  intro: z.string().optional(),
  // cards — bordered link cards; list — production's icon list; accordion —
  // one collapsible box per item (for-translators, publications)
  variant: z.enum(['cards', 'list', 'accordion']).optional(),
  // accordion: larger text and padding inside the boxes (publications)
  textSize: z.enum(['normal', 'large']).optional(),
  // accordion: production's 10px column padding around the groups (publications)
  inset: z.boolean().optional(),
  // accordion: end each item with the CC BY-SA badge (for-translators)
  licenseBadge: z.boolean().optional(),
  background: z.enum(['white', 'mist', 'ocean']).optional(),
  items: z.array(
    z.object({
      title: z.string(),
      description: z.string().optional(),
      // Optional only for accordion items that are all text
      href: href.optional(),
      kind: z.enum(['pdf', 'link', 'video', 'audio', 'book', 'app']).default('link'),
      image: imagePath.optional(),
      imageAlt: z.string().optional(),
      meta: z.string().optional(),
      // list: production's solid icon (default: form for pdf, magazine for book)
      icon: z.enum(['download', 'magazine', 'statement', 'form']).optional(),
    }).refine(hasImageAlt, missingAlt),
  ),
});

const steps = z.object({
  type: z.literal('steps'),
  eyebrow: z.string().optional(),
  title: z.string().optional(),
  intro: z.string().optional(),
  items: z.array(z.object({ title: z.string(), body: z.string() })),
});

const gallery = z.object({
  type: z.literal('gallery'),
  title: z.string().optional(),
  intro: z.string().optional(),
  images: z.array(z.object({ src: imagePath, alt: z.string().trim().min(1), caption: z.string().optional() })),
});

const trust = z.object({ type: z.literal('trust'), title: z.string().optional() });

const contactForm = z.object({
  type: z.literal('contactForm'),
  title: z.string().optional(),
  intro: z.string().optional(),
  // Shown instead of `intro` while the form is switched on (PUBLIC_CONTACT_FORM)
  formIntro: z.string().optional(),
});

const embed = z.object({
  type: z.literal('embed'),
  title: z.string(),
  src: z.url(),
  aspect: z.string().default('16 / 9'),
});

const sweetBooks = z.object({ type: z.literal('sweetBooks'), title: z.string().optional() });

// A Virtuous CRM sign-up form (newsletter, prayer calendar) — the
// virtuous.embed.min.js kind with data-vform, not a giving form.
const signup = z.object({
  type: z.literal('signup'),
  id: z.string().optional(),
  eyebrow: z.string().optional(),
  title: z.string().optional(),
  body: z.string().optional(),
  formId: z.string().regex(/^[0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{12}$/, 'The data-vform value from the Virtuous embed code'),
  orgId: z.string().default('7243'),
  background: z.enum(['white', 'mist', 'ocean']).default('mist'),
  // band: production's home sign-up (Cultivate band, text and form in the
  // start half, `image` in the end half).
  variant: z.enum(['card', 'band', 'calendar']).default('card'),
  image: imagePath.optional(),
  imageAlt: z.string().optional(),
  // calendar: a link shown in the form panel when the form cannot load
  // (blocked scripts, no network to Virtuous).
  fallback: z.object({ label: z.string(), href }).optional(),
}).refine(hasImageAlt, missingAlt);

// Testimonial slider: photo beside a title and quote, one at a time.
const testimonials = z.object({
  type: z.literal('testimonials'),
  title: z.string().optional(),
  // How many show before "Show more voices" (the rest stay in the HTML).
  visible: z.number().int().positive().optional(),
  // A link under the voices (e.g. to all stories).
  more: z.object({ label: z.string(), href }).optional(),
  // grid: cards in rows. circle: portraits in a ring around one voice at a
  // time (the home page).
  layout: z.enum(['grid', 'circle']).default('grid'),
  items: z.array(z.object({
    title: z.string(),
    // circle: one sentence of the person's own words, copied exactly, shown
    // large in the middle of the ring. Defaults to the first sentence.
    pull: z.string().optional(),
    // circle: where the face sits in the photo, as CSS object-position
    // (e.g. '60% 20%'). Default '50% 25%'.
    imagePosition: z.string().optional(),
    // Narration about the person, in our voice (sans). Optional when the
    // whole entry is the person's own words.
    body: z.string().optional(),
    // The person's own words, set in PT Serif.
    quote: z.string().optional(),
    // The person's name and place, shown as the attribution (then `title`
    // is a short headline above the quote).
    name: z.string().optional(),
    image: imagePath.optional(),
    imageAlt: z.string().optional(),
  }).refine(hasImageAlt, missingAlt).refine((it) => Boolean(it.body?.trim() || it.quote?.trim()), { message: 'A testimonial needs a body or a quote', path: ['quote'] })).min(1),
});


// ---------- design-system blocks ----------
// A section that pins while the visitor scrolls and fades through its parts,
// with a progress bar of part names. Parts stack for reduced motion and
// when the page cannot scroll.
const scrollStory = z.object({
  type: z.literal('scrollStory'),
  id: z.string().optional(),
  title: z.string().optional(),
  intro: z.string().optional(),
  parts: z.array(z.object({
    label: z.string(),
    // A very large impact number, with an optional smaller unit after it.
    figure: z.string().optional(),
    unit: z.string().optional(),
    figureTone: z.enum(['muted', 'ocean', 'inspire']).default('ocean'),
    title: z.string(),
    body: z.string().optional(),
    quote: z.string().optional(),
    // Where the quote sits relative to the body (default: before).
    quotePosition: z.enum(['before', 'after']).default('before'),
    image: imagePath,
    imageAlt: z.string().trim().min(5, 'Describe the photo in imageAlt'),
    imagePosition: z.string().optional(),
    actions: z.array(action).default([]),
  })).min(2).max(4),
});

// The four portfolios as tiles (Transformation, Innovation, Catalyzation)
// and the Equipping Partners panel. Text is per page; names, colors and
// links come from src/lib/portfolios.ts.
const portfolioGrid = z.object({
  type: z.literal('portfolioGrid'),
  title: z.string().optional(),
  intro: z.string().optional(),
  background: z.enum(['white', 'mist']).default('white'),
  transformation: z.string().optional(),
  innovation: z.string().optional(),
  catalyzation: z.string().optional(),
  equipping: z.string(),
  equippingAction: z.string().default('Become an Equipping Partner'),
  equippingHref: href.optional(),
  // A plain one-line meaning under each portfolio name, for donors.
  lines: z.object({ transformation: z.string().optional(), innovation: z.string().optional(), catalyzation: z.string().optional(), equipping: z.string().optional() }).optional(),
});

// The row of four portfolio pills under a portfolio page's hero.
const portfolioNav = z.object({ type: z.literal('portfolioNav') });

// One takeaway line, introduced by the four-dot marker.
const takeaway = z.object({
  type: z.literal('takeaway'),
  text: z.string(),
  background: z.enum(['white', 'mist']).default('white'),
});

// Cards with the Inspire notch ("Why this endures").
const pillars = z.object({
  type: z.literal('pillars'),
  title: z.string().optional(),
  intro: z.string().optional(),
  items: z.array(z.object({ title: z.string(), body: z.string() })).min(2),
  takeaway: z.string().optional(),
});

// "By hand" / "With the tool" toggle with one big number each (product).
const beforeAfter = z.object({
  type: z.literal('beforeAfter'),
  before: z.object({ label: z.string(), figure: z.string(), text: z.string() }),
  after: z.object({ label: z.string(), figure: z.string(), text: z.string() }),
  person: z.object({ name: z.string(), role: z.string().optional(), image: imagePath.optional(), imageAlt: z.string().optional() }).refine(hasImageAlt, missingAlt).optional(),
});

// The closing give section: Ocean grain panel and a photo.
const giveBand = z.object({
  type: z.literal('giveBand'),
  title: z.string(),
  body: z.string().optional(),
  action: action.optional(),
  // A second, quieter button beside the first (e.g. Give monthly).
  secondaryAction: action.optional(),
  image: imagePath.optional(),
  imageAlt: z.string().optional(),
  // side: the photo beside the panel (default). banner: the photo runs the
  //   full width above the panel, uncropped but for its outer edges (a wide
  //   group photo, e.g. our-team), fading into the band below the faces.
  imageLayout: z.enum(['side', 'banner']).default('side'),
  // The accountability lines under the button (ECFA, Candid, MinistryWatch).
  // false leaves them out (our-team).
  trust: z.boolean().default(true),
  // Where the photo is cropped from, as CSS object-position (e.g. '70% 60%').
  imagePosition: z.string().optional(),
}).refine(hasImageAlt, missingAlt);

// An invitation to join or get in touch (our-team "Careers"): a heading,
// the invitation set large, a line or two under it, rows of related links,
// and a panel beside it with a heading, a note and labelled details
// (address, email, phone). Takes an `id` for in-page links.
const invitation = z.object({
  type: z.literal('invitation'),
  id: z.string().optional(),
  title: z.string(),
  lead: z.string(),
  body: z.string().optional(),
  links: z.array(z.object({ label: z.string(), description: z.string().optional(), href })).default([]),
  aside: z
    .object({
      title: z.string(),
      body: z.string().optional(),
      details: z.array(z.object({ label: z.string(), value: z.string(), href: href.optional() })).default([]),
    })
    .optional(),
  background: z.enum(['white', 'mist']).default('mist'),
});

// Partner logos in a grid, with an optional alliance logo beside the title.
const logoGrid = z.object({
  type: z.literal('logoGrid'),
  title: z.string(),
  // grid: still tiles. marquee: one row that runs past on a loop (home page).
  layout: z.enum(['grid', 'marquee']).default('grid'),
  body: z.string().optional(),
  titleImage: imagePath.optional(),
  titleImageAlt: z.string().optional(),
  logos: z.array(z.object({ image: imagePath, alt: z.string().trim().min(2), href: href.optional() })).min(1),
}).refine((g) => !g.titleImage || Boolean(g.titleImageAlt?.trim()), { message: 'The title image needs titleImageAlt text', path: ['titleImageAlt'] });

// The Sweet Publishing page's opening: a heading, then one original Sweet
// Publishing illustration with an arrow to the Open Bible Stories 30 paper
// pop-up that was made from it ("make something new").
const popupHero = z.object({
  type: z.literal('popupHero'),
  title: z.string(),
  // One line under the heading, in PT Serif.
  body: z.string().optional(),
  original: z.object({
    // A Sweet Publishing image name, e.g. 41_Mk_06_13_RG.
    sweetImage: z.string().regex(/^\d{2}_[A-Za-z0-9]+_\d+_[0-9a-z]+_RG$/, 'Use a Sweet Publishing image name like 41_Mk_06_13_RG'),
    alt: z.string().trim().min(5, 'Describe the illustration in alt'),
    caption: z.string(),
    // Optional link from the caption (e.g. the book's page).
    href: href.optional(),
  }),
  popupCaption: z.string(),
});

// Files to download (zip files), with an optional box beside them, such as
// terms of use.
const downloads = z.object({
  type: z.literal('downloads'),
  id: z.string().optional(),
  title: z.string(),
  body: z.string().optional(),
  files: z.array(z.object({
    label: z.string(),
    // Size or format, e.g. "4GB zip file".
    note: z.string().optional(),
    href,
  })).min(1),
  aside: z.object({ title: z.string(), body: z.string() }).optional(),
});

// Bible verses, each beside a heading and a few sentences on what it means
// for the reader (Equipping Partners). Quote Scripture exactly, from the
// translation named in `reference` (the site uses the BSB).
const verses = z.object({
  type: z.literal('verses'),
  id: z.string().optional(),
  title: z.string(),
  intro: z.string().optional(),
  image: imagePath.optional(),
  imageAlt: z.string().optional(),
  // tint: the page's portfolio tint (Mist without a portfolio)
  background: z.enum(['tint', 'mist', 'white']).default('tint'),
  items: z.array(z.object({
    verse: z.string(),
    // e.g. "Philippians 1:3–5 (BSB)"
    reference: z.string(),
    title: z.string(),
    body: z.string(),
  })).min(1),
  actions: z.array(action).default([]),
}).refine(hasImageAlt, missingAlt);

// About: a belief set as type (docs/content-guide.md "statement").
//   vision — `lines` very large, then an optional wide photo
//   points — the Ocean band: `points` as short statements in two columns
//   mission — `body` as one large statement (*emphasis* in PT Serif)
const statement = z.object({
  type: z.literal('statement'),
  id: z.string().optional(),
  title: z.string(),
  variant: z.enum(['vision', 'points', 'mission']).default('mission'),
  lines: z.array(z.string()).optional(),
  points: z.array(z.string()).optional(),
  body: z.string().optional(),
  image: imagePath.optional(),
  imageAlt: z.string().optional(),
}).refine(hasImageAlt, missingAlt);

// Named statements beside one photo (core values, strategy).
const valuesList = z.object({
  type: z.literal('valuesList'),
  id: z.string().optional(),
  title: z.string().optional(),
  intro: z.string().optional(),
  image: imagePath.optional(),
  imageAlt: z.string().optional(),
  imagePosition: z.enum(['start', 'end']).default('start'),
  background: z.enum(['white', 'mist']).default('white'),
  // dots — the four-dot marker, one dot lit per item, large titles
  marker: z.enum(['dots', 'none']).default('dots'),
  items: z.array(z.object({ title: z.string(), body: z.string() })).min(2),
}).refine(hasImageAlt, missingAlt);

// A few ways to do one thing, side by side for comparison (Planned
// Giving). `labels` names the "what" and "how" rows.
const options = z.object({
  type: z.literal('options'),
  id: z.string().optional(),
  title: z.string(),
  intro: z.string().optional(),
  background: z.enum(['white', 'mist']).default('mist'),
  labels: z.object({ what: z.string().optional(), how: z.string().optional() }).optional(),
  items: z.array(z.object({ title: z.string(), what: z.string(), how: z.string().optional() })).min(2).max(4),
});

// A short index of related pages, one large row per link.
const linkIndex = z.object({
  type: z.literal('linkIndex'),
  id: z.string().optional(),
  title: z.string(),
  intro: z.string().optional(),
  background: z.enum(['white', 'mist']).default('white'),
  items: z.array(z.object({ title: z.string(), description: z.string().optional(), href })).min(1),
});

// Accountability: a stewardship statement beside the trust seals
// (ECFA, Candid, MinistryWatch from SITE.trust), on an Ocean band.
const accountability = z.object({
  type: z.literal('accountability'),
  id: z.string().optional(),
  title: z.string(),
  body: z.string().optional(),
});

// Year-by-year reports: the first year is featured (cover, report and
// magazine buttons, the other documents), the rest form a table with one
// column per document type. A year without a document shows a quiet dash, with `labels.none` for screen readers.
const reportArchive = z.object({
  type: z.literal('reportArchive'),
  id: z.string().optional(),
  archiveTitle: z.string().optional(),
  labels: z.object({
    year: z.string().default('Year'),
    report: z.string().default('Annual Report'),
    download: z.string().default('Download Annual Report'),
    magazine: z.string().default('View Annual Report as a Magazine'),
    magazineShort: z.string().default('Magazine'),
    audit: z.string().default('Audited Financial Statement'),
    form990: z.string().default('990 Forms'),
    pdf: z.string().default('PDF'),
    none: z.string().default('Not published'),
  }).prefault({}),
  years: z.array(
    z.object({
      year: z.union([z.string(), z.number()]).transform(String),
      id: z.string().optional(),
      title: z.string().optional(),
      subtitle: z.string().optional(),
      image: imagePath.optional(),
      imageAlt: z.string().optional(),
      report: href.optional(),
      magazine: href.optional(),
      audit: href.optional(),
      form990: href.optional(),
    }).refine(hasImageAlt, missingAlt),
  ).min(1),
});

// A guided path through a group of pages (the /ccbt/ hub): numbered stops,
// each a photo, title and one line. Title, line and photo default to the
// linked page's own (its hero title, description and hero photo).
const topicPath = z.object({
  type: z.literal('topicPath'),
  title: z.string().optional(),
  intro: z.string().optional(),
  items: z.array(z.object({
    href,
    title: z.string().optional(),
    text: z.string().optional(),
    image: imagePath.optional(),
    imageAlt: z.string().optional(),
  }).refine(hasImageAlt, missingAlt)).min(2),
});

// One program and the parts that nest in it (Innovation: Servant.Bible).
// The program's name, lead and an index of its parts stay in view on wide
// screens while the parts pass beside them; each part is a title, optional
// photo or video, text, Impact line, a short list of names (`items`), a
// person's words (`quote`) and buttons. See docs/content-guide.md, "program".
const programPart = z.object({
  id: z.string().optional(),
  title: z.string(),
  // one line beside the part's name in the index
  summary: z.string().optional(),
  body: z.string().optional(),
  impact: z.string().optional(),
  image: imagePath.optional(),
  imageAlt: z.string().optional(),
  video: z.object({ provider: z.enum(['youtube', 'vimeo']), id: z.string().regex(/^[\w-]+$/, 'Just the video id, e.g. 1232161297 — put an unlisted Vimeo video\'s h= value in `hash`'), hash: z.string().optional(), title: z.string(), poster: imagePath.optional() }).optional(),
  items: z.array(z.string()).optional(),
  quote: z.object({ text: z.string(), attribution: z.string(), href: href.optional(), linkLabel: z.string().optional() }).optional(),
  actions: z.array(action).default([]),
}).refine(hasImageAlt, missingAlt);
const program = z.object({
  type: z.literal('program'),
  id: z.string().optional(),
  title: z.string(),
  intro: z.string().optional(),
  background: z.enum(['white', 'mist']).default('white'),
  actions: z.array(action).default([]),
  parts: z.array(programPart).min(2),
});

// One project of a program, told as a brief (Whole Bible | Whole Nation
// country pages): the overview text, the nation's figures (a share of the
// first figure can be drawn as a bar), a person's own words from a story,
// and the prayer request, with the give button. See docs/content-guide.md,
// "projectBrief".
const projectBrief = z.object({
  type: z.literal('projectBrief'),
  id: z.string().optional(),
  title: z.string(),
  // Markdown; the first paragraph is set as the lead.
  body: z.string(),
  figuresTitle: z.string().optional(),
  // The first figure is the whole (population); an item with `share: true`
  // is drawn as a part of it.
  figures: z.array(z.object({ value: z.string(), label: z.string(), share: z.boolean().optional() })).max(4).default([]),
  // A short line under the figures naming where they come from.
  figuresSource: z.string().optional(),
  quote: z.object({
    text: z.string(),
    name: z.string(),
    role: z.string().optional(),
    image: imagePath.optional(),
    imageAlt: z.string().optional(),
    // the person's story, and its link text
    href: href.optional(),
    linkLabel: z.string().optional(),
  }).refine(hasImageAlt, missingAlt).optional(),
  prayer: z.object({
    // in-page anchor (the hero's "Pray for …" button points here)
    id: z.string().default('pray'),
    title: z.string(),
    body: z.string(),
    href: href.optional(),
    linkLabel: z.string().optional(),
  }).optional(),
  // A note under the text (Iran: giving by check only)
  note: z.string().optional(),
  actions: z.array(action).default([]),
  // As on the hero: the first Give button opens this Virtuous button form.
  donateFormId: z.string().optional(),
});

// The other projects of a program, by page (Whole Bible | Whole Nation):
// the program's logo and a heading, then each page's hero photo, place name
// and line. The page that shows the block is left out of its own list.
const projectFamily = z.object({
  type: z.literal('projectFamily'),
  id: z.string().optional(),
  title: z.string(),
  intro: z.string().optional(),
  logo: imagePath.optional(),
  logoAlt: z.string().optional(),
  logoHref: href.optional(),
  // pages by their file name under src/content/pages/en/, e.g. wbwn/benin
  pages: z.array(z.string()).min(2),
  background: z.enum(['white', 'mist']).default('white'),
}).refine((f) => !f.logo || Boolean(f.logoAlt?.trim()), { message: 'A logo needs logoAlt text (what the logo reads)', path: ['logoAlt'] });
// Where to get or use a program (translationCore, BT Servant, Open Bible
// Stories): one destination set large as a link card, and up to three
// quieter paths as rows under it. See docs/content-guide.md, "getStarted".
const getStartedPath = z.object({
  title: z.string(),
  body: z.string().optional(),
  href,
  // The button text on the card, the link text on a row ("Read Open Bible Stories").
  label: z.string(),
  image: imagePath.optional(),
  imageAlt: z.string().optional(),
  logo: imagePath.optional(),
  logoAlt: z.string().optional(),
}).refine(hasImageAlt, missingAlt).refine((p) => !p.logo || Boolean(p.logoAlt?.trim()), { message: 'A logo needs logoAlt text', path: ['logoAlt'] });
const getStarted = z.object({
  type: z.literal('getStarted'),
  id: z.string().optional(),
  title: z.string(),
  intro: z.string().optional(),
  background: z.enum(['white', 'mist']).default('mist'),
  primary: getStartedPath,
  more: z.array(getStartedPath).max(3).optional(),
});

export const block = z.discriminatedUnion('type', [
  hero, prose, cards, split, stats, quote, cta, video, giving, faq, peopleBlock,
  storyList, prayerList, resources, steps, gallery, trust, contactForm, embed, sweetBooks, signup,
  testimonials,
  scrollStory, portfolioGrid, portfolioNav, takeaway, pillars, beforeAfter, giveBand, logoGrid,
  popupHero, downloads,
  verses,
  statement, valuesList, linkIndex, options,
  groupPhoto,
  accountability, reportArchive,
  topicPath,
  program,
  invitation,
  projectBrief, projectFamily,
  getStarted,
]);
export type Block = z.infer<typeof block>;

// ---------- article insets ----------
// Blocks placed inside the Markdown text of a reading page in a guide
// section (the CCBT pages). `section` is the text (or id) of the `##`
// heading they belong to ('' for the text before the first heading);
// `after` puts them after that many paragraphs, lists or tables of the
// section (0: right under the heading). Without `after` they close the
// section. See docs/content-guide.md, "Article insets".
const insetPlace = {
  section: z.string().default(''),
  after: z.number().int().min(0).optional(),
};
// A designed list of named points (principles, key results).
const keyPoints = z.object({
  type: z.literal('keyPoints'),
  ...insetPlace,
  title: z.string().optional(),
  // Or leave items out and set `replaces`: the points are read from that
  // many blocks of the Markdown text right after the inset (a list whose
  // items start "Name: …", or paragraphs that start with a **bold name**),
  // so the wording stays in the text.
  items: z.array(z.object({ title: z.string(), body: z.string() })).min(2).optional(),
  replaces: z.number().int().min(1).optional(),
  // mist: on a Mist panel that also uses the margin beside the text
  ground: z.enum(['white', 'mist']).default('white'),
}).refine((k) => Boolean(k.items || k.replaces), { message: 'keyPoints needs items, or replaces (the number of Markdown blocks it is read from)' });
// A line from the text, set large in PT Serif.
const pullQuote = z.object({
  type: z.literal('pullQuote'),
  ...insetPlace,
  quote: z.string(),
  source: z.string().optional(),
});
// Orders of work side by side (Engage → Produce → Publish).
const sequence = z.object({
  type: z.literal('sequence'),
  ...insetPlace,
  title: z.string().optional(),
  rows: z.array(z.object({
    label: z.string(),
    steps: z.array(z.string()).min(2),
    note: z.string().optional(),
    // the row the page argues for: filled steps
    emphasis: z.boolean().default(false),
  })).min(1).optional(),
  // Or leave rows out and set `replaces: 1`: the rows are read from the
  // Markdown table right after the inset (label | Step → Step → Step |
  // note), so the wording stays in the text. `emphasize` names the row
  // the page argues for.
  replaces: z.literal(1).optional(),
  emphasize: z.string().optional(),
}).refine((q) => Boolean(q.rows || q.replaces), { message: 'sequence needs rows, or replaces: 1 (the Markdown table it is read from)' });
// A simple map of categories: groups side by side, a group may split.
const branches = z.object({
  type: z.literal('branches'),
  ...insetPlace,
  title: z.string().optional(),
  groups: z.array(z.object({
    label: z.string(),
    body: z.string().optional(),
    emphasis: z.boolean().default(false),
    children: z.array(z.object({ label: z.string(), body: z.string().optional(), emphasis: z.boolean().default(false) })).optional(),
  })).min(2).max(3),
  caption: z.string().optional(),
});
// Stories from the field that show the idea: one sits in the margin beside
// the text on wide screens; two or three form a row.
const relatedStories = z.object({
  type: z.literal('relatedStories'),
  ...insetPlace,
  title: z.string().optional(),
  slugs: z.array(z.string()).min(1).max(3),
});
// A photo or a video inside the text.
const figure = z.object({
  type: z.literal('figure'),
  ...insetPlace,
  image: imagePath.optional(),
  imageAlt: z.string().optional(),
  video: z.object({ provider: z.enum(['youtube', 'vimeo']), id: z.string().regex(/^[\w-]+$/, 'Just the video id, e.g. 1232161297'), hash: z.string().optional(), title: z.string(), poster: imagePath.optional() }).optional(),
  caption: z.string().optional(),
}).refine(hasImageAlt, missingAlt).refine((f) => Boolean(f.image || f.video), { message: 'A figure needs an image or a video' });

// The documents a page is drawn from, each linked to its entry on the
// Publications page, with a link to every publication.
const sources = z.object({
  type: z.literal('sources'),
  ...insetPlace,
  title: z.string(),
  body: z.string().optional(),
  items: z.array(z.object({ title: z.string(), href: z.string(), meta: z.string().optional() })).min(1).max(6),
  link: z.object({ label: z.string(), href: z.string() }).optional(),
});

export const inset = z.discriminatedUnion('type', [keyPoints, pullQuote, sequence, branches, relatedStories, figure, sources]);
export type Inset = z.infer<typeof inset>;

// ---------- collections ----------
const seo = {
  title: z.string(),
  // Shown in search results. 120–160 characters reads best.
  description: z.string().min(50, 'Write a description of at least 50 characters for search results').max(200),
  ogImage: imagePath.optional(),
  noindex: z.boolean().default(false),
  translationStatus,
  updated: z.coerce.date().optional(),
};

const pages = defineCollection({
  loader: glob({ base: './src/content/pages', pattern: '**/*.{md,mdx}', generateId: idFromPath }),
  schema: z.object({
    ...seo,
    // Title shown in the page itself when there is no hero (defaults to title).
    heading: z.string().optional(),
    template: z.enum(['standard', 'landing', 'giving', 'article']).default('standard'),
    sections: z.array(block).default([]),
    // Where the Markdown body goes relative to the sections.
    bodyPosition: z.enum(['before', 'after']).default('after'),
    // legal — production's policy pages: a large `heading` above the text and
    // small bold section headings (privacy, terms of use)
    // post — WordPress block-editor headings: h3 and smaller in Tech at
    // weight 500 (charitable solicitation disclosures)
    bodyStyle: z.enum(['default', 'legal', 'post']).optional(),
    // The page-title banner when there is no hero: its photo, and whether the
    // title is uppercase (production: yes on most pages).
    bannerImage: imagePath.optional(),
    bannerImageAlt: z.string().optional(),
    bannerUppercase: z.boolean().optional(),
    breadcrumbs: z.boolean().default(true),
    redirectFrom,
    // FAQPage / other extra schema.org types are derived from blocks; this
    // marks pages that describe the organization (About) for JSON-LD.
    schemaType: z.enum(['WebPage', 'AboutPage', 'ContactPage', 'FAQPage', 'CollectionPage', 'DonatePage']).default('WebPage'),
    // A/B testing: a variant file sets `variantOf` (the path of the page it
    // replaces) and `experiment`. See docs/ab-testing.md.
    // The portfolio this page belongs to (hero color, labels, number bands).
    portfolio: portfolioKey.optional(),
    // Leave out the closing give band the page gets by default.
    giveBand: z.boolean().default(true),
    // A pop-up giving form on this page: the giving page whose Virtuous form
    // it shows (its content id under src/content/pages/en/, e.g.
    // give/monthly), and the pop-up's heading. A Give button on the page
    // (`style: give`) that links to that giving page opens it. See
    // docs/content-guide.md, "Pop-up giving form".
    giveDialog: z
      .union([z.string(), z.object({ page: z.string(), title: z.string().optional() })])
      .transform((v) => (typeof v === 'string' ? { page: v, title: undefined } : v))
      .optional(),
    experiment: z.string().optional(),
    variantOf: z.string().optional(),
    // Pages in a guide section (CCBT): blocks placed inside the Markdown
    // text (see "article insets" above).
    insets: z.array(inset).default([]),
  }),
});

const stories = defineCollection({
  loader: glob({ base: './src/content/stories', pattern: '**/*.{md,mdx}', generateId: idFromPath }),
  schema: z.object({
    ...seo,
    date: z.coerce.date(),
    region: z.enum(['africa', 'asia', 'eurasia', 'latin-america', 'middle-east', 'pacific', 'south-asia', 'worldwide']),
    country: z.string().optional(),
    image: imagePath,
    imageAlt: z.string().trim().min(5, 'Story images need descriptive imageAlt text'),
    author: z.string().default('unfoldingWord'),
    excerpt: z.string().optional(),
    featured: z.boolean().default(false),
    // Production built a few posts in Elementor: larger text (19.36px) on a
    // 980px column. Set true to keep that look.
    largeText: z.boolean().default(false),
    // Set true when a story names people or places in a security-sensitive
    // region. Such stories need the security review in
    // .claude/skills/publish-story/ before they are committed.
    sensitive: z.boolean().default(false),
    // The portfolio this story belongs to (a small label). Confirm with the
    // editor before setting it.
    portfolio: portfolioKey.optional(),
    // The "Related" list at the end of the story: up to three other stories,
    // by file name (without .md), in order. Leave out to pick automatically
    // (newest from the same region first).
    related: z.array(z.string()).max(3).optional(),
    // The category shown as In "…" when this story appears in another
    // story's Related list (production's WordPress category). Defaults to
    // the region name.
    category: z.string().optional(),
    // The width in pixels at which the banner photo is drawn (production
    // drew the original upload at its full size). Defaults to the image
    // file's own width.
    bannerWidth: z.number().int().positive().optional(),
    redirectFrom,
  }),
});

const prayer = defineCollection({
  loader: glob({ base: './src/content/prayer', pattern: '**/*.{md,mdx}', generateId: idFromPath }),
  schema: z.object({
    ...seo,
    date: z.coerce.date(),
    region: z.string().optional(),
    image: imagePath.optional(),
    imageAlt: z.string().optional(),
    // Up to three other requests (their slugs) listed under "Related", as
    // production's Jetpack list. Most production requests show none.
    related: z.array(z.string()).max(3).optional(),
    redirectFrom,
  }).refine(hasImageAlt, missingAlt),
});

const people = defineCollection({
  loader: glob({ base: './src/content/people', pattern: '**/*.{md,yaml,yml,json}', generateId: idFromPath }),
  schema: z.object({
    name: z.string(),
    role: z.string().optional(),
    groups: z.array(z.string()).min(1),
    order: z.number().default(100),
    photo: imagePath.optional(),
    photoAlt: z.string().optional(),
    bio: z.string().optional(),
    // Short teaser shown on the board card before "Read More" (leadership).
    summary: z.string().optional(),
    // A different portrait for the board card, when the leadership page uses one.
    boardPhoto: imagePath.optional(),
    boardPhotoAlt: z.string().optional(),
    translationStatus,
  }).refine((p) => !p.photo || Boolean(p.photoAlt?.trim()), { message: 'A photo needs descriptive photoAlt text', path: ['photoAlt'] })
    .refine((p) => !p.boardPhoto || Boolean(p.boardPhotoAlt?.trim()), { message: 'A boardPhoto needs descriptive boardPhotoAlt text', path: ['boardPhotoAlt'] }),
});

const sweet = defineCollection({
  loader: glob({ base: './src/content/sweet', pattern: '**/*.{md,yaml,json}', generateId: idFromPath }),
  schema: z.object({
    ...seo,
    book: z.string(),
    order: z.number(),
    testament: z.enum(['ot', 'nt']),
    // Images live in R2 under sweet/ (see docs/sweet-publishing.md); these
    // are their file names without extension, in display order, grouped by
    // chapter.
    chapters: z.array(z.object({ chapter: z.string(), images: z.array(z.string()) })),
    // The illustration behind the page-title banner and on the book's card
    // (a file name from `chapters`). Defaults to the first image.
    cover: z.string().optional(),
    redirectFrom,
  }),
});

export const collections = { pages, stories, prayer, people, sweet };
