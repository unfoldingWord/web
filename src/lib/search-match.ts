// The header search's check that a Pagefind result really matches what was
// typed (HeaderSearch.astro). Pure functions, so `npm test` can cover them.

// Letters, digits and combining marks (the vowel signs of Hindi, Thai and
// other scripts) make up a word; anything else at its edges is punctuation.
const EDGES = /^[^\p{L}\p{N}\p{M}]+|[^\p{L}\p{N}\p{M}]+$/gu;

/** A query or highlighted word without quotes or punctuation around it, in lower case. */
export function normalizeWord(word: string): string {
  return word.toLocaleLowerCase().replace(EDGES, '');
}

/** The words of a query: '"translationCore"' → ['translationcore']. */
export function queryWords(term: string): string[] {
  return term.split(/\s+/).map(normalizeWord).filter(Boolean);
}

/** A query in double quotes asks Pagefind for that exact phrase. */
export function isExact(term: string): boolean {
  return /["“”„«»]/.test(term);
}

/**
 * Whether a highlighted word shares its first three letters with a query
 * word, or is itself the start of one (two letters or more: Chinese and
 * Japanese words are short).
 */
export function wordMatches(mark: string, word: string): boolean {
  const a = [...normalizeWord(mark)];
  const b = [...normalizeWord(word)];
  if (!a.length || !b.length) return false;
  let k = 0;
  while (k < a.length && k < b.length && a[k] === b[k]) k++;
  return k >= Math.min(3, b.length) || (k === a.length && k >= 2);
}

/**
 * Whether to keep a result, given its excerpt (Pagefind's HTML, with <mark>
 * around matches) and the query. A result with no highlight is kept, and so
 * is every result of an exact (quoted) search: Pagefind matched it word for word.
 */
export function excerptMatches(excerpt: string, term: string): boolean {
  if (isExact(term)) return true;
  const words = queryWords(term);
  if (!words.length) return true;
  const marks = [...excerpt.matchAll(/<mark>(.*?)<\/mark>/g)].map((m) => m[1]);
  if (!marks.length) return true;
  return marks.some((m) => words.some((w) => wordMatches(m, w)));
}
