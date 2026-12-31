# Content guide

How pages on unfoldingword.org are written. Everything here is plain text files in
`src/content/`; the site's look comes from the components, not from the files.

## Where things go

| What | File | URL |
|---|---|---|
| A page | `src/content/pages/en/<path>.md` (`index.md` for a folder's own page) | `/<path>/` |
| Its translation | `src/content/pages/<locale>/<path>.md` (same name) | `/<locale>/<path>/` |
| A story | `src/content/stories/en/<slug>.md` | `/stories/<slug>/` |
| A prayer request | `src/content/prayer/en/<slug>.md` | `/prayer-request/<slug>/` |
| A person | `src/content/people/en/<slug>.md` | shown by `people` blocks |
| A Sweet Publishing book | `src/content/sweet/en/<book>.md` | `/sweet-publishing/<book>/` |
| An image | `src/assets/images/<area>/<name>.jpg` | referenced as `<area>/<name>.jpg` |

File and folder names: lowercase, words separated by hyphens. Image paths in content are
relative to `src/assets/images/` (e.g. `image: give/hero-church.jpg`). A wrong path fails the
build and names the path.

## Every page needs

```yaml
---
title: Monthly giving          # the page's name; becomes "<title> | unfoldingWord"
description: >-                 # 50–200 characters, written for a search result
  Give monthly to equip church networks to translate the Bible into their own languages.
redirectFrom: [/give-monthly/]  # old URLs that should land here (301)
sections: [...]                 # the page body, as blocks (below)
---
```

Optional: `template` (`standard` · `landing` · `giving` · `article`), `heading` (H1 when there is no
hero), `noindex: true`, `updated: 2026-11-24`, `ogImage` (social image path), `schemaType`
(`AboutPage`, `ContactPage`, `FAQPage`, `CollectionPage`, `DonatePage`), `breadcrumbs: false`.
Markdown after the frontmatter is rendered as a prose section after the blocks
(`bodyPosition: before` puts it first).

Design system fields: `portfolio` (`transformation` · `innovation` · `catalyzation` ·
`equipping`) colors the hero, number bands and labels of a page that belongs to one of the four
portfolios (see `src/lib/portfolios.ts`). Every standard page ends with the give band; set
`giveBand: false` to leave it out (giving pages and pages with a giving form or give band
never get a second one).

A page with a `portfolio` also gets that portfolio's **pop-up giving form**: a Give button in the
page that links to the portfolio's giving page (the hero's button, the give band) opens the form
over the page instead of leaving it. Which Virtuous form it shows is set per portfolio in
`src/lib/portfolios.ts` (`formPage`, the giving page whose form it reuses). A portfolio without
one says online giving is not set up yet and links to its `giveHref` until Virtuous has a form for it.

Any other page can carry a **pop-up giving form** of its own with `giveDialog`: the giving page
whose Virtuous form it shows (its file name under `src/content/pages/en/`, without `.md`) and the
pop-up's heading. A Give button on the page (`style: give`) that links to that giving page then
opens the form over the page; without JavaScript it simply goes to the giving page. The form id
is read from that giving page's `giving` block, so it is never copied. The Our Team page uses it
for its monthly-partner band:

```yaml
giveDialog:
  page: give/monthly            # the giving page whose form appears
  title: Become a Monthly Partner   # the pop-up's heading (default: "Give now")
sections:
  # ...
  - type: giveBand
    title: Partner with our staff *through monthly giving.*
    action: { label: Become a Monthly Partner, href: /give/monthly/, style: give }
```

`giveDialog: give/monthly` (just the page) works too. A page can have both a `portfolio` pop-up
and its own; each Give button opens the one for the page it links to.

The header's **Give Now** button always opens the general giving form (the `/give/` page's form) in
a pop-up, on every page but giving pages (the footer has no Give button). So does any button in a page
that links to `/give/` (on the home page: Give now, "Give Where Most Needed" and the others), unless
the page has a pop-up of its own for `/give/`. A button to another giving page (`/give/monthly/`)
opens a pop-up only when the page names that giving page in `giveDialog`; Where Most Needed does so
for Give monthly. Link every Give button to its giving page, never to `#give-form`.

## Look and feel

The site follows the design system in `docs/design-system/` (`README.md` is the spec). In short:
headlines are Avenir Black in Ocean; no small uppercase "eyebrow" above a headline (the
`eyebrow` field is accepted but not shown); a person's own words are PT Serif; the Give button is
always Kindle; photos have rounded corners; dark heroes have a fine grain. The work is presented
as **four portfolios**: Transformation (Cultivate), Innovation (Inspire), Catalyzation
(Ocean) and Where Most Needed (Kindle, giving to the greatest need; never say
"unrestricted" about giving). Servant.Bible (the strategic language resources: Greek New
Testament, Book Packages, Foundations BT, Open Bible Stories) and the translation tools
(translationCore, BT Servant) are part of Innovation. Its Give buttons use the Tools and
Tech form on `/give/tech/`.

**Portfolio names.** The site uses the impact model's names, the same words content files use as
keys (`portfolio: transformation`): Transformation (`/transformation/`), Innovation
(`/innovation/`) and Catalyzation (`/catalyzation/`). The names alone tell a donor little, so say
what each does close by, in plain words (about an 8th-grade reading level): Transformation reaches
unreached people groups, Innovation gives church translators tools, Catalyzation trains church
leaders. Local churches lead the work.

