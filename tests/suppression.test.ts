import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ADBLOCK_COOKIE,
  DONATIONS_PROMPT_KEY,
  LEGACY_CACHE_KEY,
  NO_ANCHOR_AD_ATTR,
  POST_DOWNLOAD_UPSELL_KEY,
  VIDEO_UPSELL_KEY,
} from '@/const';
import { applySuppressionFlags, setNoAnchorAdState } from '@/suppression';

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

test('setNoAnchorAdState toggles data-ds-no-anchor-ad on documentElement without redundant writes', () => {
  const attrs = new Map<string, string>();
  let writes = 0;
  const fakeDoc = {
    documentElement: {
      getAttribute(name: string) {
        return attrs.get(name) ?? null;
      },
      hasAttribute(name: string) {
        return attrs.has(name);
      },
      setAttribute(name: string, value: string) {
        writes += 1;
        attrs.set(name, value);
      },
      removeAttribute(name: string) {
        writes += 1;
        attrs.delete(name);
      },
    },
  } as unknown as Document;

  setNoAnchorAdState(true, fakeDoc);
  assert.equal(attrs.get(NO_ANCHOR_AD_ATTR), '1');
  assert.equal(writes, 1);

  // Calling again with same state is a no-op
  setNoAnchorAdState(true, fakeDoc);
  assert.equal(writes, 1);

  setNoAnchorAdState(false, fakeDoc);
  assert.equal(attrs.has(NO_ANCHOR_AD_ATTR), false);
  assert.equal(writes, 2);
});
