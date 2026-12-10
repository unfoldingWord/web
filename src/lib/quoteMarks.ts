// A person's own words get curly quotation marks from the component, never
// from the content: editors may type straight, curly or no marks, and the
// page always shows one pair of “ ”.

const OPEN = '“';
const CLOSE = '”';
// Double quote marks a content field may start or end with (straight, curly,
// low-9, guillemets). Single quotes are left alone: they can be apostrophes.
const LEADING = /^\s*["“„«]\s*/;
const TRAILING = /\s*["”»]\s*$/;
// „…“ (Russian, Dutch, German) closes with the mark English opens with.
const TRAILING_LOW_HIGH = /\s*["“”»]\s*$/;
const count = (s: string, re: RegExp) => (s.match(re) ?? []).length;

/** How many quotations `s` opens and leaves open, or -1 when it closes one it
 *  never opened (`Go," he said, "and tell.`). A straight mark closes when it
 *  follows a word and comes before a space, punctuation or the end. */
function openDepth(s: string, lowHigh: boolean): number {
  const openers = lowHigh ? '„«' : '“„«';
  const closers = lowHigh ? '“”»' : '”»';
  let depth = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    const closes = closers.includes(c) || (c === '"' && i > 0 && !/\s/.test(s[i - 1]) && (i === s.length - 1 || /[\s.,;:!?]/.test(s[i + 1])));
    if (closes) {
      if (--depth < 0) return -1;
    } else if (c === '"' || openers.includes(c)) depth++;
  }
  return depth;
}

/** The text without the quotation marks it may already wrap itself in. Marks
 *  are removed only as a pair around the whole text, or when one stands alone:
 *  an opening mark whose partner is mid-text (`"Go," he said, "and tell."`)
 *  stays, and so does a closing mark that matches an opening one inside the
 *  text (`He said, “Go.”`). */
export function stripQuoteMarks(text: string): string {
  const t = text.trim();
  const lead = t.match(LEADING);
  if (lead) {
    const lowHigh = lead[0].includes('„');
    const rest = t.slice(lead[0].length);
    const inner = rest.replace(lowHigh ? TRAILING_LOW_HIGH : TRAILING, '');
    const depth = openDepth(inner, lowHigh);
    if (depth < 0) return t;
    return depth === 0 ? inner : rest;
  }
  if (TRAILING.test(t)) {
    const opens = count(t, /[“„«]/g);
    const closes = count(t, /[”»]/g);
    const straight = count(t, /"/g);
    const unmatched = t.trimEnd().endsWith('"') ? straight % 2 === 1 : closes > opens;
    if (unmatched) return t.replace(TRAILING, '');
  }
  return t;
}

/** A quote inside the quote takes single marks (“… ‘Go.’ …”), pair by pair;
 *  a lone curly mark is left as it is. Straight marks are left alone (they
 *  may be HTML attribute quotes). */
function nestInnerQuotes(html: string): string {
  return html.replace(/“([^“”]*)”/g, '‘$1’');
}

/** Rendered HTML of a quote with curly marks just inside its first and last
 *  paragraph (or around it, for inline HTML without paragraphs). */
export function addQuoteMarks(html: string): string {
  const open = `<span class="qm qm-open">${OPEN}</span>`;
  const close = `<span class="qm qm-close">${CLOSE}</span>`;
  if (!html.trim()) return '';
  const inner = nestInnerQuotes(html);
  const first = inner.indexOf('<p>');
  const last = inner.lastIndexOf('</p>');
  if (first < 0 || last < 0) return `${open}${inner.trim()}${close}`;
  return inner.slice(0, first + 3) + open + inner.slice(first + 3, last) + close + inner.slice(last);
}
