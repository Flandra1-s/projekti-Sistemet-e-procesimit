export interface CartItem {
  menuItemId: number;
  name: string;
  price: number;
  quantity: number;
}

const CART_KEY = 'coffee_cart';

export const cartService = {
  getCart(): CartItem[] {
    const cartStr = localStorage.getItem(CART_KEY);
    if (!cartStr) return [];
    try {
      return JSON.parse(cartStr);
    } catch {
      return [];
    }
  },

  addToCart(item: Omit<CartItem, 'quantity'>, quantity: number = 1): void {
    const cart = this.getCart();
    const existingIndex = cart.findIndex((i) => i.menuItemId === item.menuItemId);

    if (existingIndex > -1) {
      cart[existingIndex].quantity += quantity;
    } else {
      cart.push({ ...item, quantity });
    }

    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  },

  updateQuantity(menuItemId: number, quantity: number): void {
    const cart = this.getCart();
    const item = cart.find((i) => i.menuItemId === menuItemId);
    if (item) {
      if (quantity <= 0) {
        this.removeFromCart(menuItemId);
      } else {
        item.quantity = quantity;
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
      }
    }
  },

  removeFromCart(menuItemId: number): void {
    const cart = this.getCart().filter((i) => i.menuItemId !== menuItemId);
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  },

  clearCart(): void {
    localStorage.removeItem(CART_KEY);
  },

  getCartItemCount(): number {
    return this.getCart().reduce((sum, item) => sum + item.quantity, 0);
  },

  getCartTotal(): number {
    return this.getCart().reduce((sum, item) => sum + item.price * item.quantity, 0);
  },
};

