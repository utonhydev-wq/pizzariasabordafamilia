import React, { useEffect, useRef, useState } from 'react';
import { PlusRotateIcon } from './Icons';

interface TimelineStep {
  number: string;
  title: string;
  badge: string;
  description: string;
  icon: 'menu' | 'customize' | 'send';
}

const TIMELINE_STEPS: readonly TimelineStep[] = [
  {
    number: '01',
    title: 'Escolha no cardápio',
    badge: 'Cardápio completo',
    description:
      'Navegue por Pizzas Tradicionais, Especiais, Doces, Calzones, Bebidas e Sucos ou use a lupa para buscar seu ingrediente favorito.',
    icon: 'menu',
  },
  {
    number: '02',
    title: 'Personalize do seu jeito',
    badge: 'Meio a Meio + Borda',
    description:
      'Monte inteira ou Meio a Meio com até 2 sabores compatíveis e adicione borda recheada de Cream Cheese, Catupiry ou Cheddar (+ R$ 6,00).',
    icon: 'customize',
  },
  {
    number: '03',
    title: 'Envie pronto no WhatsApp',
    badge: 'Direto no WhatsApp',
    description:
      'Revise sua sacola, informe entrega ou retirada e a forma de pagamento (Pix, Dinheiro, Crédito ou Débito). Seu pedido chega organizado direto no nosso atendimento.',
    icon: 'send',
  },
] as const;

const StepNodeIcon: React.FC<{ icon: TimelineStep['icon'] }> = ({ icon }) => {
  if (icon === 'menu') {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="w-4 h-4"
      >
        <path d="M4 6h16M4 12h10M4 18h12" />
        <circle cx="18.5" cy="14.5" r="2.5" />
        <path d="m20.3 16.3 1.2 1.2" />
      </svg>
    );
  }

  if (icon === 'customize') {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="w-4 h-4"
      >
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 3.5v17" />
        <path d="M12 12h8.5" />
        <circle cx="8.5" cy="9.5" r="0.8" fill="currentColor" stroke="none" />
        <circle cx="15.5" cy="8.5" r="0.8" fill="currentColor" stroke="none" />
        <circle cx="8.5" cy="14.5" r="0.8" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="w-4 h-4"
    >
      <path d="M21 3 10 14" />
      <path d="m21 3-6.5 18-4-7.5L3 9.5 21 3Z" />
    </svg>
  );
};

export const HowToOrderTimeline: React.FC = React.memo(() => {
  // All steps start closed by default
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [barRevealed, setBarRevealed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  });
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (barRevealed) return;
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setBarRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setBarRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [barRevealed]);

  const handleToggle = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <section
      ref={sectionRef}
      id="como-pedir"
      className="py-12 sm:py-16 border-b border-[#E7E2DA] dark:border-white/[0.08] bg-white/55 dark:bg-[#1C1917]/40 scroll-mt-20"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        {/* Header & Decorative GPU Progress Bar */}
        <div className="mb-6 sm:mb-7">
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1C1917] dark:text-[#FAF8F5]">
            Como pedir em menos de 1 minuto
          </h2>
          <p className="mt-1.5 text-sm text-[#57534E] dark:text-[#A8A29E]">
            Toque em qualquer etapa para ver os detalhes.
          </p>

          <div
            aria-hidden="true"
            className="mt-4 h-1.5 w-full rounded-full overflow-hidden bg-stone-200 dark:bg-white/10"
          >
            <div
              className={`timeline-bar-fill h-full w-full rounded-full bg-gradient-to-r from-[#B91C1C] to-[#D97706] origin-left will-change-transform ${
                barRevealed ? 'scale-x-100' : 'scale-x-0'
              }`}
            />
          </div>
        </div>

        {/* Connected Vertical Timeline in Interactive Cards */}
        <ol className="space-y-3" aria-label="Etapas para fazer seu pedido">
          {TIMELINE_STEPS.map((step, index) => {
            const isOpen = openIndex === index;
            const isLast = index === TIMELINE_STEPS.length - 1;
            const buttonId = `how-to-order-btn-${step.number}`;
            const panelId = `how-to-order-panel-${step.number}`;

            return (
              <li
                key={step.number}
                className="relative flex items-stretch gap-3 sm:gap-4 min-w-0"
              >
                {/* Left Timeline Column: Node Circle + Continuous Connector Line */}
                <div className="relative flex flex-col items-center shrink-0 w-9">
                  <span
                    aria-hidden="true"
                    className={`relative z-10 mt-2.5 sm:mt-3 w-9 h-9 rounded-full border shrink-0 flex items-center justify-center transition-colors duration-150 ${
                      isOpen
                        ? 'bg-[#D97706]/25 border-[#D97706]/70 text-[#D97706] dark:text-[#FBBF24]'
                        : 'bg-[#D97706]/15 border-[#D97706]/40 text-[#D97706]'
                    }`}
                  >
                    <StepNodeIcon icon={step.icon} />
                  </span>

                  {!isLast && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-[46px] sm:top-[48px] -bottom-[22px] sm:-bottom-[24px] left-1/2 -translate-x-1/2 w-[1.5px] bg-[#D97706]/30"
                    />
                  )}
                </div>

                {/* Right Elevated Interactive Card */}
                <div
                  className={`flex-1 min-w-0 rounded-2xl border bg-white dark:bg-[#1C1917] transition-colors duration-150 ${
                    isOpen
                      ? 'border-[#D97706]/45 dark:border-[#D97706]/40'
                      : 'border-stone-200 dark:border-white/10 hover:border-stone-300 dark:hover:border-white/20'
                  }`}
                >
                  <button
                    id={buttonId}
                    type="button"
                    onClick={() => handleToggle(index)}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    className="w-full text-left min-h-[56px] flex items-center justify-between gap-3 px-4 py-3.5 sm:px-5 sm:py-4 rounded-2xl cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C1C]"
                  >
                    <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                      <span className="font-mono text-xs font-bold tabular-nums text-[#D97706] shrink-0">
                        {step.number}
                      </span>
                      <span className="text-sm sm:text-base font-semibold text-[#1C1917] dark:text-[#FAF8F5] leading-snug min-w-0">
                        {step.title}
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-stone-100 dark:bg-white/[0.06] text-[#57534E] dark:text-[#A8A29E] border border-stone-200/80 dark:border-white/[0.08] whitespace-nowrap">
                        {step.badge}
                      </span>

                      <span
                        aria-hidden="true"
                        className={`w-8 h-8 rounded-full border shrink-0 flex items-center justify-center transition-colors duration-150 ${
                          isOpen
                            ? 'border-[#B91C1C] bg-[#B91C1C] text-white'
                            : 'border-stone-200 dark:border-white/15 bg-stone-50 dark:bg-[#12100E] text-[#1C1917] dark:text-[#FAF8F5]'
                        }`}
                      >
                        <PlusRotateIcon open={isOpen} className="w-4 h-4" />
                      </span>
                    </div>
                  </button>

                  {isOpen && (
                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      className="timeline-panel-reveal px-4 pb-4 sm:px-5 sm:pb-5"
                    >
                      <div className="pt-3 border-t border-stone-100 dark:border-white/[0.08]">
                        <p className="text-sm leading-relaxed text-[#57534E] dark:text-[#A8A29E]">
                          {step.description}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
});
