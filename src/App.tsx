import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CartDrawer } from './components/CartDrawer';
import { CategoryRail } from './components/CategoryRail';
import { FaqSection } from './components/FaqSection';
import { FeaturedSection } from './components/FeaturedSection';
import { FloatingWidgets } from './components/FloatingWidgets';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { IOSInstallModal } from './components/IOSInstallModal';
import { LocationFooter } from './components/LocationFooter';
import { MenuSection } from './components/MenuSection';
import { PizzaModal } from './components/PizzaModal';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { SearchOverlay } from './components/SearchOverlay';
import { SplashScreen } from './components/SplashScreen';
import { MENU_ITEMS, type MenuItem } from './data/menu';
import { usePWAInstall } from './hooks/usePWAInstall';
import { useStoreStatus } from './hooks/useStoreStatus';
import { useTheme } from './hooks/useTheme';
import { calculateCartCount, calculateCartSubtotal, type CartItem } from './utils/order';

const CART_STORAGE_KEY = 'sabor-familia-cart-v1';

function loadSavedCart(): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
  } catch {
    // Ignore storage read errors
  }
  return [];
}

export default function App() {
  const { isDark, toggleTheme } = useTheme();
  const storeStatus = useStoreStatus();
  const { canNativeInstall, isInstalled, promptInstall } = usePWAInstall();

  const [cart, setCart] = useState<CartItem[]>(loadSavedCart);
  const [cartOpen, setCartOpen] = useState(false);

  const [pizzaModalState, setPizzaModalState] = useState<{
    pizza: MenuItem | null;
    halfAndHalf: boolean;
  }>({ pizza: null, halfAndHalf: false });

  const [searchOpen, setSearchOpen] = useState(false);
  const [showIOSModal, setShowIOSModal] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage write errors
    }
  }, [cart]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2400);
  }, []);

  const cartCount = useMemo(() => calculateCartCount(cart), [cart]);
  const cartSubtotal = useMemo(() => calculateCartSubtotal(cart), [cart]);

  const handleOpenPizzaModal = useCallback((pizza: MenuItem) => {
    setPizzaModalState({ pizza, halfAndHalf: false });
  }, []);

  const handleStartHalfAndHalf = useCallback(() => {
    const defaultPizza =
      MENU_ITEMS.find((item) => item.id === 'pizza-esp-sabor-da-familia') ?? MENU_ITEMS[0];
    setPizzaModalState({ pizza: defaultPizza, halfAndHalf: true });
  }, []);

  const handleClosePizzaModal = useCallback(() => {
    setPizzaModalState({ pizza: null, halfAndHalf: false });
  }, []);

  const handleOpenSearch = useCallback(() => {
    setSearchOpen(true);
  }, []);

  const handleCloseSearch = useCallback(() => {
    setSearchOpen(false);
  }, []);

  const handleAddConfiguredItem = useCallback(
    (newItem: CartItem) => {
      setCart((prev) => [...prev, newItem]);
      const label =
        newItem.isHalfAndHalf && newItem.secondFlavorName
          ? `Pizza Meio a Meio (${newItem.name} + ${newItem.secondFlavorName}) adicionada`
          : `${newItem.name} adicionada à sacola`;
      showToast(label);
    },
    [showToast]
  );

  const handleQuickAdd = useCallback(
    (item: MenuItem) => {
      setCart((prev) => {
        const existingIndex = prev.findIndex(
          (entry) => entry.menuItemId === item.id && !entry.notes
        );
        if (existingIndex >= 0) {
          const updated = [...prev];
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: updated[existingIndex].quantity + 1,
          };
          return updated;
        }
        return [
          ...prev,
          {
            uid: `${item.id}-${Date.now()}`,
            menuItemId: item.id,
            category: item.category,
            name: item.name,
            unitPrice: item.price,
            quantity: 1,
            emoji: item.emoji,
          },
        ];
      });
      showToast(`${item.name} adicionado à sacola`);
    },
    [showToast]
  );

  const handleUpdateQuantity = useCallback((uid: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.uid === uid ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const handleRemoveItem = useCallback((uid: string) => {
    setCart((prev) => prev.filter((item) => item.uid !== uid));
  }, []);

  const handleUpdateItemNotes = useCallback((uid: string, notes: string) => {
    setCart((prev) =>
      prev.map((item) => (item.uid === uid ? { ...item, notes } : item))
    );
  }, []);

  const handleClearCart = useCallback(() => {
    setCart([]);
  }, []);

  const handleOpenCart = useCallback(() => {
    setCartOpen(true);
  }, []);

  const handleCloseCart = useCallback(() => {
    setCartOpen(false);
  }, []);

  const handleCloseIOSModal = useCallback(() => {
    setShowIOSModal(false);
  }, []);

  const handleInstallClick = useCallback(async () => {
    if (canNativeInstall) {
      await promptInstall();
    } else {
      setShowIOSModal(true);
    }
  }, [canNativeInstall, promptInstall]);

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#FAF8F5] dark:bg-[#12100E] text-[#1C1917] dark:text-[#FAF8F5]">
      <SplashScreen />
      <ScrollProgressBar />

      <Header
        storeStatus={storeStatus}
        isDark={isDark}
        onToggleTheme={toggleTheme}
        cartCount={cartCount}
        onOpenCart={handleOpenCart}
        showInstallAction={!isInstalled}
        onInstallClick={handleInstallClick}
      />

      <main className="flex-1 min-w-0">
        <HeroSection storeStatus={storeStatus} />

        <FeaturedSection onSelectPizza={handleOpenPizzaModal} />

        <MenuSection
          onSelectPizza={handleOpenPizzaModal}
          onStartHalfAndHalf={handleStartHalfAndHalf}
          onQuickAdd={handleQuickAdd}
          onOpenSearch={handleOpenSearch}
        />

        <FaqSection />
      </main>

      <LocationFooter
        storeStatus={storeStatus}
        showInstallAction={!isInstalled}
        onInstallClick={handleInstallClick}
      />

      <CategoryRail />

      <FloatingWidgets
        cartCount={cartCount}
        cartSubtotal={cartSubtotal}
        onOpenCart={handleOpenCart}
        toastMessage={toastMessage}
        storeStatus={storeStatus}
      />

      <PizzaModal
        initialPizza={pizzaModalState.pizza}
        initialHalfAndHalf={pizzaModalState.halfAndHalf}
        onClose={handleClosePizzaModal}
        onAddToCart={handleAddConfiguredItem}
      />

      <CartDrawer
        isOpen={cartOpen}
        items={cart}
        onClose={handleCloseCart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onUpdateItemNotes={handleUpdateItemNotes}
        onClearCart={handleClearCart}
      />

      <SearchOverlay
        isOpen={searchOpen}
        onClose={handleCloseSearch}
        onSelectPizza={handleOpenPizzaModal}
        onQuickAdd={handleQuickAdd}
      />

      <IOSInstallModal
        isOpen={showIOSModal}
        onClose={handleCloseIOSModal}
      />
    </div>
  );
}
