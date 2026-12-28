import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Plus, Search, SlidersHorizontal, X } from 'lucide-react';
import {
  CATEGORY_SECTIONS,
  MENU_ITEMS,
  isPizzaCategory,
  type MenuCategoryId,
  type MenuItem,
} from '../data/menu';
import { filterMenuItems, formatBRL, formatSearchResultCount } from '../utils/order';

interface SearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectPizza: (pizza: MenuItem) => void;
  onQuickAdd: (item: MenuItem) => void;
}

const POPULAR_SEARCHES = [
  'Calabresa',
  'Frango',
  'Catupiry',
  'Bacon',
  'Carne de Sol',
  'Doce',
  'Calzone',
  'Coca-Cola',
] as const;

const CATEGORY_SIZE_LABEL: Partial<Record<MenuCategoryId, string>> = {
  'pizzas-tradicionais': 'Tam. G',
  'pizzas-especiais': 'Tam. G',
  'pizzas-doces': 'Tam. M',
};

const CATEGORY_BADGE_LABELS: Record<MenuCategoryId, string> = {
  'pizzas-tradicionais': 'Pizza Tradicional',
  'pizzas-especiais': 'Especial da Casa',
  'pizzas-doces': 'Pizza Doce',
  calzones: 'Calzone',
  bebidas: 'Bebida',
  'sucos-jarras': 'Sucos & Jarras',
};

function getItemMetaLabel(item: MenuItem): string {
  const categoryLabel = CATEGORY_BADGE_LABELS[item.category];
  if (item.size) {
    return `${categoryLabel} · Tam. ${item.size}`;
  }
  return categoryLabel;
}

interface SearchResultCardProps {
  item: MenuItem;
  isJustAdded: boolean;
  onChoosePizza: (item: MenuItem) => void;
  onAddDirect: (item: MenuItem) => void;
}

