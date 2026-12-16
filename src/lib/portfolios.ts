// The four portfolios the work is presented in (docs/design-system/README.md).
// Servant.Bible (the strategic language resources: Greek New Testament,
// Book Packages, Foundations BT, Open Bible Stories) and Tools and Technology
// both sit inside Innovation. Unrestricted giving is called Equipping Partners on the public
// site; do not use the word "unrestricted".
//
// The keys are the internal names (the impact model). The site shows donor names
// instead (src/i18n/ui/*.json → nav): transformation = Reach the Unreached,
// innovation = Tools for Translators, catalyzation = Train Church Leaders.
//
// `key` is what content files write (`portfolio: innovation`); the CSS class
// `pf-<key>` sets the portfolio color (src/styles/global.css).
export const PORTFOLIO_KEYS = ['transformation', 'innovation', 'catalyzation', 'equipping'] as const;
export type PortfolioKey = (typeof PORTFOLIO_KEYS)[number];

export interface Portfolio {
  key: PortfolioKey;
  /** Interface-string key under nav (src/i18n/ui/*.json). */
  navKey: string;
  href: string;
  /** Where "Give to this portfolio" goes. On a page of the portfolio, a
   *  link to it inside the page opens the pop-up giving form instead
   *  (src/components/site/GiveDialog.astro). */
  giveHref: string;
  /** The giving page whose Virtuous form the pop-up shows (its English
   *  content id under src/content/pages/en/). Without one the pop-up shows
   *  a sample form until Virtuous has a form for the portfolio. */
  formPage?: string;
}

export const PORTFOLIOS: Portfolio[] = [
  { key: 'transformation', navKey: 'transformation', href: '/reach-the-unreached/', giveHref: '/give/wbwn/', formPage: 'give/wbwn' },
  // Innovation is given to as one fund ("Give to Innovation"), not per
  // program. Virtuous has no Innovation form yet, and no other form may stand
  // in for it (each existing one is designated to something else). Until the
  // editor supplies one, the pop-up says online giving is not set up and
  // sends the donor to Contact Us (giveHref). Then add a give/tools-for-translators
  // giving page with that formId, set giveHref '/give/tools-for-translators/' and
  // formPage 'give/tools-for-translators', and point the Give buttons in
  // tools-for-translators.md at /give/tools-for-translators/.
  { key: 'innovation', navKey: 'innovation', href: '/tools-for-translators/', giveHref: '/contact/' },
  { key: 'catalyzation', navKey: 'catalyzation', href: '/train-church-leaders/', giveHref: '/give/cc/', formPage: 'give/cc' },
  { key: 'equipping', navKey: 'equippingPartners', href: '/equipping-partners/', giveHref: '/give/', formPage: 'give' },
];

export const portfolio = (key: PortfolioKey) => PORTFOLIOS.find((p) => p.key === key)!;
