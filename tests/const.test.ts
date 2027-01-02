import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ADBLOCK_COOKIE,
  DOWNLOAD_COUNTDOWN_RE,
  DOWNLOAD_PAGE_RE,
  INLINE_PROMO_MAP,
  QUICK_MATCH_RE,
  SKIP_COUNTDOWN_RE,
  SUPPORT_PAGE_RE,
  TITLE_MAP,
  normalize,
} from '@/const';

test('normalize collapses whitespace and lowercases text', () => {
  assert.equal(normalize('  One   Small\nAsk  '), 'one small ask');
  assert.equal(normalize(null), '');
  assert.equal(normalize(undefined), '');
});

test('TITLE_MAP recognizes all five target popups', () => {
  assert.equal(TITLE_MAP.get('one small ask')?.id, 'adblock-ask');
  assert.equal(TITLE_MAP.get('keep blocking ads?')?.id, 'adblock-confirm');
  const upsell = TITLE_MAP.get('tired of waiting?');
  assert.equal(upsell?.id, 'download-upsell');
  assert.equal(upsell?.fallbackButtonText, 'skip');
  assert.equal(TITLE_MAP.get('enjoying free mods?')?.id, 'post-download-upsell');
  assert.equal(TITLE_MAP.get('see what divine+ actually does')?.id, 'video-upsell');
});

test('ADBLOCK_COOKIE uses SameSite=Lax and Secure attributes', () => {
  assert.match(ADBLOCK_COOKIE, /SameSite=Lax/);
  assert.match(ADBLOCK_COOKIE, /Secure/);
});

test('SKIP_COUNTDOWN_RE matches concatenated modal textContent without spaces', () => {
  assert.equal(SKIP_COUNTDOWN_RE.test('Skip in 3s'), true);
  assert.equal(SKIP_COUNTDOWN_RE.test('Skip in 3sTired of waiting?No waiting and no ads.'), true);
  assert.equal(SKIP_COUNTDOWN_RE.test('Skip in 1s'), true);
  assert.equal(SKIP_COUNTDOWN_RE.test('Tired of waiting?'), false);
});

test('DOWNLOAD_COUNTDOWN_RE matches singular and plural seconds', () => {
  assert.equal(
    DOWNLOAD_COUNTDOWN_RE.test('Cerydra Viego is ready to download in 10 seconds.'),
    true,
  );
  assert.equal(DOWNLOAD_COUNTDOWN_RE.test('Mod is ready to download in 1 second.'), true);
  assert.equal(DOWNLOAD_COUNTDOWN_RE.test('Download files'), false);
});

test('QUICK_MATCH_RE triggers on all relevant popup, promo, and countdown text', () => {
  assert.equal(QUICK_MATCH_RE.test('Tired of waiting?'), true);
  assert.equal(QUICK_MATCH_RE.test('One small ask'), true);
  assert.equal(QUICK_MATCH_RE.test('Keep blocking ads?'), true);
  assert.equal(QUICK_MATCH_RE.test('Enjoying free mods?'), true);
  assert.equal(QUICK_MATCH_RE.test('See what Divine+ actually does'), true);
  assert.equal(QUICK_MATCH_RE.test('Help keep Divine running'), true);
  assert.equal(QUICK_MATCH_RE.test('Still installing by hand?'), true);
  assert.equal(QUICK_MATCH_RE.test('Skip in 2s'), true);
  assert.equal(QUICK_MATCH_RE.test('Mod is ready to download in 9 seconds.'), true);
  assert.equal(QUICK_MATCH_RE.test('Latest League of Legends skins'), false);
});

test('INLINE_PROMO_MAP, DOWNLOAD_PAGE_RE, and SUPPORT_PAGE_RE match promo targets safely', () => {
  assert.equal(INLINE_PROMO_MAP.get('help keep divine running')?.id, 'sidebar-donation-card');
  assert.equal(INLINE_PROMO_MAP.get('still installing by hand?')?.id, 'download-celestial-promo');
  assert.equal(SUPPORT_PAGE_RE.test('/support'), true);
  assert.equal(SUPPORT_PAGE_RE.test('/donate/thanks'), true);
  assert.equal(SUPPORT_PAGE_RE.test('/divine-plus'), true);
  assert.equal(SUPPORT_PAGE_RE.test('/install-mods'), true);
  assert.equal(SUPPORT_PAGE_RE.test('/mods/lol'), false);
  assert.equal(DOWNLOAD_PAGE_RE.test('/download/Seweski/aventurine-lee-sin'), true);
  assert.equal(DOWNLOAD_PAGE_RE.test('/download'), true);
  assert.equal(DOWNLOAD_PAGE_RE.test('/mods/lol'), false);
  assert.equal(DOWNLOAD_PAGE_RE.test('/'), false);
});
