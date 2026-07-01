/* popup.js – Popup logic */

import { getPreferences, getCachedHeadlines, setCachedHeadlines } from '../lib/storage.js';
import { fetchHeadlines } from '../lib/news-api.js';

const listEl = document.getElementById('headline-list');
const offlineBanner = document.getElementById('offline-banner');
const btnSummarise = document.getElementById('btn-summarise');
const summaryBox = document.getElementById('summary-box');
const summaryText = document.getElementById('summary-text');
const statusEl = document.getElementById('status');

/* ── Render headlines ─────────────────────────── */

function renderHeadlines(headlines) {
  listEl.innerHTML = '';
  if (!headlines.length) {
    listEl.innerHTML = '<p class="status">No headlines yet. Check your API key in Options.</p>';
    return;
  }
  for (const h of headlines) {
    const card = document.createElement('div');
    card.className = 'headline-card';
    card.innerHTML = `
      <div class="title">${escapeHtml(h.title)}</div>
      <div class="meta">${escapeHtml(h.source)} · ${formatDate(h.publishedAt)}</div>
    `;
    card.addEventListener('click', () => window.open(h.url, '_blank'));
    listEl.appendChild(card);
  }
}

/* ── Initialise ───────────────────────────────── */

document.addEventListener('DOMContentLoaded', async () => {
  // Show cached data immediately
  const { headlines: cached } = await getCachedHeadlines();
  if (cached.length) renderHeadlines(cached);

  if (!navigator.onLine) {
    offlineBanner.classList.remove('hidden');
    if (!cached.length) statusEl.textContent = 'You are offline and no cached headlines exist.';
    return;
  }

  // Fetch fresh headlines
  try {
    const prefs = await getPreferences();
    if (!prefs.apiKey) {
      statusEl.textContent = 'Set your API key in Options to load headlines.';
      return;
    }
    const fresh = await fetchHeadlines(prefs.topics, prefs.maxHeadlines, prefs.apiKey);
    await setCachedHeadlines(fresh);
    renderHeadlines(fresh);
  } catch (err) {
    if (err.message === 'RATE_LIMITED') {
      statusEl.textContent = 'Rate limited — showing cached headlines.';
    } else {
      statusEl.textContent = err.message;
    }
  }
});

/* ── Summarise button ─────────────────────────── */

btnSummarise.addEventListener('click', async () => {
  btnSummarise.disabled = true;
  statusEl.textContent = 'Summarising…';
  summaryBox.classList.add('hidden');

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const response = await chrome.runtime.sendMessage({ type: 'summarise', tabId: tab.id });
    if (response.ok) {
      summaryText.textContent = response.summary;
      summaryBox.classList.remove('hidden');
      statusEl.textContent = '';
    } else {
      statusEl.textContent = response.error;
    }
  } catch (err) {
    statusEl.textContent = err.message;
  } finally {
    btnSummarise.disabled = false;
  }
});

/* ── Helpers ──────────────────────────────────── */

function escapeHtml(str) {
  const el = document.createElement('span');
  el.textContent = str;
  return el.innerHTML;
}

function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}
