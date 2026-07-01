# Implementation Plan: AI News Chrome Extension

**Branch**: `001-ai-news-chrome-ext` | **Date**: 2026-05-15 | **Spec**: specs/001-ai-news-chrome-ext/spec.md

## Summary

Build a Chrome Extension (Manifest V3) that displays curated AI & tech news headlines in a popup and summarises the current web page via an AI API. Uses vanilla JS/HTML/CSS with `chrome.storage` for persistence.

## Technical Context

**Language/Version**: JavaScript (ES2022), HTML5, CSS3

**Primary Dependencies**: None (vanilla – no frameworks)

**Storage**: `chrome.storage.sync` (preferences), `chrome.storage.local` (headline cache)

**Testing**: Manual + optional Jest

**Target Platform**: Chrome 120+ (Manifest V3)

**Project Type**: Browser extension

**Performance Goals**: Popup renders < 1 s, summarisation < 10 s

**Constraints**: Minimal permissions (`activeTab`, `storage`); HTTPS-only API calls; no external script injection

## Project Structure

### Documentation

```text
specs/001-ai-news-chrome-ext/
├── spec.md          # Feature specification
├── plan.md          # This file
└── tasks.md         # Task breakdown (next step)
```

### Source Code

```text
src/
├── manifest.json        # Manifest V3 configuration
├── popup/
│   ├── popup.html       # Popup UI
│   ├── popup.css        # Popup styles
│   └── popup.js         # Popup logic (fetch headlines, trigger summarise)
├── options/
│   ├── options.html     # Options page UI
│   ├── options.css      # Options page styles
│   └── options.js       # Save/load preferences
├── background/
│   └── service-worker.js  # Background service worker (alarm-based refresh, caching)
├── content/
│   └── content.js       # Content script – extracts page text for summarisation
├── lib/
│   ├── news-api.js      # News API client
│   ├── summarise-api.js # AI summarisation API client
│   └── storage.js       # chrome.storage helpers
├── icons/
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── styles/
    └── shared.css       # Shared design tokens
```

## Architecture Notes

### Data Flow – Headlines

1. **Service Worker** fires a periodic alarm (every 30 min) or on popup open.
2. Calls `news-api.js` → fetches headlines from the configured news endpoint.
3. Results cached in `chrome.storage.local`.
4. **popup.js** reads cache on open, renders list.

### Data Flow – Summarise

1. User clicks "Summarize" in popup.
2. **popup.js** sends a message to the service worker.
3. Service worker injects `content.js` into the active tab via `chrome.scripting.executeScript`.
4. `content.js` extracts `document.body.innerText`, returns it.
5. Service worker sends text to `summarise-api.js` → AI API.
6. Summary returned to popup for display.

### Security

- API key stored in `chrome.storage.sync` (encrypted at rest by Chrome).
- Content script does **not** modify the page DOM.
- All external requests use HTTPS with proper error handling.
- CSP in manifest restricts script sources.
