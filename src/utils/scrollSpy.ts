export interface IntersectingSection {
  id: string;
  intersectionHeight: number;
}

/**
 * Resolves which category anchor should be highlighted based on the sections
 * currently intersecting the ScrollSpy observer band.
 *
 * - Picks the intersecting section covering the largest vertical slice of the
 *   trigger band (tie-breaking by document order).
 * - Preserves `currentActiveId` when no section currently intersects the band
 *   (e.g., while crossing a gap between blocks).
 * - Respects an explicit user click lock until the target section arrives or
 *   the lock window expires.
 */
export function resolveActiveAnchorId(params: {
  orderedIds: readonly string[];
  intersecting: ReadonlyMap<string, number>;
  currentActiveId: string;
  clickLock?: { targetId: string; expiresAt: number } | null;
  now?: number;
}): { activeId: string; releaseLock: boolean } {
  const { orderedIds, intersecting, currentActiveId, clickLock, now = Date.now() } = params;

  if (orderedIds.length === 0) {
    return { activeId: currentActiveId, releaseLock: true };
  }

  let bestId: string | null = null;
  let bestHeight = -1;

  for (const id of orderedIds) {
    const height = intersecting.get(id);
    if (height !== undefined && height > bestHeight) {
      bestHeight = height;
      bestId = id;
    }
  }

  if (clickLock) {
    const lockExpired = now >= clickLock.expiresAt;
    const targetReached = bestId === clickLock.targetId;
    if (!lockExpired && !targetReached) {
      return { activeId: clickLock.targetId, releaseLock: false };
    }
    return {
      activeId: bestId ?? clickLock.targetId,
      releaseLock: true,
    };
  }

  if (bestId !== null) {
    return { activeId: bestId, releaseLock: false };
  }

  return {
    activeId: orderedIds.includes(currentActiveId) ? currentActiveId : orderedIds[0],
    releaseLock: false,
  };
}
