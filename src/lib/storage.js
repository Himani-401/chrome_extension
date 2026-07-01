/* storage.js – chrome.storage helpers */

const DEFAULTS = {
  apiKey: '',
  topics: 'artificial intelligence,machine learning,tech industry',
  maxHeadlines: 10,
};

/** Read user preferences from chrome.storage.sync. */
export async function getPreferences() {
  const data = await chrome.storage.sync.get(DEFAULTS);
  return data;
}

/** Save user preferences to chrome.storage.sync. */
export async function savePreferences({ apiKey, topics, maxHeadlines }) {
  await chrome.storage.sync.set({ apiKey, topics, maxHeadlines });
}

/** Read cached headlines from chrome.storage.local. */
export async function getCachedHeadlines() {
  const { headlines = [], headlinesCachedAt = 0 } =
    await chrome.storage.local.get(['headlines', 'headlinesCachedAt']);
  return { headlines, cachedAt: headlinesCachedAt };
}

/** Write headlines to cache. */
export async function setCachedHeadlines(headlines) {
  await chrome.storage.local.set({
    headlines,
    headlinesCachedAt: Date.now(),
  });
}

/** Evict cached headlines older than maxAge ms (default 24 h). */
export async function evictStaleCache(maxAge = 86_400_000) {
  const { headlinesCachedAt = 0 } =
    await chrome.storage.local.get('headlinesCachedAt');
  if (Date.now() - headlinesCachedAt > maxAge) {
    await chrome.storage.local.remove(['headlines', 'headlinesCachedAt']);
  }
}
