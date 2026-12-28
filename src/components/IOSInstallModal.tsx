import React, { useCallback, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { BRAND } from '../data/brand';

interface IOSInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const IOSInstallModal: React.FC<IOSInstallModalProps> = React.memo(({ isOpen, onClose }) => {
  const [visible, setVisible] = useState(false);
  const [closing, setClosing] = useState(false);
  const closingRef = useRef(false);
  const closeTimerRef = useRef<number | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const handleClose = useCallback(() => {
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
    }, delay);
  }, []);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) {
      setVisible(false);
      setClosing(false);
      closingRef.current = false;
      return;
    }

    closingRef.current = false;
    setClosing(false);

    const htmlEl = document.documentElement;
    const bodyEl = document.body;
    const prevHtmlOverflow = htmlEl.style.overflow;
    const prevBodyOverflow = bodyEl.style.overflow;
    htmlEl.style.overflow = 'hidden';
    bodyEl.style.overflow = 'hidden';

    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => setVisible(true));
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
      window.removeEventListener('keydown', onKeyDown);
      htmlEl.style.overflow = prevHtmlOverflow;
      bodyEl.style.overflow = prevBodyOverflow;
    };
  }, [isOpen, handleClose]);

  if (!isOpen) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 ${
        closing ? 'pointer-events-none' : ''
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="ios-install-title"
    >
      <div
        onClick={handleClose}
        className={`fixed inset-0 bg-slate-950/75 transition-opacity duration-[150ms] sm:duration-[110ms] ${
          visible ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      />

      <div
        className={`relative z-10 w-full sm:max-w-md max-h-[88dvh] flex flex-col overflow-hidden rounded-t-3xl sm:rounded-2xl bg-[#FAF8F5] dark:bg-[#1C1917] border-t sm:border border-[#E7E2DA] dark:border-white/[0.1] shadow-2xl sheet-transition modal-desktop-transition will-change-transform ${
          visible
            ? 'translate-y-0 sm:scale-100 opacity-100'
            : 'translate-y-full sm:translate-y-0 sm:scale-[0.98] opacity-100 sm:opacity-0 pointer-events-none'
        }`}
      >
        <div className="shrink-0 flex items-center justify-between gap-3 px-5 py-4 border-b border-[#E7E2DA] dark:border-white/[0.08] bg-white dark:bg-[#1C1917]">
          <h2
            id="ios-install-title"
            className="min-w-0 font-display text-lg font-bold text-[#1C1917] dark:text-[#FAF8F5]"
          >
            Instalar no iPhone / Safari
          </h2>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Fechar instruções de instalação"
            className="inline-flex items-center justify-center w-11 h-11 min-w-[44px] min-h-[44px] rounded-full border border-[#E7E2DA] dark:border-white/[0.1] bg-[#FAF8F5] dark:bg-[#24201D] text-[#1C1917] dark:text-[#FAF8F5] shrink-0 cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-5 space-y-4">
          <p className="text-sm text-[#57534E] dark:text-[#A8A29E]">
            Adicione o cardápio da <strong className="text-[#1C1917] dark:text-[#FAF8F5]">{BRAND.name}</strong> à tela inicial para pedir em segundos:
          </p>

          <ol className="space-y-3 text-sm text-[#1C1917] dark:text-[#FAF8F5]">
            <li className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-[#B91C1C]/10 text-[#B91C1C] dark:text-red-400 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                1
              </span>
              <span className="min-w-0">
                Toque no ícone <strong>Compartilhar</strong> (quadrado com seta para cima) na barra do Safari.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-[#B91C1C]/10 text-[#B91C1C] dark:text-red-400 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                2
              </span>
              <span className="min-w-0">
                Role as opções e toque em <strong>Adicionar à Tela de Início</strong>.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-[#B91C1C]/10 text-[#B91C1C] dark:text-red-400 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                3
              </span>
              <span className="min-w-0">
                Confirme tocando em <strong>Adicionar</strong> no canto superior direito.
              </span>
            </li>
          </ol>
        </div>

        <div
          className="shrink-0 px-5 pt-3 border-t border-[#E7E2DA] dark:border-white/[0.08] bg-white dark:bg-[#1C1917]"
          style={{ paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom))' }}
        >
          <button
            type="button"
            onClick={handleClose}
            className="w-full min-h-[46px] px-5 py-3 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] text-white text-sm font-semibold cursor-pointer transition-colors"
          >
            Entendi
          </button>
        </div>
      </div>
    </div>
  );
});
