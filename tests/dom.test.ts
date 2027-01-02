import assert from 'node:assert/strict';
import test from 'node:test';
import { DIALOG_SELECTOR, HIDDEN_ATTR, INLINE_PROMO_MAP } from '@/const';
import {
  findInlinePromoContainer,
  hasRelevantMutation,
  matchInlinePromo,
  needsDeferredScan,
} from '@/dom';

interface FakeElement {
  nodeType: number;
  tagName: string;
  id: string;
  textContent: string;
  parentElement: FakeElement | null;
  attrs: Record<string, string>;
  getAttribute(name: string): string | null;
  closest(selector: string): FakeElement | null;
  querySelector(selector: string): FakeElement | null;
}

function makeEl(
  tagName: string,
  options: {
    id?: string;
    textContent?: string;
    attrs?: Record<string, string>;
    parentElement?: FakeElement | null;
    matchesSelectors?: string[];
    containsSelectors?: string[];
  } = {},
): FakeElement {
  const attrs = options.attrs ?? {};
  const matchesSelectors = options.matchesSelectors ?? [];
  const containsSelectors = options.containsSelectors ?? [];
  const el: FakeElement = {
    nodeType: 1,
    tagName,
    id: options.id ?? '',
    textContent: options.textContent ?? '',
    parentElement: options.parentElement ?? null,
    attrs,
    getAttribute(name: string) {
      return Object.prototype.hasOwnProperty.call(attrs, name) ? attrs[name] : null;
    },
    closest(selector: string) {
      if (matchesSelectors.includes(selector)) return el;
      return el.parentElement ? el.parentElement.closest(selector) : null;
    },
    querySelector(selector: string) {
      const tokens = selector.split(',').map((s) => s.trim());
      return tokens.some((t) => containsSelectors.includes(t)) ? el : null;
    },
  };
  return el;
}

function makeRecord(partial: Partial<MutationRecord>): MutationRecord {
  return {
    type: 'childList',
    target: makeEl('DIV') as unknown as Node,
    addedNodes: [] as unknown as NodeList,
    removedNodes: [] as unknown as NodeList,
    previousSibling: null,
    nextSibling: null,
    attributeName: null,
    attributeNamespace: null,
    oldValue: null,
    ...partial,
  };
}

test('hasRelevantMutation detects split countdown characterData updates inside inline spans', () => {
  const paragraph = makeEl('P', { textContent: 'Mod is ready to download in 9 seconds.' });
  const span = makeEl('SPAN', { textContent: '9', parentElement: paragraph });
  const textNode = {
    nodeType: 3,
    nodeValue: '9',
    parentElement: span,
  } as unknown as Node;

  assert.equal(
    hasRelevantMutation([makeRecord({ type: 'characterData', target: textNode })]),
    true,
  );
});

test('hasRelevantMutation ignores unrelated added nodes and catches mutations inside hidden overlays', () => {
  const card = makeEl('DIV', { textContent: 'Aventurine Lee Sin @Seweski' });
  assert.equal(
    hasRelevantMutation([makeRecord({ addedNodes: [card] as unknown as NodeList })]),
    false,
  );

  const hiddenTarget = makeEl('BUTTON', { matchesSelectors: [`[${HIDDEN_ATTR}="1"]`] });
  assert.equal(
    hasRelevantMutation([
      makeRecord({
        type: 'attributes',
        attributeName: 'disabled',
        target: hiddenTarget as unknown as Node,
      }),
    ]),
    true,
  );

  const houseAdWrapper = makeEl('DIV', {
    textContent: 'Support Divine',
    containsSelectors: ['a[data-house]'],
  });
  assert.equal(
    hasRelevantMutation([makeRecord({ addedNodes: [houseAdWrapper] as unknown as NodeList })]),
    true,
  );
});

test('needsDeferredScan skips idle class/style mutations outside dialogs', () => {
  const card = makeEl('DIV');
  assert.equal(
    needsDeferredScan([
      makeRecord({
        type: 'attributes',
        attributeName: 'class',
        target: card as unknown as Node,
      }),
    ]),
    false,
  );
  assert.equal(
    needsDeferredScan([
      makeRecord({
        type: 'attributes',
        attributeName: 'style',
        target: card as unknown as Node,
      }),
    ]),
    false,
  );
});

