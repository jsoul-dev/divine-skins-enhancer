<div align="center">
  <img alt="DivineSkins Enhancer" src="./brand/icon.svg" width="72" height="72" />
  <h1>DivineSkins Enhancer</h1>

  <p><strong>Zero-flash adblock &amp; upsell popup suppression plus instant download countdown fast-forwarding for <a href="https://divineskins.gg/">divineskins.gg</a>.</strong></p>

  <p>
    <a href="https://greasyfork.org/en/scripts/614192-divineskins-enhancer"><img alt="Version" src="https://img.shields.io/badge/version-1.0.0-e11d48?style=flat-square" /></a>
    <a href="https://greasyfork.org/en/scripts/614192-divineskins-enhancer"><img alt="Greasy Fork" src="https://img.shields.io/badge/Greasy%20Fork-recommended-670000?style=flat-square" /></a>
    <a href="https://jsoul-dev.github.io/divineskins-enhancer/"><img alt="GitHub Pages" src="https://img.shields.io/badge/GitHub%20Pages-direct%20install-2563eb?style=flat-square" /></a>
    <a href="https://github.com/jsoul-dev/divineskins-enhancer/blob/main/LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-10b981?style=flat-square" /></a>
  </p>

  <p><sub>Zero runtime dependencies · <code>@grant none</code> &amp; <code>@noframes</code> · Trusted Types CSP safe · Unminified Greasy Fork compliant</sub></p>
</div>

---

## Features

- **Persistent Adblock & Upsell Suppression (`@run-at document-start`)**: Sets `adblockNoticeSeen=1` and refreshes `divinePlus.postDownloadUpsellLastShown`, `divinePlus.videoUpsellShown`, and `donations.promptLastShown` before the site scripts load so the `One small ask` and `Keep blocking ads?` modals never appear.
- **Zero-Flash Auto-Dismiss**: Uses a synchronous pre-paint `MutationObserver` to hide matching modals and blurred backdrops (`opacity: 0; backdrop-filter: none; pointer-events: none`) before Frame 0 renders, then cleanly clicks the site's own `×` close button so React unmounts the modal without scroll-lock or state glitches.
- **Instant Download Countdowns**: Fast-forwards both the 3-second `Skip in 3s` upsell modal countdown and the 10-second `ready to download in ... seconds` download wait so the `.fantome` / `.modpkg` version list appears immediately.
- **Turnstile & Third-Party Safe**: Timer acceleration is strictly scoped to `divineskins.gg`'s `/assets/` bundle while a recognized countdown is visible; Cloudflare Turnstile, `Date.now()`, and all third-party scripts remain completely untouched.

---

## Installation

1. Install a userscript manager ([Violentmonkey](https://violentmonkey.github.io/) recommended; also compatible with [Tampermonkey](https://www.tampermonkey.net/)).
2. **Recommended — [Install via Greasy Fork](https://greasyfork.org/en/scripts/614192-divineskins-enhancer)** (automatic webhook updates).
   - Alternative mirrors: **[GitHub Pages (Auto-Updating)](https://jsoul-dev.github.io/divineskins-enhancer/)** · **[GitHub Releases](https://github.com/jsoul-dev/divineskins-enhancer/releases/latest)**
3. Visit [divineskins.gg](https://divineskins.gg/) — adblock/upsell popups stay dismissed and mod download countdowns finish almost instantly.

---

## Greasy Fork Auto-Sync Setup

Because this repository publishes clean, unminified bundles to the `dist` branch via [publish.yml](.github/workflows/publish.yml) and omits `@updateURL` / `@downloadURL`, it is ready for Greasy Fork auto-sync out of the box:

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

---

## Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) before submitting a pull request.

## License

Released under the [MIT License](LICENSE).
