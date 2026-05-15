// Cart state — powered by Zustand
// Handles add, remove, quantity updates, and totals

import { create } from "zustand";

const useCartStore = create((set, get) => ({
  items: [],

  // Add an item or bump quantity if it already exists (same item + size)
  addItem: (item) => {
    set((state) => {
      const existing = state.items.find(
        (i) => i.menuItemId === item.menuItemId && i.size === item.size
      );
      if (existing) {
        return {
          items: state.items.map((i) =>
            i.menuItemId === item.menuItemId && i.size === item.size
              ? { ...i, quantity: i.quantity + (item.quantity || 1) }
              : i
          ),
        };
      }
      const cartId = Date.now().toString() + Math.random().toString(36).substr(2, 5);
      return { items: [...state.items, { ...item, cartId }] };
    });
  },

  removeItem: (menuItemId) => {
    set((state) => ({ items: state.items.filter((i) => i.menuItemId !== menuItemId) }));
  },

  removeByCartId: (cartId) => {
    set((state) => ({ items: state.items.filter((i) => i.cartId !== cartId) }));
  },

  // Set quantity directly; removes item if quantity hits 0
  updateQuantity: (cartId, quantity) => {
    if (quantity <= 0) {
      set((state) => ({ items: state.items.filter((i) => i.cartId !== cartId) }));
    } else {
      set((state) => ({
        items: state.items.map((i) => (i.cartId === cartId ? { ...i, quantity } : i)),
      }));
    }
  },

  clearCart: () => set({ items: [] }),

  getTotal: () => get().items.reduce((sum, item) => sum + item.price * item.quantity, 0),
  getItemCount: () => get().items.reduce((sum, item) => sum + item.quantity, 0),
}));

export default useCartStore;
