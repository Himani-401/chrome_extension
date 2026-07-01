/* options.js – Save / load preferences */

import { getPreferences, savePreferences } from '../lib/storage.js';

const form = document.getElementById('options-form');
const apiKeyEl = document.getElementById('apiKey');
const topicsEl = document.getElementById('topics');
const maxEl = document.getElementById('maxHeadlines');
const statusEl = document.getElementById('status');

/* ── Load current values ──────────────────────── */

document.addEventListener('DOMContentLoaded', async () => {
  const prefs = await getPreferences();
  apiKeyEl.value = prefs.apiKey;
  topicsEl.value = prefs.topics;
  maxEl.value = prefs.maxHeadlines;
});

/* ── Save ─────────────────────────────────────── */

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const maxHeadlines = Math.min(Math.max(parseInt(maxEl.value, 10) || 10, 1), 10);

  await savePreferences({
    apiKey: apiKeyEl.value.trim(),
    topics: topicsEl.value.trim() || 'artificial intelligence,machine learning,tech industry',
    maxHeadlines,
  });

  statusEl.textContent = 'Saved ✓';
  setTimeout(() => (statusEl.textContent = ''), 2000);
});
