import assert from 'node:assert/strict';
import { test } from 'node:test';
import { excerptMatches, normalizeWord, queryWords, wordMatches } from './search-match.ts';

test('quotes and punctuation are stripped from query words', () => {
  assert.deepEqual(queryWords('"translationCore"'), ['translationcore']);
  assert.deepEqual(queryWords('“translationCore”'), ['translationcore']);
  assert.deepEqual(queryWords('  "Open Bible"   Stories! '), ['open', 'bible', 'stories']);
  assert.deepEqual(queryWords('(benin), leadership?'), ['benin', 'leadership']);
  assert.deepEqual(queryWords('" , "'), []);
  assert.equal(normalizeWord('...Hello.'), 'hello');
});

test('punctuation inside a word stays', () => {
  assert.deepEqual(queryWords("church's co-op"), ["church's", 'co-op']);
});

test('non-Latin words survive normalization', () => {
  assert.deepEqual(queryWords('«Библия»'), ['библия']);
  assert.deepEqual(queryWords('"圣经"'), ['圣经']);
  // A Devanagari word ending in a vowel sign (a combining mark) keeps it.
  assert.deepEqual(queryWords('"हिंदी"'), ['हिंदी']);
  assert.deepEqual(queryWords('الكتاب،'), ['الكتاب']);
});

test('quoted searches still drop results that do not match', () => {
  // Curly, guillemet and unbalanced quotes are not an exact search for
  // Pagefind, so the check must still apply to them.
  for (const q of ['“zzqxqv”', '«zzqxqv»', '"zzqxqv', 'zzqxqv"', '"zzqxqv"', '„zzqxqv“']) {
    assert.equal(excerptMatches('<mark>Z</mark> is a letter', q), false, q);
  }
  assert.equal(excerptMatches('Use <mark>translationCore</mark>', '“translationCore”'), true);
  assert.equal(excerptMatches('The <mark>Open</mark> <mark>Bible</mark>', '"open bible"'), true);
});

test('a quoted single word keeps its results', () => {
  const excerpt = 'Download <mark>translationCore</mark> to check a translation.';
  assert.equal(excerptMatches(excerpt, '"translationCore"'), true);
  assert.equal(wordMatches('translationCore', '"translationCore"'), true);
  assert.equal(wordMatches('translationCore.', 'translationcore'), true);
});

test('multiple words: one matching highlight is enough', () => {
  const excerpt = 'The <mark>Open</mark> Bible <mark>Stories</mark> app';
  assert.equal(excerptMatches(excerpt, 'open bible stories'), true);
  assert.equal(excerptMatches(excerpt, 'zebra stories'), true);
  assert.equal(excerptMatches(excerpt, 'zebra quilt'), false);
});

test('prefix matches and short words', () => {
  assert.equal(excerptMatches('<mark>Translators</mark> in Benin', 'translation'), true);
  assert.equal(excerptMatches('<mark>Z</mark> is a letter', 'zzqxqv'), false);
  assert.equal(excerptMatches('no highlight here', 'anything'), true);
});

test('non-Latin queries match their highlights', () => {
  assert.equal(excerptMatches('读<mark>圣经</mark>的人', '圣经'), true);
  assert.equal(excerptMatches('Читайте <mark>Библию</mark> каждый день', 'Библия'), true);
  assert.equal(excerptMatches('<mark>हिंदी</mark> बाइबल', '"हिंदी"'), true);
  assert.equal(excerptMatches('<mark>हिंदी</mark> बाइबल', 'हिंदी,'), true);
});
