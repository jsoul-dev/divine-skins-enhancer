import {
  ADBLOCK_COOKIE,
  COLLAPSED_ATTR,
  DONATIONS_PROMPT_KEY,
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
): void {
  const timestamp = String(now());
  try {
    doc.cookie = ADBLOCK_COOKIE;
  } catch {
    // Ignore restricted cookie contexts
  }

  if (!storage) return;

  try {
    storage.removeItem(LEGACY_CACHE_KEY);
    storage.setItem(POST_DOWNLOAD_UPSELL_KEY, timestamp);
    storage.setItem(VIDEO_UPSELL_KEY, 'true');
    storage.setItem(DONATIONS_PROMPT_KEY, timestamp);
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
    ${HOUSE_AD_SELECTOR} {
      display: none !important;
    }
    html[${NO_ANCHOR_AD_ATTR}="1"] {
      --anchor-ad-height: 0px !important;
    }
  `;
  root.appendChild(style);
}

export function setNoAnchorAdState(collapsed: boolean, doc: Document = document): void {
  const html = doc.documentElement;
  if (!html) return;
  if (collapsed) {
    if (html.getAttribute(NO_ANCHOR_AD_ATTR) !== '1') {
      html.setAttribute(NO_ANCHOR_AD_ATTR, '1');
    }
  } else if (html.hasAttribute(NO_ANCHOR_AD_ATTR)) {
    html.removeAttribute(NO_ANCHOR_AD_ATTR);
  }
}

function getLocalStorageSafe(): StorageLike | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}
