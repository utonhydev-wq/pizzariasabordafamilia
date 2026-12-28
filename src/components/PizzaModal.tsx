import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import {
  MENU_ITEMS,
  STUFFED_CRUST_OPTIONS,
  getCompatibleSecondFlavors,
  isPizzaCategory,
  type MenuItem,
  type StuffedCrustOption,
} from '../data/menu';
import { calculatePizzaUnitPrice, formatBRL, type CartItem } from '../utils/order';
import { CustomSelect, type CustomSelectOption } from './CustomSelect';

interface PizzaModalProps {
  initialPizza: MenuItem | null;
  initialHalfAndHalf: boolean;
  onClose: () => void;
  onAddToCart: (item: CartItem) => void;
}

export const PizzaModal: React.FC<PizzaModalProps> = React.memo(({
  initialPizza,
  initialHalfAndHalf,
  onClose,
  onAddToCart,
}) => {
  const [visible, setVisible] = useState(false);
  const [closing, setClosing] = useState(false);

  const closingRef = useRef(false);
  const closeTimerRef = useRef<number | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // Isolated modal state so typing/selecting never re-renders the main storefront
  const [selectedPrimaryId, setSelectedPrimaryId] = useState<string>(
    initialPizza?.id ?? 'pizza-esp-sabor-da-familia'
  );
  const [isHalfAndHalf, setIsHalfAndHalf] = useState<boolean>(initialHalfAndHalf);
  const [secondFlavorId, setSecondFlavorId] = useState<string>('');
  const [crustId, setCrustId] = useState<StuffedCrustOption['id']>('sem-borda');
  const [notes, setNotes] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [error, setError] = useState<string>('');

  const allPizzas = useMemo(
    () => MENU_ITEMS.filter((item) => isPizzaCategory(item.category)),
    []
  );

  const primaryPizza = useMemo(
    () => allPizzas.find((p) => p.id === selectedPrimaryId) ?? allPizzas[0],
    [allPizzas, selectedPrimaryId]
  );

  const compatibleSecondFlavors = useMemo(
    () => getCompatibleSecondFlavors(primaryPizza),
    [primaryPizza]
  );

  const secondFlavor = useMemo(
    () => compatibleSecondFlavors.find((item) => item.id === secondFlavorId) ?? null,
    [compatibleSecondFlavors, secondFlavorId]
  );

  const selectedCrust = useMemo(
    () => STUFFED_CRUST_OPTIONS.find((c) => c.id === crustId) ?? STUFFED_CRUST_OPTIONS[0],
    [crustId]
  );

  // Reset compatible 2nd flavor if primary pizza size changes
  useEffect(() => {
    if (secondFlavorId && !compatibleSecondFlavors.some((f) => f.id === secondFlavorId)) {
      setSecondFlavorId('');
    }
  }, [compatibleSecondFlavors, secondFlavorId]);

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
    if (!initialPizza) {
      setVisible(false);
      setClosing(false);
      closingRef.current = false;
      return;
    }

    closingRef.current = false;
    setClosing(false);
    setSelectedPrimaryId(initialPizza.id);
    setIsHalfAndHalf(initialHalfAndHalf);
    setSecondFlavorId('');
    setCrustId('sem-borda');
    setNotes('');
    setQuantity(1);
    setError('');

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

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
      window.removeEventListener('keydown', onKeyDown);
      htmlEl.style.overflow = prevHtmlOverflow;
      bodyEl.style.overflow = prevBodyOverflow;
    };
  }, [initialPizza, initialHalfAndHalf, handleClose]);

  if (!initialPizza) return null;

  const primaryOptions: CustomSelectOption[] = allPizzas.map((pizza) => ({
    value: pizza.id,
    label: `${pizza.emoji} ${pizza.name} (${pizza.size})`,
    sublabel: pizza.description,
    rightLabel: formatBRL(pizza.price),
  }));

  const secondFlavorOptions: CustomSelectOption[] = compatibleSecondFlavors.map((pizza) => ({
    value: pizza.id,
    label: `${pizza.emoji} ${pizza.name}`,
    sublabel: pizza.description,
    rightLabel: formatBRL(pizza.price),
  }));

  const unitPrice = calculatePizzaUnitPrice(
    primaryPizza.price,
    isHalfAndHalf && secondFlavor ? secondFlavor.price : null,
    selectedCrust.price
  );
  const totalPrice = Math.round(unitPrice * quantity * 100) / 100;

  const handleAdd = () => {
    if (isHalfAndHalf && !secondFlavor) {
      setError('Selecione o 2º sabor para montar sua pizza Meio a Meio.');
      return;
    }

    const uid = [
      primaryPizza.id,
      isHalfAndHalf && secondFlavor ? secondFlavor.id : 'inteira',
      selectedCrust.id,
      notes.trim().toLowerCase(),
      Date.now(),
    ].join('|');

    onAddToCart({
      uid,
      menuItemId: primaryPizza.id,
      category: primaryPizza.category,
      name: primaryPizza.name,
      secondFlavorId: isHalfAndHalf && secondFlavor ? secondFlavor.id : undefined,
      secondFlavorName: isHalfAndHalf && secondFlavor ? secondFlavor.name : undefined,
      isHalfAndHalf: isHalfAndHalf && !!secondFlavor,
      size: primaryPizza.size,
      crustId: selectedCrust.id,
      crustName: selectedCrust.name,
      crustPrice: selectedCrust.price,
      unitPrice,
      quantity,
      notes: notes.trim() || undefined,
      emoji: primaryPizza.emoji,
    });

    handleClose();
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 ${
        closing ? 'pointer-events-none' : ''
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="pizza-modal-title"
    >
      {/* Separated backdrop (solid dark translucent, no heavy backdrop-blur) */}
      <div
        onClick={handleClose}
        className={`fixed inset-0 bg-slate-950/75 transition-opacity duration-[150ms] sm:duration-[110ms] ${
          visible ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Sibling Opaque Modal Card / Mobile Bottom-Sheet (100% opaque slide on mobile, fast scale+fade on desktop) */}
      <div
        className={`relative z-10 w-full sm:max-w-xl max-h-[88dvh] flex flex-col overflow-hidden rounded-t-3xl sm:rounded-2xl bg-[#FAF8F5] dark:bg-[#1C1917] border-t sm:border border-[#E7E2DA] dark:border-white/[0.1] shadow-2xl sheet-transition modal-desktop-transition will-change-transform ${
          visible
            ? 'translate-y-0 sm:scale-100 opacity-100'
            : 'translate-y-full sm:translate-y-0 sm:scale-[0.98] opacity-100 sm:opacity-0 pointer-events-none'
        }`}
      >
        {/* Fixed Header (shrink-0) */}
        <div className="shrink-0 flex items-start justify-between gap-4 px-5 py-4 border-b border-[#E7E2DA] dark:border-white/[0.08] bg-white dark:bg-[#1C1917]">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#D97706]">
              Tamanho {primaryPizza.size} ({primaryPizza.size === 'G' ? 'Grande' : 'Média'})
            </p>
            <h2
              id="pizza-modal-title"
              className="font-display text-xl font-bold text-[#1C1917] dark:text-[#FAF8F5] leading-tight mt-0.5"
            >
              {isHalfAndHalf ? 'Montar Pizza Meio a Meio' : `${primaryPizza.emoji} Pizza ${primaryPizza.name}`}
            </h2>
            {primaryPizza.description && !isHalfAndHalf && (
              <p className="text-xs text-[#57534E] dark:text-[#A8A29E] mt-1">
                {primaryPizza.description}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Fechar janela de personalização"
            className="inline-flex items-center justify-center w-11 h-11 min-w-[44px] min-h-[44px] rounded-full border border-[#E7E2DA] dark:border-white/[0.1] bg-[#FAF8F5] dark:bg-[#24201D] text-[#1C1917] dark:text-[#FAF8F5] shrink-0 cursor-pointer hover:border-[#B91C1C]/40 transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Body (flex-1 min-h-0 overflow-y-auto overscroll-contain) */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-5 space-y-6">
          {/* Mode Selector: Inteira vs Meio a Meio */}
          <div>
            <p className="text-xs font-semibold text-[#57534E] dark:text-[#A8A29E] mb-2">
              Como deseja montar?
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setIsHalfAndHalf(false);
                  setError('');
                }}
                aria-pressed={!isHalfAndHalf}
                className={`min-h-[46px] px-4 py-2.5 rounded-xl border text-sm font-semibold text-center leading-snug transition-colors cursor-pointer ${
                  !isHalfAndHalf
                    ? 'border-[#B91C1C] bg-[#B91C1C] text-white'
                    : 'border-[#E7E2DA] dark:border-white/[0.1] bg-white dark:bg-[#24201D] text-[#1C1917] dark:text-[#FAF8F5]'
                }`}
              >
                Pizza Inteira
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsHalfAndHalf(true);
                  setError('');
                }}
                aria-pressed={isHalfAndHalf}
                className={`min-h-[46px] px-4 py-2.5 rounded-xl border text-sm font-semibold text-center leading-snug transition-colors cursor-pointer ${
                  isHalfAndHalf
                    ? 'border-[#B91C1C] bg-[#B91C1C] text-white'
                    : 'border-[#E7E2DA] dark:border-white/[0.1] bg-white dark:bg-[#24201D] text-[#1C1917] dark:text-[#FAF8F5]'
                }`}
              >
                Meio a Meio
              </button>
            </div>
          </div>

          {/* Half-and-Half Flavor Selectors */}
          {isHalfAndHalf && (
            <div className="space-y-4 rounded-2xl border border-[#E7E2DA] dark:border-white/[0.08] bg-white dark:bg-[#24201D] p-4">
              <CustomSelect
                label="1º Sabor (Metade 1)"
                options={primaryOptions}
                value={primaryPizza.id}
                onChange={(val) => {
                  setSelectedPrimaryId(val);
                  setError('');
                }}
                ariaLabel="Selecionar primeiro sabor da pizza"
              />

              <CustomSelect
                label={`2º Sabor compatível — Tamanho ${primaryPizza.size} (${
                  primaryPizza.size === 'G' ? 'Tradicionais e Especiais' : 'Pizzas Doces'
                })`}
                placeholder="Escolha o 2º sabor..."
                options={secondFlavorOptions}
                value={secondFlavorId}
                onChange={(val) => {
                  setSecondFlavorId(val);
                  setError('');
                }}
                ariaLabel="Selecionar segundo sabor da pizza meio a meio"
              />

              <p className="text-xs leading-relaxed text-[#57534E] dark:text-[#A8A29E]">
                Em pizzas Meio a Meio com sabores de preços diferentes, o sistema calcula automaticamente pelo{' '}
                <strong className="font-semibold text-[#1C1917] dark:text-[#FAF8F5]">
                  maior valor
                </strong>
                .
                {secondFlavor && secondFlavor.price !== primaryPizza.price && (
                  <span className="block mt-1 font-semibold text-[#D97706] tabular-nums">
                    Valor base aplicado: {formatBRL(Math.max(primaryPizza.price, secondFlavor.price))}
                  </span>
                )}
              </p>

              {error && (
                <p role="alert" className="text-xs font-semibold text-[#B91C1C] dark:text-red-400">
                  {error}
                </p>
              )}
            </div>
          )}

          {/* Stuffed Crust Selection */}
          <div>
            <p className="text-xs font-semibold text-[#57534E] dark:text-[#A8A29E] mb-2">
              Borda Recheada (Opcional)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {STUFFED_CRUST_OPTIONS.map((option) => {
                const selected = option.id === crustId;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setCrustId(option.id)}
                    aria-pressed={selected}
                    className={`min-h-[46px] px-3.5 py-2.5 rounded-xl border text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#B91C1C] bg-[#B91C1C]/10 text-[#1C1917] dark:text-[#FAF8F5]'
                        : 'border-[#E7E2DA] dark:border-white/[0.1] bg-white dark:bg-[#24201D] text-[#1C1917] dark:text-[#FAF8F5] hover:border-[#B91C1C]/40'
                    }`}
                  >
                    <span className="text-sm font-semibold leading-snug">{option.name}</span>
                    <span
                      className={`text-xs font-bold tabular-nums shrink-0 ${
                        option.price > 0
                          ? 'text-[#B91C1C] dark:text-red-400'
                          : 'text-[#57534E] dark:text-[#A8A29E]'
                      }`}
                    >
                      {option.price > 0 ? `+ ${formatBRL(option.price)}` : 'Grátis'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Item Observations */}
          <div>
            <label
              htmlFor="pizza-notes"
              className="block text-xs font-semibold text-[#57534E] dark:text-[#A8A29E] mb-1.5"
            >
              Observações da pizza (opcional)
            </label>
            <textarea
              id="pizza-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ex.: tirar cebola, bem assada, sem azeitona..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E2DA] dark:border-white/[0.12] bg-white dark:bg-[#24201D] text-base sm:text-sm text-[#1C1917] dark:text-[#FAF8F5] placeholder:text-[#57534E]/70 dark:placeholder:text-[#A8A29E]/70 focus:outline-none focus:border-[#B91C1C] focus:ring-2 focus:ring-[#B91C1C]/20 resize-none"
            />
          </div>
        </div>

        {/* Fixed Footer (shrink-0) */}
        <div
          className="shrink-0 px-5 py-4 border-t border-[#E7E2DA] dark:border-white/[0.08] bg-white dark:bg-[#1C1917] flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
          style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}
        >
          {/* Quantity Stepper (min 44x44px) */}
          <div className="flex items-center justify-between sm:justify-center gap-1 rounded-xl border border-[#E7E2DA] dark:border-white/[0.1] bg-[#FAF8F5] dark:bg-[#24201D] p-1">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Diminuir quantidade"
              className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-lg text-[#1C1917] dark:text-[#FAF8F5] hover:bg-white dark:hover:bg-[#1C1917] transition-colors cursor-pointer"
            >
              <Minus className="w-4 h-4" aria-hidden="true" />
            </button>
            <span
              data-testid="modal-quantity"
              className="min-w-[32px] text-center text-base font-bold tabular-nums text-[#1C1917] dark:text-[#FAF8F5]"
            >
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              aria-label="Aumentar quantidade"
              className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-lg text-[#1C1917] dark:text-[#FAF8F5] hover:bg-white dark:hover:bg-[#1C1917] transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            className="flex-1 flex items-center justify-between gap-3 min-h-[50px] px-5 py-3 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] text-white text-sm sm:text-base font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#B91C1C] dark:focus-visible:ring-offset-[#1C1917]"
          >
            <span>Adicionar à Sacola</span>
            <span className="font-bold tabular-nums">{formatBRL(totalPrice)}</span>
          </button>
        </div>
      </div>
    </div>
  );
});
