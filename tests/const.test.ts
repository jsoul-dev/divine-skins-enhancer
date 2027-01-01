import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ADBLOCK_COOKIE,
  DOWNLOAD_COUNTDOWN_RE,
  QUICK_MATCH_RE,
  SKIP_COUNTDOWN_RE,
  TITLE_MAP,
  normalize,
} from '@/const';

test('normalize collapses whitespace and lowercases text', () => {
  assert.equal(normalize('  One   Small\nAsk  '), 'one small ask');
  assert.equal(normalize(null), '');
  assert.equal(normalize(undefined), '');
});

test('TITLE_MAP recognizes all three target popups', () => {
  assert.equal(TITLE_MAP.get('one small ask')?.id, 'adblock-ask');
  assert.equal(TITLE_MAP.get('keep blocking ads?')?.id, 'adblock-confirm');
  const upsell = TITLE_MAP.get('tired of waiting?');
  assert.equal(upsell?.id, 'download-upsell');
  assert.equal(upsell?.fallbackButtonText, 'skip');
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

test('QUICK_MATCH_RE triggers on all relevant popup and countdown text', () => {
  assert.equal(QUICK_MATCH_RE.test('Tired of waiting?'), true);
  assert.equal(QUICK_MATCH_RE.test('One small ask'), true);
  assert.equal(QUICK_MATCH_RE.test('Keep blocking ads?'), true);
  assert.equal(QUICK_MATCH_RE.test('Skip in 2s'), true);
  assert.equal(QUICK_MATCH_RE.test('Mod is ready to download in 9 seconds.'), true);
  assert.equal(QUICK_MATCH_RE.test('Latest League of Legends skins'), false);
});
