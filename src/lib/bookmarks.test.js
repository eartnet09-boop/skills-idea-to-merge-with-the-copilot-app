import assert from 'node:assert/strict';
import test from 'node:test';
import { formatBookmark, loadBookmarks, normalizeBookmarkUrl } from './bookmarks.js';

test('URLs with and without https normalize to the same saved value', () => {
  assert.equal(
    normalizeBookmarkUrl('https://www.example.com'),
    normalizeBookmarkUrl('www.example.com'),
  );
  assert.equal(normalizeBookmarkUrl('www.example.com'), 'https://www.example.com/');
});

test('empty, corrupted, legacy, and non-array storage values recover as an empty list', () => {
  for (const value of ['', null, '{not json', '"legacy value"', '{"url":"https://example.com"}', '42']) {
    assert.doesNotThrow(() => loadBookmarks(value));
    assert.deepEqual(loadBookmarks(value), []);
  }
});

test('storage loading drops malformed entries and sanitizes valid entries', () => {
  const loaded = loadBookmarks(JSON.stringify([
    { url: 'www.example.com', slug: 'mona-7fk2', extra: 'untrusted' },
    { url: 'javascript:alert(1)', slug: 'mona-bad1' },
    { url: 'https://example.com', slug: 'not-a-slug' },
    null,
  ]));

  assert.deepEqual(loaded, [{ url: 'https://www.example.com/', slug: 'mona-7fk2' }]);
});

test('a saved bookmark uses the exact visible separator', () => {
  assert.equal(
    formatBookmark({ url: 'https://www.example.com/', slug: 'mona-7fk2' }),
    'https://www.example.com/ :: mona-7fk2',
  );
});
