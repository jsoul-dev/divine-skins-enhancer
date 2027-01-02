import type { InlinePromoSpec, PopupSpec } from '@/const';
import {
  AD_CONTAINER_SELECTOR,
  AD_RAIL_MARKER_SELECTOR,
  ANCHOR_AD_SELECTOR,
  CLOSE_TEXTS,
  COLLAPSED_ATTR,
  DIALOG_SELECTOR,
  HIDDEN_ATTR,
  HOUSE_AD_SELECTOR,
  INLINE_PROMO_MAP,
  NON_CONTENT_TAGS,
  QUICK_MATCH_RE,
  SKIP_COUNTDOWN_RE,
  normalize,
} from '@/const';

export function isVisible(el: Element | null): el is HTMLElement {
  if (!el || !(el instanceof HTMLElement) || !el.isConnected) return false;
  const style = window.getComputedStyle(el);
  if (style.display === 'none' || style.visibility === 'hidden') return false;
  const rect = el.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0;
}

export function isClickable(el: Element | null): el is HTMLElement {
  if (!isVisible(el)) return false;
  if ('disabled' in el && Boolean((el as HTMLButtonElement).disabled)) return false;
  if (el.getAttribute('aria-disabled') === 'true') return false;
  const hiddenByUs = Boolean(el.closest(`[${HIDDEN_ATTR}="1"]`));
  if (!hiddenByUs && window.getComputedStyle(el).pointerEvents === 'none') return false;
  return true;
}

function pickTopRight(elements: HTMLElement[], modalRect: DOMRect): HTMLElement {
  return elements.slice().sort((a, b) => {
    const ra = a.getBoundingClientRect();
    const rb = b.getBoundingClientRect();
    const distA = Math.abs(ra.top - modalRect.top) + Math.abs(modalRect.right - ra.right);
    const distB = Math.abs(rb.top - modalRect.top) + Math.abs(modalRect.right - rb.right);
    return distA - distB;
  })[0];
}

export function findCloseButton(modal: HTMLElement, popup: PopupSpec): HTMLElement | null {
  const modalRect = modal.getBoundingClientRect();
  const buttons = Array.from(modal.querySelectorAll('button, [role="button"]')).filter(isClickable);

  const labeled = buttons.find((btn) => {
    const label = `${btn.getAttribute('aria-label') ?? ''} ${btn.getAttribute('title') ?? ''}`;
    return /\b(close|dismiss)\b/i.test(label);
  });
  if (labeled) return labeled;

  const iconCloseButtons = buttons.filter((btn) => {
    const text = normalize(btn.textContent);
    if (!CLOSE_TEXTS.has(text)) return false;
    return text !== '' || Boolean(btn.querySelector('svg, img, i, span'));
  });
  if (iconCloseButtons.length) return pickTopRight(iconCloseButtons, modalRect);

  const clickableIcons = Array.from(modal.querySelectorAll('div, span, a')).filter(
    (el): el is HTMLElement => {
      if (!isClickable(el)) return false;
      if (window.getComputedStyle(el).cursor !== 'pointer') return false;
      const text = normalize(el.textContent);
      if (!CLOSE_TEXTS.has(text)) return false;
      const rect = el.getBoundingClientRect();
      return (
        rect.width <= 64 && rect.height <= 64 && (text !== '' || Boolean(el.querySelector('svg')))
      );
    },
  );
  if (clickableIcons.length) return pickTopRight(clickableIcons, modalRect);

  if (popup.fallbackButtonText) {
    const fallback = buttons.find((btn) => normalize(btn.textContent) === popup.fallbackButtonText);
    if (fallback) return fallback;
  }

  return null;
}

export function findModal(titleEl: HTMLElement, popup: PopupSpec): HTMLElement | null {
  const matchesVerify = (el: Element): boolean => {
    const text = normalize(el.textContent);
    return popup.verify.some((phrase) => text.includes(phrase));
  };

  const semanticModal = titleEl.closest(DIALOG_SELECTOR);
  if (semanticModal instanceof HTMLElement && matchesVerify(semanticModal)) {
    return semanticModal;
  }

  let fallbackModal: HTMLElement | null = null;
  let current = titleEl.parentElement;

  for (
    let depth = 0;
    depth < 10 && current && current !== document.body && current !== document.documentElement;
    depth++
  ) {
    if (matchesVerify(current)) {
      if (!fallbackModal) fallbackModal = current;
      if (findCloseButton(current, popup) || SKIP_COUNTDOWN_RE.test(current.textContent ?? '')) {
        return current;
      }
    }
    current = current.parentElement;
  }

  return fallbackModal;
}