const SearchResultCard: React.FC<SearchResultCardProps> = React.memo(
  ({ item, isJustAdded, onChoosePizza, onAddDirect }) => {
    const isPizza = isPizzaCategory(item.category);

    return (
      <article className="min-w-0 rounded-xl border border-[#E7E2DA] dark:border-white/[0.08] bg-white dark:bg-[#1C1917] px-3.5 py-3 flex items-center justify-between gap-3 hover:border-[#D97706]/50 dark:hover:border-white/20 transition-colors">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 min-w-0">
            <span aria-hidden="true" className="text-sm shrink-0">
              {item.emoji}
            </span>
            <h4 className="text-sm font-bold text-[#1C1917] dark:text-[#FAF8F5] truncate">
              {item.name}
            </h4>
          </div>

          <p className="mt-0.5 text-[11px] font-medium text-[#57534E] dark:text-[#A8A29E]">
            {getItemMetaLabel(item)}
          </p>

          {item.description && (
            <p className="mt-1 text-xs leading-snug text-[#57534E] dark:text-[#A8A29E] line-clamp-2">
              {item.description}
            </p>
          )}
        </div>

        <div className="flex flex-col items-end gap-2 shrink-0">
          <span className="text-sm font-bold tabular-nums text-[#B91C1C] dark:text-red-400">
            {formatBRL(item.price)}
          </span>

          {isPizza ? (
            <button
              type="button"
              onClick={() => onChoosePizza(item)}
              aria-label={`Montar pizza ${item.name}`}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3.5 sm:px-3 py-1.5 rounded-lg border border-[#B91C1C]/30 bg-[#B91C1C]/[0.08] hover:bg-[#B91C1C] text-[#B91C1C] dark:text-red-400 hover:text-white dark:hover:text-white text-xs font-semibold active:scale-[0.98] transition-[color,background-color,border-color,transform] duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C1C]"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Montar</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onAddDirect(item)}
              aria-label={`Adicionar ${item.name} à sacola`}
              className={`inline-flex items-center justify-center gap-1 min-h-[44px] sm:min-h-[38px] px-3.5 sm:px-3 py-1.5 rounded-lg border text-xs font-semibold active:scale-[0.98] transition-[color,background-color,border-color,transform] duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C1C] ${
                isJustAdded
                  ? 'border-[#15803D] bg-[#15803D] text-white'
                  : 'border-[#E7E2DA] dark:border-white/[0.12] bg-[#FAF8F5] dark:bg-[#24201D] hover:border-[#B91C1C] hover:bg-[#B91C1C] text-[#1C1917] dark:text-[#FAF8F5] hover:text-white'
              }`}
            >
              {isJustAdded ? (
                <>
                  <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Adicionado</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Adicionar</span>
                </>
              )}
            </button>
          )}
        </div>
      </article>
    );
  }
);

const SearchOverlayInner: React.FC<SearchOverlayProps> = ({
  isOpen,
  onClose,
  onSelectPizza,
  onQuickAdd,
}) => {
  const [query, setQuery] = useState('');
  const [visible, setVisible] = useState(false);
  const [closing, setClosing] = useState(false);
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const addedTimerRef = useRef<number | null>(null);
  const closingRef = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const trimmedQuery = query.trim();

  const activeItems = useMemo(() => {
    if (!trimmedQuery) return MENU_ITEMS;
    return filterMenuItems(MENU_ITEMS, trimmedQuery, 'todas');
  }, [trimmedQuery]);

  const groupedCategories = useMemo(() => {
    return CATEGORY_SECTIONS.map((section) => ({
      ...section,
      items: activeItems.filter((item) => item.category === section.id),
    })).filter((section) => section.items.length > 0);
  }, [activeItems]);

  const finishClose = useCallback((afterClose?: () => void) => {
    if (closingRef.current) return;
    closingRef.current = true;
    setClosing(true);
    setVisible(false);

    const delay = typeof window !== 'undefined' && window.innerWidth >= 640 ? 110 : 150;
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);

    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      closingRef.current = false;
      setClosing(false);
      onCloseRef.current();
      afterClose?.();
    }, delay);
  }, []);

  const handleClose = useCallback(() => {
    finishClose();
  }, [finishClose]);

  // Open lifecycle: reset state, lock scroll on BOTH <html> and <body>, animate in
  useEffect(() => {
    if (!isOpen) {
      setVisible(false);
      setClosing(false);
      closingRef.current = false;
      return;
    }

    closingRef.current = false;
    setQuery('');
    setClosing(false);
    setRecentlyAddedId(null);

    const htmlEl = document.documentElement;
    const bodyEl = document.body;
    const prevHtmlOverflow = htmlEl.style.overflow;
    const prevBodyOverflow = bodyEl.style.overflow;

    htmlEl.style.overflow = 'hidden';
    bodyEl.style.overflow = 'hidden';

    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        setVisible(true);
        inputRef.current?.focus();
      });
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        finishClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
      window.removeEventListener('keydown', handleKeyDown);
      htmlEl.style.overflow = prevHtmlOverflow;
      bodyEl.style.overflow = prevBodyOverflow;
    };
  }, [isOpen, finishClose]);

  // Cleanup pending timers strictly on unmount
  useEffect(() => {
    return () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
      if (addedTimerRef.current) window.clearTimeout(addedTimerRef.current);
    };
  }, []);

  const handleSelectPopular = useCallback((term: string) => {
    setQuery(term);
    inputRef.current?.focus();
  }, []);

  const handleClearQuery = useCallback(() => {
    setQuery('');
    inputRef.current?.focus();
  }, []);

  const handleChoosePizza = useCallback(
    (item: MenuItem) => {
      finishClose(() => onSelectPizza(item));
    },
    [finishClose, onSelectPizza]
  );

  const handleAddDirect = useCallback(
    (item: MenuItem) => {
      onQuickAdd(item);
      setRecentlyAddedId(item.id);
      if (addedTimerRef.current) window.clearTimeout(addedTimerRef.current);
      addedTimerRef.current = window.setTimeout(() => {
        setRecentlyAddedId((curr) => (curr === item.id ? null : curr));
      }, 1200);
    },
    [onQuickAdd]
  );

  if (!isOpen || typeof document === 'undefined') return null;

  const renderCategoryBlocks = () => (
    <div className="space-y-5">
      {groupedCategories.map((section) => {
        const sizeHint = CATEGORY_SIZE_LABEL[section.id];
        return (
          <section key={section.id} aria-label={section.title}>
            <div className="flex items-baseline justify-between gap-2 pb-1.5 border-b border-[#E7E2DA] dark:border-white/[0.08]">
              <div className="flex items-baseline gap-1.5 min-w-0">
                <h3 className="font-display text-base sm:text-lg font-bold text-[#1C1917] dark:text-[#FAF8F5] truncate">
                  {section.title}
                </h3>
                {sizeHint && (
                  <span className="text-[11px] font-medium text-[#57534E] dark:text-[#A8A29E] shrink-0">
                    ({sizeHint})
                  </span>
                )}
              </div>
              <span className="text-xs font-medium tabular-nums text-[#57534E] dark:text-[#A8A29E] shrink-0">
                {section.items.length} {section.items.length === 1 ? 'item' : 'itens'}
              </span>
            </div>

            <div className="mt-2.5 space-y-2.5">
              {section.items.map((item) => (
                <SearchResultCard
                  key={item.id}
                  item={item}
                  isJustAdded={recentlyAddedId === item.id}
                  onChoosePizza={handleChoosePizza}
                  onAddDirect={handleAddDirect}
                />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );

  return createPortal(
    <div
      className={`fixed inset-0 z-[70] flex items-stretch sm:items-center justify-center sm:p-6 ${
        closing ? 'pointer-events-none' : ''
      }`}
    >
      {/* Sibling Backdrop (solid dark translucent, no heavy blur) */}
      <div
        aria-hidden="true"
        onClick={(e) => {
          e.stopPropagation();
          handleClose();
        }}
        className={`fixed inset-0 bg-slate-950/75 transition-opacity duration-[150ms] sm:duration-[110ms] ease-out ${
          visible ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Sibling Responsive Panel: full-screen edge-to-edge on mobile, centered modal on desktop */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Pesquisar no cardápio"
        className={`fixed inset-0 sm:relative sm:inset-auto z-10 w-full h-[100dvh] sm:h-auto sm:max-w-2xl sm:max-h-[82dvh] sm:rounded-2xl sm:border sm:border-[#E7E2DA] sm:dark:border-white/[0.1] sm:shadow-2xl bg-[#FAF8F5] dark:bg-[#171412] text-[#1C1917] dark:text-[#FAF8F5] flex flex-col overflow-hidden transition-[transform,opacity] duration-[150ms] ease-[cubic-bezier(0.32,0.72,0,1)] sm:duration-[110ms] sm:ease-out will-change-transform ${
          visible
            ? 'translate-y-0 sm:scale-100 opacity-100'
            : 'translate-y-full sm:translate-y-0 sm:scale-[0.98] opacity-100 sm:opacity-0 pointer-events-none'
        }`}
      >
        {/* Fixed Search Header */}
        <div
          className="relative z-20 shrink-0 px-3.5 sm:px-5 pb-3 border-b border-[#E7E2DA] dark:border-white/[0.08] bg-white dark:bg-[#1C1917] flex items-center gap-2"
          style={{ paddingTop: 'max(0.75rem, env(safe-area-inset-top))' }}
        >
          <div className="relative flex-1 min-w-0">
            <label htmlFor="menu-search-overlay-input" className="sr-only">
              Buscar pizza, calzone, ingrediente ou bebida
            </label>
            <Search
              className="w-4 h-4 text-[#57534E] dark:text-[#A8A29E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              id="menu-search-overlay-input"
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar pizza, calzone, ingrediente ou bebida..."
              className="w-full min-h-[44px] pl-10 pr-11 py-2 rounded-xl border border-[#E7E2DA] dark:border-white/[0.1] bg-[#FAF8F5] dark:bg-[#24201D] text-base sm:text-sm text-[#1C1917] dark:text-[#FAF8F5] placeholder:text-[#57534E]/75 dark:placeholder:text-[#A8A29E]/75 focus:outline-none focus:border-[#B91C1C] focus:ring-2 focus:ring-[#B91C1C]/20 transition-colors"
            />
            {query.length > 0 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleClearQuery();
                }}
                aria-label="Limpar busca"
                className="absolute right-0 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-11 h-11 min-w-[44px] min-h-[44px] rounded-xl text-[#57534E] dark:text-[#A8A29E] hover:text-[#1C1917] dark:hover:text-[#FAF8F5] hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleClose();
            }}
            className="relative z-20 inline-flex items-center justify-center min-h-[44px] px-3 rounded-xl text-sm font-semibold text-[#57534E] dark:text-[#A8A29E] hover:text-[#1C1917] dark:hover:text-[#FAF8F5] hover:bg-black/[0.04] dark:hover:bg-white/[0.06] shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C1C]"
          >
            Fechar
          </button>
        </div>

        {/* Single Internal Scrollable Area */}
        <div
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-3.5 sm:px-5 pt-4 space-y-5 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-button]:hidden [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[#D6D0C6] dark:[&::-webkit-scrollbar-thumb]:bg-white/15"
          style={{ paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom))' }}
        >
          {!trimmedQuery ? (
            <>
              {/* Popular Searches */}
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#A8A29E]">
                  Buscas Populares
                </h3>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {POPULAR_SEARCHES.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => handleSelectPopular(term)}
                      className="inline-flex items-center min-h-[44px] sm:min-h-[34px] px-3.5 sm:px-3 py-1.5 rounded-full border border-[#E7E2DA] dark:border-white/[0.1] bg-white dark:bg-[#1C1917] hover:border-[#B91C1C]/45 hover:text-[#B91C1C] dark:hover:text-red-400 text-xs font-medium text-[#1C1917] dark:text-[#FAF8F5] active:scale-[0.98] transition-[color,background-color,border-color,transform] duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C1C]"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>

              {/* Full Menu Grouped by Category */}
              {renderCategoryBlocks()}
            </>
          ) : groupedCategories.length > 0 ? (
            <>
              <p className="text-xs font-medium text-[#57534E] dark:text-[#A8A29E] tabular-nums">
                {formatSearchResultCount(activeItems.length)}
              </p>
              {renderCategoryBlocks()}
            </>
          ) : (
            <div className="rounded-2xl border border-[#E7E2DA] dark:border-white/[0.08] bg-white dark:bg-[#1C1917] px-5 py-9 text-center">
              <p className="text-sm sm:text-base font-semibold text-[#1C1917] dark:text-[#FAF8F5]">
                Nenhum item encontrado para &ldquo;{trimmedQuery}&rdquo;
              </p>
              <p className="mt-1 text-xs sm:text-sm text-[#57534E] dark:text-[#A8A29E]">
                Tente buscar outro sabor, ingrediente ou categoria.
              </p>
              <button
                type="button"
                onClick={handleClearQuery}
                className="mt-4 inline-flex items-center justify-center min-h-[44px] px-5 py-2 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] text-white text-sm font-semibold active:scale-[0.98] transition-[background-color,transform] duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#B91C1C]"
              >
                Limpar busca
              </button>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};

export const SearchOverlay = React.memo(SearchOverlayInner);
