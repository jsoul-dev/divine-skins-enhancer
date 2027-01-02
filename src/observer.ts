import {
  CLICK_COOLDOWN_MS,
  COLLAPSED_ATTR,
  DOWNLOAD_COUNTDOWN_RE,
  HIDDEN_ATTR,
  MAX_RETRIES,
  NON_CONTENT_TAGS,
  SKIP_COUNTDOWN_RE,
  SUPPORT_PAGE_RE,
  TITLE_MAP,
  normalize,
} from '@/const';
import {
  findCloseButton,
  findEmptyAdRails,
  findInlinePromoContainer,
  findModal,
  hasRelevantMutation,
  hasVisibleAnchorAd,
  hideOverlay,
  isVisible,
  matchInlinePromo,
  needsDeferredScan,
} from '@/dom';
import {
  applySuppressionFlags,
  injectHideStyle,
  isAdLoaderBlocked,
  setDownloadPageState,
  setNoAnchorAdState,
} from '@/suppression';
import type { TimerAccelerator } from '@/timers';

export function startPopupObserver(timers: TimerAccelerator): { scan: () => void } {
  const lastClickedAt = new Map<string, number>();
  const currentlyHidden = new Set<Element>();
  const currentlyCollapsed = new Set<Element>();
  let rafScheduled = false;
  let retryTimer: ReturnType<typeof window.setTimeout> | null = null;
  let consecutiveRetries = 0;

  function scan(): void {
    if (!document.body) return;
    injectHideStyle();
    setDownloadPageState();
    setNoAnchorAdState(!hasVisibleAnchorAd());

    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const activeHidden = new Set<Element>();
    const activeCollapsed = new Set<Element>();
    const allowInlinePromos = !SUPPORT_PAGE_RE.test(window.location.pathname);
    let node: Node | null;
    let popupVisible = false;
    let sawCountdown = false;

    while ((node = walker.nextNode())) {
      const parentEl = node.parentElement;
      if (!parentEl || NON_CONTENT_TAGS.has(parentEl.tagName)) continue;

      const text = normalize(node.nodeValue);
      if (!text) continue;

      if (!sawCountdown && text.includes('ready to download in')) {
        if (isVisible(parentEl)) {
          const containerText = `${parentEl.textContent ?? ''} ${parentEl.parentElement?.textContent ?? ''}`;
          if (DOWNLOAD_COUNTDOWN_RE.test(containerText)) {
            sawCountdown = true;
          }
        }
      }

      if (allowInlinePromos) {
        const promoMatch = matchInlinePromo(text, parentEl);
        if (
          promoMatch &&
          (Boolean(promoMatch.titleEl.closest(`[${COLLAPSED_ATTR}="1"]`)) ||
            isVisible(promoMatch.titleEl))
        ) {
          const container = findInlinePromoContainer(promoMatch.titleEl, promoMatch.promo);
          if (container) {
            container.setAttribute(COLLAPSED_ATTR, '1');
            activeCollapsed.add(container);
            continue;
          }
        }
      }

      const popup = TITLE_MAP.get(text);
      if (!popup) continue;

      if (!isVisible(parentEl)) continue;

      popupVisible = true;
      const modal = findModal(parentEl, popup);
      if (!modal) continue;

      // Hide synchronously before the browser paints Frame 0
      hideOverlay(modal, activeHidden);

      if (popup.hasCountdown && SKIP_COUNTDOWN_RE.test(modal.textContent ?? '')) {
        sawCountdown = true;
      }

      const btn = findCloseButton(modal, popup);
      if (!btn) continue;

      const now = Date.now();
      const prev = lastClickedAt.get(popup.id) ?? 0;
      if (now - prev >= CLICK_COOLDOWN_MS) {
        lastClickedAt.set(popup.id, now);
        btn.click();
      }
    }

    if (popupVisible) {
      applySuppressionFlags();
    }

    if (allowInlinePromos) {
      for (const rail of findEmptyAdRails(document, isAdLoaderBlocked())) {
        rail.setAttribute(COLLAPSED_ATTR, '1');
        activeCollapsed.add(rail);
      }
    }

    // Unhide any reused modal container that is no longer one of our target popups
    for (const el of currentlyHidden) {
      if (!activeHidden.has(el)) {
        el.removeAttribute(HIDDEN_ATTR);
        currentlyHidden.delete(el);
      }
    }
    for (const el of activeHidden) {
      currentlyHidden.add(el);
    }

    // Uncollapse any reused container that is no longer an inline promo card
    for (const el of currentlyCollapsed) {
      if (!activeCollapsed.has(el)) {
        el.removeAttribute(COLLAPSED_ATTR);
        currentlyCollapsed.delete(el);
      }
    }
    for (const el of activeCollapsed) {
      currentlyCollapsed.add(el);
    }

    timers.setCountdownActive(sawCountdown);

    if (popupVisible || sawCountdown) {
      if (!retryTimer && consecutiveRetries < MAX_RETRIES) {
        consecutiveRetries += 1;
        retryTimer = timers.origSetTimeout(
          () => {
            retryTimer = null;
            scan();
          },
          timers.isCountdownActive() ? 30 : 200,
        );
      }
    } else {
      consecutiveRetries = 0;
    }
  }

  function scheduleScan(): void {
    if (rafScheduled) return;
    rafScheduled = true;
    window.requestAnimationFrame(() => {
      rafScheduled = false;
      scan();
    });
  }

  function mount(): void {
    injectHideStyle();
    if (!document.body) {
      window.addEventListener('DOMContentLoaded', mount, { once: true });
      return;
    }

    let lastPathname = window.location.pathname;
    const observer = new MutationObserver((records) => {
      const pathnameChanged = window.location.pathname !== lastPathname;
      if (
        pathnameChanged ||
        timers.isCountdownActive() ||
        currentlyHidden.size > 0 ||
        hasRelevantMutation(records)
      ) {
        lastPathname = window.location.pathname;
        consecutiveRetries = 0;
        scan();
      } else if (needsDeferredScan(records)) {
        consecutiveRetries = 0;
        scheduleScan();
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['disabled', 'aria-disabled', 'class', 'style', 'data-state'],
    });

    scan();
  }

  mount();

  return { scan: scheduleScan };
}
