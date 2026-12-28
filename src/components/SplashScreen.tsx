import React, { useEffect, useState } from 'react';
import { BRAND } from '../data/brand';

export const SplashScreen: React.FC = () => {
  const skipImmediate =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  const [visible, setVisible] = useState(!skipImmediate);
  const [fadingOut, setFadingOut] = useState(false);

  useEffect(() => {
    if (skipImmediate) return;

    const fadeTimer = window.setTimeout(() => {
      setFadingOut(true);
    }, 1500);

    const unmountTimer = window.setTimeout(() => {
      setVisible(false);
    }, 1800);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(unmountTimer);
    };
  }, [skipImmediate]);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed inset-0 z-[100] min-h-[100dvh] flex flex-col items-center justify-center gap-5 bg-[#FAF8F5] dark:bg-[#12100E] px-6 transition-opacity duration-300 ${
        fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full aspect-square bg-white p-2.5 border border-[#E7E2DA] dark:border-white/10 shadow-sm flex items-center justify-center">
        <img
          src={BRAND.logoPath}
          alt={BRAND.name}
          className="w-full h-full rounded-full object-contain"
          referrerPolicy="no-referrer"
        />
      </div>
      <p className="text-sm font-medium tracking-tight text-[#57534E] dark:text-[#A8A29E]">
        Carregando {BRAND.name}...
      </p>
    </div>
  );
};
