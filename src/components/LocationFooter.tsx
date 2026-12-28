import React from 'react';
import { Clock, CreditCard, Download, ExternalLink, MapPin } from 'lucide-react';
import { BRAND } from '../data/brand';
import type { StoreStatus } from '../utils/storeHours';
import { IFoodIcon, InstagramIcon, WhatsAppIcon } from './Icons';

interface LocationFooterProps {
  storeStatus: StoreStatus;
  showInstallAction: boolean;
  onInstallClick: () => void;
}

export const LocationFooter: React.FC<LocationFooterProps> = React.memo(({
  storeStatus,
  showInstallAction,
  onInstallClick,
}) => {
  return (
    <footer
      id="localizacao"
      className="border-t border-[#E7E2DA] dark:border-white/[0.08] bg-[#FAF8F5] dark:bg-[#12100E] pt-12 sm:pt-16 pb-[calc(7rem+env(safe-area-inset-bottom))] sm:pb-[calc(3.5rem+env(safe-area-inset-bottom))] scroll-mt-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-10 border-b border-[#E7E2DA] dark:border-white/[0.08]">
          {/* Brand Summary */}
          <div className="lg:col-span-4 min-w-0 space-y-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 rounded-full aspect-square bg-white p-1 border border-[#E7E2DA] dark:border-white/15 shrink-0 flex items-center justify-center">
                <img
                  src={BRAND.logoPath}
                  alt={BRAND.name}
                  className="w-full h-full rounded-full object-contain"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="min-w-0">
                <h2 className="font-display text-lg font-bold text-[#1C1917] dark:text-[#FAF8F5]">
                  {BRAND.name}
                </h2>
                <p className="text-xs font-medium text-[#D97706]">{BRAND.slogan}</p>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-[#57534E] dark:text-[#A8A29E]">
              {BRAND.specialty}.
            </p>

            {/* Discreet PWA Install button for returning customers */}
            {showInstallAction && (
              <button
                type="button"
                onClick={onInstallClick}
                className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl border border-[#E7E2DA] dark:border-white/[0.1] bg-white dark:bg-[#1C1917] hover:border-[#B91C1C]/40 text-xs sm:text-sm font-semibold text-[#1C1917] dark:text-[#FAF8F5] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C1C]"
              >
                <Download className="w-4 h-4 text-[#B91C1C] shrink-0" aria-hidden="true" />
                <span>Instalar App</span>
              </button>
            )}
          </div>

          {/* Location & Opening Hours */}
          <div className="lg:col-span-4 min-w-0 space-y-4">
            <h3 className="text-sm font-bold text-[#1C1917] dark:text-[#FAF8F5]">
              Localização &amp; Horário
            </h3>

            <div className="flex items-start gap-3 text-sm text-[#57534E] dark:text-[#A8A29E]">
              <MapPin className="w-4 h-4 text-[#B91C1C] shrink-0 mt-1" aria-hidden="true" />
              <div className="min-w-0 space-y-1.5">
                <p>{BRAND.address.full}</p>
                <a
                  href={BRAND.address.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 min-h-[44px] -my-2 font-semibold text-[#B91C1C] dark:text-red-400 hover:underline"
                >
                  <span>Abrir no Google Maps</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3 text-sm text-[#57534E] dark:text-[#A8A29E]">
              <Clock className="w-4 h-4 text-[#D97706] shrink-0 mt-1" aria-hidden="true" />
              <div className="min-w-0 space-y-1">
                <p>{BRAND.hours.display}</p>
                <p
                  className={`text-xs font-semibold ${
                    storeStatus.isOpen
                      ? 'text-[#15803D] dark:text-emerald-400'
                      : 'text-[#B91C1C] dark:text-red-400'
                  }`}
                >
                  {storeStatus.fullLabel}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 text-sm text-[#57534E] dark:text-[#A8A29E]">
              <CreditCard className="w-4 h-4 text-[#15803D] shrink-0 mt-1" aria-hidden="true" />
              <div className="min-w-0">
                <p className="font-semibold text-[#1C1917] dark:text-[#FAF8F5] text-xs mb-0.5">
                  Formas de Pagamento
                </p>
                <p>{BRAND.paymentMethods.join(' · ')}</p>
              </div>
            </div>
          </div>

          {/* Direct Channels */}
          <div className="lg:col-span-4 min-w-0 space-y-3">
            <h3 className="text-sm font-bold text-[#1C1917] dark:text-[#FAF8F5]">
              Canais Oficiais
            </h3>

            <a
              href={BRAND.whatsapp.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-3 w-full min-h-[46px] px-4 py-3 rounded-xl border border-[#E7E2DA] dark:border-white/[0.1] bg-white dark:bg-[#1C1917] hover:border-[#15803D]/50 text-sm font-semibold text-[#1C1917] dark:text-[#FAF8F5] transition-colors"
            >
              <span className="inline-flex items-center gap-2.5 min-w-0">
                <WhatsAppIcon className="w-4 h-4 text-[#15803D] dark:text-emerald-400 shrink-0" />
                <span className="truncate">WhatsApp {BRAND.whatsapp.display}</span>
              </span>
              <ExternalLink className="w-3.5 h-3.5 text-[#57534E] dark:text-[#A8A29E] shrink-0" aria-hidden="true" />
            </a>

            <a
              href={BRAND.ifood.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-3 w-full min-h-[46px] px-4 py-3 rounded-xl border border-[#E7E2DA] dark:border-white/[0.1] bg-white dark:bg-[#1C1917] hover:border-[#B91C1C]/50 text-sm font-semibold text-[#1C1917] dark:text-[#FAF8F5] transition-colors"
            >
              <span className="inline-flex items-center gap-2.5 min-w-0">
                <IFoodIcon className="w-5 h-5 text-[#EA1D2C] shrink-0" />
                <span className="truncate">Pedir pelo iFood</span>
              </span>
              <ExternalLink className="w-3.5 h-3.5 text-[#57534E] dark:text-[#A8A29E] shrink-0" aria-hidden="true" />
            </a>

            <a
              href={BRAND.instagram.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-3 w-full min-h-[46px] px-4 py-3 rounded-xl border border-[#E7E2DA] dark:border-white/[0.1] bg-white dark:bg-[#1C1917] hover:border-[#D97706]/50 text-sm font-semibold text-[#1C1917] dark:text-[#FAF8F5] transition-colors"
            >
              <span className="inline-flex items-center gap-2.5 min-w-0">
                <InstagramIcon className="w-4 h-4 text-[#D97706] shrink-0" />
                <span className="truncate">{BRAND.instagram.handle}</span>
              </span>
              <ExternalLink className="w-3.5 h-3.5 text-[#57534E] dark:text-[#A8A29E] shrink-0" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Institutional Subtle Verse & Copyright */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <p className="text-xs italic text-[#57534E] dark:text-[#A8A29E] max-w-2xl min-w-0">
            &ldquo;{BRAND.verse.text}&rdquo; — {BRAND.verse.reference}
          </p>
          <p className="text-xs text-[#57534E] dark:text-[#A8A29E] sm:whitespace-nowrap shrink-0">
            © {new Date().getFullYear()} {BRAND.name}
          </p>
        </div>
      </div>
    </footer>
  );
});
