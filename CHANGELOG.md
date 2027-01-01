# Changelog

All notable changes to **Divine Skins Enhancer** are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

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

[1.1.0]: https://github.com/jsoul-dev/divine-skins-enhancer/compare/v1.0.1...v1.1.0
[1.0.1]: https://github.com/jsoul-dev/divine-skins-enhancer/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/jsoul-dev/divine-skins-enhancer/releases/tag/v1.0.0
