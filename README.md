# AI & Tech News – Chrome Extension

A Chrome extension (Manifest V3) that shows AI & tech news headlines in a popup and can summarise any web page with one click.

Built using the [Spec Kit](https://github.com/github/spec-kit) spec-driven development workflow.

## Features

- **Headlines Popup** – Click the toolbar icon to see the latest AI/tech news.
- **Page Summariser** – Hit "Summarize This Page" to get a 3-5 sentence AI summary of the current article.
- **Offline Support** – Cached headlines are shown when you're offline.
- **Configurable** – Choose topics, headline count, and API keys in the Options page.

## Installation (Developer Mode)

1. Open `chrome://extensions` in Chrome.
2. Enable **Developer mode** (toggle in the top-right).
3. Click **Load unpacked** and select the `src/` folder of this project.
4. The extension icon appears in your toolbar.

## Configuration

Right-click the extension icon → **Options**, then set:

| Setting | Description |
|---------|-------------|
| **OpenAI API Key** | Required for the "Summarize" feature (uses `gpt-4o-mini`). |
| **News Topics** | Comma-separated keywords for headline search. |
| **Max Headlines** | Number of headlines to show (1-10). |

> **Note**: You also need a [GNews API key](https://gnews.io/) — add it in Options as well, or swap `news-api.js` for your preferred provider.

## Project Structure

```
src/
├── manifest.json
├── background/service-worker.js
├── content/content.js
├── lib/
│   ├── news-api.js
│   ├── storage.js
│   └── summarise-api.js
├── options/ (options.html, .css, .js)
├── popup/   (popup.html, .css, .js)
├── icons/
└── styles/shared.css
```

## Spec Kit Artefacts

The spec-driven documents live in `specs/001-ai-news-chrome-ext/`:

| File | Purpose |
|------|---------|
| `spec.md` | Feature specification with user stories & requirements |
| `plan.md` | Implementation plan & architecture |
| `tasks.md` | Phased task breakdown |

## License

MIT
