<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./brand/logo-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="./brand/logo-light.svg" />
    <img alt="Divine Skins Enhancer" src="./brand/logo-adaptive.svg" width="430" />
  </picture>

  <p><strong>Zero-flash popup suppression, instant download countdowns, and clean ad-rail collapse for <a href="https://divineskins.gg/">divineskins.gg</a>.</strong></p>

  <p>
    <a href="https://greasyfork.org/en/scripts/614192-divine-skins-enhancer"><img alt="Version" src="https://img.shields.io/badge/version-1.4.0-8b44e8?style=flat-square" /></a>
    <a href="https://greasyfork.org/en/scripts/614192-divine-skins-enhancer"><img alt="Greasy Fork" src="https://img.shields.io/badge/Greasy%20Fork-recommended-670000?style=flat-square" /></a>
    <a href="https://jsoul-dev.github.io/divine-skins-enhancer/"><img alt="GitHub Pages" src="https://img.shields.io/badge/GitHub%20Pages-direct%20install-2563eb?style=flat-square" /></a>
    <a href="https://github.com/jsoul-dev/divine-skins-enhancer/blob/main/LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-10b981?style=flat-square" /></a>
  </p>

  <p><sub>Zero runtime dependencies · <code>@grant none</code> &amp; <code>@noframes</code> · Trusted Types CSP safe · Unminified Greasy Fork compliant</sub></p>
</div>

---

## Installation

1. Install a userscript manager ([Violentmonkey](https://violentmonkey.github.io/) recommended; also compatible with [Tampermonkey](https://www.tampermonkey.net/)).
2. **Recommended — [Install via Greasy Fork](https://greasyfork.org/en/scripts/614192-divine-skins-enhancer)**: no login required, auto-synced with automatic webhook updates.
3. Visit [divineskins.gg](https://divineskins.gg/) — adblock/upsell popups stay dismissed with zero flash, and mod download countdowns finish almost instantly.

### Alternative Install Mirrors (all auto-update)
- **[GitHub Pages (Direct Install)](https://jsoul-dev.github.io/divine-skins-enhancer/)** — 1-click install directly from `install.user.js` with lightweight `.meta.js` automatic updates (no third-party site needed).
- **[GitHub Releases](https://github.com/jsoul-dev/divine-skins-enhancer/releases)** — versioned release archives and changelogs.

---

## Features

- **Pre-Load Adblock, Anchor-Ad & Upsell Suppression (`@run-at document-start`)**: Sets `adblockNoticeSeen=1`, `sessionStorage` switches (`anchor-ad-dismissed`, `adblockSuppressedByGift`), and refreshes `localStorage` keys (`divinePlus.postDownloadUpsellLastShown`, `divinePlus.videoUpsellShown`, `donations.promptLastShown`, `donations.milestoneShown`) before site scripts boot so adblock prompts, sticky anchor ads, and post-download upsells never mount.
- **Zero-Flash Pre-Paint Auto-Dismiss**: Hides matching modals (`One small ask`, `Keep blocking ads?`, `Tired of waiting?`, `Enjoying free mods?`, `See what Divine+ actually does`) and blurred backdrops (`opacity: 0; backdrop-filter: none; pointer-events: none`) via a synchronous `MutationObserver` before Frame 0 renders, then clicks the site's native close button so React unmounts the dialog cleanly without scroll-lock or state glitches.
- **Instant Download Countdowns**: Accelerates both the 3-second `Skip in 3s` upsell modal countdown and the 10-second `ready to download in ... seconds` download gate so the `.fantome` / `.modpkg` version list unlocks immediately.
- **Clean Ad-Rail, Blocked Slot & Anchor Gap Collapse**: Hides `data-house` / `src=house_ad` fallback donation cards (such as `Help keep Divine running`) at `document-start`, collapses empty right-rail `<aside>` columns and blocked `"Loading ad..."` `.aditude-ad-container` slots (including mod-detail and download-page `728×90` banners and fixed `160px` rails), and zeroes out the unused `--anchor-ad-height: 90px` bottom gap whenever no live anchor ad is rendered.
- **Zero-Flash Upsell & Promo UI Cleanup**: Hides the navbar `Get Divine+` CTA (desktop and mobile drawer), the mods toolbar `Bulk install` Divine+ button, and the `/download/*` `"Still installing by hand?"` Celestial Launcher promo banner (tightening top spacing cleanly without touching the homepage, `/install-mods`, or footer links).
- **Cloudflare Turnstile, Sentry & Sibling-Script Safe**: Timer acceleration enforces strict first-party `divineskins.gg` `/assets/` stack verification and activates only while a recognized countdown is visibly rendered — Cloudflare Turnstile, `Date.now()`, Sentry-wrapped third-party scripts, and sibling userscripts/extensions remain completely untouched.

---

## How It Works

Suppression and countdown acceleration run in four lightweight, non-destructive layers:

1. **Early storage seeding (`document-start`)** — writes dismissal cookies and `localStorage` timestamps before `divineskins.gg`'s React bundle initializes, preventing adblock and donation prompts from mounting in the first place.
2. **Pre-paint CSS & synchronous `MutationObserver`** — injects a minimal stylesheet and inspects newly attached modals before paint so fallback upsells (`Tired of waiting?`, etc.) never flash on screen.
3. **Native React-safe dismissal** — locates and triggers the modal's own close (`×`) control rather than forcibly deleting React-owned DOM nodes, avoiding broken scroll locks or hydration/state desyncs.
4. **Scoped `/assets/` timer acceleration** — wraps `setTimeout`/`setInterval` only for callers originating from `divineskins.gg`'s `/assets/` bundle while an active download/skip countdown is on screen (`@noframes` ensures iframes like Cloudflare Turnstile are never entered).

---

## Greasy Fork Auto-Sync Setup

Because this repository publishes clean, unminified bundles to the `dist` branch via [publish.yml](https://github.com/jsoul-dev/divine-skins-enhancer/blob/main/.github/workflows/publish.yml) and omits `@updateURL` / `@downloadURL`, it is ready for Greasy Fork auto-sync out of the box:

- **Script sync URL**: `https://raw.githubusercontent.com/jsoul-dev/divine-skins-enhancer/dist/divine-skins-enhancer.user.js`
- **Additional info (README) sync URL**: `https://raw.githubusercontent.com/jsoul-dev/divine-skins-enhancer/main/README.md`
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

# Type-check & build dist/divine-skins-enhancer.user.js + .meta.js
npm run build

# Type-check only / format source files
npm run typecheck
npm run format
```

---

## Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](https://github.com/jsoul-dev/divine-skins-enhancer/blob/main/CONTRIBUTING.md) before submitting a pull request.

## License

Released under the [MIT License](https://github.com/jsoul-dev/divine-skins-enhancer/blob/main/LICENSE).
