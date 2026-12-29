import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Check, ShoppingBag } from 'lucide-react';
import { BRAND } from '../data/brand';
import type { StoreStatus } from '../utils/storeHours';
import { ChatAssistant } from './ChatAssistant';
import { PizzaChatIcon, WhatsAppIcon } from './Icons';

interface FloatingWidgetsProps {
  cartCount: number;
  onOpenCart: () => void;
  toastMessage: string | null;
  storeStatus: StoreStatus;
}

export const FloatingWidgets: React.FC<FloatingWidgetsProps> = React.memo(({
  cartCount,
  onOpenCart,
  toastMessage,
  storeStatus,
}) => {
  const [chatOpen, setChatOpen] = useState(false);
  const [bagMounted, setBagMounted] = useState(() => cartCount > 0);
  const [bagVisible, setBagVisible] = useState(() => cartCount > 0);
  const [displayCount, setDisplayCount] = useState(() => Math.max(cartCount, 1));
  const bagExitTimerRef = useRef<number | null>(null);

  const handleOpenChat = useCallback(() => setChatOpen(true), []);
  const handleCloseChat = useCallback(() => setChatOpen(false), []);

  useEffect(() => {
    return () => {
      if (bagExitTimerRef.current) window.clearTimeout(bagExitTimerRef.current);
    };
  }, []);

  const shouldShowBag = cartCount > 0 && !chatOpen;

  useEffect(() => {
    if (shouldShowBag) {
      if (bagExitTimerRef.current) {
        window.clearTimeout(bagExitTimerRef.current);
        bagExitTimerRef.current = null;
      }
      setDisplayCount(cartCount);
      setBagMounted(true);

      let raf2 = 0;
      const raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => setBagVisible(true));
      });
      return () => {
        window.cancelAnimationFrame(raf1);
        window.cancelAnimationFrame(raf2);
      };
    }

    if (bagMounted) {
      setBagVisible(false);
      if (bagExitTimerRef.current) window.clearTimeout(bagExitTimerRef.current);
      bagExitTimerRef.current = window.setTimeout(() => {
        bagExitTimerRef.current = null;
        setBagMounted(false);
      }, 150);
    }
  }, [shouldShowBag, cartCount, bagMounted]);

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

      {/* Compact Rounded AI Chat Window anchored above WhatsApp (z-[60] above floating stack z-50) */}
      <ChatAssistant
        isOpen={chatOpen}
        onClose={handleCloseChat}
        storeStatus={storeStatus}
      />

      {/* Bottom-right Vertical Stack (top to bottom: Sacola [when count > 0] -> Agente de IA -> WhatsApp) */}
      <div className="fixed right-3 sm:right-5 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-50 flex flex-col items-end gap-3">
        {bagMounted && (
          <div
            className={`transition-[transform,opacity] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none will-change-transform ${
              bagVisible
                ? 'opacity-100 scale-100'
                : 'opacity-0 scale-[0.85] pointer-events-none'
            }`}
          >
            <button
              type="button"
              onClick={onOpenCart}
              data-testid="floating-cart-button"
              aria-label={
                displayCount === 1
                  ? 'Abrir sacola (1 item)'
                  : `Abrir sacola (${displayCount} itens)`
              }
              title="Abrir sacola"
              className="relative overflow-visible w-14 h-14 rounded-full bg-[#B91C1C] hover:bg-[#991B1B] text-white border border-white/15 shadow-lg shadow-black/25 dark:shadow-black/50 flex items-center justify-center transition-[transform,opacity,background-color] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none hover:-translate-y-0.5 active:scale-[0.95] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#B91C1C] dark:focus-visible:ring-offset-[#12100E]"
            >
              <ShoppingBag className="w-6 h-6" strokeWidth={1.8} aria-hidden="true" />
              <span
                data-testid="floating-cart-badge"
                className="absolute -top-1 -right-1 min-w-[22px] h-[22px] px-1.5 rounded-full bg-white text-[#B91C1C] border border-[#B91C1C]/20 text-[11px] font-bold tabular-nums flex items-center justify-center shadow-sm pointer-events-none select-none"
              >
                {displayCount}
              </span>
            </button>
          </div>
        )}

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
    </>
  );
});
