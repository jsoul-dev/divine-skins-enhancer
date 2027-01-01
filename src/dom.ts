import type { PopupSpec } from '@/const';
import { CLOSE_TEXTS, HIDDEN_ATTR, QUICK_MATCH_RE, SKIP_COUNTDOWN_RE, normalize } from '@/const';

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

  const semanticModal = titleEl.closest(
    '[role="dialog"], [role="alertdialog"], [aria-modal="true"], dialog',
  );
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
    if (cur.querySelector('main, nav, header')) break;
    if (window.getComputedStyle(cur).position === 'fixed') {
      target = cur;
    }
    cur = cur.parentElement;
  }

  target.setAttribute(HIDDEN_ATTR, '1');
  activeHidden.add(target);

  // Also hide a separate sibling backdrop (e.g. Radix UI portals)
  const prev = target.previousElementSibling;
  if (
    prev instanceof HTMLElement &&
    (prev.textContent ?? '').trim() === '' &&
    window.getComputedStyle(prev).position === 'fixed'
  ) {
    prev.setAttribute(HIDDEN_ATTR, '1');
    activeHidden.add(prev);
  }
}

export function hasRelevantMutation(records: readonly MutationRecord[]): boolean {
  for (const record of records) {
    if (record.type === 'characterData') {
      if (QUICK_MATCH_RE.test(record.target.nodeValue ?? '')) return true;
      continue;
    }

    if (record.addedNodes.length) {
      for (const added of record.addedNodes) {
        if (QUICK_MATCH_RE.test(added.textContent ?? '')) return true;
      }
    }

    if (record.target instanceof Element && record.target.closest(`[${HIDDEN_ATTR}="1"]`)) {
      return true;
    }
  }

  return false;
}
