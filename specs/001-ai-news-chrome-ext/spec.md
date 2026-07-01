# Feature Specification: AI News Chrome Extension

**Feature Branch**: `001-ai-news-chrome-ext`

**Created**: 2026-05-15

**Status**: Draft

**Input**: User description: "Chrome extension that shows AI news in a popup and summarizes web pages"

## User Scenarios & Testing *(mandatory)*

### User Story 1 – View AI & Tech News in Popup (Priority: P1)

As a user, I click the extension icon in the Chrome toolbar and see a popup listing the latest AI and tech news headlines with titles, sources, and timestamps.

**Why this priority**: The core value proposition — fast access to curated AI news without leaving the current tab.

**Independent Test**: Click the extension icon; the popup opens, headlines load within 3 seconds, and each headline links to the full article.

**Acceptance Scenarios**:

1. **Given** the extension is installed, **When** I click the toolbar icon, **Then** a popup opens showing at most 10 headlines sorted by recency.
2. **Given** the popup is open, **When** I click a headline, **Then** the article opens in a new tab.
3. **Given** the network is unavailable, **When** I open the popup, **Then** I see cached headlines (if any) with a "You are offline" banner.

---

### User Story 2 – Summarize the Current Web Page (Priority: P2)

As a user viewing an article or blog post, I click a "Summarize" button in the popup to get a concise AI-generated summary of the current page.

**Why this priority**: Adds immediate utility beyond headline listing — keeps users engaged with the extension daily.

**Independent Test**: Navigate to any article, open popup, click "Summarize"; a 3-5 sentence summary appears within 5 seconds.

**Acceptance Scenarios**:

1. **Given** I am on an article page, **When** I click "Summarize", **Then** the extension extracts the page text and displays a summary in the popup.
2. **Given** I am on a page with very little text, **When** I click "Summarize", **Then** I see "Not enough content to summarize."
3. **Given** the AI API key is not configured, **When** I click "Summarize", **Then** I see a message directing me to the Options page.

---

### User Story 3 – Configure Preferences (Priority: P3)

As a user, I can open an Options page to configure my API key, preferred news topics, and the number of headlines shown.

**Why this priority**: Required for personalisation and API key management, but can use defaults initially.

**Independent Test**: Right-click extension icon → Options; change max headlines to 5; reopen popup and confirm only 5 headlines appear.

**Acceptance Scenarios**:

1. **Given** I open the Options page, **When** I enter an API key and save, **Then** the key is stored in `chrome.storage.sync`.
2. **Given** I change the topic list, **When** I reopen the popup, **Then** headlines reflect the new topics.
3. **Given** I clear all settings, **When** I reopen the popup, **Then** defaults (10 headlines, general AI topics) apply.

---

### Edge Cases

- What happens when the news API rate limit is exceeded? → Show cached headlines + "Rate limited, retrying later."
- What happens if the user's page is a PDF or non-HTML? → "Summarize" is disabled with a tooltip "HTML pages only."
- What happens when `chrome.storage` is full? → Evict oldest cached headlines first.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Extension MUST display up to N latest AI/tech headlines in a popup (default N = 10).
- **FR-002**: Each headline MUST link to the original article and open in a new tab.
- **FR-003**: Extension MUST cache the last fetched headlines for offline access.
- **FR-004**: Extension MUST extract the text content of the active tab when "Summarize" is clicked.
- **FR-005**: Extension MUST send extracted text to an AI summarisation API and display the result.
- **FR-006**: Extension MUST store user preferences (API key, topics, headline count) in `chrome.storage.sync`.
- **FR-007**: Extension MUST NOT transmit the user's API key to any server other than the configured AI API endpoint.

### Non-Functional Requirements

- **NFR-001**: Popup MUST render within 1 second on an empty cache.
- **NFR-002**: Summarisation MUST complete within 10 seconds.
- **NFR-003**: Extension MUST work on Chrome 120+.
- **NFR-004**: Extension MUST request only the minimum required permissions (`activeTab`, `storage`).

### Security Requirements

- **SR-001**: API key MUST be stored using `chrome.storage.sync`, never in plain-text files.
- **SR-002**: Content script MUST NOT inject scripts from external origins.
- **SR-003**: All API calls MUST use HTTPS.

## Technology Stack

- **Platform**: Chrome Extension (Manifest V3)
- **Languages**: HTML, CSS, JavaScript (vanilla – no framework needed for a popup)
- **APIs**: News API (e.g., NewsAPI.org or GNews) for headlines; OpenAI-compatible API for summarisation
- **Storage**: `chrome.storage.sync` for preferences, `chrome.storage.local` for headline cache
- **Testing**: Jest + Chrome Extension Testing utilities
