import {
  CLICK_COOLDOWN_MS,
  DOWNLOAD_COUNTDOWN_RE,
  HIDDEN_ATTR,
  MAX_RETRIES,
  SKIP_COUNTDOWN_RE,
  TITLE_MAP,
  normalize,
} from '@/const';
import { findCloseButton, findModal, hasRelevantMutation, hideOverlay, isVisible } from '@/dom';
import { injectHideStyle } from '@/suppression';
import type { TimerAccelerator } from '@/timers';

export function startPopupObserver(timers: TimerAccelerator): void {
  const lastClickedAt = new Map<string, number>();
  let rafScheduled = false;
  let retryTimer: ReturnType<typeof window.setTimeout> | null = null;
  let consecutiveRetries = 0;

  function scan(): void {
    if (!document.body) return;
    injectHideStyle();

    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const activeHidden = new Set<Element>();
    let node: Node | null;
    let popupVisible = false;
    let sawCountdown = false;

    while ((node = walker.nextNode())) {
      const text = normalize(node.nodeValue);
      if (!text) continue;

      if (!sawCountdown && text.includes('ready to download in')) {
        const el = node.parentElement;
        if (isVisible(el)) {
          const containerText = `${el.textContent ?? ''} ${el.parentElement?.textContent ?? ''}`;
          if (DOWNLOAD_COUNTDOWN_RE.test(containerText)) {
            sawCountdown = true;
          }
        }
      }

      const popup = TITLE_MAP.get(text);
      if (!popup) continue;

      const titleEl = node.parentElement;
      if (!isVisible(titleEl)) continue;

      popupVisible = true;
      const modal = findModal(titleEl, popup);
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

    // Unhide any reused modal container that is no longer one of our target popups
    for (const el of document.querySelectorAll(`[${HIDDEN_ATTR}="1"]`)) {
      if (!activeHidden.has(el)) {
        el.removeAttribute(HIDDEN_ATTR);
      }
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

    const observer = new MutationObserver((records) => {
      consecutiveRetries = 0;
      if (timers.isCountdownActive() || hasRelevantMutation(records)) {
        scan();
      } else {
        scheduleScan();
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['disabled', 'aria-disabled', 'class', 'style'],
    });

    scan();
  }

  mount();
}
