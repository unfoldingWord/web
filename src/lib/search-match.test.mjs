import assert from 'node:assert/strict';
import { test } from 'node:test';
import { excerptMatches, isExact, normalizeWord, queryWords, wordMatches } from './search-match.ts';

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

test('quoted searches are exact', () => {
  assert.equal(isExact('"translationCore"'), true);
  assert.equal(isExact('„Bibel“'), true);
  assert.equal(isExact('translationCore'), false);
});

test('a quoted single word keeps its results', () => {
  const excerpt = 'Download <mark>translationCore</mark> to check a translation.';
  assert.equal(excerptMatches(excerpt, '"translationCore"'), true);
  // Even without the exact-search shortcut, the quote no longer blocks the match.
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
