# Changelog

All notable changes to **Divine Skins Enhancer** are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.4.0] - 2027-01-02

### Added
- Zero-flash CSS hiding at `document-start` for the navbar `Get Divine+` CTA (`header a[href="/divine-plus"]`, covering both the desktop button with seasonal snow-cap overlay and the mobile menu drawer while keeping the footer link intact).
- Zero-flash CSS hiding for the mods toolbar `Bulk install` Divine+ button (`button[title*="Celestial" i][title*="Divine+" i]` and `main button:has(svg.lucide-list-checks):has(svg.lucide-crown)`), preserving sibling `Relevance`, `Preferences`, and `Surprise me` controls.
- Route-scoped zero-flash hiding (`html[data-ds-download-page="1"]`) for the `/download/*` `"Still installing by hand?"` Celestial Launcher promo banner, plus top-padding tightening (`md:pt-[120px]` → `2rem`) and a synchronous `MutationObserver` split-heading fallback (`matchInlinePromo`) that tracks SPA route transitions while leaving the homepage and `/install-mods` untouched.

## [1.3.0] - 2027-01-02

### Added
- Native `sessionStorage` suppression at `document-start`: seeds `anchor-ad-dismissed="true"` (preventing the `#pb-slot-anchor` bar, its `ResizeObserver`, and its 30s refresh timer from mounting) and `adblockSuppressedByGift="1"` (skipping `divineskins.gg`'s `adsbygoogle.js` probe and DOM bait check altogether).
- Seeds `donations.milestoneShown="100"` and clears stale `adblockReloadAttempts` in `localStorage` so download milestone prompts (10/25/50/100 installs) stay suppressed.
- Automatic blocked-ad-loader detection (`installAdBlockDetector`): listens for blocked `aditude-loader.js` / `prebid-load.js` scripts (with a `load` fallback checking `window.__loadAditude.loaded` without `window.tude.refreshAdsViaDivMappings`) and collapses empty `"Loading ad..."` `.aditude-ad-container` slots and their empty wrappers across mod detail and download pages (`#pb-slot-incontent-2`, `#pb-slot-incontent-3-page`, fixed `160px` rails) without affecting non-adblocker users.
- Zero-flash fallback auto-dismissal for post-download upsell modals (`Enjoying free mods?` and `See what Divine+ actually does`, with `Maybe later` fallback) for incognito or restricted-storage sessions.

## [1.2.0] - 2027-01-02

### Added
- Zero-flash CSS hiding for house-ad fallback cards (`a[data-house]`, `a[href*="src=house_ad"]`) and automatic collapse of empty right-rail ad `<aside>` containers (`.aditude-ad-container`, `[id^="pb-slot-"]`) so the mod catalog grid expands cleanly when ads are blocked.
- Automatic `--anchor-ad-height: 0px` collapse on `<html>` whenever no visible bottom sticky anchor ad iframe is rendered, eliminating the 90px dead bottom gap without overlapping live ads for non-adblocker users.
- Added `tests/dom.test.ts` covering split-node countdown mutations, idle attribute filtering, house-ad detection, and promo rail container boundaries.

### Fixed
- Hardened `isAppBundleStack()` to inspect all `https?://` stack frames (V8 and Firefox/Safari formats) and reject third-party origins, Sentry internal `_flushOutcomes`/`sendEnvelope` timers, and sibling userscript/extension callers that pass through Sentry's `setTimeout`/`setInterval` wrapper in `/assets/index-v2-*.js`.
- Fixed `hideOverlay()` stopping backdrop lookup when a modal contains a semantic `<header>` and added `nextElementSibling` backdrop matching alongside `previousElementSibling`.
- Added `fallbackButtonText: 'skip'` on `download-upsell` and refreshed suppression cookies/timestamps whenever a fallback popup is dismissed mid-session.

### Changed
- Eliminated idle full-DOM `TreeWalker` scans and per-scan `querySelectorAll` calls on `/mods/lol` by filtering non-dialog `class`/`style` mutations (`needsDeferredScan`), watching Radix UI's `data-state` attribute, skipping non-content tags (`SCRIPT`/`STYLE`/`NOSCRIPT`/`TEMPLATE`), and tracking hidden/collapsed elements in memory.
- Added the `Secure` attribute to `adblockNoticeSeen` to match `divineskins.gg`'s own HTTPS cookie format.

## [1.1.0] - 2027-01-02

### Changed
- Rebranded the project, userscript (`@name`, `@namespace`, bundle filename `divine-skins-enhancer.user.js`), repository URLs, documentation, and GitHub templates from **DivineSkins Enhancer** (`divineskins-enhancer`) to **Divine Skins Enhancer** (`divine-skins-enhancer`).
- Regenerated the transparent horizontal, stacked, and wordmark logo lockups (`brand/`), variant exports (`brand/variants/`), and web icons (`brand/web-icons/`) with the **Divine Skins** Enhancer wordmark.

## [1.0.1] - 2027-01-01

### Added
- Designed the custom **Spark Forward** brand icon (`brand/icon.svg`) in Divine Gold (`#F0C274`) and Celestial Violet (`#8B44E8`) on an Obsidian (`#161320`) tile, embedded directly as a zero-network `data:image/svg+xml` userscript `@icon`.
- Added GitHub issue templates (`bug_report.yml`, `feature_request.yml`, `config.yml`) and pull request template (`PULL_REQUEST_TEMPLATE.md`) matching the repository's CSP and Turnstile-safety checks.

### Changed
- Overhauled `README.md` with Greasy Fork-safe absolute links, CI status badge, installation-first layout, technical architecture breakdown, release workflow documentation, and links to sibling projects.
- Aligned the GitHub Pages install card and README badges with the new Celestial Violet and Divine Gold palette, and added version-tag validation to `publish.yml`.
- Shortened the project tagline and `package.json` description for cleaner display across GitHub, Greasy Fork, and userscript managers.

## [1.0.0] - 2027-01-01

### Added
- Pre-load suppression of adblock and Divine+ / donation upsell popups via `adblockNoticeSeen` cookie and `localStorage` dismissal timestamps at `@run-at document-start`.
- Zero-flash synchronous pre-paint modal hiding and automatic `×` dismissal fallback for `One small ask`, `Keep blocking ads?`, and `Tired of waiting?`.
- Scoped `/assets/` timer fast-forward for both the 3-second `Skip in 3s` upsell countdown and the 10-second `ready to download in ... seconds` download timer, leaving Cloudflare Turnstile and third-party scripts untouched.
- Modular TypeScript + Vite (`vite-plugin-monkey`) build pipeline, unit test suite, CI workflow, and automated release/GitHub Pages publishing.

[1.4.0]: https://github.com/jsoul-dev/divine-skins-enhancer/compare/v1.3.0...v1.4.0
[1.3.0]: https://github.com/jsoul-dev/divine-skins-enhancer/compare/v1.2.0...v1.3.0
[1.2.0]: https://github.com/jsoul-dev/divine-skins-enhancer/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/jsoul-dev/divine-skins-enhancer/compare/v1.0.1...v1.1.0
[1.0.1]: https://github.com/jsoul-dev/divine-skins-enhancer/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/jsoul-dev/divine-skins-enhancer/releases/tag/v1.0.0
