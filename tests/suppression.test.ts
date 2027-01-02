import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ADBLOCK_COOKIE,
  ADBLOCK_RELOAD_ATTEMPTS_KEY,
  ADBLOCK_SUPPRESSED_GIFT_KEY,
  ADS_BLOCKED_ATTR,
  ANCHOR_AD_DISMISSED_KEY,
  BULK_INSTALL_SELECTOR,
  CELESTIAL_PROMO_SELECTOR,
  DONATIONS_MILESTONE_KEY,
  DONATIONS_PROMPT_KEY,
  DOWNLOAD_HERO_SPACER_SELECTOR,
  DOWNLOAD_PAGE_ATTR,
  HEADER_DIVINE_PLUS_SELECTOR,
  LEGACY_CACHE_KEY,
  NO_ANCHOR_AD_ATTR,
  POST_DOWNLOAD_UPSELL_KEY,
  VIDEO_UPSELL_KEY,
} from '@/const';
import {
  applySuppressionFlags,
  injectHideStyle,
  installAdBlockDetector,
  setDownloadPageState,
  setNoAnchorAdState,
  type AdBlockDetectorHost,
} from '@/suppression';

test('applySuppressionFlags sets cookie, refreshes localStorage/sessionStorage keys, and cleans stale keys', () => {
  const cookies: string[] = [];
  const doc = {
    get cookie() {
      return cookies.join('; ');
    },
    set cookie(val: string) {
      cookies.push(val);
    },
  };

  const store = new Map<string, string>([
    [LEGACY_CACHE_KEY, '{"stale":true}'],
    [ADBLOCK_RELOAD_ATTEMPTS_KEY, '2'],
  ]);
  const storage = {
    setItem(key: string, value: string) {
      store.set(key, value);
    },
    removeItem(key: string) {
      store.delete(key);
    },
  };

  const sessionMap = new Map<string, string>();
  const session = {
    setItem(key: string, value: string) {
      sessionMap.set(key, value);
    },
    removeItem(key: string) {
      sessionMap.delete(key);
    },
  };

  applySuppressionFlags(doc, storage, () => 1798798000000, session);

  assert.deepEqual(cookies, [ADBLOCK_COOKIE]);
  assert.equal(store.has(LEGACY_CACHE_KEY), false);
  assert.equal(store.has(ADBLOCK_RELOAD_ATTEMPTS_KEY), false);
  assert.equal(store.get(POST_DOWNLOAD_UPSELL_KEY), '1798798000000');
  assert.equal(store.get(VIDEO_UPSELL_KEY), 'true');
  assert.equal(store.get(DONATIONS_PROMPT_KEY), '1798798000000');
  assert.equal(store.get(DONATIONS_MILESTONE_KEY), '100');
  assert.equal(sessionMap.get(ANCHOR_AD_DISMISSED_KEY), 'true');
  assert.equal(sessionMap.get(ADBLOCK_SUPPRESSED_GIFT_KEY), '1');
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

test('setDownloadPageState toggles data-ds-download-page strictly on /download routes', () => {
  const attrs = new Map<string, string>();
  const fakeDoc = {
    documentElement: {
      getAttribute: (name: string) => attrs.get(name) ?? null,
      hasAttribute: (name: string) => attrs.has(name),
      setAttribute: (name: string, value: string) => attrs.set(name, value),
      removeAttribute: (name: string) => attrs.delete(name),
    },
  } as unknown as Document;

  setDownloadPageState('/download/Seweski/aventurine-lee-sin', fakeDoc);
  assert.equal(attrs.get(DOWNLOAD_PAGE_ATTR), '1');

  setDownloadPageState('/mods/lol', fakeDoc);
  assert.equal(attrs.has(DOWNLOAD_PAGE_ATTR), false);

  setDownloadPageState('/', fakeDoc);
  assert.equal(attrs.has(DOWNLOAD_PAGE_ATTR), false);
});

test('injectHideStyle includes zero-flash rules for Divine+, Bulk install, and Celestial promo', () => {
  let appendedStyle: { id: string; textContent: string } | null = null;
  const fakeDoc = {
    getElementById: () => null,
    head: {
      appendChild(el: { id: string; textContent: string }) {
        appendedStyle = el;
      },
    },
    createElement: () => ({ id: '', textContent: '' }),
  } as unknown as Document;

  injectHideStyle(fakeDoc);
  assert.ok(appendedStyle);
  const css = (appendedStyle as { id: string; textContent: string }).textContent;
  assert.ok(css.includes(HEADER_DIVINE_PLUS_SELECTOR));
  assert.ok(css.includes(BULK_INSTALL_SELECTOR));
  assert.ok(css.includes(`html[${DOWNLOAD_PAGE_ATTR}="1"] ${CELESTIAL_PROMO_SELECTOR}`));
  assert.ok(css.includes(`html[${DOWNLOAD_PAGE_ATTR}="1"] ${DOWNLOAD_HERO_SPACER_SELECTOR}`));
});

test('installAdBlockDetector marks blocked Aditude scripts and ignores healthy or app scripts', () => {
  const makeFakeDoc = (readyState: DocumentReadyState = 'loading') => {
    const attrs = new Map<string, string>();
    return {
      attrs,
      doc: {
        readyState,
        querySelector: () => null,
        documentElement: {
          getAttribute: (name: string) => attrs.get(name) ?? null,
          hasAttribute: (name: string) => attrs.has(name),
          setAttribute: (name: string, value: string) => attrs.set(name, value),
          removeAttribute: (name: string) => attrs.delete(name),
        },
      } as unknown as Document,
    };
  };

  // 1. Script error on aditude-loader.js sets data-ds-ads-blocked="1" and fires callback
  const listeners = new Map<string, Array<(e: Event) => void>>();
  const host: AdBlockDetectorHost = {
    addEventListener(type: string, fn: EventListenerOrEventListenerObject) {
      const list = listeners.get(type) ?? [];
      list.push(fn as (e: Event) => void);
      listeners.set(type, list);
    },
    __loadAditude: { loaded: true },
  };
  const { attrs, doc } = makeFakeDoc('loading');
  let detectedCount = 0;
  installAdBlockDetector(host, doc, () => {
    detectedCount += 1;
  });

  // Unrelated /assets/ script error is ignored
  for (const fn of listeners.get('error') ?? []) {
    fn({
      target: { tagName: 'SCRIPT', src: 'https://divineskins.gg/assets/index-v2.js' },
    } as unknown as Event);
  }
  assert.equal(attrs.has(ADS_BLOCKED_ATTR), false);
  assert.equal(detectedCount, 0);

  // Blocked aditude-loader.js triggers detection once
  for (const fn of listeners.get('error') ?? []) {
    fn({
      target: { tagName: 'SCRIPT', src: 'https://htlbid.com/v3/divineskins.gg/aditude-loader.js' },
    } as unknown as Event);
  }
  assert.equal(attrs.get(ADS_BLOCKED_ATTR), '1');
  assert.equal(detectedCount, 1);

  // 2. Non-adblocker user with live window.tude.refreshAdsViaDivMappings is NOT marked blocked on load
  const { attrs: healthyAttrs, doc: healthyDoc } = makeFakeDoc('complete');
  const healthyHost: AdBlockDetectorHost = {
    addEventListener() {},
    __loadAditude: { loaded: true },
    tude: { refreshAdsViaDivMappings: () => {} },
  };
  installAdBlockDetector(healthyHost, healthyDoc);
  assert.equal(healthyAttrs.has(ADS_BLOCKED_ATTR), false);
});
