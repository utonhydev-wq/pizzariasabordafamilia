import React, { useState } from 'react';
import { FAQ_ITEMS } from '../data/brand';
import { PlusRotateIcon } from './Icons';

export const FaqSection: React.FC = React.memo(() => {
  // All FAQ items start closed
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const handleToggle = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <section
      id="duvidas"
      className="py-12 sm:py-16 border-t border-[#E7E2DA] dark:border-white/[0.08] bg-white/55 dark:bg-[#1C1917]/40 scroll-mt-20"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="mb-8">
          <p className="text-xs font-semibold tracking-wide text-[#B91C1C] dark:text-red-400">
            Atendimento Transparente
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1C1917] dark:text-[#FAF8F5]">
            Dúvidas Frequentes
          </h2>
        </div>

        <div className="divide-y divide-[#E7E2DA] dark:divide-white/[0.08] border-y border-[#E7E2DA] dark:border-white/[0.08]">
          {FAQ_ITEMS.map((item, index) => {
            const isOpen = openIndex === index;
            const panelId = `faq-panel-${index}`;
            return (
              <div key={item.question} className="py-4 sm:py-5">
                <button
                  type="button"
                  onClick={() => handleToggle(index)}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  className="w-full flex items-center justify-between gap-4 text-left min-h-[44px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C1C] rounded-lg"
                >
                  <span className="flex-1 min-w-0 text-base font-semibold text-[#1C1917] dark:text-[#FAF8F5] leading-snug">
                    {item.question}
                  </span>
                  <span
                    className={`w-8 h-8 rounded-full border shrink-0 flex items-center justify-center transition-colors ${
                      isOpen
                        ? 'border-[#B91C1C] bg-[#B91C1C] text-white'
                        : 'border-[#E7E2DA] dark:border-white/15 bg-white dark:bg-[#1C1917] text-[#1C1917] dark:text-[#FAF8F5]'
                    }`}
                  >
                    <PlusRotateIcon open={isOpen} className="w-4 h-4" />
                  </span>
                </button>

                {isOpen && (
                  <div
                    id={panelId}
                    className="pt-3 pr-10 text-sm sm:text-base leading-relaxed text-[#57534E] dark:text-[#A8A29E]"
                  >
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
});
