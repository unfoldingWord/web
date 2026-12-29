import media from '../data/media.json';

// Facts about the organization, used by the header, footer and JSON-LD.
// Change them here, not in components.

export const SITE = {
  name: 'unfoldingWord',
  url: 'https://unfoldingword.org',
  legalName: 'unfoldingWord',
  ein: '14-1888977',
  foundingDate: '2013',
  email: undefined as string | undefined,
  // The office phone, used everywhere except giving pages.
  telephone: '+1-407-900-3005',
  telephoneDisplay: '407.900.3005',
  telephoneHref: 'tel:+14079003005',
  // The phone for donors, shown on giving pages (the giving header).
  givingTelephoneDisplay: '407.604.0883',
  givingTelephoneHref: 'tel:+14076040883',
  address: {
    streetAddress: '13485 Veterans Way, Suite 460',
    addressLocality: 'Orlando',
    addressRegion: 'FL',
    postalCode: '32827',
    addressCountry: 'US',
  },
  // The address as the footer's copyright line writes it (production wording).
  addressDisplay: '13485 Veterans Way Suite 460, Orlando, FL 32827',
  // Google Tag Manager container. GA4 is configured inside it. Loaded only
  // on the production hostname (see Analytics.astro).
  gtmId: 'GTM-KS32FPTM',
  productionHost: 'unfoldingword.org',
  // Virtuous giving
  virtuousOrgId: '41649',
  virtuousEmbedSrc: 'https://cdn.virtuousraise.org/embed/embed.js',
  givingFallbackUrl: 'https://give.unfoldingword.org/',
  // R2 bucket for Sweet Publishing images and uploads — see src/data/media.json.
  mediaBase: media.base,
  social: {
    facebook: 'https://www.facebook.com/unfoldingWord/',
    instagram: 'https://www.instagram.com/unfoldingword/',
    youtube: 'https://www.youtube.com/@unfoldingWord',
    linkedin: 'https://www.linkedin.com/company/unfoldingword',
    x: 'https://x.com/unfoldingWord',
  },
  // Third-party profiles that confirm who we are (schema.org sameAs).
  profiles: [
    'https://www.facebook.com/unfoldingWord/',
    'https://www.instagram.com/unfoldingword/',
    'https://www.youtube.com/@unfoldingWord',
    'https://www.linkedin.com/company/unfoldingword',
    'https://x.com/unfoldingWord',
    'https://github.com/unfoldingWord',
    'https://app.candid.org/profile/6946577/unfoldingword-14-1888977/',
    'https://db.ministrywatch.com/ministry.php?ein=141888977',
  ],
  // Footer badges and the giving trust list. `badge` is a local copy of the
  // seal (src/assets/images/brand/) or, for Candid, the live seal image that
  // Candid updates each year; `alt` describes the seal image.
  trust: [
    {
      name: 'ECFA',
      href: 'https://www.ecfa.org/Standards.aspx',
      label: 'Accredited member of the Evangelical Council for Financial Accountability',
      badge: 'ecfa',
      alt: 'ECFA accredited seal: the letters ECFA on a blue disc inside a white ring',
      newTab: false,
    },
    {
      name: 'Candid',
      href: 'https://app.candid.org/profile/6946577/unfoldingword-14-1888977/',
      label: 'Candid (GuideStar) Platinum Seal of Transparency',
      badge: 'https://widgets.candid.org/TransparencySeal/6946577/svg',
      alt: 'Candid Platinum Transparency seal for the current year',
      newTab: true,
    },
    {
      name: 'MinistryWatch',
      href: 'https://db.ministrywatch.com/ministry.php?ein=141888977',
      label: 'MinistryWatch 100% Give With Confidence rating',
      badge: 'ministrywatch',
      alt: 'MinistryWatch 2026 Give With Confidence seal in a gold rope ring',
      newTab: true,
    },
  ],
  annualReportUrl: 'https://heyzine.com/flip-book/5ebaad78c0.html',
} as const;

// Interface strings as each locale's own file has them, before English fills
// the gaps. The header and footer use this to mark a string that falls back
// to English with lang="en" dir="ltr", so a right-to-left page keeps its
// punctuation on the correct side.
const OWN_UI = import.meta.glob<Record<string, unknown>>('../i18n/ui/*.json', { eager: true, import: 'default' });

/** True when `locale`'s own file has the string at `path` (e.g. 'nav.pray'). */
export function ownsUiString(locale: string, path: string): boolean {
  if (locale === 'en') return true;
  let v: unknown = OWN_UI[`../i18n/ui/${locale}.json`];
  for (const k of path.split('.')) v = v && typeof v === 'object' ? (v as Record<string, unknown>)[k] : undefined;
  return typeof v === 'string' && v !== '';
}

