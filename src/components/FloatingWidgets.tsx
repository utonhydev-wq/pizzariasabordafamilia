import React, { useCallback, useState } from 'react';
import { Check, ShoppingBag } from 'lucide-react';
import { BRAND } from '../data/brand';
import type { StoreStatus } from '../utils/storeHours';
import { formatBRL, formatItemCountLabel } from '../utils/order';
import { ChatAssistant } from './ChatAssistant';
import { PizzaChatIcon, WhatsAppIcon } from './Icons';

interface FloatingWidgetsProps {
  cartCount: number;
  cartSubtotal: number;
  onOpenCart: () => void;
  toastMessage: string | null;
  storeStatus: StoreStatus;
}

export const FloatingWidgets: React.FC<FloatingWidgetsProps> = React.memo(({
  cartCount,
  cartSubtotal,
  onOpenCart,
  toastMessage,
  storeStatus,
}) => {
  const [chatOpen, setChatOpen] = useState(false);

  const handleOpenChat = useCallback(() => setChatOpen(true), []);
  const handleCloseChat = useCallback(() => setChatOpen(false), []);

  const hasCartBar = cartCount > 0;

  return (
    <>
      {/* Discreet Toast Confirmation (anchored cleanly below fixed header so it never collides with bottom controls) */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed left-1/2 -translate-x-1/2 z-40 px-4 py-2.5 rounded-full bg-[#1C1917] dark:bg-[#FAF8F5] text-[#FAF8F5] dark:text-[#1C1917] shadow-lg flex items-center gap-2 text-xs sm:text-sm font-semibold max-w-[min(92vw,380px)] pointer-events-none"
          style={{
            top: 'calc(4.75rem + env(safe-area-inset-top))',
          }}
        >
          <Check className="w-4 h-4 text-emerald-400 dark:text-[#15803D] shrink-0" aria-hidden="true" />
          <span className="truncate">{toastMessage}</span>
        </div>
      )}

      {/* Compact Rounded AI Chat Window anchored above WhatsApp */}
      <ChatAssistant
        isOpen={chatOpen}
        onClose={handleCloseChat}
        storeStatus={storeStatus}
        hasCartBar={hasCartBar}
      />

      {/* Vertical Stack: Agent Circular Button (hidden while open) right above WhatsApp Button.
          Lifts via GPU-only translate3d when the mobile bottom cart bar is visible. */}
      <div
        className="fixed right-4 sm:right-6 z-30 flex flex-col items-end gap-3 transition-transform duration-150 ease-out will-change-transform"
        style={{
          bottom: 'calc(1.25rem + env(safe-area-inset-bottom))',
          transform: hasCartBar
            ? 'translate3d(0, -4.5rem, 0)'
            : 'translate3d(0, 0, 0)',
        }}
      >
        {!chatOpen && (
          <button
            type="button"
            onClick={handleOpenChat}
            aria-label="Abrir Atendente Sabor da Família"
            title="Atendente Sabor da Família"
            className="relative overflow-visible inline-flex items-center justify-center w-12 h-12 min-w-[44px] min-h-[44px] rounded-full bg-[#1C1917] border-[1.5px] border-[#D97706] text-[#FAF8F5] shadow-lg shadow-black/25 dark:shadow-black/50 transition-transform duration-150 hover:scale-105 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#D97706] dark:focus-visible:ring-offset-[#12100E]"
          >
            <PizzaChatIcon className="w-6 h-6" />
          </button>
        )}

        <div className="relative inline-flex">
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full bg-[#25D366]/35 animate-whatsapp-pulse pointer-events-none"
          />
          <a
            href={BRAND.whatsapp.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Falar no WhatsApp ${BRAND.whatsapp.display}`}
            title={`WhatsApp ${BRAND.whatsapp.display}`}
            className="relative inline-flex items-center justify-center w-12 h-12 min-w-[44px] min-h-[44px] rounded-full bg-[#15803D] hover:bg-[#166534] text-white shadow-lg shadow-black/20 transition-transform duration-150 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#15803D]"
          >
            <WhatsAppIcon className="w-6 h-6" />
          </a>
        </div>
      </div>

      {/* Discreet Floating Bottom Bag Bar (ONLY rendered when count > 0) */}
      {hasCartBar && (
        <div
          className="fixed inset-x-0 bottom-0 z-30 px-3 sm:px-6 pointer-events-none"
          style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
        >
          <div className="mx-auto max-w-xl pointer-events-auto">
            <button
              type="button"
              onClick={onOpenCart}
              data-testid="floating-cart-bar"
              className="w-full min-h-[52px] px-4 sm:px-5 py-3 rounded-2xl bg-[#B91C1C] hover:bg-[#991B1B] text-white shadow-xl shadow-black/20 flex items-center justify-between gap-3 active:scale-[0.99] transition-[background-color,transform] duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#B91C1C]"
            >
              <span className="flex items-center gap-2 min-w-0">
                <ShoppingBag className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span className="text-sm font-semibold truncate">
                  Ver Sacola ·{' '}
                  <span className="text-xs font-medium text-white/90 tabular-nums">
                    {formatItemCountLabel(cartCount)}
                  </span>
                </span>
              </span>
              <span className="text-sm sm:text-base font-bold tabular-nums shrink-0">
                {formatBRL(cartSubtotal)}
              </span>
            </button>
          </div>
        </div>
      )}
    </>
  );
});