export function hideOverlay(modal: HTMLElement, activeHidden: Set<Element>): void {
  let target: HTMLElement = modal;
  let cur: HTMLElement | null = modal;

  while (cur && cur !== document.body && cur !== document.documentElement && cur.id !== 'root') {
    if (cur.querySelector('main, nav')) break;
    if (window.getComputedStyle(cur).position === 'fixed') {
      target = cur;
    }
    cur = cur.parentElement;
  }

  target.setAttribute(HIDDEN_ATTR, '1');
  activeHidden.add(target);

  // Also hide a separate sibling backdrop (e.g. Radix UI portals)
  for (const sibling of [target.previousElementSibling, target.nextElementSibling]) {
    if (
      sibling instanceof HTMLElement &&
      (sibling.textContent ?? '').trim() === '' &&
      window.getComputedStyle(sibling).position === 'fixed'
    ) {
      sibling.setAttribute(HIDDEN_ATTR, '1');
      activeHidden.add(sibling);
    }
  }
}

const LANDMARK_TAGS: ReadonlySet<string> = new Set(['MAIN', 'NAV', 'HEADER', 'FOOTER']);
const HEADING_TAGS: ReadonlySet<string> = new Set(['H1', 'H2', 'H3', 'H4']);
const UNSAFE_PROMO_WRAPPER_SELECTOR =
  'main, nav, header, footer, input, form, video, canvas, iframe';

export function matchInlinePromo(
  normalizedText: string,
  parentEl: HTMLElement,
): { promo: InlinePromoSpec; titleEl: HTMLElement } | null {
  const direct = INLINE_PROMO_MAP.get(normalizedText);
  if (direct) return { promo: direct, titleEl: parentEl };

  const heading = HEADING_TAGS.has(parentEl.tagName)
    ? parentEl
    : INLINE_WRAPPER_TAGS.has(parentEl.tagName) &&
        parentEl.parentElement &&
        HEADING_TAGS.has(parentEl.parentElement.tagName)
      ? parentEl.parentElement
      : null;

  if (!heading) return null;
  const headingPromo = INLINE_PROMO_MAP.get(normalize(heading.textContent));
  return headingPromo ? { promo: headingPromo, titleEl: heading } : null;
}

export function findInlinePromoContainer(
  titleEl: HTMLElement,
  promo: InlinePromoSpec,
  doc: Pick<Document, 'body' | 'documentElement'> = document,
): HTMLElement | null {
  let card: HTMLElement | null = null;
  let current = titleEl.parentElement;

  for (
    let depth = 0;
    depth < 8 && current && current !== doc.body && current !== doc.documentElement;
    depth++
  ) {
    if (
      current.id === 'root' ||
      LANDMARK_TAGS.has(current.tagName) ||
      current.querySelector(UNSAFE_PROMO_WRAPPER_SELECTOR)
    ) {
      break;
    }
    const text = normalize(current.textContent);
    if (text.length > 260) break;
    const hasBody = promo.bodyPhrases.some((phrase) => text.includes(phrase));
    if (hasBody && text.includes(promo.ctaPhrase)) {
      card = current;
      break;
    }
    current = current.parentElement;
  }

  if (!card) return null;

  // Walk up through dedicated rail wrapper(s) containing only this promo card
  // so collapsing it removes the empty ad-rail box cleanly without affecting siblings.
  const cardText = normalize(card.textContent);
  let target = card;
  let parent = card.parentElement;

  for (
    let depth = 0;
    depth < 5 && parent && parent !== doc.body && parent !== doc.documentElement;
    depth++
  ) {
    if (
      parent.id === 'root' ||
      LANDMARK_TAGS.has(parent.tagName) ||
      parent.querySelector(UNSAFE_PROMO_WRAPPER_SELECTOR)
    ) {
      break;
    }
    if (normalize(parent.textContent) !== cardText) break;
    target = parent;
    parent = parent.parentElement;
  }

  return target;
}

