import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveActiveAnchorId } from './scrollSpy';

const ANCHORS = [
  'cat-tradicionais',
  'cat-especiais',
  'cat-doces',
  'cat-calzones',
  'cat-bebidas',
  'cat-sucos',
] as const;

test('picks the single intersecting section', () => {
  const intersecting = new Map<string, number>([['cat-doces', 120]]);
  const result = resolveActiveAnchorId({
    orderedIds: ANCHORS,
    intersecting,
    currentActiveId: 'cat-tradicionais',
  });
  assert.equal(result.activeId, 'cat-doces');
});

test('picks the section covering the largest slice of the trigger band', () => {
  const intersecting = new Map<string, number>([
    ['cat-tradicionais', 45],
    ['cat-especiais', 135],
  ]);
  const result = resolveActiveAnchorId({
    orderedIds: ANCHORS,
    intersecting,
    currentActiveId: 'cat-tradicionais',
  });
  assert.equal(result.activeId, 'cat-especiais');
});

test('preserves current active id when nothing intersects the trigger band', () => {
  const result = resolveActiveAnchorId({
    orderedIds: ANCHORS,
    intersecting: new Map(),
    currentActiveId: 'cat-calzones',
  });
  assert.equal(result.activeId, 'cat-calzones');
});

test('holds clicked target during smooth-scroll lock window until reached or expired', () => {
  const intersectingIntermediate = new Map<string, number>([['cat-especiais', 160]]);
  const locked = resolveActiveAnchorId({
    orderedIds: ANCHORS,
    intersecting: intersectingIntermediate,
    currentActiveId: 'cat-sucos',
    clickLock: { targetId: 'cat-sucos', expiresAt: 2000 },
    now: 1200,
  });
  assert.equal(locked.activeId, 'cat-sucos');
  assert.equal(locked.releaseLock, false);

  const arrived = resolveActiveAnchorId({
    orderedIds: ANCHORS,
    intersecting: new Map<string, number>([['cat-sucos', 140]]),
    currentActiveId: 'cat-sucos',
    clickLock: { targetId: 'cat-sucos', expiresAt: 2000 },
    now: 1400,
  });
  assert.equal(arrived.activeId, 'cat-sucos');
  assert.equal(arrived.releaseLock, true);

  const expired = resolveActiveAnchorId({
    orderedIds: ANCHORS,
    intersecting: new Map<string, number>([['cat-bebidas', 140]]),
    currentActiveId: 'cat-sucos',
    clickLock: { targetId: 'cat-sucos', expiresAt: 2000 },
    now: 2100,
  });
  assert.equal(expired.activeId, 'cat-bebidas');
  assert.equal(expired.releaseLock, true);
});