/** Attributes for an element holding a UI string that may be an English fallback. */
export function fallbackAttrs(locale: string, path: string): { lang?: string; dir?: 'ltr' } {
  return ownsUiString(locale, path) ? {} : { lang: 'en', dir: 'ltr' };
}

// Main navigation. Labels are keys into src/i18n/ui/{locale}.json → nav.
// Paths are English paths; the header localizes them. An item with children
// is a dropdown; a child with children opens a flyout.
export interface NavItem {
  key: string;
  href?: string;
  external?: boolean;
  children?: NavItem[];
}

export const NAV: NavItem[] = [
  // What We Do follows the What We Do menu on unfoldingword.org as of
  // December 2026, item for item, with For Translators as a flyout. The
  // portfolio pages (Transformation, Innovation, Equipping Partners) are still
  // built but are not in the menu.
  {
    key: 'whatWeDo',
    children: [
      { key: 'overview', href: '/overview/' },
      { key: 'wbwnMenu', href: '/wbwn/' },
      { key: 'tools', href: '/tools-technology/' },
      { key: 'slrMenu', href: '/strategic-language-resources/' },
      { key: 'obs', href: '/obs/' },
      { key: 'catalyzation', href: '/catalyzation/' },
      { key: 'storiesFromTheField', href: '/stories/' },
      {
        key: 'forTranslators',
        href: '/for-translators/',
        children: [
          { key: 'content', href: '/for-translators/content/' },
          { key: 'translatorTools', href: '/for-translators/tools/' },
          { key: 'training', href: '/for-translators/training/' },
        ],
      },
    ],
  },
  {
    key: 'aboutMenu',
    children: [
      { key: 'about', href: '/about/' },
      { key: 'uwStrategicOverview', href: '/ccbt/strategic-overview/' },
      { key: 'statementOfFaith', href: '/statement-of-faith/' },
      { key: 'leadership', href: '/leadership/' },
      { key: 'team', href: '/our-team/' },
      { key: 'financial', href: '/financial-information/' },
    ],
  },
  {
    key: 'getInvolved',
    children: [
      { key: 'pray', href: '/pray/' },
      { key: 'giveToday', href: '/give/' },
      { key: 'monthlyGiving', href: '/give/monthly/' },
      { key: 'plannedGiving', href: '/give/planned-giving/' },
      // Contact sits here rather than on the bar: getting in touch is a way
      // to get involved, and the About menu is already long.
      { key: 'contact', href: '/contact/' },
    ],
  },
];

// The Church-Centric Bible Translation pages, in reading order: the
// "In this section" list beside each of them and the "Next in this guide"
// link that ends each one (templates/GuideArticle.astro).
export const CCBT_SECTION: NavItem[] = [
  { key: 'ccbt', href: '/ccbt/' },
  { key: 'ccbtVs', href: '/ccbt/church-centric-vs-bible-centric/' },
  { key: 'establishing', href: '/ccbt/establishing-the-church/' },
  { key: 'equipping', href: '/ccbt/equipping-servants/' },
  { key: 'trustworthy', href: '/ccbt/trustworthy-and-trusted/' },
  { key: 'gatewayLanguages', href: '/ccbt/gateway-languages/' },
  { key: 'openLicensed', href: '/ccbt/open-licensed-biblical-content/' },
  { key: 'howChurchesTranslate', href: '/ccbt/how-churches-translate/' },
  { key: 'uwStrategicOverview', href: '/ccbt/strategic-overview/' },
  { key: 'glossary', href: '/ccbt/glossary/' },
  { key: 'faq', href: '/ccbt/faq/' },
];

// Footer link columns. Headings and labels are keys into
// src/i18n/ui/{locale}.json → footer. The "What we do" column is built from
// the portfolios (src/lib/portfolios.ts) in Footer.astro.
export interface FooterColumn {
  key: string;
  links: NavItem[];
}

export const FOOTER_LINKS: FooterColumn[] = [
  {
    key: 'about',
    links: [
      { key: 'leadership', href: '/leadership/' },
      { key: 'team', href: '/our-team/' },
      { key: 'ccbt', href: '/ccbt/' },
      { key: 'financial', href: '/financial-information/' },
      { key: 'careers', href: '/our-team/#careers' },
      { key: 'contact', href: '/contact/' },
    ],
  },
  {
    key: 'getInvolved',
    links: [
      { key: 'waysToGive', href: '/give/' },
      { key: 'giveMonthly', href: '/give/monthly/' },
      { key: 'plannedGiving', href: '/give/planned-giving/' },
      { key: 'pray', href: '/pray/' },
      { key: 'stories', href: '/stories/' },
    ],
  },
];
