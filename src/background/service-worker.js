/* service-worker.js – Background service worker */

import { getPreferences, getCachedHeadlines, setCachedHeadlines, evictStaleCache } from '../lib/storage.js';
import { fetchHeadlines } from '../lib/news-api.js';
import { summariseText } from '../lib/summarise-api.js';

/* ── Alarm: periodic headline refresh ─────────── */

chrome.alarms.create('refresh-headlines', { periodInMinutes: 30 });

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === 'refresh-headlines') {
    await refreshHeadlines();
  }
});

async function refreshHeadlines() {
  try {
    await evictStaleCache();
    const prefs = await getPreferences();
    if (!prefs.apiKey) return; // no key yet — skip silently
    const headlines = await fetchHeadlines(prefs.topics, prefs.maxHeadlines, prefs.apiKey);
    await setCachedHeadlines(headlines);
  } catch {
    // keep cache intact on failure
  }
}

/* ── Message handler ──────────────────────────── */

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg.type === 'refresh') {
    refreshHeadlines().then(() => sendResponse({ ok: true })).catch((e) => sendResponse({ ok: false, error: e.message }));
    return true; // async response
  }

  if (msg.type === 'summarise') {
    handleSummarise(msg.tabId)
      .then((summary) => sendResponse({ ok: true, summary }))
      .catch((e) => sendResponse({ ok: false, error: e.message }));
    return true;
  }
});

async function handleSummarise(tabId) {
  const prefs = await getPreferences();
  if (!prefs.apiKey) {
    throw new Error('API key not configured. Open extension Options.');
  }

  // Inject content script to extract page text
  const [result] = await chrome.scripting.executeScript({
    target: { tabId },
    files: ['content/content.js'],
  });

  const text = result?.result || '';
  if (text.length < 100) {
    throw new Error('Not enough content to summarize.');
  }

  return summariseText(text, prefs.apiKey);
}

/* ── Install / startup ────────────────────────── */

chrome.runtime.onInstalled.addListener(() => {
  refreshHeadlines();
});
