<div align="center">
  <img alt="DivineSkins Enhancer" src="https://raw.githubusercontent.com/jsoul-dev/divineskins-enhancer/main/brand/icon.svg" width="76" height="76" />
  <h1>DivineSkins Enhancer</h1>

  <p><strong>Zero-flash popup suppression and instant download countdowns for <a href="https://divineskins.gg/">divineskins.gg</a>.</strong></p>

  <p>
    <a href="https://greasyfork.org/en/scripts/614192-divineskins-enhancer"><img alt="Version" src="https://img.shields.io/badge/version-1.0.1-8b44e8?style=flat-square" /></a>
    <a href="https://greasyfork.org/en/scripts/614192-divineskins-enhancer"><img alt="Greasy Fork" src="https://img.shields.io/badge/Greasy%20Fork-recommended-670000?style=flat-square" /></a>
    <a href="https://jsoul-dev.github.io/divineskins-enhancer/"><img alt="GitHub Pages" src="https://img.shields.io/badge/GitHub%20Pages-direct%20install-2563eb?style=flat-square" /></a>
    <a href="https://github.com/jsoul-dev/divineskins-enhancer/actions/workflows/ci.yml"><img alt="CI" src="https://img.shields.io/github/actions/workflow/status/jsoul-dev/divineskins-enhancer/ci.yml?branch=main&style=flat-square&label=CI" /></a>
    <a href="https://github.com/jsoul-dev/divineskins-enhancer/blob/main/LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-10b981?style=flat-square" /></a>
  </p>

  <p><sub>Zero runtime dependencies · <code>@grant none</code> &amp; <code>@noframes</code> · Trusted Types CSP safe · Unminified Greasy Fork compliant</sub></p>
</div>

---

## Installation

