import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Menu, ShoppingBag, X, Download } from 'lucide-react';
import { BRAND } from '../data/brand';
import type { StoreStatus } from '../utils/storeHours';
import { MoonIcon, SunIcon } from './Icons';

interface HeaderProps {
  storeStatus: StoreStatus;
  isDark: boolean;
  onToggleTheme: () => void;
  cartCount: number;
  onOpenCart: () => void;
  showInstallAction: boolean;
  onInstallClick: () => void;
}

const NAV_LINKS = [
  { href: '#cardapio', label: 'Cardápio' },
  { href: '#como-pedir', label: 'Como Pedir' },
  { href: '#duvidas', label: 'Dúvidas' },
  { href: '#localizacao', label: 'Localização' },
];

export const Header: React.FC<HeaderProps> = React.memo(({
  storeStatus,
  isDark,
  onToggleTheme,
  cartCount,
  onOpenCart,
  showInstallAction,
  onInstallClick,
}) => {
  const [mobileMenuMounted, setMobileMenuMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const closeTimerRef = useRef<number | null>(null);

  const openMobileMenu = useCallback(() => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setMobileMenuMounted(true);
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => setMobileMenuOpen(true));
    });
  }, []);

  const closeMobileMenu = useCallback(() => {
    setMobileMenuOpen(false);
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      setMobileMenuMounted(false);
    }, 150);
  }, []);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!mobileMenuMounted) return;
    const htmlEl = document.documentElement;
    const bodyEl = document.body;
    const prevHtmlOverflow = htmlEl.style.overflow;
    const prevBodyOverflow = bodyEl.style.overflow;
    htmlEl.style.overflow = 'hidden';
    bodyEl.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeMobileMenu();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      htmlEl.style.overflow = prevHtmlOverflow;
      bodyEl.style.overflow = prevBodyOverflow;
    };
  }, [mobileMenuMounted, closeMobileMenu]);

  return (
    <>
      <header
        className="fixed top-0 left-0 right-0 z-30 border-b border-[#E7E2DA] dark:border-white/[0.08] bg-[#FAF8F5]/[0.98] dark:bg-[#12100E]/[0.98]"
        style={{ paddingTop: 'env(safe-area-inset-top)' }}
      >
        <div className="mx-auto max-w-6xl px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-6">
          {/* Brand Lockup — Full name always visible without ellipsis on mobile */}
          <a
            href="#inicio"
            className="flex items-center gap-2 sm:gap-3 min-w-0 shrink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C1C] rounded-lg"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full aspect-square bg-white p-0.5 sm:p-1 border border-[#E7E2DA] dark:border-white/15 shrink-0 flex items-center justify-center">
              <img
                src={BRAND.logoPath}
                alt={BRAND.name}
                className="w-full h-full rounded-full object-contain"
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-2.5 min-w-0">
              <span className="font-display text-[13.5px] sm:text-base font-bold tracking-tight text-[#1C1917] dark:text-[#FAF8F5] leading-tight whitespace-nowrap">
                {BRAND.name}
              </span>
              <span
                className={`inline-flex items-center gap-1 self-start sm:self-auto px-2 py-0.5 rounded-full text-[10.5px] sm:text-[11px] font-semibold leading-none whitespace-nowrap border ${
                  storeStatus.isOpen
                    ? 'bg-[#15803D]/10 text-[#15803D] dark:text-emerald-400 border-[#15803D]/25'
                    : 'bg-[#B91C1C]/10 text-[#B91C1C] dark:text-red-400 border-[#B91C1C]/25'
                }`}
                aria-label={`Status da pizzaria: ${storeStatus.compactLabel}`}
              >
                <span
                  aria-hidden="true"
                  className={`w-1.5 h-1.5 rounded-full ${
                    storeStatus.isOpen ? 'bg-[#15803D] dark:bg-emerald-400' : 'bg-[#B91C1C] dark:bg-red-400'
                  }`}
                />
                {storeStatus.compactLabel}
              </span>
            </div>
          </a>

          {/* Desktop Navigation */}
          <nav
            aria-label="Navegação principal"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#57534E] dark:text-[#A8A29E]"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="hover:text-[#1C1917] dark:hover:text-[#FAF8F5] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C1C] rounded"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Actions Zone */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Desktop Moon/Sun toggle (44x44px) — Mobile toggle lives inside Mobile Menu */}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Ativar modo claro' : 'Ativar modo escuro'}
              title={isDark ? 'Modo claro' : 'Modo escuro'}
              className="hidden md:inline-flex items-center justify-center w-11 h-11 rounded-full border border-[#E7E2DA] dark:border-white/[0.1] bg-white dark:bg-[#1C1917] text-[#1C1917] dark:text-[#FAF8F5] hover:border-[#B91C1C]/40 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C1C]"
            >
              {isDark ? <SunIcon className="w-[18px] h-[18px]" /> : <MoonIcon className="w-[18px] h-[18px]" />}
            </button>

            {/* Compact Bag Button */}
            <button
              type="button"
              onClick={onOpenCart}
              aria-label={
                cartCount > 0
                  ? `Abrir sacola com ${cartCount} ${cartCount === 1 ? 'item' : 'itens'}`
                  : 'Abrir sacola de compras'
              }
              className="relative inline-flex items-center justify-center gap-2 min-w-[44px] min-h-[44px] px-2.5 sm:px-4 rounded-full bg-[#B91C1C] hover:bg-[#991B1B] text-white text-sm font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#B91C1C] dark:focus-visible:ring-offset-[#12100E]"
            >
              <ShoppingBag className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline whitespace-nowrap">Sacola</span>
              {cartCount > 0 && (
                <span
                  data-testid="header-cart-badge"
                  className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-white text-[#B91C1C] text-xs font-bold tabular-nums"
                >
                  {cartCount}
                </span>
              )}
            </button>

            {/* Mobile Hamburger Button (44x44px) */}
            <button
              type="button"
              onClick={openMobileMenu}
              aria-label="Abrir menu de navegação"
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-full border border-[#E7E2DA] dark:border-white/[0.1] bg-white dark:bg-[#1C1917] text-[#1C1917] dark:text-[#FAF8F5] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C1C]"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Drawer (separated backdrop + 100% opaque panel, GPU-only 150ms transition) */}
      {mobileMenuMounted && (
        <div
          className={`fixed inset-0 z-50 md:hidden ${!mobileMenuOpen ? 'pointer-events-none' : ''}`}
          role="dialog"
          aria-modal="true"
          aria-label="Menu mobile"
        >
          <div
            onClick={closeMobileMenu}
            className={`fixed inset-0 bg-slate-950/75 transition-opacity duration-[150ms] ${
              mobileMenuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
          />

          <div
            className={`fixed top-0 right-0 bottom-0 h-[100dvh] w-[min(86vw,320px)] bg-[#FAF8F5] dark:bg-[#1C1917] border-l border-[#E7E2DA] dark:border-white/[0.08] flex flex-col overflow-hidden sheet-transition will-change-transform ${
              mobileMenuOpen ? 'translate-x-0' : 'translate-x-full pointer-events-none'
            }`}
            style={{
              paddingTop: 'env(safe-area-inset-top)',
              paddingBottom: 'env(safe-area-inset-bottom)',
            }}
          >
            {/* Top Bar inside Mobile Menu with Theme Toggle */}
            <div className="shrink-0 flex items-center justify-between gap-3 px-4 py-3.5 border-b border-[#E7E2DA] dark:border-white/[0.08]">
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={isDark ? 'Mudar para modo claro' : 'Mudar para modo escuro'}
                className="inline-flex items-center gap-2.5 min-h-[44px] px-3.5 rounded-full border border-[#E7E2DA] dark:border-white/[0.1] bg-white dark:bg-[#24201D] text-sm font-medium text-[#1C1917] dark:text-[#FAF8F5] cursor-pointer transition-colors"
              >
                {isDark ? <SunIcon className="w-4 h-4 text-[#D97706]" /> : <MoonIcon className="w-4 h-4 text-[#57534E]" />}
                <span>{isDark ? 'Modo Claro' : 'Modo Escuro'}</span>
              </button>

              <button
                type="button"
                onClick={closeMobileMenu}
                aria-label="Fechar menu"
                className="inline-flex items-center justify-center w-11 h-11 rounded-full border border-[#E7E2DA] dark:border-white/[0.1] bg-white dark:bg-[#24201D] text-[#1C1917] dark:text-[#FAF8F5] cursor-pointer transition-colors"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <nav className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 flex flex-col gap-1.5">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={closeMobileMenu}
                  className="flex items-center min-h-[46px] px-4 rounded-xl text-base font-semibold text-[#1C1917] dark:text-[#FAF8F5] hover:bg-white dark:hover:bg-[#24201D] transition-colors"
                >
                  {link.label}
                </a>
              ))}

              {showInstallAction && (
                <button
                  type="button"
                  onClick={() => {
                    closeMobileMenu();
                    onInstallClick();
                  }}
                  className="mt-3 flex items-center justify-center gap-2.5 w-full min-h-[46px] px-5 py-3 rounded-xl border border-[#E7E2DA] dark:border-white/[0.12] bg-white dark:bg-[#24201D] text-sm font-semibold text-[#1C1917] dark:text-[#FAF8F5] cursor-pointer transition-colors"
                >
                  <Download className="w-4 h-4 text-[#B91C1C]" aria-hidden="true" />
                  <span>Instalar App no Celular</span>
                </button>
              )}
            </nav>

            <div className="shrink-0 p-4 border-t border-[#E7E2DA] dark:border-white/[0.08] text-xs text-[#57534E] dark:text-[#A8A29E] space-y-1">
              <p className="font-semibold text-[#1C1917] dark:text-[#FAF8F5]">{BRAND.name}</p>
              <p>{BRAND.hours.short}</p>
              <p>{BRAND.whatsapp.display}</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
});
