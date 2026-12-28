import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CATEGORY_SECTIONS } from '../data/menu';
import { resolveActiveAnchorId } from '../utils/scrollSpy';

const RAIL_ITEMS = CATEGORY_SECTIONS.map((section) => ({
  id: section.id,
  anchorId: section.anchorId,
  label: section.shortLabel,
}));

const ORDERED_ANCHOR_IDS = RAIL_ITEMS.map((item) => item.anchorId);

const PROGRAMMATIC_SCROLL_LOCK_MS = 450;

export const CategoryRail: React.FC = React.memo(() => {
  const [isVisible, setIsVisible] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>(ORDERED_ANCHOR_IDS[0]);

  const activeCategoryRef = useRef<string>(ORDERED_ANCHOR_IDS[0]);
  const intersectingRef = useRef<Map<string, number>>(new Map());
  const isProgrammaticScrollRef = useRef<{ targetId: string; expiresAt: number } | null>(null);
  const lockTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    const categoriesRoot = document.getElementById('cardapio-categorias');
    if (!categoriesRoot || typeof IntersectionObserver === 'undefined') return;

    // Show rail strictly while navigating inside #cardapio-categorias
    // (hidden in Hero, "Como pedir", Menu header, FAQ, and Footer)
    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsVisible(entry.isIntersecting);
        }
      },
      {
        rootMargin: '-30% 0px -45% 0px',
        threshold: 0,
      }
    );

    visibilityObserver.observe(categoriesRoot);

    // Single lightweight ScrollSpy observer watching all 6 #cat-* category blocks
    const spyObserver = new IntersectionObserver(
      (entries) => {
        const map = intersectingRef.current;

        for (const entry of entries) {
          const id = entry.target.id;
          if (entry.isIntersecting) {
            map.set(id, entry.intersectionRect.height);
          } else {
            map.delete(id);
          }
        }

        const { activeId, releaseLock } = resolveActiveAnchorId({
          orderedIds: ORDERED_ANCHOR_IDS,
          intersecting: map,
          currentActiveId: activeCategoryRef.current,
          clickLock: isProgrammaticScrollRef.current,
        });

        if (releaseLock) {
          isProgrammaticScrollRef.current = null;
          if (lockTimeoutRef.current !== null) {
            window.clearTimeout(lockTimeoutRef.current);
            lockTimeoutRef.current = null;
          }
        }

        if (activeId !== activeCategoryRef.current) {
          activeCategoryRef.current = activeId;
          setActiveCategory(activeId);
        }
      },
      {
        rootMargin: '-20% 0px -60% 0px',
        threshold: 0,
      }
    );

    for (const anchorId of ORDERED_ANCHOR_IDS) {
      const el = document.getElementById(anchorId);
      if (el) {
        spyObserver.observe(el);
      }
    }

    return () => {
      visibilityObserver.disconnect();
      spyObserver.disconnect();
      intersectingRef.current.clear();
      if (lockTimeoutRef.current !== null) {
        window.clearTimeout(lockTimeoutRef.current);
        lockTimeoutRef.current = null;
      }
    };
  }, []);

  const handleNavigate = useCallback((anchorId: string) => {
    activeCategoryRef.current = anchorId;
    setActiveCategory(anchorId);

    isProgrammaticScrollRef.current = {
      targetId: anchorId,
      expiresAt: Date.now() + PROGRAMMATIC_SCROLL_LOCK_MS,
    };

    if (lockTimeoutRef.current !== null) {
      window.clearTimeout(lockTimeoutRef.current);
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const target = document.getElementById(anchorId);
    if (target) {
      target.scrollIntoView({
        behavior: prefersReduced ? 'auto' : 'smooth',
        block: 'start',
      });
    }

    lockTimeoutRef.current = window.setTimeout(() => {
      // Compensate for content-visibility: auto height expansion during long jumps
      const el = document.getElementById(anchorId);
      if (el) {
        const top = el.getBoundingClientRect().top;
        if (Math.abs(top - 96) > 40) {
          el.scrollIntoView({ behavior: 'auto', block: 'start' });
        }
      }
      isProgrammaticScrollRef.current = null;
      lockTimeoutRef.current = null;
    }, PROGRAMMATIC_SCROLL_LOCK_MS);
  }, []);

  return (
    <nav
      aria-label="Navegação por categorias do cardápio"
      aria-hidden={!isVisible}
      data-testid="category-rail"
      data-visible={isVisible ? 'true' : 'false'}
      data-active-category={activeCategory}
      style={{ contain: 'layout paint style' }}
      className={`fixed right-1.5 md:right-2.5 lg:right-4 top-[42%] -translate-y-1/2 z-30 transform-gpu transition-[transform,opacity] duration-150 ease-out motion-reduce:transition-none will-change-transform ${
        isVisible
          ? 'opacity-100 translate-x-0 pointer-events-none md:pointer-events-auto'
          : 'opacity-0 translate-x-4 pointer-events-none'
      }`}
    >
      {/* Desktop & Laptop (md+): Constant-layout vertical category rail with GPU-only transitions */}
      <div className="hidden md:flex flex-col items-end gap-1 p-1.5 rounded-2xl border border-stone-200 dark:border-white/10 bg-white/95 dark:bg-[#1C1917]/95">
        {RAIL_ITEMS.map((item) => {
          const isActive = activeCategory === item.anchorId;
          return (
            <button
              key={item.anchorId}
              type="button"
              onClick={() => handleNavigate(item.anchorId)}
              tabIndex={isVisible ? 0 : -1}
              aria-current={isActive ? 'location' : undefined}
              className={`group w-full inline-flex items-center justify-end gap-2 px-2.5 py-1.5 rounded-xl text-xs transition-colors duration-[120ms] ease-out motion-reduce:transition-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C1C] ${
                isActive
                  ? 'bg-[#B91C1C] text-white font-semibold'
                  : 'text-[#57534E] dark:text-[#A8A29E] font-medium hover:text-[#1C1917] dark:hover:text-[#FAF8F5] hover:bg-stone-100 dark:hover:bg-white/[0.06]'
              }`}
            >
              <span>{item.label}</span>
              <span
                aria-hidden="true"
                className={`w-1 h-3.5 shrink-0 rounded-full transform-gpu transition-[transform,background-color] duration-[120ms] ease-out motion-reduce:transition-none ${
                  isActive
                    ? 'scale-y-100 bg-amber-300'
                    : 'scale-y-[0.43] bg-stone-300 dark:bg-stone-600 group-hover:bg-[#D97706]'
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* Mobile (< md): Exactly 6 items — inactive dots + active vertical crimson pill in-place */}
      <div
        className={`flex md:hidden flex-col items-center gap-1 py-1.5 px-0.5 rounded-full bg-[#FAF8F5]/95 dark:bg-[#12100E]/95 border border-[#E7E2DA] dark:border-white/10 ${
          isVisible ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        {RAIL_ITEMS.map((item) => {
          const isActive = activeCategory === item.anchorId;
          return (
            <button
              key={item.anchorId}
              type="button"
              onClick={() => handleNavigate(item.anchorId)}
              tabIndex={isVisible ? 0 : -1}
              aria-label={`Ir para ${item.label}`}
              aria-current={isActive ? 'location' : undefined}
              className={`shrink-0 inline-flex items-center justify-center rounded-full touch-manipulation cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C1C] ${
                isActive
                  ? 'w-5 py-2.5 bg-[#B91C1C] text-white transform-gpu transition-[transform,opacity] duration-150 ease-out motion-reduce:transition-none active:scale-95'
                  : 'w-6 h-7'
              }`}
            >
              {isActive ? (
                <span className="[writing-mode:vertical-rl] rotate-180 text-[10px] leading-none font-bold tracking-wide select-none opacity-100 transform-gpu transition-[transform,opacity] duration-150 ease-out motion-reduce:transition-none">
                  {item.label}
                </span>
              ) : (
                <span
                  aria-hidden="true"
                  className="w-2 h-2 rounded-full bg-stone-400/80 dark:bg-stone-500/85"
                />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
});
