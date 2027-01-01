import assert from 'node:assert/strict';
import test from 'node:test';
import { DIALOG_SELECTOR, HIDDEN_ATTR } from '@/const';
import { hasRelevantMutation, needsDeferredScan } from '@/dom';

interface FakeElement {
  nodeType: number;
  tagName: string;
  id: string;
  textContent: string;
  parentElement: FakeElement | null;
  attrs: Record<string, string>;
  getAttribute(name: string): string | null;
  closest(selector: string): FakeElement | null;
}

function makeEl(
  tagName: string,
  options: {
    id?: string;
    textContent?: string;
    attrs?: Record<string, string>;
    parentElement?: FakeElement | null;
    matchesSelectors?: string[];
  } = {},
): FakeElement {
  const attrs = options.attrs ?? {};
  const matchesSelectors = options.matchesSelectors ?? [];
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
