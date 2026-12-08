// A person's own words get curly quotation marks from the component, never
// from the content: editors may type straight, curly or no marks, and the
// page always shows one pair of “ ”.

const OPEN = '“';
const CLOSE = '”';
// Double quote marks a content field may start or end with (straight, curly,
// low-9, guillemets). Single quotes are left alone: they can be apostrophes.
const LEADING = /^\s*["“„«]\s*/;
const TRAILING = /\s*["”»]\s*$/;
const count = (s: string, re: RegExp) => (s.match(re) ?? []).length;

/** The text without the quotation marks it may already wrap itself in. A
 *  closing mark that matches an opening one inside the text (`He said,
 *  “Go.”`) stays. */
export function stripQuoteMarks(text: string): string {
  let t = text.trim().replace(LEADING, '');
  if (TRAILING.test(t)) {
    const opens = count(t, /[“„«]/g);
    const closes = count(t, /[”»]/g);
    const straight = count(t, /"/g);
    const unmatched = t.trimEnd().endsWith('"') ? straight % 2 === 1 : closes > opens;
    if (unmatched) t = t.replace(TRAILING, '');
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
  const inner = nestInnerQuotes(html);
  const first = inner.indexOf('<p>');
  const last = inner.lastIndexOf('</p>');
  if (first < 0 || last < 0) return `${open}${inner.trim()}${close}`;
  return inner.slice(0, first + 3) + open + inner.slice(first + 3, last) + close + inner.slice(last);
}
