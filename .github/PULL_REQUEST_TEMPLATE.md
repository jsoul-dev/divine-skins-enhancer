## Summary

<!-- Briefly describe what this pull request changes and why. -->

## Changes

-

## Verification

- [ ] `npm test` passes
- [ ] `npm run build` succeeds without TypeScript or Vite errors
- [ ] `npm run format` has been run on modified files
- [ ] Trusted Types CSP compliant — no `innerHTML`, `outerHTML`, `insertAdjacentHTML`, or `document.write`
- [ ] Keeps `@grant none` and `@noframes`, and omits `@updateURL` / `@downloadURL` in `vite.config.ts`
- [ ] Timer acceleration stays strictly scoped to `divineskins.gg`'s `/assets/` bundle and leaves Cloudflare Turnstile and third-party scripts untouched
- [ ] Tested on `divineskins.gg` in Violentmonkey and/or Tampermonkey
- [ ] Updated `CHANGELOG.md` (if user-facing)
