# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2027-01-01

### Added
- Pre-load suppression of adblock and Divine+ / donation upsell popups via `adblockNoticeSeen` cookie and `localStorage` dismissal timestamps at `@run-at document-start`.
- Zero-flash synchronous pre-paint modal hiding and automatic `×` dismissal fallback for `One small ask`, `Keep blocking ads?`, and `Tired of waiting?`.
- Scoped `/assets/` timer fast-forward for both the 3-second `Skip in 3s` upsell countdown and the 10-second `ready to download in ... seconds` download timer, leaving Cloudflare Turnstile and third-party scripts untouched.
- Modular TypeScript + Vite (`vite-plugin-monkey`) build pipeline, unit test suite, CI workflow, and automated release/GitHub Pages publishing.