The fourth is Where Most Needed (`/where-most-needed/`, `portfolio: equipping` in content files).
Until December 2026 it was called Equipping Partners; do not use that name. "Where Most Needed" says
how a gift is given, not who gives it, so write "Give Where Most Needed" (never "Give to Where Most
Needed") and "people who give where most needed". Use capitals for the name, in headings and buttons,
and small letters inside a sentence.

## Writing rules

- **unfoldingWord** is always camelCase. Bible capitalized; biblical, church, gospel lowercase
  unless a proper noun. No Oxford comma unless needed.
- **Copy the old site's wording as it appears there**, including its capitalization and
  ampersands. Headings, banner titles, menu items and buttons are in Title Case where the old
  site uses it ("Who We Are", "Vision & Mission", "Donate Now"), and "&" stays wherever the old
  site has it ("Tools & Technology"). Do not convert them to sentence case or to "and". For new
  text with no old-site wording to copy, follow the same pattern: Title Case for headings and
  buttons, "&" only where the matching old-site label uses it.
- Voice: humble, clear, faithful, relational, hopeful. Local churches are the heroes, not
  unfoldingWord.
- **Every image needs real alt text** describing what is in it (`imageAlt`, `alt`). Decorative
  images on the old site that carried no meaning (logos repeated in the page, spacer images,
  badge images) are dropped, not migrated.
- One H1 per page — the hero `title` or the page `title`. Section titles are H2.
- Open key pages with a sentence that says plainly what the thing is ("Church-Centric Bible
  Translation is …"). Search and AI answer engines quote opening definitions.
- Keep the old page's wording. Fix obvious typos (a repeated word, a misspelling) and broken
  links; do not rewrite the message or change its capitalization.
- Links between pages use English paths (`/give/`); they are localized automatically.

## Blocks

`sections` is a list. Each item has a `type` and the fields below. Text fields accept Markdown
(`**bold**`, `[link](/path/)`, lists in multi-line fields with `|-`).

### hero — the top of a page
```yaml
- type: hero
  variant: banner       # banner (title band on Mist, photo beside it when there is one; the usual opener)
                        # | home (the photo at full size, the words on its calm side: use a photo with the person on the right)
                        # | portfolio (the page's portfolio color, photo beside; set `portfolio` on the page)
                        # | photo | project | ocean (Deep Ocean panel with the photo beside)
                        # | split | light (Mist panel, rounded photo; `chips`, `quote` over the photo)
                        # | feature | heading
                        # | still (a quiet, wide photo with no face, fading into Deep Ocean toward the words: pray)
  eyebrow: Ways to Give # small label above the title (optional; not used by banner)
  title: Give the Gospel. Change Lives Forever.
  lead: One or two sentences under the title. # feature: the page text, in Markdown
  image: give/hero.jpg  # banner, feature, project and photo show it
  imageAlt: Church leaders studying a translated Bible together in Chad
  actions:
    - { label: Give Now, href: /give/, style: give }   # style: primary | secondary | give
```
In a dark hero's title, `*text*` shows in Kindle and `**text**` in white (key phrases, Ocean
grounds only). `angles: true` lays the brand's angled color layers over the photo: use it only on
photos where no face sits under the lower-left of the image. `lines` and `subtitle` show as
lead text; `uppercase` and `divider` are no longer used. A `split` hero can carry the program's
own logo above the title: `logo: logos/translationcore.png` with `logoAlt` (translationCore, BT
Servant), and `imageFit: whole` shows a wide product screenshot whole instead of cropping it (on phones, a tall crop of its right end, where a screenshot's phone chat sits).

`variant: project` (the Whole Bible | Whole Nation country pages) also takes `logo`, `logoAlt` and
`logoHref` (the program's logo on a white plate above the place name) and `donateFormId` (the
page's Virtuous button form, opened by the first Give button; see "A campaign's Give button").

A page with no hero gets a banner with its `title`; `bannerImage`/`bannerImageAlt` set its photo.

### prose — Markdown text
```yaml
- type: prose
  title: Our Vision          # optional H2
  eyebrow: optional
  background: white          # white | mist | ocean
  width: prose               # prose (the 1000px column) | wide | narrow (800px)
  align: center              # start | center (title and text) | title (only the title centered)
  divider: true              # a short orange rule under the title
  lead: THE CHURCH IN EVERY PEOPLE GROUP   # optional centered line under the title (vision and mission)
  accent: true               # **bold** text in blue, and a `####` line as a 20px bold blue statement (careers)
  compactLists: true         # lists indented 20px with no space under them (statement of faith)
  serif: false
  body: |-
    Paragraphs, **bold**, [links](/ccbt/), lists…
```
In prose text, a `###` heading written all in italics (`### *…*`) takes the old site's plain
text-heading look (28px, dark, not blue), as on the statement of faith.

### cards — a grid of items (programs, links, values)
```yaml
- type: cards
  title: What we do
  intro: optional
  columns: 3                 # 2 | 3 | 4
  background: white          # white | mist | ocean
  items:
    - title: Whole Bible, Whole Nation
      body: Short description.
      href: /transformation/
      linkLabel: Learn more  # optional; default "Read more"
      image: programs/wbwn.jpg
      imageAlt: …
      icon: church           # instead of an image: church, language, tools, training, users, book, heart, pray, app, map…
```

### split — text beside an image or video
```yaml
- type: split
  title: Open Bible Stories
  body: |-
    Text…
  image: obs/kids.jpg
  imageAlt: …
  video: { provider: youtube, id: dQw4w9WgXcQ, title: Video title }   # instead of image
  imagePosition: end         # end | start
  background: white
  actions: [{ label: Learn more, href: /obs/ }]
```
`logo` / `logoAlt`: a program's official logo is the heading instead of `title` (its alt text is
read as the heading), e.g. Transformation's Whole Bible | Whole Nation section.

### stats — big numbers
```yaml
- type: stats
  background: ocean          # ocean | mist | white
  items:
    - { value: '1.45 billion', label: people without the Bible in their heart language }
```

### quote
```yaml
- type: quote
  quote: It helps us reach Muslims like nothing ever has before.
  attribution: Stephen
  role: Church-Centric Bible Translation partner, Chad
  image: optional, imageAlt: …
```

### cta — a call to action band
```yaml
- type: cta
  variant: ocean             # ocean | kindle | mist
  title: Equip a church network
  body: optional
  actions: [{ label: Give, href: /give/, style: give }]
```
`kindle` is a white panel outlined in Kindle orange; `mist` is a light blue panel.
`flushTop: true` (kindle and mist) drops the band's top padding, for a panel placed right
after another white section so the gap between them does not double.

**A campaign's Give button.** Any button (`actions` in hero, prose, split, cta, and a
giveBand's `action` and `secondaryAction`) can open a
campaign's own Virtuous "button" form in Virtuous's pop-up:
```yaml
actions:
  - { label: Give Now, href: /give/tech/, style: give, formId: a94d830d-a3c3-42e7-9156-d91ae8b7cfc0 }
```
`formId` is the `data-rd` value from Virtuous's embed code — from the editor or Virtuous, never
copied from memory or another page. The button stays the site's own rounded button with your
`label` ("Give Now", not Virtuous's square "Donate Now", which is hidden); once Virtuous has
loaded, a click opens the form in Virtuous's pop-up. `href` is where it goes until then and
wherever the form cannot load (previews on domains Virtuous has not registered).
When a page's design changes, keep the form id its old giving block or button used.

### video
```yaml
- type: video
  title: What is Church-Centric Bible Translation?
  provider: youtube          # youtube | vimeo
  id: VIDEO_ID               # just the id: dQw4w9WgXcQ or 1232161297
  hash: b9a8b8aab2           # unlisted Vimeo videos only: from the share link vimeo.com/1232161297/b9a8b8aab2
  caption: optional
  transcript: |-             # strongly encouraged: search and AI engines read transcripts, not video
    …
```

### giving — the Virtuous donation form
```yaml
- type: giving
  title: Give where most needed
  body: Text beside the form.
  formId: 16dec80a-ad5e-470e-ae62-4ed13821ccca   # the data-rd value from Virtuous's embed code
  image: give/side.jpg       # optional, shown beside the form on large screens
  imageAlt: …
```
The block renders its own `id="give-form"`. Give buttons open the pop-up, not this section.

Virtuous draws a form only once per page. The header's Give Now opens the general form (the
`/give/` page's, `16dec80a-…`) in a pop-up on every page, so a giving block in an ordinary page
needs a **different** form id. The home page has its own: `fa60c4fd-…`, a copy of the general form
("Home Page - Where Needed Most Donation Form Embed" in Virtuous Raise). A change made to one of
the two forms in Virtuous does not reach the other. Until Virtuous has a form for a page,
`formId: placeholder` draws a sample form, marked as a sample, whose Give now button opens the
general form in the pop-up.
`logo` / `logoAlt` put a program's official logo above the title (Whole Bible | Whole Nation:
`logo: logos/wbwn-horizontal.png`, `logoAlt: Whole Bible Whole Nation`).

Giving pages (`template: giving`) are checkout pages: their header has only the logo, "Secure
giving" and the phone number, and their footer is one line with the legal links, so nothing leads
away from the gift. With `variant: landing` the `tagline` follows the photo (unless there is a
`partnerLogo`), and the trust seals and `contact` sit under the form. Keep other sections off
these pages unless they help someone give.

### faq — questions and answers (adds FAQPage schema)
```yaml
- type: faq
  title: Frequently asked questions
  items:
    - q: What is a gateway language?
      a: |-
        Answer in Markdown.
```

### people — a team from `src/content/people/`
```yaml
- type: people
  title: Board of directors
  group: board               # matches `groups` in each person file
  layout: grid               # grid | list
```
Person file (`src/content/people/en/jane-doe.md`):
```yaml
---
name: Jane Doe
role: Executive Director
groups: [leadership]
order: 10
photo: people/jane-doe.jpg
photoAlt: Jane Doe
bio: |-
  Bio in Markdown.
---
```

Two more layouts:

- `leaders` (Leadership page): the person named in `featured` (their file name) opens the section
  in a large Deep Ocean panel with the whole bio; everyone else follows as rows of portrait,
  name, role and bio. A long bio shows its first lines and a "Read More" toggle.
- `mosaic` (Our Team page): a wall of large portraits with name and role on each photo. `notes`
  are short statements set as color tiles spread evenly through the wall; `closing` fills what
  is left of the last row. A "Find someone by name or role" field filters the wall.
  `highlights` (optional) adds buttons that light up one kind of work in place and dim everyone
  else: a person lights up when their role contains one of the words in `match`. Without
  JavaScript the search and buttons stay hidden and the whole wall shows. With no `title`, the
  section gets a heading only screen readers hear ("Our people").

```yaml
- type: people
  title: Board of Directors
  group: board
  layout: leaders
  featured: david-reeves
- type: people
  group: staff
  layout: mosaic
  notes:
    - We live across North America, Europe and South America.
  closing: And we hold it with open hands, knowing it is God who builds His church.
  highlights:
    - { label: Software, match: [software, tools] }
```

### groupPhoto — a group photo with the people named
Names the people in a group photo, left to right, as a list under the photo instead of a caption
paragraph. `person` (a file name in `src/content/people/`) adds that person's portrait, and their
name and role from that file when `name` or `role` is left out, so a title is kept in one place.
```yaml
- type: groupPhoto
  title: Equipping Team
  intro: optional
  image: people/equipping-team.jpg
  imageAlt: The seven members of the Equipping Team standing in front of a blue wall
  members:
    - person: sean-cooper                          # name and role from the people file
    - { name: A Guest, role: Volunteer }           # someone without a people file
```

### storyList / prayerList
```yaml
- type: storyList
  title: Stories from the field
  limit: 3                   # omit for all
  slugs: [the-angry-imam, gods-initiative-in-sudan]   # optional: hand-picked stories in this order
  region: africa             # optional filter
  showFilter: true           # region filter buttons (story index page)
- type: prayerList
  title: Pray with us
  limit: 4
  layout: journal            # optional. cards (default): featured panel, then cards.
                             # journal: heading beside the list, one calm row per request
                             # with its date as a calendar leaf (the pray page)
```

### resources — downloads and links
```yaml
- type: resources
  id: publications           # optional anchor (#publications)
  title: Publications
  variant: cards             # cards | list (financial report rows) | accordion
  items:
    - title: The Gateway Languages Strategy
      description: optional
      href: https://…pdf
      kind: pdf              # pdf | link | video | audio | book | app
      meta: 24 pages         # optional
      icon: download         # list only: download | magazine | statement | form
```
`list`: the item with an `image` is the report cover beside the list; two `list` blocks in a row
without a cover share one row.

### steps — numbered process
```yaml
- type: steps
  title: How churches translate
  items:
    - { title: Plan, body: … }
```

### gallery
```yaml
- type: gallery
  images:
    - { src: wbwn/chad-1.jpg, alt: …, caption: optional }
```

### signup — newsletter or prayer-calendar sign-up (Virtuous)
```yaml
- type: signup
  id: prayer-signup          # optional anchor
  title: Receive the monthly prayer calendar
  body: Short explanation.
  formId: 48E8DDDB-DF9D-46F0-9715-9CDD48C535CA   # the data-vform value from Virtuous's embed code
  orgId: '7243'              # data-orgId (sign-up forms use 7243; giving forms use 41649)
  variant: calendar          # optional. card (default) | band (photo beside: `image`, `imageAlt`)
                             # | calendar (one Ocean panel, the form on a white card: the pray page)
  fallback: { label: Contact us for the prayer calendar, href: /contact/ }
                             # calendar: shown in the form card if the form cannot load
```

### trust — ECFA, Candid, MinistryWatch
```yaml
- type: trust
  title: Give with confidence
```

### contactForm — address, phone (and the form when enabled)
```yaml
- type: contactForm
  title: optional H2
  intro: Reach us by mail, by phone or by email at …       # shown while the form is off
  formIntro: Use the contact form below to send us a message, or reach us by mail at:   # shown when it is on
```

### embed — a third-party iframe (use sparingly)
```yaml
- type: embed
  title: 2025 annual report
  src: https://heyzine.com/flip-book/5ebaad78c0.html
  aspect: 4 / 3
```

### sweetBooks — the Sweet Publishing book index

## Design-system blocks

### scrollStory — one story in parts, pinned while scrolling
```yaml
- type: scrollStory
  id: one-story          # optional anchor
  title: One story from Islands-Asia
  intro: One sentence under the title.
  parts:                 # 2 to 4
    - label: The need    # shown in the progress bar
      figure: '34'       # optional very large number…
      unit: of 700+      # …and a smaller unit after it
      figureTone: muted  # muted | ocean | inspire
      title: language groups with a complete Bible
      quote: '“A person’s words, in PT Serif.”'
      body: Markdown.
      image: stories/photo.jpg
      imageAlt: What the photo shows
      imagePosition: 50% 20%   # optional focal point
```
Visitors who prefer reduced motion, and narrow screens, see the parts stacked. A part's
`quotePosition: after` puts its quote after the body (when the quote answers the body).

### portfolioGrid — the four portfolios
Text per portfolio (`transformation`, `innovation`, `catalyzation`, `equipping`), optional
`title`, `intro`, `background: mist`, `equippingAction` (button label), `equippingHref`
(`/give/` opens the pop-up giving form) and `lines` (a plain one-line meaning under each
portfolio name: `lines: { transformation: …, innovation: …, catalyzation: …, equipping: … }`).
Names, colors and links come from `src/lib/portfolios.ts`.

### portfolioNav — the row of the four portfolios under a portfolio page's hero (no fields)

### takeaway — one line introduced by the four-dot marker (`text`, `background`)

### pillars — cards with the Inspire notch (`title`, `intro`, `items: [{title, body}]`, `takeaway`)

### beforeAfter — "By hand" / "With the tool" toggle
`before` and `after` each have `label`, `figure`, `text`; optional `person: {name, role, image, imageAlt}`.

### testimonials — voices from the field
`title`, `visible` (how many show before "Show more voices"), and `items` with `title` (the
person and place), `image`, `imageAlt`, `body` (narration in our voice, set in the sans face)
and `quote` (the person's own words, set in PT Serif). Give each item a body, a quote, or both;
never put our narration inside `quote`. Add `name` (the person and place, e.g. "Ibrahim, South
Sudan") when `title` is a headline rather than a name: the headline then sits above the quote
and the name signs it. Write quotes without quotation marks; the page adds them.

`layout: circle` (the home page) sets the portraits in a ring around one voice at a time, with
"Previous"/"Next" buttons; `visible` is not used. Each item may add `pull`: one sentence of the
person's own words, copied exactly (use … where you cut), shown large in the middle of the ring
(the first sentence otherwise). `imagePosition` (e.g. `'60% 20%'`) moves the crop when a face
sits off-centre in the round portrait.

The giving block takes `designation`: one line beside the form saying where the gift goes by
default.

### popupHero — "Make something new" (Sweet Publishing page)
`title` (the page's h1), `body` (one line in PT Serif), `original` (`sweetImage`, a Sweet
Publishing image name such as `41_Mk_06_13_RG`; `alt`; `caption`; optional `href`) and
`popupCaption`. The original sits like a printed photo with an arrow to the Open Bible Stories 30
paper pop-up, which was cut from it. The pop-up (`src/components/ui/PaperStory.astro`, from
openbiblestories.org) plays once when it scrolls into view; one per page.

### downloads — files to download
`title`, `body`, `files: [{label, note, href}]` (`note` is the size, e.g. "4GB zip file") and
an optional `aside: {title, body}` beside them, such as terms of use. Takes an `id`.

### giveBand — the closing give section
`title`, `body`, `action`, `image`, `imageAlt`. Pages get one automatically (see above).
`secondaryAction` adds a quieter outline button beside the first (e.g. Give monthly).
`imageLayout: banner` runs a wide group photo across the top of the band instead of beside it
(cropped to 3:1, so only the outer edges are trimmed; choose a photo whose faces sit in its upper
two thirds, as it fades into the band below them). `trust: false` leaves out the accountability
lines under the button (the Our Team page).
`action` and `secondaryAction` take a `formId` like any button (see "A campaign's Give button"):
on a page whose hero Give button opens a campaign's Virtuous form, give the band's Give button the
same `formId`, so both buttons reach the same form (translationCore, BT Servant):
```yaml
- type: giveBand
  title: Help equip disciple-makers with BT Servant
  action: { label: Give to BT Servant, href: /give/bt/, style: give, formId: 64b2fc9b-3a55-4c47-bea0-d600bf8b5ffb }
```

### invitation — an invitation to join or get in touch
A heading, the invitation set large, a line or two under it (`body`), rows of related `links`
(`label`, `description`, `href`) and a white panel beside it (`aside`: `title`, `body` and
`details`, each `label`, `value` and an optional `href`; `mailto:` and `tel:` links get the mail
and phone icons). Takes an `id` and `background` (`mist`, the default, or `white`). The Our Team
page's Careers section (`/careers/` redirects to `/our-team/#careers`):

```yaml
- type: invitation
  id: careers
  title: Careers
  lead: Do you love Jesus and want to serve with ...
  links:
    - { label: Statement of Faith, href: /statement-of-faith/ }
  aside:
    title: Career Opportunities
    details:
      - { label: Email, value: info@unfoldingword.org, href: "mailto:info@unfoldingword.org" }
```
`imagePosition` (optional, CSS object-position such as `70% 60%`) keeps the subject in frame
when the photo is cropped.

### logoGrid — partner logos (`title`, `body`, `titleImage`, `titleImageAlt`, `logos: [{image, alt, href}]`)

`layout: marquee` (the home page) runs the logos past in one row on a loop; it stops under the
pointer or on keyboard focus, and has a pause button. With reduced motion it stands still.

Cards also take `variant: tiles` (dark project tiles; add `filter: true` and an item `label`
such as a region for filter buttons), `voices` (testimonial wall) and `leaders` (quotes with
round photos). `cards`, `cta`, `split` and `scrollStory` accept an `id` for in-page links.
Videos (the `video` block, and `video` inside `split` or `cards`) take an optional `poster`
photo shown behind the play button; Vimeo has no public still, so set one.

### verses — Bible verses beside what they mean for the reader
```yaml
- type: verses
  id: in-you                # optional anchor
  title: What changes in you
  intro: One or two sentences under the title.
  image: about/uganda-group.jpg   # optional photo beside the title
  imageAlt: What the photo shows
  background: tint          # tint (the page's portfolio tint; Mist without one) | mist | white
  items:
    - verse: I planted the seed and Apollos watered it, but God made it grow.
      reference: 1 Corinthians 3:6 (BSB)
      title: Joining what God is already doing
      body: A few sentences in Markdown.
  actions: []               # optional buttons under the list
```
The verse is set large in PT Serif with the reference under it, the heading and text beside it
(stacked on phones). Copy Scripture exactly from the translation named in `reference` (the site
quotes the BSB) and write it without quotation marks; the page adds them. Used on Equipping
Partners.

### statement — a belief set as type (About: vision, mission)
`title` (the h2), `id` (anchor, e.g. `vision`), and a `variant`:

- `vision` — `lines` set very large with a short Kindle rule between them, then an optional
  wide `image` + `imageAlt` under them.
- `points` — the Ocean band: `title` beside `points`, short statements in two columns; a
  leading "…" shows in Kindle.
- `mission` (default) — `body` (Markdown) as one large centred statement under a small title
  (no title column, so it breaks a run of side-by-side sections). `**bold**`
  is the heaviest weight; `*emphasis*` is set in PT Serif (use it for a Scripture line).

```yaml
- type: statement
  variant: vision
  id: vision
  title: Our Vision
  lines: [The Church in Every People Group, The Bible in Every Language]
  image: about/students-with-books.jpg
  imageAlt: …
```

### valuesList — named statements beside one photo (core values, strategy)
`title`, `intro`, `id`, `image`, `imageAlt`, `imagePosition` (`start` default, or `end`),
`background` (`white` or `mist`), `items: [{title, body}]`. `marker: dots` (default) gives each
item the four-dot marker with its own dot lit and sets the titles large (use for up to four
values); `marker: none` gives plain question-and-answer rows. On wide screens the photo stays in
view beside the list (shown 4:3, so a wide group photo still shows the group). With no `image`,
the title sits above the list and each `marker: none` row sets its question beside its answer.

### options — a few ways to do one thing, side by side (Planned Giving)
Two to four ways compared in one white panel, divided by hairlines: each with the four-dot
marker (its own dot lit), its name, what it is (`what`) and, optionally, how it works (`how`).
On wide screens the ways sit in columns with their rows lined up; on phones they stack. `labels`
names the two rows (leave it out for unlabelled rows). Not for steps in order (use `steps`).
`background`: `mist` (default) or `white`. Takes an `id`.

```yaml
- type: options
  id: ways
  title: Ways to Give a Legacy Gift
  intro: These options let you include … in your estate or long-term giving.
  labels: { what: What it is, how: How it works }
  items:
    - title: Bequest in a will or trust
      what: Name unfoldingWord to receive a set amount, …
      how: A bequest can be changed during your lifetime and costs nothing to put in place.
```

### linkIndex — a short index of related pages
`title`, `intro`, `id`, `background` (`white` or `mist`), `items: [{title, description, href}]`.
One large row per page with an arrow; keep it to a handful of links.

### accountability — the stewardship statement beside the trust seals
`title` (set large on an Ocean band), `body` (Markdown, under it) and an optional `id`. The three
seals (ECFA, Candid, MinistryWatch) come from `SITE.trust` in `src/lib/site.ts` and sit beside the
text as linked rows. Used on Financial Information.

### reportArchive — reports by year (Financial Information)
```yaml
- type: reportArchive
  id: earlier-years          # anchor of the archive table
  archiveTitle: Earlier Years
  labels:                    # optional; English defaults (translate on translated pages)
    year: Year
    report: Annual Report
    download: Download Annual Report
    magazine: View Annual Report as a Magazine
    magazineShort: Magazine
    audit: Audited Financial Statement
    form990: 990 Forms
    pdf: PDF
    none: Not published      # read to screen readers where a year has no document of that type (a dash is shown)
  years:                     # newest first; the first year is featured
    - year: 2025
      title: 2025 Financials # featured year's heading (default: the year)
      subtitle: Light in the Darkness   # optional, the report's name (PT Serif)
      image: about/annual-report-2025.jpg
      imageAlt: Cover of …   # required with an image
      report: /wp-content/uploads/…pdf
      magazine: https://heyzine.com/flip-book/…
      audit: /wp-content/uploads/…pdf
      form990: /wp-content/uploads/…pdf
```
The first year is shown large: its cover, the report and magazine as buttons and the other
documents as rows. The rest form one table with a column per document type (a card per year on
phones). Each year's row has the anchor `#financials-<year>` (or the year's own `id`). To add a
new year, put it at the top of `years`; last year moves into the table by itself.

### topicPath — a guided path through a group of pages (the /ccbt/ hub)
`title`, `intro`, `items: [{href, title, text, image, imageAlt}]`. Numbered stops along a line
on a Mist ground, one column on phones and two on wide screens. Each stop takes the linked
page's own hero title, description and hero photo unless you set `title`, `text` or `image`.

```yaml
- type: topicPath
  title: Explore the topics
  items:
  - href: /ccbt/church-centric-vs-bible-centric/
  - href: /ccbt/establishing-the-church/
```

### program — one program and the parts that nest in it (Innovation: Servant.Bible)
`title`, `intro` (Markdown), `id`, `background` (`white` or `mist`), `actions`, and
`parts: [{id, title, summary, body, impact, image, imageAlt, video, items, quote, actions}]`.
On wide screens the title, intro, an index of the parts (each `title` with its one-line
`summary`) and `actions` hold still at inline-start while the parts pass beside them; the index
marks the part in view. Each part is a title, a photo or `video` (same fields as split), Markdown
`body`, the "Impact:" line, `items` (a few names set large, e.g. languages), a person's own words
(`quote: {text, attribution, href, linkLabel}`, from a content file only) and buttons. A part's
`id` is its anchor (`/innovation/#book-packages`).

```yaml
- type: program
  id: servant-bible
  title: Servant.Bible
  intro: Servant.Bible is the program that holds …
  parts:
    - id: greek-new-testament
      title: Greek New Testament
      summary: A peer-reviewed, open-license edition of the New Testament in Greek.
      image: what-we-do/man-reading-book.jpg
      imageAlt: …
      body: …
```
Innovation is given to as one fund: its program and parts carry no Give buttons of their
own; the page's hero and closing call to action say "Give to Innovation" (see "Giving on
Innovation pages" below).

### getStarted — where to get or use a program (translationCore, BT Servant, OBS)
`title`, `intro` (Markdown), `id`, `background` (`mist`, the default, or `white`), `primary` and
up to three `more`. Each path is `{title, body, href, label, image, imageAlt, logo, logoAlt}`.
`primary` is the one destination, set large as a single link card: its photo or screenshot
beside its name, a line, and a button with `label`; an outside address also shows its domain
(openbiblestories.org) so the reader knows they are leaving the site. `more` are quieter paths
as rows under it (no photos). Use it for the program's own site or app, not for giving.

```yaml
- type: getStarted
  title: How will you use Open Bible Stories?
  intro: Open Bible Stories is being used effectively with everyone from …
  primary:
    title: openbiblestories.org
    body: Read it online, download a copy, …
    href: 'https://www.openbiblestories.org'
    label: Read Open Bible Stories
    image: obs/obs-website.jpg
    imageAlt: …
  more:
    - title: Make something new with the illustrations
      body: …
      href: /sweet-publishing/
      label: Browse the illustrations
```

### Giving on Innovation pages
The Innovation page offers one choice: **Give to Innovation**, never a program
inside it. Its Give buttons link to `/give/tech/` with `style: give` and open that page's Tools
and Tech form in the portfolio's pop-up (`giveHref` and `formPage` in `src/lib/portfolios.ts`).

The program pages keep the real form of their own giving page through `giveDialog`:
translationCore gives to Tools and Tech (`give/tech`), BT Servant to BT Servant (`give/bt`), and
Open Bible Stories to Servant.Bible (`give/slr`). Each carries its own `giveBand`, so the default
"Give to Innovation" band does not appear on them.

### projectBrief — one project of a program (Whole Bible | Whole Nation country pages)
The story of the project beside a column that holds still on wide screens: a person's own words,
the prayer request and the Give button. The first paragraph of `body` is set as the lead. In
`figures` the first item is the whole (population, drawn as a full bar); an item with
`share: true` is drawn as its part of that bar. Population and people-group figures follow
Joshua Project's country page (Population Total, People Groups Unreached) and are the same
everywhere the page's text repeats them; `figuresSource` is a small line under the figures naming
the source and month. People Impacted is the program's own figure. `note` is a quiet panel under the text (Iran:
giving by check). `quote` comes from a story file only, word for word, with the name the story
uses (keep "(pseudonym)" where the story says so); `prayer.id` (default `pray`) is the anchor the
hero's "Pray for …" button links to. `donateFormId` works as on the project hero: the first Give
button opens that Virtuous form.

```yaml
- type: projectBrief
  title: Project Overview
  body: |-
    Support our church network partner’s goal of …

    **Benin** has 62 people groups …
  figuresTitle: At a Glance
  figures:
    - { value: 14,959,000, label: Population }
    - { value: 2,500,000, label: People Impacted, share: true }
    - { value: '11', label: Unreached people groups }
  figuresSource: 'Population and people group figures: Joshua Project, December 2026'
  quote:
    text: “Our people are story-crazy people. …”
    name: Charles Z
    role: Whole Bible, Whole Nation partner, Benin
    image: home/field-charles.jpg      # optional, shown as a small round portrait
    imageAlt: …
    href: /stories/overcoming-obstacles-to-the-gospel-in-benin/
    linkLabel: Read Charles’ story
  prayer:
    title: Pray for Benin
    body: In Benin, many of our ministry partners …
    href: /pray/
    linkLabel: All prayer requests
  actions:
    - { label: Give Now, href: https://give.unfoldingword.org/, style: give }
  donateFormId: …                      # the page's own form id, as on its hero
```

The country pages open with `hero` `variant: project` and the program's logo on a white plate:
`logo: logos/wbwn-stacked.png`, `logoAlt: Whole Bible Whole Nation`, `logoHref: /transformation/`.
Use the official logo files in `src/assets/images/logos/` (`wbwn-horizontal`, `wbwn-stacked`,
`wbwn-mark`); never type the name as a logo. The logo's lettering is Ocean, so on a dark ground it
always sits on its white plate.

### projectFamily — the other projects of a program
The program's logo and a heading, then a tile for each page in `pages` (its hero photo, place
name and line, read from that page). The page showing the block is left out of its own list, so
every country page can carry the same list. Keep Iran last (never the featured example).

```yaml
- type: projectFamily
  title: More Whole Bible | Whole Nation projects
  logo: logos/wbwn-horizontal.png
  logoAlt: Whole Bible Whole Nation
  logoHref: /transformation/
  pages: [wbwn/benin, wbwn/sudan, wbwn/islands-asia, wbwn/chad, wbwn/se-asia, wbwn/iran]
```

## Guide pages (Church-Centric Bible Translation)

The pages listed in `CCBT_SECTION` (`src/lib/site.ts`, in reading order) use a reading layout
(`src/components/templates/GuideArticle.astro`): a Deep Ocean masthead with the hero's title,
the reading time and the hero photo (the page's `description` is not shown there: it is used for
the meta tags, the "Explore the topics" cards and "Next in this guide", so each page opens with an
answer-first paragraph instead); the section's pages in a rail beside the text
(sticky from 64rem, a compact bar under the header on phones) with an "On this page" list built
from the `##` headings; the Markdown body at a 40rem measure; and "Next in this guide" at the end.
A `>` quote in the text shows as a Mist definition panel; tables are framed, and on phones each
row shows as a card with its cells under their column headings; the lists under
"Related pages" and "Further reading" show as rows of links. Other sections (a `topicPath`) render
full width above the text; a page with no body (the FAQ) shows its blocks in the text column.

### Article insets

`insets:` in a guide page's front matter places blocks inside the Markdown text. Each takes
`section` (the text of a `##` heading, or `''` for the text before the first heading) and an
optional `after` (place it after that many paragraphs, lists, tables or `###` headings of the
section; `0` is right under the heading). Without `after` it closes the section. A name that is
not a heading of the page fails the build and lists the headings.

- `keyPoints` — `replaces`, `title`, `ground: white | mist`. Named points (principles, key
  results) between hairlines; on a `mist` panel it also takes the margin beside the text on wide
  screens. Keep the points in the Markdown and set `replaces` to the number of blocks they take
  right after `after`: a list whose items read `Name: text`, or paragraphs that open with a bold
  name (`**Name.** text`). The inset shows them in their place, so the wording stays in the text
  for search, AI and translation. (`items: [{title, body}]` in the front matter also works, for points that are
  not in the text.) Leave `title` out when the sentence before already introduces the list.
- `pullQuote` — `quote`, `source`. A line from the text set large in PT Serif. Real wording only;
  screen readers skip it, since the line is already in the text.
- `sequence` — `replaces: 1`, `emphasize`, `title`. Orders of work side by side. Keep the
  Markdown table (`| Label | Step → Step → Step | note |`) and set `replaces: 1` to show it as
  the sequence; `emphasize` names the row the page argues for (its steps are filled). (`rows:
  [{label, steps, note, emphasis}]` also works for a sequence that is not in the text.) Each step
  has one color on every page: Engage Kindle, Produce Cultivate, Publish Inspire.
- `branches` — `title`, `groups: [{label, body, emphasis, children: [{label, body, emphasis}]}]`
  (two or three groups), `caption`. A simple map of categories.
- `relatedStories` — `slugs` (one to three story file names), `title`. One story sits in the
  margin beside the text on wide screens, next to the text that follows it; pick stories whose
  content shows the idea. Place it early in a section (`after: 0` or `1`), not right before a
  `keyPoints` panel, and keep single stories a few paragraphs apart: notes that come too close
  stack and drift away from their text. In a short closing section use two stories instead (they
  show in the text column). A story placed right under a heading moves below the first
  paragraph on phones and tablets, so the section still opens with its text; in the margin it
  stays beside that first paragraph. The security phrase shows once,
  under the first stories on the page. The margin is kept only on pages that have a single story.
  Give each guide page its own hero photo: it also shows on the hub's topic path and on the
  previous page's "Next in this guide" card.
- `figure` — `image` + `imageAlt`, or `video: {provider, id, hash, title, poster}`, and `caption`.
- `sources` — `title`, `body`, `items: [{title, href, meta}]` (one to six), `link: {label, href}`.
  The documents a page is drawn from, as a framed panel: each item a row linking to its entry on
  the Publications page (`/publications/#grand-strategy`, `#U2E`, `#TRTR`, `#TGLS`,
  `#when-the-church-translates`, `#seven-big-rocks`, `#equipping-servants`, `#letting-go`,
  `#christian-commons`), `meta` the author and year, and `link` the way to every publication. Place
  it near the top (`section: ''`, `after: 1`) when the page summarizes a document; the "Further
  reading" list still closes the page.

```yaml
insets:
- type: keyPoints        # the seven bold-name paragraphs after the first paragraph
  section: The missiology
  after: 1
  replaces: 7
- type: sequence          # the Markdown table after the first paragraph
  section: Church-centric and Bible-centric sequences
  after: 1
  replaces: 1
  emphasize: Church-centric
- type: relatedStories
  section: The paradigm
  after: 1
  slugs: [life-change-in-southeast-asia]
- type: sources           # under the opening paragraph
  after: 1
  title: Read the source documents
  items:
  - { title: unfoldingWord Grand Strategy, meta: 'Version 16, 2025', href: /publications/#grand-strategy }
  link: { label: All publications, href: /publications/ }
```

## Stories

```yaml
---
title: The angry imam
description: How Open Bible Stories in a Chadian language calmed a hostile village. (50–200 chars)
date: 2024-05-03
region: africa          # africa | asia | eurasia | latin-america | middle-east | pacific | south-asia | worldwide
country: Chad           # optional
image: stories/the-angry-imam.jpg
imageAlt: …
excerpt: One or two sentences for story cards (optional; description is used otherwise).
sensitive: false        # true if it names people or places in a security-sensitive region
redirectFrom: [/open-bible-stories/the-angry-imam/]
---
Story text in Markdown.
```

A story with a video is an `.mdx` file (same frontmatter) that places the player in the text:

```mdx
import VideoFrame from '../../../components/ui/VideoFrame.astro';

Paragraph…

<VideoFrame provider="youtube" id="FrTFf2he2ww" title="Ibrahim's story" />
```

## Prayer requests

```yaml
---
title: Checkpoints in Iran
description: …
date: 2026-10-02
region: middle-east     # optional
image: prayer/checkpoints.jpg   # optional
imageAlt: …
related: [travel-in-south-sudan]   # optional: up to 3 slugs listed under "Related"
redirectFrom: []
---
Prayer request text.
```

## Translations

Copy the English file to the same path under the locale folder (`src/content/pages/es/give.md`),
translate the text values (not the keys, `type`s, `href`s, image paths or `formId`), and set
`translationStatus: draft`. A native reader changes it to `reviewed` after checking it. Until a
page has a translation, its locale URL shows the English text with the menus in that language.
Interface strings (menus, buttons) are in `src/i18n/ui/<locale>.json`.
