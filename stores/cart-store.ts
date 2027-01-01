import { create } from "zustand";
import { addItem, loadCart, setQuantity } from "@/actions/cart-actions";
import { calculateTotals } from "@/lib/pricing";
import type { CartLine, CartView, SessionUser } from "@/lib/types";

const EMPTY: CartView = { items: [], subtotalCents: 0, shippingCents: 0, totalCents: 0, count: 0 };

type CartStore = {
  cart: CartView;
  user: SessionUser | null;
  isLoaded: boolean;
  isOpen: boolean;
  error: string | null;
  open: () => void;
  close: () => void;
  setCart: (cart: CartView) => void;
  load: () => Promise<void>;
  addItem: (productId: string) => Promise<void>;
  updateQuantity: (line: CartLine, quantity: number) => Promise<void>;
};

// The server owns the cart. Nothing about it is persisted in the browser.
export const useCartStore = create<CartStore>()((set, get) => ({
  cart: EMPTY,
  user: null,
  isLoaded: false,
  isOpen: false,
  error: null,
  open: () => set({ isOpen: true }),
  close: () => set({ isOpen: false }),
  setCart: (cart) => set({ cart, error: null }),

  load: async () => {
    try {
      const { cart, user } = await loadCart();
      set({ cart, user, isLoaded: true, error: null });
    } catch (error) {
      console.error(error);
      set({ isLoaded: true, error: "Could not load your cart." });
    }
  },

  addItem: async (productId) => {
    try {
      get().setCart(await addItem(productId));
    } catch (error) {
      console.error(error);
      set({ error: "Could not add this item. Please try again." });
    }
  },

  updateQuantity: async (line, quantity) => {
    const previous = get().cart;
    const items = previous.items
      .map((i) => (i.productId === line.productId && i.isPrize === line.isPrize ? { ...i, quantity } : i))
      .filter((i) => i.quantity > 0);
    set({ cart: { items, ...calculateTotals(items.filter((i) => i.available)) } }); // optimistic

    try {
      get().setCart(await setQuantity(line.productId, line.isPrize, quantity));
    } catch (error) {
      console.error(error);
      set({ cart: previous, error: "Could not update your cart." });
    }
  },
}));
