import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { cartService, type CartItem } from '../services/cartService';

interface CartContextType {
  cart: CartItem[];
  cartCount: number;
  cartTotal: number;
  addToCart: (item: Omit<CartItem, 'quantity'>, quantity?: number) => void;
  updateQuantity: (menuItemId: number, quantity: number) => void;
  removeFromCart: (menuItemId: number) => void;
  clearCart: () => void;
  refreshCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>(() => cartService.getCart());

  // Refresh cart from localStorage
  const refreshCart = () => {
    setCart(cartService.getCart());
  };

  // Listen for storage changes (from other tabs/windows)
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'coffee_cart') {
        refreshCart();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Also listen for custom events (same-tab updates)
  useEffect(() => {
    const handleCartUpdate = () => {
      refreshCart();
    };

    window.addEventListener('cartUpdated', handleCartUpdate);
    return () => window.removeEventListener('cartUpdated', handleCartUpdate);
  }, []);

  const addToCart = (item: Omit<CartItem, 'quantity'>, quantity: number = 1) => {
    cartService.addToCart(item, quantity);
    refreshCart();
    window.dispatchEvent(new Event('cartUpdated'));
  };

  const updateQuantity = (menuItemId: number, quantity: number) => {
    cartService.updateQuantity(menuItemId, quantity);
    refreshCart();
    window.dispatchEvent(new Event('cartUpdated'));
  };

  const removeFromCart = (menuItemId: number) => {
    cartService.removeFromCart(menuItemId);
    refreshCart();
    window.dispatchEvent(new Event('cartUpdated'));
  };

  const clearCart = () => {
    cartService.clearCart();
    refreshCart();
    window.dispatchEvent(new Event('cartUpdated'));
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        cartCount,
        cartTotal,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        refreshCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}