1. Install a userscript manager ([Violentmonkey](https://violentmonkey.github.io/) recommended; also compatible with [Tampermonkey](https://www.tampermonkey.net/)).
2. **Recommended — [Install via Greasy Fork](https://greasyfork.org/en/scripts/614192-divineskins-enhancer)**: no login required, auto-synced with automatic webhook updates.
3. Visit [divineskins.gg](https://divineskins.gg/) — adblock/upsell popups stay dismissed with zero flash, and mod download countdowns finish almost instantly.

### Alternative Install Mirrors (all auto-update)
- **[GitHub Pages (Direct Install)](https://jsoul-dev.github.io/divineskins-enhancer/)** — 1-click install directly from `install.user.js` with lightweight `.meta.js` automatic updates (no third-party site needed).
- **[GitHub Releases](https://github.com/jsoul-dev/divineskins-enhancer/releases)** — versioned release archives and changelog-driven release notes.
- **[Changelog](https://github.com/jsoul-dev/divineskins-enhancer/blob/main/CHANGELOG.md)** — full release history in Keep a Changelog format.

---

## Features

- **Pre-Load Adblock & Upsell Suppression (`@run-at document-start`)**: Sets `adblockNoticeSeen=1` and refreshes `divinePlus.postDownloadUpsellLastShown`, `divinePlus.videoUpsellShown`, and `donations.promptLastShown` before site scripts boot so `One small ask` and `Keep blocking ads?` modals never appear.
- **Zero-Flash Pre-Paint Auto-Dismiss**: Hides matching modals and blurred backdrops (`opacity: 0; backdrop-filter: none; pointer-events: none`) via a synchronous `MutationObserver` before Frame 0 renders, then clicks the site's native `×` close button so React unmounts the dialog cleanly without scroll-lock or state glitches.
- **Instant Download Countdowns**: Accelerates both the 3-second `Skip in 3s` upsell modal countdown and the 10-second `ready to download in ... seconds` download gate so the `.fantome` / `.modpkg` version list unlocks immediately.
- **Cloudflare Turnstile & Third-Party Safe**: Timer acceleration is strictly scoped to `divineskins.gg`'s `/assets/` bundle and activates only while a recognized countdown is visibly rendered — Cloudflare Turnstile, `Date.now()`, and all third-party scripts remain completely untouched.

---

## How It Works

Suppression and countdown acceleration run in four lightweight, non-destructive layers:

1. **Early storage seeding (`document-start`)** — writes dismissal cookies and `localStorage` timestamps before `divineskins.gg`'s React bundle initializes, preventing adblock and donation prompts from mounting in the first place.
2. **Pre-paint CSS & synchronous `MutationObserver`** — injects a minimal stylesheet and inspects newly attached modals before paint so fallback upsells (`Tired of waiting?`, etc.) never flash on screen.
3. **Native React-safe dismissal** — locates and triggers the modal's own close (`×`) control rather than forcibly deleting React-owned DOM nodes, avoiding broken scroll locks or hydration/state desyncs.
4. **Scoped `/assets/` timer acceleration** — wraps `setTimeout`/`setInterval` only for callers originating from `divineskins.gg`'s `/assets/` bundle while an active download/skip countdown is on screen (`@noframes` ensures iframes like Cloudflare Turnstile are never entered).

---

## Greasy Fork Auto-Sync Setup

Because this repository publishes clean, unminified bundles to the `dist` branch via [publish.yml](https://github.com/jsoul-dev/divineskins-enhancer/blob/main/.github/workflows/publish.yml) and omits `@updateURL` / `@downloadURL`, it is ready for Greasy Fork auto-sync out of the box:

- **Script sync URL**: `https://raw.githubusercontent.com/jsoul-dev/divineskins-enhancer/dist/divineskins-enhancer.user.js`
- **Additional info (README) sync URL**: `https://raw.githubusercontent.com/jsoul-dev/divineskins-enhancer/main/README.md`
- **Auto-sync**: Enable the Greasy Fork GitHub webhook on the repository so every release tag (`v*`) updates automatically.

---

## Architecture & Development

Written in strict TypeScript and bundled with **Vite** and **`vite-plugin-monkey`**:

```text
src/
├── main.ts         # Bootstrap at document-start
├── const.ts        # Popup definitions, regexes, keys, and timing constants
├── suppression.ts  # Cookie & localStorage suppression flags + zero-flash stylesheet
├── timers.ts       # Scoped /assets/ setTimeout/setInterval countdown accelerator
├── dom.ts          # Modal, overlay, and close-button matching helpers
└── observer.ts     # Synchronous pre-paint MutationObserver + TreeWalker scanner
```

### Commands

```bash
# Install dependencies
npm install

# Start Vite dev server (live reload in Violentmonkey)
npm run dev

# Run unit tests
npm test

# Type-check & build dist/divineskins-enhancer.user.js + .meta.js
npm run build

# Type-check only / format source files
npm run typecheck
npm run format
```

### Releases

Pushing a SemVer tag (`vX.Y.Z`) runs [publish.yml](https://github.com/jsoul-dev/divineskins-enhancer/blob/main/.github/workflows/publish.yml), which verifies unit tests and the production build, extracts the matching `## [X.Y.Z]` section from [CHANGELOG.md](https://github.com/jsoul-dev/divineskins-enhancer/blob/main/CHANGELOG.md), publishes the updated bundle to `dist` and GitHub Pages, and creates a GitHub Release with attached `.user.js` and `.meta.js` artifacts.

---

## More Projects

- **[Messenger Enhancer](https://github.com/jsoul-dev/messenger-enhancer)** — A modern visual redesign and power-user productivity suite for Facebook Messenger (`facebook.com/messages`).
- **[nHentai Page Badges](https://github.com/jsoul-dev/nhentai-page-badges)** — Clean page-count badges (`123P`) for nHentai gallery cards — passive, hydration-safe, and rate-limit aware.

---

## Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](https://github.com/jsoul-dev/divineskins-enhancer/blob/main/CONTRIBUTING.md) before submitting a pull request.

## License

Released under the [MIT License](https://github.com/jsoul-dev/divineskins-enhancer/blob/main/LICENSE).