export function findEmptyAdRails(doc: Document = document, adsBlocked = false): HTMLElement[] {
  const emptyRails = new Set<HTMLElement>();
  const adExcludedSelector = `${AD_CONTAINER_SELECTOR}, ${HOUSE_AD_SELECTOR}, [${COLLAPSED_ATTR}="1"]`;

  const hasNonAdText = (container: HTMLElement): boolean => {
    const walker = doc.createTreeWalker(container, NodeFilter.SHOW_TEXT);
    let node: Node | null;
    while ((node = walker.nextNode())) {
      const parentEl = node.parentElement;
      if (!parentEl || NON_CONTENT_TAGS.has(parentEl.tagName)) continue;
      if (!(node.nodeValue ?? '').trim()) continue;
      const excluded = parentEl.closest(adExcludedSelector);
      if (!excluded || excluded === container) {
        return true;
      }
    }
    return false;
  };

  for (const aside of doc.querySelectorAll('aside')) {
    if (!(aside instanceof HTMLElement)) continue;
    if (!aside.querySelector(AD_RAIL_MARKER_SELECTOR)) continue;
    if (aside.querySelector('main, nav, header, footer, input, form, video, canvas')) continue;

    // Keep the rail visible if a real ad iframe or non-empty ad container rendered
    const hasLiveAdIframe = Array.from(aside.querySelectorAll('iframe')).some(isVisible);
    if (hasLiveAdIframe) continue;

    const hasLiveAdContainer = Array.from(aside.querySelectorAll(AD_CONTAINER_SELECTOR)).some(
      (container) => isVisible(container) && container.getBoundingClientRect().height >= 30,
    );
    if (hasLiveAdContainer) continue;

    if (!hasNonAdText(aside)) {
      emptyRails.add(aside);
    }
  }

  // When Aditude is confirmed blocked, also collapse empty "Loading ad..." slot wrappers
  // (e.g. #pb-slot-incontent-2 / #pb-slot-incontent-3-page / fixed left/right 160px rails).
  if (adsBlocked) {
    const nonAdInteractiveSelector =
      'main, nav, header, footer, input, form, video, canvas, iframe, button, a:not([data-house]):not([href*="src=house_ad"])';

    for (const slot of doc.querySelectorAll(AD_CONTAINER_SELECTOR)) {
      if (!(slot instanceof HTMLElement)) continue;
      if (slot.querySelector('iframe')) continue;

      let target: HTMLElement = slot;
      let parent = slot.parentElement;
      for (
        let depth = 0;
        depth < 3 && parent && parent !== doc.body && parent !== doc.documentElement;
        depth++
      ) {
        if (
          parent.id === 'root' ||
          LANDMARK_TAGS.has(parent.tagName) ||
          parent.querySelector(nonAdInteractiveSelector) ||
          hasNonAdText(parent)
        ) {
          break;
        }
        target = parent;
        parent = parent.parentElement;
      }

      emptyRails.add(target);
    }
  }

  return Array.from(emptyRails);
}

export function hasVisibleAnchorAd(doc: Document = document, win: Window = window): boolean {
  const candidates = doc.querySelectorAll(ANCHOR_AD_SELECTOR);
  if (!candidates.length) return false;

  const viewportHeight = win.innerHeight;
  for (const el of candidates) {
    if (!isVisible(el)) continue;
    const rect = el.getBoundingClientRect();
    if (rect.height < 30) continue;
    const nearBottom = rect.bottom >= viewportHeight - 160 && rect.top >= viewportHeight - 240;
    if (!nearBottom) continue;

    let cur: HTMLElement | null = el;
    while (cur && cur !== doc.body && cur !== doc.documentElement) {
      const pos = win.getComputedStyle(cur).position;
      if (pos === 'fixed' || pos === 'sticky') return true;
      cur = cur.parentElement;
    }
  }

  return false;
}

function isElementLike(node: Node | null): node is Element {
  return Boolean(node && node.nodeType === 1 && typeof (node as Element).closest === 'function');
}

const INLINE_WRAPPER_TAGS: ReadonlySet<string> = new Set(['SPAN', 'STRONG', 'B', 'EM', 'SMALL']);

export function hasRelevantMutation(records: readonly MutationRecord[]): boolean {
  for (const record of records) {
    if (record.type === 'characterData') {
      if (QUICK_MATCH_RE.test(record.target.nodeValue ?? '')) return true;
      const parent = record.target.parentElement;
      if (parent && parent.id !== 'root' && parent.tagName !== 'BODY') {
        if (QUICK_MATCH_RE.test(parent.textContent ?? '')) return true;
        const grandParent = INLINE_WRAPPER_TAGS.has(parent.tagName) ? parent.parentElement : null;
        if (
          grandParent &&
          grandParent.id !== 'root' &&
          grandParent.tagName !== 'BODY' &&
          QUICK_MATCH_RE.test(grandParent.textContent ?? '')
        ) {
          return true;
        }
      }
      continue;
    }

    if (record.addedNodes.length) {
      for (const added of record.addedNodes) {
        if (
          (added.nodeType === 1 || added.nodeType === 3) &&
          QUICK_MATCH_RE.test(added.textContent ?? '')
        ) {
          return true;
        }
        if (
          isElementLike(added) &&
          typeof added.querySelector === 'function' &&
          (added.matches?.(AD_RAIL_MARKER_SELECTOR) ||
            Boolean(added.querySelector(HOUSE_AD_SELECTOR)))
        ) {
          return true;
        }
      }
    }

    if (isElementLike(record.target) && record.target.closest(`[${HIDDEN_ATTR}="1"]`)) {
      return true;
    }
  }

  return false;
}

export function needsDeferredScan(records: readonly MutationRecord[]): boolean {
  for (const record of records) {
    if (record.type === 'childList') {
      for (const node of record.addedNodes) {
        if (node.nodeType === 1 || node.nodeType === 3) return true;
      }
      for (const node of record.removedNodes) {
        if (node.nodeType === 1 || node.nodeType === 3) return true;
      }
      continue;
    }

    if (record.type === 'characterData') {
      return true;
    }

    if (record.type === 'attributes' && isElementLike(record.target)) {
      if (
        record.attributeName === 'data-state' &&
        record.target.getAttribute('data-state') === 'open'
      ) {
        return true;
      }
      if (record.target.closest(DIALOG_SELECTOR)) {
        return true;
      }
    }
  }

  return false;
}
