import React, { useCallback } from 'react';
import { Plus, Search, SlidersHorizontal } from 'lucide-react';
import {
  CATEGORY_SECTIONS,
  MENU_ITEMS,
  isPizzaCategory,
  type MenuItem,
} from '../data/menu';
import { formatBRL } from '../utils/order';

interface MenuSectionProps {
  onSelectPizza: (pizza: MenuItem) => void;
  onStartHalfAndHalf: () => void;
  onQuickAdd: (item: MenuItem) => void;
  onOpenSearch: () => void;
}

interface MenuItemCardProps {
  item: MenuItem;
  onSelectPizza: (pizza: MenuItem) => void;
  onQuickAdd: (item: MenuItem) => void;
}

const MENU_MICRO_TAGS = [
  'Salgadas: Tam. G',
  'Doces: Tam. M',
  'Borda recheada: +R$ 6',
] as const;

const GROUPED_SECTIONS = CATEGORY_SECTIONS.map((section) => ({
  ...section,
  items: MENU_ITEMS.filter((item) => item.category === section.id),
})).filter((section) => section.items.length > 0);

const MenuItemCard: React.FC<MenuItemCardProps> = React.memo(
  ({ item, onSelectPizza, onQuickAdd }) => {
    const isPizza = isPizzaCategory(item.category);

    const handleAction = useCallback(() => {
      if (isPizza) {
        onSelectPizza(item);
      } else {
        onQuickAdd(item);
      }
    }, [isPizza, item, onSelectPizza, onQuickAdd]);

    return (
      <article className="menu-card-cv min-w-0 rounded-2xl border border-[#E7E2DA] dark:border-white/[0.08] bg-white dark:bg-[#1C1917] p-4 sm:p-5 flex flex-col justify-between gap-4 hover:border-[#D97706]/50 dark:hover:border-white/20 transition-colors">
        <div className="min-w-0">
          <div className="flex items-start justify-between gap-3">
            <h4 className="text-base font-bold text-[#1C1917] dark:text-[#FAF8F5] leading-snug flex items-start gap-2 min-w-0">
              <span aria-hidden="true" className="shrink-0">
                {item.emoji}
              </span>
              <span className="break-words">{item.name}</span>
            </h4>
            <span className="shrink-0 text-base font-bold tabular-nums text-[#B91C1C] dark:text-red-400">
              {formatBRL(item.price)}
            </span>
          </div>

          {item.size && (
            <p className="mt-1 text-xs font-medium text-[#57534E] dark:text-[#A8A29E]">
              Tamanho {item.size} ({item.size === 'G' ? 'Grande' : 'Média'})
            </p>
          )}

          {item.description && (
            <p className="mt-2 text-sm leading-relaxed text-[#57534E] dark:text-[#A8A29E]">
              {item.description}
            </p>
          )}
        </div>

        <div className="pt-1">
          {isPizza ? (
            <button
              type="button"
              onClick={handleAction}
              aria-label={`Personalizar pizza ${item.name}`}
              className="flex items-center justify-center gap-2 w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-[#B91C1C]/30 bg-[#B91C1C]/[0.06] hover:bg-[#B91C1C] text-[#B91C1C] dark:text-red-400 hover:text-white dark:hover:text-white text-sm font-semibold text-center leading-snug box-border overflow-hidden active:scale-[0.98] transition-[color,background-color,border-color,transform] duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C1C]"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Escolher / Montar</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleAction}
              aria-label={`Adicionar ${item.name} à sacola`}
              className="flex items-center justify-center gap-2 w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-[#E7E2DA] dark:border-white/[0.1] bg-[#FAF8F5] dark:bg-[#24201D] hover:border-[#B91C1C] hover:bg-[#B91C1C] text-[#1C1917] dark:text-[#FAF8F5] hover:text-white text-sm font-semibold text-center leading-snug box-border overflow-hidden active:scale-[0.98] transition-[color,background-color,border-color,transform] duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C1C]"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Adicionar</span>
            </button>
          )}
        </div>
      </article>
    );
  }
);

export const MenuSection: React.FC<MenuSectionProps> = React.memo(
  ({ onSelectPizza, onStartHalfAndHalf, onQuickAdd, onOpenSearch }) => {
    return (
      <section id="cardapio" className="py-8 sm:py-12 scroll-mt-20">
        <div className="mx-auto max-w-6xl pl-4 pr-10 sm:pl-6 sm:pr-11 md:pr-40 lg:pr-44 xl:pr-28 2xl:pr-6">
          {/* Compact Single-Row Header: Cardápio left + Search Icon & Meio a Meio right */}
          <div className="flex items-center justify-between gap-3">
            <h2 className="min-w-0 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1C1917] dark:text-[#FAF8F5]">
              Cardápio
            </h2>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onOpenSearch}
                aria-label="Pesquisar no cardápio"
                title="Pesquisar no cardápio"
                className="inline-flex items-center justify-center w-11 h-11 min-w-[44px] min-h-[44px] rounded-xl border border-stone-200 dark:border-white/10 bg-white dark:bg-[#1C1917] text-[#1C1917] dark:text-[#FAF8F5] hover:border-[#B91C1C]/40 hover:text-[#B91C1C] dark:hover:text-red-400 active:scale-[0.98] transition-[color,background-color,border-color,transform] duration-150 shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#B91C1C] dark:focus-visible:ring-offset-[#12100E]"
              >
                <Search className="w-[18px] h-[18px]" strokeWidth={1.9} aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onStartHalfAndHalf}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white text-xs sm:text-sm font-semibold shrink-0 active:scale-[0.98] transition-[background-color,transform] duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#D97706] dark:focus-visible:ring-offset-[#12100E]"
              >
                <SlidersHorizontal className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Meio a Meio</span>
              </button>
            </div>
          </div>

          {/* Compact Inline Strip of 3 Micro-Tags */}
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-xs">
            {MENU_MICRO_TAGS.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center px-2.5 py-1 rounded-full bg-white dark:bg-[#1C1917] border border-[#E7E2DA] dark:border-white/[0.08] font-medium text-[#57534E] dark:text-[#A8A29E] tabular-nums"
              >
                {tag}
              </span>
            ))}
          </div>

          {/* Sequential Menu Categories with ScrollSpy Anchors */}
          <div id="cardapio-categorias" className="mt-6 sm:mt-8 space-y-8 sm:space-y-10">
            {GROUPED_SECTIONS.map((section) => (
              <div
                key={section.id}
                id={section.anchorId}
                data-testid={`menu-section-${section.id}`}
                className="scroll-mt-24"
              >
                <div className="pb-2 mb-3.5 border-b border-[#E7E2DA] dark:border-white/[0.08]">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="min-w-0 font-display text-lg sm:text-2xl font-bold text-[#1C1917] dark:text-[#FAF8F5]">
                      {section.title}
                    </h3>
                    <span className="text-xs font-medium tabular-nums text-[#57534E] dark:text-[#A8A29E] shrink-0">
                      {section.items.length} {section.items.length === 1 ? 'opção' : 'opções'}
                    </span>
                  </div>
                  <p className="text-xs text-[#57534E] dark:text-[#A8A29E] mt-0.5">
                    {section.subtitle}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {section.items.map((item) => (
                    <MenuItemCard
                      key={item.id}
                      item={item}
                      onSelectPizza={onSelectPizza}
                      onQuickAdd={onQuickAdd}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }
);
