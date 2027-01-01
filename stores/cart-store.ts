import {
  addCartItem,
  getCart,
  removeCartItem,
  syncCartWithUser,
  updateCartItem,
} from "@/actions/cart-actions";
import { isPrize } from "@/lib/pricing";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartItem = {
  id: string; // CartLineItem id
  title: string;
  price: number;
  quantity: number;
  image: string;
  sanityProductId: string; // Reference to the product in Sanity
};

type ServerCart = { id: string; items: CartItem[] };

type CartStore = {
  items: CartItem[];
  isLoaded: boolean;
  isOpen: boolean;
  cartId: string | null;
  setCart: (cart: ServerCart | null) => void;
  addItem: (sanityProductId: string, quantity?: number) => Promise<void>;
  removeItem: (id: string) => Promise<void>;
  updateQuantity: (id: string, quantity: number) => Promise<void>;
  clearCart: () => void;
  open: () => void;
  close: () => void;
  syncWithUser: () => Promise<void>;
};

// Select values (not getter functions) so hydration uses the same state as the server
export const selectTotalItems = (state: CartStore) =>
  state.items.reduce((total, item) => total + item.quantity, 0);

const hydrate = async () => {
  if (!useCartStore.persist.hasHydrated()) await useCartStore.persist.rehydrate();
};

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => {
      let revision = 0;

      return {
        items: [],
        isOpen: false,
        isLoaded: false,
        cartId: null,

        // The server response is the single source of truth for cart contents
        setCart: (cart) => {
          revision += 1;
          set({ cartId: cart?.id ?? null, items: cart?.items ?? [], isLoaded: true });
        },

        addItem: async (sanityProductId, quantity = 1) => {
          await hydrate();
          get().setCart(await addCartItem(get().cartId, sanityProductId, quantity));
        },

        removeItem: async (id) => {
          const { cartId } = get();
          if (cartId) get().setCart(await removeCartItem(cartId, id));
        },

        updateQuantity: async (id, quantity) => {
          const { cartId, items } = get();
          const item = items.find((i) => i.id === id);
          if (!cartId || !item || isPrize(item)) return;
          get().setCart(await updateCartItem(cartId, item.sanityProductId, { quantity }));
        },

        syncWithUser: async () => {
          await hydrate();
          const { cartId } = get();
          const syncRevision = revision;
          const cart = (await syncCartWithUser(cartId)) ?? (await getCart(cartId));

          // A mutation may have completed while these initial contents loaded.
          if (revision === syncRevision) get().setCart(cart);
        },

        clearCart: () => {
          revision += 1;
          set({ items: [] });
        },
        open: () => set({ isOpen: true }),
        close: () => set({ isOpen: false }),
      };
    },
    {
      name: "cart-storage",
      partialize: (state) => ({ items: state.items, cartId: state.cartId }),
      skipHydration: true,
    },
  ),
);
