# Tasks: AI News Chrome Extension

**Input**: specs/001-ai-news-chrome-ext/plan.md, spec.md

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: US1 = Headlines popup, US2 = Summarise page, US3 = Options/preferences

---

## Phase 1: Setup (Shared Infrastructure)

- [ ] T001 Create project directory structure per plan (`src/`, `src/popup/`, `src/options/`, `src/background/`, `src/content/`, `src/lib/`, `src/icons/`)
- [ ] T002 Create `src/manifest.json` with Manifest V3, permissions (`activeTab`, `storage`), service worker, popup, options page, icons
- [ ] T003 [P] Add placeholder icons (`icon16.png`, `icon48.png`, `icon128.png`)
- [ ] T004 [P] Create `src/styles/shared.css` with base design tokens (colours, fonts, spacing)

**Checkpoint**: Extension loads in `chrome://extensions` with no errors.

---

## Phase 2: Foundational (Shared Libraries)

- [ ] T005 Implement `src/lib/storage.js` — helpers to read/write `chrome.storage.sync` and `chrome.storage.local` with defaults
- [ ] T006 [P] Implement `src/lib/news-api.js` — `fetchHeadlines(topics, maxResults)` calling the news API over HTTPS, returns `{title, url, source, publishedAt}[]`
- [ ] T007 [P] Implement `src/lib/summarise-api.js` — `summariseText(text, apiKey)` calling the AI API over HTTPS, returns summary string

**Checkpoint**: Library modules export correct functions; can be unit-tested in isolation.

---

## Phase 3: User Story 1 – AI News in Popup (P1) 🎯 MVP

- [ ] T008 Create `src/popup/popup.html` — layout: header, headline list container, "Summarize" button, status bar
- [ ] T009 [P] Create `src/popup/popup.css` — styling for headline cards, loading spinner, offline banner
- [ ] T010 Implement `src/popup/popup.js` — on DOMContentLoaded: read cached headlines from storage, render list; fetch fresh headlines in background and update
- [ ] T011 Implement `src/background/service-worker.js` — register alarm (every 30 min), on alarm fire fetch headlines via `news-api.js` and cache in `chrome.storage.local`
- [ ] T012 Handle offline state in `popup.js` — detect `navigator.onLine === false`, show cached data with offline banner
- [ ] T013 Handle headline click — `window.open(url, '_blank')` for each headline link

**Checkpoint**: Install extension → click icon → see headlines → click one → opens in new tab. Works offline with cached data.

---

## Phase 4: User Story 2 – Summarise Current Page (P2)

- [ ] T014 Implement `src/content/content.js` — extract `document.body.innerText` (trimmed, max 50 000 chars) and return via message
- [ ] T015 Add message handler in `service-worker.js` — on `"summarise"` message: inject content script, receive text, call `summarise-api.js`, respond with summary
- [ ] T016 Add "Summarize" button handler in `popup.js` — send message to service worker, show loading spinner, display returned summary or error
- [ ] T017 Handle edge cases — not enough text ("Not enough content to summarize"), missing API key (link to Options), non-HTML pages (disable button)

**Checkpoint**: Navigate to an article → click Summarize → see summary in popup.

---

## Phase 5: User Story 3 – Options / Preferences (P3)

- [ ] T018 Create `src/options/options.html` — form fields: API key (password input), topics (comma-separated text), max headlines (number), save button, status message
- [ ] T019 [P] Create `src/options/options.css` — form styling consistent with popup
- [ ] T020 Implement `src/options/options.js` — load current settings on open, validate inputs, save to `chrome.storage.sync`, show "Saved ✓"
- [ ] T021 Update `popup.js` and `service-worker.js` to read user preferences from storage before fetching

**Checkpoint**: Options page → change settings → popup reflects changes.

---

## Phase 6: Polish & Hardening

- [ ] T022 Add rate-limit handling in `news-api.js` — on 429 response, show cached data + "Rate limited" message
- [ ] T023 Add CSP rules to `manifest.json` — restrict `script-src`, `connect-src` to required origins only
- [ ] T024 Evict stale cache entries in `service-worker.js` when `chrome.storage.local` exceeds quota
- [ ] T025 Write a `README.md` with installation, usage, and configuration instructions
