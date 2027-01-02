import {
  ADBLOCK_COOKIE,
  ADBLOCK_RELOAD_ATTEMPTS_KEY,
  ADBLOCK_SUPPRESSED_GIFT_KEY,
  ADS_BLOCKED_ATTR,
  AD_LOADER_URL_RE,
  ANCHOR_AD_DISMISSED_KEY,
  BULK_INSTALL_SELECTOR,
  CELESTIAL_PROMO_SELECTOR,
  COLLAPSED_ATTR,
  DONATIONS_MILESTONE_KEY,
  DONATIONS_PROMPT_KEY,
  DOWNLOAD_HERO_SPACER_SELECTOR,
  DOWNLOAD_PAGE_ATTR,
  DOWNLOAD_PAGE_RE,
  HEADER_DIVINE_PLUS_SELECTOR,
  HIDDEN_ATTR,
  HOUSE_AD_SELECTOR,
  LEGACY_CACHE_KEY,
  NO_ANCHOR_AD_ATTR,
  POST_DOWNLOAD_UPSELL_KEY,
  STYLE_ELEMENT_ID,
  VIDEO_UPSELL_KEY,
} from '@/const';

export interface StorageLike {
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface CookieDocLike {
  cookie: string;
}

export function applySuppressionFlags(
  doc: CookieDocLike = document,
  storage: StorageLike | null = getLocalStorageSafe(),
  now: () => number = Date.now,
  session: StorageLike | null = getSessionStorageSafe(),
): void {
  const timestamp = String(now());
  try {
    doc.cookie = ADBLOCK_COOKIE;
  } catch {
    // Ignore restricted cookie contexts
  }

  if (session) {
    try {
      session.setItem(ANCHOR_AD_DISMISSED_KEY, 'true');
      session.setItem(ADBLOCK_SUPPRESSED_GIFT_KEY, '1');
    } catch {
      // Ignore restricted sessionStorage contexts
    }
  }

  if (!storage) return;

  try {
    storage.removeItem(LEGACY_CACHE_KEY);
    storage.removeItem(ADBLOCK_RELOAD_ATTEMPTS_KEY);
    storage.setItem(POST_DOWNLOAD_UPSELL_KEY, timestamp);
    storage.setItem(VIDEO_UPSELL_KEY, 'true');
    storage.setItem(DONATIONS_PROMPT_KEY, timestamp);
    storage.setItem(DONATIONS_MILESTONE_KEY, '100');
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

export function injectHideStyle(doc: Document = document): void {
  if (doc.getElementById(STYLE_ELEMENT_ID)) return;
  const root = doc.head || doc.documentElement;
  if (!root) return;

  const style = doc.createElement('style');
  style.id = STYLE_ELEMENT_ID;
  style.textContent = `
    [${HIDDEN_ATTR}="1"],
    [${HIDDEN_ATTR}="1"] * {
      opacity: 0 !important;
      pointer-events: none !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
      transition: none !important;
      animation: none !important;
    }
    [${COLLAPSED_ATTR}="1"],
    ${HOUSE_AD_SELECTOR},
    ${HEADER_DIVINE_PLUS_SELECTOR},
    ${BULK_INSTALL_SELECTOR},
    html[${DOWNLOAD_PAGE_ATTR}="1"] ${CELESTIAL_PROMO_SELECTOR},
    html[${ADS_BLOCKED_ATTR}="1"] .aditude-ad-container:not(:has(iframe)) {
      display: none !important;
    }
    html[${DOWNLOAD_PAGE_ATTR}="1"] ${DOWNLOAD_HERO_SPACER_SELECTOR} {
      padding-top: 2rem !important;
    }
    html[${NO_ANCHOR_AD_ATTR}="1"] {
      --anchor-ad-height: 0px !important;
    }
  `;
  root.appendChild(style);
}

export function setHtmlFlag(attr: string, enabled: boolean, doc: Document = document): void {
  const html = doc.documentElement;
  if (!html) return;
  if (enabled) {
    if (html.getAttribute(attr) !== '1') {
      html.setAttribute(attr, '1');
    }
  } else if (html.hasAttribute(attr)) {
    html.removeAttribute(attr);
  }
}

export function setNoAnchorAdState(collapsed: boolean, doc: Document = document): void {
  setHtmlFlag(NO_ANCHOR_AD_ATTR, collapsed, doc);
}

export function setDownloadPageState(
  pathname: string = window.location.pathname,
  doc: Document = document,
): void {
  setHtmlFlag(DOWNLOAD_PAGE_ATTR, DOWNLOAD_PAGE_RE.test(pathname), doc);
}

export function isAdLoaderBlocked(doc: Document = document): boolean {
  return doc.documentElement?.getAttribute(ADS_BLOCKED_ATTR) === '1';
}

export interface AdBlockDetectorHost {
  addEventListener: typeof window.addEventListener;
  __loadAditude?: { loaded?: boolean };
  tude?: { refreshAdsViaDivMappings?: unknown };
}

export function installAdBlockDetector(
  host: AdBlockDetectorHost = window as unknown as AdBlockDetectorHost,
  doc: Document = document,
  onDetected?: () => void,
): void {
  const markBlocked = (): void => {
    if (isAdLoaderBlocked(doc)) return;
    setHtmlFlag(ADS_BLOCKED_ATTR, true, doc);
    onDetected?.();
  };

  host.addEventListener(
    'error',
    (event: Event) => {
      const target = event.target as { tagName?: string; src?: string; href?: string } | null;
      if (!target || target.tagName !== 'SCRIPT') return;
      const url = target.src ?? '';
      if (AD_LOADER_URL_RE.test(url)) {
        markBlocked();
      }
    },
    true,
  );

  // Fallback for MV3 document-start timing where aditude-loader.js already errored before our listener attached
  const checkAfterLoad = (): void => {
    if (
      host.__loadAditude?.loaded &&
      typeof host.tude?.refreshAdsViaDivMappings !== 'function' &&
      !doc.querySelector('.aditude-ad-container iframe')
    ) {
      markBlocked();
    }
  };

  if (doc.readyState === 'complete') {
    checkAfterLoad();
  } else {
    host.addEventListener('load', checkAfterLoad, { once: true });
  }
}

function getLocalStorageSafe(): StorageLike | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function getSessionStorageSafe(): StorageLike | null {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}
