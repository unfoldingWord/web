// Splits a page's rendered Markdown into its `##` sections and each section
// into its top-level blocks (paragraphs, lists, tables, quotes, `###`
// headings), so the guide layout (templates/GuideArticle.astro) can place
// article insets between them and build the "On this page" list.

export interface ArticleSection {
  /** The h2's id ('' for the text before the first heading). */
  id: string;
  /** The h2's text, tags stripped. */
  title: string;
  /** The h2 element itself ('' for the opening text). */
  heading: string;
  /** Top-level blocks after the heading, in order. */
  blocks: string[];
}

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);

/** Top-level elements of an HTML fragment (text between them is dropped
 *  when it is only whitespace, kept with the next element otherwise). */
export function topLevelBlocks(html: string): string[] {
  const out: string[] = [];
  const tag = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][a-zA-Z0-9-]*)\b[^>]*?(\/?)>/g;
  let depth = 0;
  let start = 0;
  let m: RegExpExecArray | null;
  while ((m = tag.exec(html))) {
    if (m[0].startsWith('<!--')) continue;
    const [, closing, name, selfClosing] = m;
    const lower = name.toLowerCase();
    if (closing) {
      depth = Math.max(0, depth - 1);
      if (depth === 0) {
        const piece = html.slice(start, tag.lastIndex).trim();
        if (piece) out.push(piece);
        start = tag.lastIndex;
      }
    } else if (!VOID.has(lower) && !selfClosing) {
      depth++;
    } else if (depth === 0) {
      const piece = html.slice(start, tag.lastIndex).trim();
      if (piece) out.push(piece);
      start = tag.lastIndex;
    }
  }
  const rest = html.slice(start).trim();
  if (rest) out.push(rest);
  return out;
}

const stripTags = (s: string) =>
  s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#39;|&#x27;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();

export function splitArticle(html: string): ArticleSection[] {
  const blocks = topLevelBlocks(html);
  const sections: ArticleSection[] = [{ id: '', title: '', heading: '', blocks: [] }];
  for (const b of blocks) {
    const h2 = /^<h2\b([^>]*)>([\s\S]*?)<\/h2>$/i.exec(b);
    if (h2) {
      const id = /\bid="([^"]*)"/.exec(h2[1])?.[1] ?? '';
      sections.push({ id, title: stripTags(h2[2]), heading: b, blocks: [] });
    } else {
      sections[sections.length - 1].blocks.push(b);
    }
  }
  return sections;
}

/** The section an inset names: by heading text or id, case-insensitive;
 *  '' (or "intro") is the text before the first heading. */
export function findSection(sections: ArticleSection[], name: string): number {
  const want = name.trim().toLowerCase().replace(/^#+\s*/, '');
  if (!want || want === 'intro') return 0;
  return sections.findIndex((s, i) => i > 0 && (s.id.toLowerCase() === want || s.title.toLowerCase() === want));
}

/** Rough reading time in minutes (about 220 words a minute). */
export function readingMinutes(html: string): number {
  const words = stripTags(html).split(' ').filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}
