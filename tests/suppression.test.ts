import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ADBLOCK_COOKIE,
  DONATIONS_PROMPT_KEY,
  LEGACY_CACHE_KEY,
  POST_DOWNLOAD_UPSELL_KEY,
  VIDEO_UPSELL_KEY,
} from '@/const';
import { applySuppressionFlags } from '@/suppression';

test('applySuppressionFlags sets cookie, refreshes upsell keys, and cleans legacy cache', () => {
  const cookies: string[] = [];
  const doc = {
    get cookie() {
      return cookies.join('; ');
    },
    set cookie(val: string) {
      cookies.push(val);
    },
  };

  const store = new Map<string, string>([[LEGACY_CACHE_KEY, '{"stale":true}']]);
  const storage = {
    setItem(key: string, value: string) {
      store.set(key, value);
    },
    removeItem(key: string) {
      store.delete(key);
    },
  };

  applySuppressionFlags(doc, storage, () => 1798798000000);

  assert.deepEqual(cookies, [ADBLOCK_COOKIE]);
  assert.equal(store.has(LEGACY_CACHE_KEY), false);
  assert.equal(store.get(POST_DOWNLOAD_UPSELL_KEY), '1798798000000');
  assert.equal(store.get(VIDEO_UPSELL_KEY), 'true');
  assert.equal(store.get(DONATIONS_PROMPT_KEY), '1798798000000');
});
