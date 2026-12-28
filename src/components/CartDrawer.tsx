import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  Store,
  Trash2,
  X,
} from 'lucide-react';
import { BRAND } from '../data/brand';
import {
  buildWhatsAppOrderMessage,
  buildWhatsAppOrderUrl,
  calculateCartSubtotal,
  formatBRL,
  validateCheckoutForm,
  type CartItem,
  type CheckoutFormData,
  type PaymentMethod,
  type ValidationErrors,
} from '../utils/order';
import { WhatsAppIcon } from './Icons';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (uid: string, delta: number) => void;
  onRemoveItem: (uid: string) => void;
  onUpdateItemNotes: (uid: string, notes: string) => void;
  onClearCart: () => void;
}

type DrawerStep = 'bag' | 'checkout' | 'success';

const INITIAL_FORM: CheckoutFormData = {
  orderType: 'delivery',
  customerName: '',
  street: '',
  number: '',
  neighborhood: '',
  reference: '',
  paymentMethod: 'Pix',
  needsChange: false,
  changeFor: '',
  generalNotes: '',
};

const PAYMENT_OPTIONS: PaymentMethod[] = [
  'Pix',
  'Dinheiro',
  'Cartão de Crédito',
  'Cartão de Débito',
];

export const CartDrawer: React.FC<CartDrawerProps> = React.memo(({
  isOpen,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onUpdateItemNotes,
  onClearCart,
}) => {
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState<DrawerStep>('bag');
  const [form, setForm] = useState<CheckoutFormData>(INITIAL_FORM);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [sentMessage, setSentMessage] = useState<string>('');
  const [sentUrl, setSentUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const closeTimerRef = useRef<number | null>(null);
  const subtotal = calculateCartSubtotal(items);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (isOpen) {
      if (closeTimerRef.current) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
      setMounted(true);
      let raf2 = 0;
      const raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => setVisible(true));
      });
      return () => {
        window.cancelAnimationFrame(raf1);
        window.cancelAnimationFrame(raf2);
      };
    } else if (mounted) {
      setVisible(false);
      const delay = typeof window !== 'undefined' && window.innerWidth >= 640 ? 110 : 150;
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = window.setTimeout(() => {
        closeTimerRef.current = null;
        setMounted(false);
        setStep((curr) => (curr === 'success' ? 'bag' : curr));
      }, delay);
    }
  }, [isOpen, mounted]);

  useEffect(() => {
    if (!mounted) return;
    const htmlEl = document.documentElement;
    const bodyEl = document.body;
    const prevHtmlOverflow = htmlEl.style.overflow;
    const prevBodyOverflow = bodyEl.style.overflow;
    htmlEl.style.overflow = 'hidden';
    bodyEl.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      htmlEl.style.overflow = prevHtmlOverflow;
      bodyEl.style.overflow = prevBodyOverflow;
    };
  }, [mounted, onClose]);

  if (!mounted) return null;

  const handleFieldChange = <K extends keyof CheckoutFormData>(
    key: K,
    value: CheckoutFormData[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (key in errors) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const handleChangeForBlur = () => {
    if (form.paymentMethod === 'Dinheiro' && form.needsChange) {
      const nextErrors = validateCheckoutForm(form, subtotal);
      setErrors((prev) => ({ ...prev, changeFor: nextErrors.changeFor }));
    }
  };

  const handleSubmitOrder = (event: React.FormEvent) => {
    event.preventDefault();
    const validationErrors = validateCheckoutForm(form, subtotal);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const message = buildWhatsAppOrderMessage(items, form);
    const whatsappUrl = buildWhatsAppOrderUrl(message);

    setSentMessage(message);
    setSentUrl(whatsappUrl);
    setStep('success');
    onClearCart();

    // Open WhatsApp safely via programmatic link click (avoids window.open popup blocking in iframes)
    const link = document.createElement('a');
    link.href = whatsappUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyMessage = async () => {
    if (!sentMessage) return;
    try {
      await navigator.clipboard.writeText(sentMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback copy method
      const textarea = document.createElement('textarea');
      textarea.value = sentMessage;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  const handleNewOrder = () => {
    setForm(INITIAL_FORM);
    setErrors({});
    setSentMessage('');
    setSentUrl('');
    setStep('bag');
    onClose();
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-end sm:items-stretch sm:justify-end ${
        !visible ? 'pointer-events-none' : ''
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
    >
      {/* Separated backdrop (solid dark translucent, no heavy blur) */}
      <div
        onClick={onClose}
        className={`fixed inset-0 bg-slate-950/75 transition-opacity duration-[150ms] sm:duration-[110ms] ${
          visible ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Sibling Opaque Side Drawer (Desktop) / Bottom-Sheet (Mobile: 100% opaque slide) */}
      <div
        className={`relative z-10 w-full sm:w-[460px] max-h-[88dvh] sm:max-h-none sm:h-[100dvh] flex flex-col overflow-hidden rounded-t-3xl sm:rounded-none bg-[#FAF8F5] dark:bg-[#1C1917] border-t sm:border-t-0 sm:border-l border-[#E7E2DA] dark:border-white/[0.08] shadow-2xl sheet-transition modal-desktop-transition will-change-transform ${
          visible
            ? 'translate-y-0 sm:scale-100 opacity-100'
            : 'translate-y-full sm:translate-y-0 sm:scale-[0.98] opacity-100 sm:opacity-0 pointer-events-none'
        }`}
      >
        {/* Fixed Header */}
        <div
          className="shrink-0 flex items-center justify-between gap-3 px-5 py-4 border-b border-[#E7E2DA] dark:border-white/[0.08] bg-white dark:bg-[#1C1917]"
          style={{ paddingTop: 'max(1rem, env(safe-area-inset-top))' }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('bag')}
                aria-label="Voltar para a sacola"
                className="inline-flex items-center justify-center w-11 h-11 min-w-[44px] min-h-[44px] -ml-1.5 rounded-full hover:bg-[#FAF8F5] dark:hover:bg-[#24201D] text-[#1C1917] dark:text-[#FAF8F5] shrink-0 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-5 h-5" aria-hidden="true" />
              </button>
            )}
            <div className="min-w-0">
              <h2
                id="cart-drawer-title"
                className="font-display text-lg font-bold text-[#1C1917] dark:text-[#FAF8F5]"
              >
                {step === 'bag' && 'Sua Sacola'}
                {step === 'checkout' && 'Finalizar Pedido'}
                {step === 'success' && 'Pedido Pronto!'}
              </h2>
              {step !== 'success' && items.length > 0 && (
                <p className="text-xs text-[#57534E] dark:text-[#A8A29E] tabular-nums">
                  Subtotal: {formatBRL(subtotal)}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar sacola"
            className="inline-flex items-center justify-center w-11 h-11 min-w-[44px] min-h-[44px] rounded-full border border-[#E7E2DA] dark:border-white/[0.1] bg-[#FAF8F5] dark:bg-[#24201D] text-[#1C1917] dark:text-[#FAF8F5] shrink-0 cursor-pointer hover:border-[#B91C1C]/40 transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* STEP 1: BAG ITEMS */}
        {step === 'bag' && (
          <>
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-5">
              {items.length === 0 ? (
                <div className="py-12 text-center space-y-3">
                  <div className="mx-auto w-14 h-14 rounded-full bg-white dark:bg-[#24201D] border border-[#E7E2DA] dark:border-white/[0.08] flex items-center justify-center text-[#57534E] dark:text-[#A8A29E]">
                    <ShoppingBag className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <h3 className="text-base font-semibold text-[#1C1917] dark:text-[#FAF8F5]">
                    Sua sacola está vazia
                  </h3>
                  <p className="text-sm text-[#57534E] dark:text-[#A8A29E] max-w-xs mx-auto">
                    Escolha suas pizzas, calzones ou bebidas no cardápio para montar seu pedido.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-2 inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] text-white text-sm font-semibold cursor-pointer transition-colors"
                  >
                    Explorar Cardápio
                  </button>
                </div>
              ) : (
                <div className="space-y-3.5">
                  {items.map((item) => {
                    const lineTotal = item.unitPrice * item.quantity;
                    const displayTitle =
                      item.isHalfAndHalf && item.secondFlavorName
                        ? `Meio a Meio: ${item.name} + ${item.secondFlavorName}`
                        : item.name;

                    return (
                      <article
                        key={item.uid}
                        className="rounded-2xl border border-[#E7E2DA] dark:border-white/[0.08] bg-white dark:bg-[#24201D] p-4 space-y-3"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-bold text-[#1C1917] dark:text-[#FAF8F5] leading-snug">
                              <span aria-hidden="true" className="mr-1.5">
                                {item.emoji}
                              </span>
                              {displayTitle}
                              {item.size && (
                                <span className="ml-1.5 text-xs font-semibold text-[#D97706]">
                                  ({item.size})
                                </span>
                              )}
                            </p>

                            {item.crustId && item.crustId !== 'sem-borda' && item.crustName && (
                              <p className="mt-1 text-xs text-[#57534E] dark:text-[#A8A29E]">
                                {item.crustName} (+ {formatBRL(item.crustPrice ?? 6)})
                              </p>
                            )}
                          </div>

                          <span className="shrink-0 text-sm font-bold tabular-nums text-[#B91C1C] dark:text-red-400">
                            {formatBRL(lineTotal)}
                          </span>
                        </div>

                        {/* Optional inline observation input (great for juice/canned soda flavors) */}
                        <div>
                          <label htmlFor={`note-${item.uid}`} className="sr-only">
                            Observação para {displayTitle}
                          </label>
                          <input
                            id={`note-${item.uid}`}
                            type="text"
                            value={item.notes ?? ''}
                            onChange={(e) => onUpdateItemNotes(item.uid, e.target.value)}
                            placeholder="Adicionar observação (ex.: sabor do suco/refri, sem cebola...)"
                            className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#E7E2DA] dark:border-white/[0.08] bg-[#FAF8F5] dark:bg-[#1C1917] text-base sm:text-sm text-[#1C1917] dark:text-[#FAF8F5] placeholder:text-[#57534E]/70 dark:placeholder:text-[#A8A29E]/65 focus:outline-none focus:border-[#B91C1C]"
                          />
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-1">
                          <div className="inline-flex items-center rounded-xl border border-[#E7E2DA] dark:border-white/[0.1] bg-[#FAF8F5] dark:bg-[#1C1917]">
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(item.uid, -1)}
                              aria-label={`Diminuir quantidade de ${displayTitle}`}
                              className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] text-[#1C1917] dark:text-[#FAF8F5] cursor-pointer"
                            >
                              <Minus className="w-4 h-4" aria-hidden="true" />
                            </button>
                            <span className="min-w-[28px] text-center text-sm font-bold tabular-nums text-[#1C1917] dark:text-[#FAF8F5]">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(item.uid, 1)}
                              aria-label={`Aumentar quantidade de ${displayTitle}`}
                              className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] text-[#1C1917] dark:text-[#FAF8F5] cursor-pointer"
                            >
                              <Plus className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.uid)}
                            aria-label={`Remover ${displayTitle} da sacola`}
                            className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-xl text-xs font-semibold text-[#57534E] dark:text-[#A8A29E] hover:text-[#B91C1C] dark:hover:text-red-400 cursor-pointer transition-colors"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                            <span>Remover</span>
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>

            {items.length > 0 && (
              <div
                className="shrink-0 p-5 border-t border-[#E7E2DA] dark:border-white/[0.08] bg-white dark:bg-[#1C1917] space-y-3"
                style={{ paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom))' }}
              >
                <div className="flex items-center justify-between text-base font-bold text-[#1C1917] dark:text-[#FAF8F5]">
                  <span>Subtotal dos itens</span>
                  <span className="tabular-nums text-[#B91C1C] dark:text-red-400">
                    {formatBRL(subtotal)}
                  </span>
                </div>
                <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">
                  Taxa de entrega a confirmar pelo WhatsApp conforme o endereço.
                </p>
                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="flex items-center justify-center gap-2 w-full min-h-[50px] px-5 py-3.5 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] text-white text-base font-semibold text-center leading-snug box-border overflow-hidden transition-colors cursor-pointer"
                >
                  <span>Continuar para Finalização</span>
                </button>
              </div>
            )}
          </>
        )}

        {/* STEP 2: CHECKOUT FORM */}
        {step === 'checkout' && (
          <form onSubmit={handleSubmitOrder} noValidate className="flex-1 flex flex-col min-h-0">
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-5 space-y-5">
              {/* Order Type */}
              <div>
                <p className="text-xs font-semibold text-[#57534E] dark:text-[#A8A29E] mb-2">
                  Tipo de Pedido
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleFieldChange('orderType', 'delivery')}
                    aria-pressed={form.orderType === 'delivery'}
                    className={`min-h-[48px] px-3 py-2.5 rounded-xl border text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                      form.orderType === 'delivery'
                        ? 'border-[#B91C1C] bg-[#B91C1C] text-white'
                        : 'border-[#E7E2DA] dark:border-white/[0.1] bg-white dark:bg-[#24201D] text-[#1C1917] dark:text-[#FAF8F5]'
                    }`}
                  >
                    <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Delivery</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleFieldChange('orderType', 'retirada')}
                    aria-pressed={form.orderType === 'retirada'}
                    className={`min-h-[48px] px-3 py-2.5 rounded-xl border text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                      form.orderType === 'retirada'
                        ? 'border-[#B91C1C] bg-[#B91C1C] text-white'
                        : 'border-[#E7E2DA] dark:border-white/[0.1] bg-white dark:bg-[#24201D] text-[#1C1917] dark:text-[#FAF8F5]'
                    }`}
                  >
                    <Store className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Retirada no Local</span>
                  </button>
                </div>
              </div>

              {/* Customer Name */}
              <div>
                <label
                  htmlFor="checkout-name"
                  className="block text-xs font-semibold text-[#57534E] dark:text-[#A8A29E] mb-1.5"
                >
                  Seu Nome *
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  autoComplete="name"
                  value={form.customerName}
                  onChange={(e) => handleFieldChange('customerName', e.target.value)}
                  placeholder="Como devemos chamar você?"
                  className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-[#E7E2DA] dark:border-white/[0.12] bg-white dark:bg-[#24201D] text-base sm:text-sm text-[#1C1917] dark:text-[#FAF8F5] focus:outline-none focus:border-[#B91C1C] focus:ring-2 focus:ring-[#B91C1C]/20"
                />
                {errors.customerName && (
                  <p role="alert" className="mt-1 text-xs font-semibold text-[#B91C1C] dark:text-red-400">
                    {errors.customerName}
                  </p>
                )}
              </div>

              {/* Delivery Address Fields */}
              {form.orderType === 'delivery' ? (
                <div className="space-y-3.5 rounded-2xl border border-[#E7E2DA] dark:border-white/[0.08] bg-white dark:bg-[#24201D] p-4">
                  <p className="text-xs font-semibold text-[#1C1917] dark:text-[#FAF8F5]">
                    Endereço de Entrega
                  </p>

                  <div>
                    <label
                      htmlFor="checkout-street"
                      className="block text-xs font-semibold text-[#57534E] dark:text-[#A8A29E] mb-1"
                    >
                      Rua *
                    </label>
                    <input
                      id="checkout-street"
                      type="text"
                      value={form.street}
                      onChange={(e) => handleFieldChange('street', e.target.value)}
                      placeholder="Nome da rua ou avenida"
                      className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-[#E7E2DA] dark:border-white/[0.12] bg-[#FAF8F5] dark:bg-[#24201D] text-base sm:text-sm text-[#1C1917] dark:text-[#FAF8F5] focus:outline-none focus:border-[#B91C1C]"
                    />
                    {errors.street && (
                      <p role="alert" className="mt-1 text-xs font-semibold text-[#B91C1C] dark:text-red-400">
                        {errors.street}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-5 gap-3">
                    <div className="col-span-2">
                      <label
                        htmlFor="checkout-number"
                        className="block text-xs font-semibold text-[#57534E] dark:text-[#A8A29E] mb-1"
                      >
                        Número *
                      </label>
                      <input
                        id="checkout-number"
                        type="text"
                        inputMode="numeric"
                        value={form.number}
                        onChange={(e) => handleFieldChange('number', e.target.value)}
                        placeholder="Ex.: 1007"
                        className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-[#E7E2DA] dark:border-white/[0.12] bg-[#FAF8F5] dark:bg-[#24201D] text-base sm:text-sm text-[#1C1917] dark:text-[#FAF8F5] focus:outline-none focus:border-[#B91C1C]"
                      />
                      {errors.number && (
                        <p role="alert" className="mt-1 text-xs font-semibold text-[#B91C1C] dark:text-red-400">
                          {errors.number}
                        </p>
                      )}
                    </div>

                    <div className="col-span-3">
                      <label
                        htmlFor="checkout-neighborhood"
                        className="block text-xs font-semibold text-[#57534E] dark:text-[#A8A29E] mb-1"
                      >
                        Bairro *
                      </label>
                      <input
                        id="checkout-neighborhood"
                        type="text"
                        value={form.neighborhood}
                        onChange={(e) => handleFieldChange('neighborhood', e.target.value)}
                        placeholder="Ex.: Guararapes"
                        className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-[#E7E2DA] dark:border-white/[0.12] bg-[#FAF8F5] dark:bg-[#24201D] text-base sm:text-sm text-[#1C1917] dark:text-[#FAF8F5] focus:outline-none focus:border-[#B91C1C]"
                      />
                      {errors.neighborhood && (
                        <p role="alert" className="mt-1 text-xs font-semibold text-[#B91C1C] dark:text-red-400">
                          {errors.neighborhood}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-reference"
                      className="block text-xs font-semibold text-[#57534E] dark:text-[#A8A29E] mb-1"
                    >
                      Ponto de Referência / Complemento
                    </label>
                    <input
                      id="checkout-reference"
                      type="text"
                      value={form.reference}
                      onChange={(e) => handleFieldChange('reference', e.target.value)}
                      placeholder="Ex.: Casa A, próximo à praça..."
                      className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-[#E7E2DA] dark:border-white/[0.12] bg-[#FAF8F5] dark:bg-[#24201D] text-base sm:text-sm text-[#1C1917] dark:text-[#FAF8F5] focus:outline-none focus:border-[#B91C1C]"
                    />
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-[#E7E2DA] dark:border-white/[0.08] bg-white dark:bg-[#24201D] p-4 text-xs sm:text-sm text-[#57534E] dark:text-[#A8A29E]">
                  <p className="font-semibold text-[#1C1917] dark:text-[#FAF8F5] mb-1">
                    Endereço para Retirada
                  </p>
                  <p>{BRAND.address.full}</p>
                </div>
              )}

              {/* Payment Method Cards */}
              <div>
                <p className="text-xs font-semibold text-[#57534E] dark:text-[#A8A29E] mb-2">
                  Forma de Pagamento
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  {PAYMENT_OPTIONS.map((method) => {
                    const selected = form.paymentMethod === method;
                    return (
                      <button
                        key={method}
                        type="button"
                        onClick={() => {
                          handleFieldChange('paymentMethod', method);
                          if (method !== 'Dinheiro') {
                            handleFieldChange('needsChange', false);
                            handleFieldChange('changeFor', '');
                            setErrors((prev) => ({ ...prev, changeFor: undefined }));
                          }
                        }}
                        aria-pressed={selected}
                        className={`min-h-[46px] px-3 py-2.5 rounded-xl border text-sm font-semibold text-center leading-snug transition-colors cursor-pointer ${
                          selected
                            ? 'border-[#B91C1C] bg-[#B91C1C]/10 text-[#B91C1C] dark:text-red-400'
                            : 'border-[#E7E2DA] dark:border-white/[0.1] bg-white dark:bg-[#24201D] text-[#1C1917] dark:text-[#FAF8F5]'
                        }`}
                      >
                        {method}
                      </button>
                    );
                  })}
                </div>

                {form.paymentMethod === 'Pix' && (
                  <p className="mt-2.5 rounded-xl border border-[#15803D]/25 bg-[#15803D]/[0.08] px-3.5 py-2.5 text-xs text-[#15803D] dark:text-emerald-300">
                    A chave Pix oficial será confirmada no nosso atendimento pelo WhatsApp ao recebermos seu pedido.
                  </p>
                )}

                {form.paymentMethod === 'Dinheiro' && (
                  <div className="mt-3 rounded-xl border border-[#E7E2DA] dark:border-white/[0.08] bg-white dark:bg-[#24201D] p-3.5 space-y-3">
                    <p className="text-xs font-semibold text-[#1C1917] dark:text-[#FAF8F5]">
                      Precisa de troco?
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          handleFieldChange('needsChange', false);
                          handleFieldChange('changeFor', '');
                          setErrors((prev) => ({ ...prev, changeFor: undefined }));
                        }}
                        aria-pressed={!form.needsChange}
                        className={`min-h-[44px] rounded-xl border text-xs font-semibold cursor-pointer ${
                          !form.needsChange
                            ? 'border-[#B91C1C] bg-[#B91C1C] text-white'
                            : 'border-[#E7E2DA] dark:border-white/[0.1] text-[#1C1917] dark:text-[#FAF8F5]'
                        }`}
                      >
                        Não precisa
                      </button>
                      <button
                        type="button"
                        onClick={() => handleFieldChange('needsChange', true)}
                        aria-pressed={form.needsChange}
                        className={`min-h-[44px] rounded-xl border text-xs font-semibold cursor-pointer ${
                          form.needsChange
                            ? 'border-[#B91C1C] bg-[#B91C1C] text-white'
                            : 'border-[#E7E2DA] dark:border-white/[0.1] text-[#1C1917] dark:text-[#FAF8F5]'
                        }`}
                      >
                        Sim, preciso de troco
                      </button>
                    </div>

                    {form.needsChange && (
                      <div>
                        <label
                          htmlFor="checkout-change-for"
                          className="block text-xs font-semibold text-[#57534E] dark:text-[#A8A29E] mb-1"
                        >
                          Troco para quanto? (R$)
                        </label>
                        <input
                          id="checkout-change-for"
                          type="text"
                          inputMode="numeric"
                          value={form.changeFor}
                          onChange={(e) => handleFieldChange('changeFor', e.target.value)}
                          onBlur={handleChangeForBlur}
                          placeholder="Ex.: 100"
                          className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-[#E7E2DA] dark:border-white/[0.12] bg-[#FAF8F5] dark:bg-[#1C1917] text-base sm:text-sm tabular-nums text-[#1C1917] dark:text-[#FAF8F5] focus:outline-none focus:border-[#B91C1C]"
                        />
                        {errors.changeFor && (
                          <p role="alert" className="mt-1 text-xs font-semibold text-[#B91C1C] dark:text-red-400">
                            {errors.changeFor}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* General Notes */}
              <div>
                <label
                  htmlFor="checkout-general-notes"
                  className="block text-xs font-semibold text-[#57534E] dark:text-[#A8A29E] mb-1.5"
                >
                  Observações gerais do pedido (opcional)
                </label>
                <textarea
                  id="checkout-general-notes"
                  rows={2}
                  value={form.generalNotes}
                  onChange={(e) => handleFieldChange('generalNotes', e.target.value)}
                  placeholder="Ex.: interfone com defeito, ligar ao chegar..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E2DA] dark:border-white/[0.12] bg-white dark:bg-[#24201D] text-base sm:text-sm text-[#1C1917] dark:text-[#FAF8F5] focus:outline-none focus:border-[#B91C1C] resize-none"
                />
              </div>
            </div>

            {/* Submit Footer */}
            <div
              className="shrink-0 p-5 border-t border-[#E7E2DA] dark:border-white/[0.08] bg-white dark:bg-[#1C1917] space-y-2.5"
              style={{ paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom))' }}
            >
              <div className="flex items-center justify-between text-sm font-bold text-[#1C1917] dark:text-[#FAF8F5]">
                <span>Subtotal dos itens</span>
                <span className="tabular-nums text-[#B91C1C] dark:text-red-400">
                  {formatBRL(subtotal)}
                </span>
              </div>
              <button
                type="submit"
                className="flex items-center justify-center gap-2.5 w-full min-h-[50px] px-5 py-3.5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-base font-semibold text-center leading-snug box-border overflow-hidden transition-colors cursor-pointer"
              >
                <WhatsAppIcon className="w-5 h-5 shrink-0" />
                <span>Enviar Pedido no WhatsApp</span>
              </button>
            </div>
          </form>
        )}

        {/* STEP 3: SUCCESS CONFIRMATION */}
        {step === 'success' && (
          <div
            className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-5 space-y-5"
            style={{ paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom))' }}
          >
            <div className="rounded-2xl border border-[#15803D]/25 bg-[#15803D]/[0.08] p-4 flex items-start gap-3">
              <div className="w-9 h-9 rounded-full bg-[#15803D] text-white flex items-center justify-center shrink-0">
                <Check className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-bold text-[#1C1917] dark:text-[#FAF8F5]">
                  Pedido formatado com sucesso!
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-[#57534E] dark:text-[#A8A29E]">
                  Caso o WhatsApp não tenha aberto automaticamente, use o botão abaixo ou copie a mensagem pronta.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-[#E7E2DA] dark:border-white/[0.08] bg-white dark:bg-[#24201D] p-4">
              <p className="text-xs font-semibold text-[#57534E] dark:text-[#A8A29E] mb-2">
                Resumo enviado ao WhatsApp
              </p>
              <pre className="whitespace-pre-wrap font-sans text-xs sm:text-sm leading-relaxed text-[#1C1917] dark:text-[#FAF8F5] max-h-60 overflow-y-auto">
                {sentMessage}
              </pre>
            </div>

            <div className="space-y-2.5">
              <a
                href={sentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2.5 w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-sm sm:text-base font-semibold text-center leading-snug box-border overflow-hidden transition-colors"
              >
                <WhatsAppIcon className="w-5 h-5 shrink-0" />
                <span>Abrir WhatsApp Agora</span>
              </a>

              <button
                type="button"
                onClick={handleCopyMessage}
                className="flex items-center justify-center gap-2 w-full min-h-[46px] px-5 py-3 rounded-xl border border-[#E7E2DA] dark:border-white/[0.1] bg-white dark:bg-[#24201D] text-sm font-semibold text-[#1C1917] dark:text-[#FAF8F5] cursor-pointer hover:border-[#B91C1C]/40"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
                    <span>Mensagem Copiada!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" aria-hidden="true" />
                    <span>Copiar Mensagem do Pedido</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleNewOrder}
                className="flex items-center justify-center w-full min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-semibold text-[#57534E] dark:text-[#A8A29E] hover:text-[#1C1917] dark:hover:text-[#FAF8F5] cursor-pointer"
              >
                Iniciar Novo Pedido
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
});
