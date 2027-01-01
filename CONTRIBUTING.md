# Contributing to Divine Skins Enhancer

Thank you for your interest in contributing to **Divine Skins Enhancer**!

## Development Setup

1. Fork and clone the repository:
   ```bash
   git clone https://github.com/jsoul-dev/divine-skins-enhancer.git
   cd divine-skins-enhancer
   npm install
   ```
2. Start the Vite dev server with live userscript reload:
   ```bash
   npm run dev
   ```
   Open the local URL printed by `vite-plugin-monkey` to install the dev loader in Violentmonkey or Tampermonkey.
3. Run the unit tests, type-check, and produce a production build:
   ```bash
   npm test
   npm run build
   ```

## Guidelines

- **Keep `@grant none` and `@noframes`**: Scoped `setTimeout`/`setInterval` wrapping must run in the page's own JavaScript realm and should never execute inside third-party iframes (such as Cloudflare Turnstile).
- **Never touch Turnstile or third-party timers**: Any timer acceleration must remain strictly scoped to `divineskins.gg`'s `/assets/` bundle and active only while a recognized countdown is visibly rendered.
- **Trusted Types / CSP Safety**: Never use `innerHTML`, `outerHTML`, `insertAdjacentHTML`, or `document.write`. Build DOM elements with `document.createElement` and `textContent`.
- **Greasy Fork Metadata**: Do not add `@updateURL` or `@downloadURL` to `vite.config.ts` (Greasy Fork manages updates automatically and rejects scripts defining external update URLs).
- **Formatting, Tests & Types**: Run `npm run format`, `npm test`, and `npm run build` before opening a pull request.
- **Commit Messages**: Follow [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `refactor:`, `docs:`, `test:`, `chore:`).