test('needsDeferredScan triggers on Radix data-state="open" and dialog attribute updates', () => {
  const radixPortal = makeEl('DIV', { attrs: { 'data-state': 'open' } });
  assert.equal(
    needsDeferredScan([
      makeRecord({
        type: 'attributes',
        attributeName: 'data-state',
        target: radixPortal as unknown as Node,
      }),
    ]),
    true,
  );

  const dialogBtn = makeEl('BUTTON', { matchesSelectors: [DIALOG_SELECTOR] });
  assert.equal(
    needsDeferredScan([
      makeRecord({
        type: 'attributes',
        attributeName: 'disabled',
        target: dialogBtn as unknown as Node,
      }),
    ]),
    true,
  );
});

test('findInlinePromoContainer collapses dedicated aside rail wrapper without touching layout shell', () => {
  const promo = INLINE_PROMO_MAP.get('help keep divine running')!;
  const promoText =
    'Help keep Divine running Run by a few people as a hobby. Donations help pay the server bill. Support Divine';

  const html = makeEl('HTML');
  const body = makeEl('BODY', { parentElement: html });
  const layout = makeEl('DIV', {
    textContent: `Browse Mods Search mods ${promoText}`,
    containsSelectors: ['main', 'input'],
    parentElement: body,
  });
  const aside = makeEl('ASIDE', {
    textContent: promoText,
    parentElement: layout,
  });
  const card = makeEl('DIV', {
    textContent: promoText,
    parentElement: aside,
  });
  const heading = makeEl('H3', {
    textContent: 'Help keep Divine running',
    parentElement: card,
  });

  const target = findInlinePromoContainer(heading as unknown as HTMLElement, promo, {
    body: body as unknown as HTMLElement,
    documentElement: html as unknown as HTMLElement,
  });
  assert.equal(target, aside);

  // A mod card inside <main> with the same title is never matched and never walks into the page shell
  const main = makeEl('MAIN', {
    textContent: 'Help keep Divine running @Creator 1.5K 137',
    parentElement: layout,
  });
  const modCard = makeEl('DIV', {
    textContent: 'Help keep Divine running @Creator 1.5K 137',
    parentElement: main,
  });
  const modHeading = makeEl('H3', {
    textContent: 'Help keep Divine running',
    parentElement: modCard,
  });
  assert.equal(
    findInlinePromoContainer(modHeading as unknown as HTMLElement, promo, {
      body: body as unknown as HTMLElement,
      documentElement: html as unknown as HTMLElement,
    }),
    null,
  );
});

test('matchInlinePromo and findInlinePromoContainer collapse split Celestial promo banner safely', () => {
  const promoText =
    'Still installing by hand? Join over 100K players who use the Celestial Launcher. One-click install Auto-updates Game integration Download Celestial';

  const html = makeEl('HTML');
  const body = makeEl('BODY', { parentElement: html });
  const main = makeEl('MAIN', {
    textContent: `Back ${promoText} Aventurine Lee Sin`,
    parentElement: body,
  });
  const column = makeEl('DIV', {
    textContent: `Back ${promoText} Aventurine Lee Sin`,
    parentElement: main,
  });
  const promoSection = makeEl('DIV', {
    textContent: promoText,
    parentElement: column,
  });
  const headingWrap = makeEl('DIV', {
    textContent: 'Still installing by hand? Join over 100K players who use the Celestial Launcher.',
    parentElement: promoSection,
  });
  const h1 = makeEl('H1', {
    textContent: 'Still installing by hand?',
    parentElement: headingWrap,
  });
  const span = makeEl('SPAN', {
    textContent: 'by hand?',
    parentElement: h1,
  });

  const fromHeading = matchInlinePromo('still installing', h1 as unknown as HTMLElement);
  assert.equal(fromHeading?.promo.id, 'download-celestial-promo');
  assert.equal(fromHeading?.titleEl, h1 as unknown as HTMLElement);

  const fromSpan = matchInlinePromo('by hand?', span as unknown as HTMLElement);
  assert.equal(fromSpan?.promo.id, 'download-celestial-promo');
  assert.equal(fromSpan?.titleEl, h1 as unknown as HTMLElement);

  const target = findInlinePromoContainer(fromHeading!.titleEl, fromHeading!.promo, {
    body: body as unknown as HTMLElement,
    documentElement: html as unknown as HTMLElement,
  });
  assert.equal(target, promoSection);
});
