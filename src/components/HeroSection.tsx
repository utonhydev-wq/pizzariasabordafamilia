import React from 'react';
import { ArrowDown } from 'lucide-react';
import { BRAND } from '../data/brand';
import type { StoreStatus } from '../utils/storeHours';
import { IFoodIcon, WhatsAppIcon } from './Icons';

interface HeroSectionProps {
  storeStatus: StoreStatus;
}

export const HeroSection: React.FC<HeroSectionProps> = React.memo(({ storeStatus }) => {
  return (
    <section
      id="inicio"
      className="relative mt-16 pt-5 pb-8 md:pt-12 md:pb-14 overflow-hidden border-b border-[#E7E2DA] dark:border-white/[0.08]"
      style={{ marginTop: 'calc(4rem + env(safe-area-inset-top))' }}
    >
      {/* Minimalist Editorial Line-Art SVG Backdrop (stylized circular pizzas & half-moon calzones) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 overflow-hidden pointer-events-none select-none text-[#1C1917] dark:text-[#FAF8F5] opacity-[0.07] dark:opacity-[0.06]"
      >
        {/* Top-Right Circular Pizza Composition */}
        <svg
          viewBox="0 0 360 360"
          fill="none"
          className="absolute -top-24 -right-24 w-72 h-72 sm:w-96 sm:h-96"
        >
          <circle cx="180" cy="180" r="158" stroke="currentColor" strokeWidth="1.25" />
          <circle cx="180" cy="180" r="138" stroke="currentColor" strokeWidth="1" strokeDasharray="4 6" />
          <circle cx="180" cy="180" r="64" stroke="currentColor" strokeWidth="1" />
          {/* Subtle geometric slice axes */}
          <line x1="180" y1="22" x2="180" y2="338" stroke="currentColor" strokeWidth="1" />
          <line x1="22" y1="180" x2="338" y2="180" stroke="currentColor" strokeWidth="1" />
          <line x1="68" y1="68" x2="292" y2="292" stroke="currentColor" strokeWidth="1" />
          <line x1="292" y1="68" x2="68" y2="292" stroke="currentColor" strokeWidth="1" />
        </svg>

        {/* Bottom-Left Half-Moon Calzone Composition */}
        <svg
          viewBox="0 0 320 200"
          fill="none"
          className="absolute -bottom-16 -left-16 w-64 h-40 sm:w-80 sm:h-52 -rotate-12"
        >
          {/* Outer semicircle calzone arc */}
          <path
            d="M 24 164 A 136 136 0 0 1 296 164 Z"
            stroke="currentColor"
            strokeWidth="1.25"
          />
          {/* Inner double-rim contour */}
          <path
            d="M 42 164 A 118 118 0 0 1 278 164"
            stroke="currentColor"
            strokeWidth="1"
            strokeDasharray="3 5"
          />
          {/* Minimalist inner fold arc */}
          <path
            d="M 78 164 A 82 82 0 0 1 242 164"
            stroke="currentColor"
            strokeWidth="1"
          />
          {/* Subtle geometric vent marks */}
          <line x1="138" y1="88" x2="146" y2="112" stroke="currentColor" strokeWidth="1" />
          <line x1="160" y1="82" x2="160" y2="108" stroke="currentColor" strokeWidth="1" />
          <line x1="182" y1="88" x2="174" y2="112" stroke="currentColor" strokeWidth="1" />
        </svg>

        {/* Top-Left Subtle Calzone Arc (Desktop edge balance) */}
        <svg
          viewBox="0 0 220 140"
          fill="none"
          className="hidden md:block absolute -top-10 left-[38%] w-52 h-32 rotate-180"
        >
          <path
            d="M 20 120 A 90 90 0 0 1 200 120 Z"
            stroke="currentColor"
            strokeWidth="1"
          />
          <path
            d="M 34 120 A 76 76 0 0 1 186 120"
            stroke="currentColor"
            strokeWidth="1"
            strokeDasharray="3 5"
          />
        </svg>

        {/* Bottom-Right Small Circular Pizza Slice Accent (Desktop) */}
        <svg
          viewBox="0 0 200 200"
          fill="none"
          className="hidden md:block absolute -bottom-16 right-[26%] w-48 h-48"
        >
          <circle cx="100" cy="100" r="84" stroke="currentColor" strokeWidth="1" />
          <circle cx="100" cy="100" r="70" stroke="currentColor" strokeWidth="1" strokeDasharray="3 6" />
          <line x1="100" y1="16" x2="100" y2="184" stroke="currentColor" strokeWidth="1" />
          <line x1="16" y1="100" x2="184" y2="100" stroke="currentColor" strokeWidth="1" />
        </svg>
      </div>

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-10 items-center">
          {/* Left Column: Lean, Direct Conversion Copy & 2-Level CTAs */}
          <div className="md:col-span-7 min-w-0 flex flex-col items-start">
            {/* Live Hours Pill (America/Sao_Paulo) */}
            <div
              className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs sm:text-sm font-semibold border mb-3.5 sm:mb-4 ${
                storeStatus.isOpen
                  ? 'bg-[#15803D]/10 text-[#15803D] dark:text-emerald-400 border-[#15803D]/25'
                  : 'bg-[#B91C1C]/10 text-[#B91C1C] dark:text-red-400 border-[#B91C1C]/25'
              }`}
            >
              <span
                aria-hidden="true"
                className={`w-2 h-2 rounded-full shrink-0 ${
                  storeStatus.isOpen
                    ? 'bg-[#15803D] dark:bg-emerald-400'
                    : 'bg-[#B91C1C] dark:bg-red-400'
                }`}
              />
              <span>{storeStatus.fullLabel}</span>
            </div>

            <h1 className="font-display text-[1.9rem] sm:text-4xl lg:text-[3.1rem] font-bold tracking-tight leading-[1.08] text-[#1C1917] dark:text-[#FAF8F5] max-w-2xl">
              Pizzas artesanais feitas no capricho para a sua mesa.
            </h1>

            <p className="mt-2.5 sm:mt-3 text-sm sm:text-base leading-relaxed text-[#57534E] dark:text-[#A8A29E] max-w-lg">
              <strong className="font-semibold text-[#1C1917] dark:text-[#FAF8F5]">
                {BRAND.slogan}
              </strong>{' '}
              Escolha no cardápio e envie seu pedido pronto no WhatsApp.
            </p>

            {/* 2 Clean Action Levels */}
            <div className="mt-5 w-full sm:max-w-md space-y-2.5">
              {/* Level 1: Single Primary Red CTA */}
              <a
                href="#cardapio"
                className="relative cta-shimmer flex items-center justify-center gap-2.5 w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] text-white font-semibold text-base text-center leading-snug box-border overflow-hidden transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#B91C1C] dark:focus-visible:ring-offset-[#12100E]"
              >
                <span>Ver Cardápio e Pedir</span>
                <ArrowDown className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>

              {/* Level 2: Two Compact Side-by-Side Channel Buttons */}
              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href={BRAND.ifood.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#E7E2DA] dark:border-white/[0.1] bg-white dark:bg-[#1C1917] hover:border-[#B91C1C]/45 text-[#1C1917] dark:text-[#FAF8F5] text-sm font-semibold text-center leading-snug box-border overflow-hidden transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C1C]"
                >
                  <IFoodIcon className="w-4 h-4 sm:w-5 sm:h-5 text-[#EA1D2C] shrink-0" />
                  <span>Pedir no iFood</span>
                </a>

                <a
                  href={BRAND.whatsapp.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#E7E2DA] dark:border-white/[0.1] bg-white dark:bg-[#1C1917] hover:border-[#15803D]/50 text-[#1C1917] dark:text-[#FAF8F5] text-sm font-semibold text-center leading-snug box-border overflow-hidden transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
                >
                  <WhatsAppIcon className="w-4 h-4 text-[#15803D] dark:text-emerald-400 shrink-0" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>

            {/* Compact Single-Line Hours & Location */}
            <p className="mt-4 text-xs sm:text-sm text-[#57534E] dark:text-[#A8A29E] leading-snug">
              Todos os dias, 18h–00h • Guararapes, Jaboatão - PE
            </p>
          </div>

          {/* Right Column: Circular Brand Emblem — Desktop Only (hidden md:flex) */}
          <div className="hidden md:flex md:col-span-5 flex-col items-center justify-center">
            <div className="relative inline-flex items-center justify-center">
              <div
                aria-hidden="true"
                className="absolute -inset-5 rounded-full border border-dashed border-[#D97706]/35 dark:border-[#D97706]/25 pointer-events-none"
              />
              <div
                aria-hidden="true"
                className="absolute -inset-2.5 rounded-full border border-[#E7E2DA] dark:border-white/[0.08] pointer-events-none"
              />

              <div className="animate-emblem-breathe relative w-56 h-56 lg:w-68 lg:h-68 rounded-full aspect-square bg-white p-3.5 border border-[#E7E2DA] dark:border-white/15 shadow-lg shadow-[#1C1917]/[0.06] dark:shadow-black/40 flex items-center justify-center">
                <img
                  src={BRAND.logoPath}
                  alt={`Logo oficial ${BRAND.name}`}
                  className="w-full h-full rounded-full object-contain"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>

            <p className="mt-7 text-center text-xs text-[#57534E] dark:text-[#A8A29E]">
              Delivery Próprio &amp; Presencial · Pizzas · Calzones · Sucos
            </p>
          </div>
        </div>
      </div>
    </section>
  );
});

