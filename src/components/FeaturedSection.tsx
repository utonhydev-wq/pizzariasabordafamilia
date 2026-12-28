import React from 'react';
import { Plus } from 'lucide-react';
import { getFeaturedPizzas, type MenuItem } from '../data/menu';
import { formatBRL } from '../utils/order';
import { HowToOrderTimeline } from './HowToOrderTimeline';

interface FeaturedSectionProps {
  onSelectPizza: (pizza: MenuItem) => void;
}

const FEATURED_PIZZAS = getFeaturedPizzas();

export const FeaturedSection: React.FC<FeaturedSectionProps> = React.memo(({ onSelectPizza }) => {
  return (
    <>
      {/* Destaques da Casa — Exclusive Border Beam on these 3 Special Pizzas */}
      <section className="py-12 sm:py-16 border-b border-[#E7E2DA] dark:border-white/[0.08]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
            <div className="min-w-0">
              <p className="text-xs font-semibold tracking-wide text-[#B91C1C] dark:text-red-400">
                Pizzas Especiais · Tamanho G (Grande)
              </p>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1C1917] dark:text-[#FAF8F5]">
                Destaques da Casa
              </h2>
            </div>
            <p className="min-w-0 text-sm text-[#57534E] dark:text-[#A8A29E] max-w-md">
              Nossas três receitas especiais mais pedidas em Guararapes — disponíveis inteiras ou meio a meio.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
            {FEATURED_PIZZAS.map((pizza) => (
              <div
                key={pizza.id}
                className="min-w-0 border-beam-frame bg-[#E7E2DA] dark:bg-white/[0.08]"
              >
                {/* 1.5px pure CSS Border Beam */}
                <div aria-hidden="true" className="border-beam-ring">
                  <div className="border-beam-spinner" />
                </div>

                <article className="relative h-full rounded-[calc(1rem-1.5px)] bg-white dark:bg-[#1C1917] p-5 sm:p-6 flex flex-col justify-between gap-5">
                  <div className="min-w-0">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-[#D97706]">
                          Especial da Casa · Tamanho {pizza.size}
                        </p>
                        <h3 className="mt-1 font-display text-xl font-bold text-[#1C1917] dark:text-[#FAF8F5] flex items-center gap-2 min-w-0">
                          <span aria-hidden="true" className="shrink-0">{pizza.emoji}</span>
                          <span className="break-words">{pizza.name}</span>
                        </h3>
                      </div>
                      <span className="shrink-0 text-lg font-bold tabular-nums text-[#B91C1C] dark:text-red-400">
                        {formatBRL(pizza.price)}
                      </span>
                    </div>

                    {pizza.description && (
                      <p className="mt-3 text-sm leading-relaxed text-[#57534E] dark:text-[#A8A29E]">
                        {pizza.description}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectPizza(pizza)}
                    aria-label={`Montar ou adicionar pizza ${pizza.name}`}
                    className="flex items-center justify-center gap-2 w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] text-white text-sm font-semibold text-center leading-snug box-border overflow-hidden active:scale-[0.98] transition-[background-color,transform] duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#B91C1C] dark:focus-visible:ring-offset-[#1C1917]"
                  >
                    <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Montar / Adicionar</span>
                  </button>
                </article>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Como Pedir — Connected vertical interactive timeline */}
      <HowToOrderTimeline />
    </>
  );
});
