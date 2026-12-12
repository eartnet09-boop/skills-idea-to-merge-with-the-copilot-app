const slugPattern = /^mona-[0-9A-Za-z]{4}$/;

export function normalizeBookmarkUrl(value) {
  if (typeof value !== 'string') {
    throw new TypeError('A bookmark URL must be a string.');
  }

  let candidate = value.trim();
  if (!candidate) {
    throw new TypeError('A bookmark URL cannot be empty.');
  }

  if (candidate.startsWith('//')) {
    candidate = `https:${candidate}`;
  } else if (!/^https?:\/\//i.test(candidate)) {
    candidate = `https://${candidate}`;
  }

  let parsed;
  try {
    parsed = new URL(candidate);
  } catch {
    throw new TypeError('Enter a valid web address.');
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new TypeError('Bookmark URLs must use HTTP or HTTPS.');
  }

  return parsed.href;
}

export function loadBookmarks(serialized) {
  if (typeof serialized !== 'string' || serialized.trim() === '') return [];

  try {
    const parsed = JSON.parse(serialized);
    if (!Array.isArray(parsed)) return [];

    return parsed.flatMap((entry) => {
      if (
        entry === null ||
        typeof entry !== 'object' ||
        Array.isArray(entry) ||
        typeof entry.url !== 'string' ||
        typeof entry.slug !== 'string' ||
        !slugPattern.test(entry.slug)
      ) {
        return [];
      }

      try {
        return [{ url: normalizeBookmarkUrl(entry.url), slug: entry.slug }];
      } catch {
        return [];
      }
    });
  } catch {
    return [];
  }
}

export function formatBookmark(bookmark) {
  return `${bookmark.url} :: ${bookmark.slug}`;
}
