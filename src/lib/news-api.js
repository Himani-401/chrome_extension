/* news-api.js – Fetch AI & tech headlines from GNews */

const GNEWS_BASE = 'https://gnews.io/api/v4/search';

/**
 * Fetch headlines from GNews.
 * @param {string} topics  Comma-separated topic keywords.
 * @param {number} max     Maximum results (1-10).
 * @param {string} apiKey  GNews API key.
 * @returns {Promise<Array<{title:string, url:string, source:string, publishedAt:string}>>}
 */
export async function fetchHeadlines(topics, max, apiKey) {
  if (!apiKey) {
    throw new Error('News API key is not configured. Open extension Options to set it.');
  }

  const q = encodeURIComponent(topics);
  const url = `${GNEWS_BASE}?q=${q}&max=${max}&lang=en&token=${encodeURIComponent(apiKey)}`;

  const res = await fetch(url);

  if (res.status === 429) {
    throw new Error('RATE_LIMITED');
  }
  if (!res.ok) {
    throw new Error(`News API returned ${res.status}`);
  }

  const json = await res.json();

  return (json.articles || []).map((a) => ({
    title: a.title,
    url: a.url,
    source: a.source?.name || 'Unknown',
    publishedAt: a.publishedAt,
  }));
}
