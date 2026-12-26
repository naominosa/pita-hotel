import { create } from "zustand";
import { persist } from "zustand/middleware";
export type CartItem = { id: string; name: string; price: number; qty: number; image?: string };

type CartState = {
  items: CartItem[];
  open: boolean;
  add: (i: Omit<CartItem, "qty">) => void;
  remove: (id: string) => void;
  clear: () => void;
  setOpen: (o: boolean) => void;
};

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      open: false,
      add: (i) =>
        set((s) => {
          const found = s.items.find((x) => x.id === i.id);
          return {
            items: found
              ? s.items.map((x) => (x.id === i.id ? { ...x, qty: x.qty + 1 } : x))
              : [...s.items, { ...i, qty: 1 }],
          };
        }),
      remove: (id) =>
        set((s) => ({
          items: s.items.flatMap((x) =>
            x.id !== id ? [x] : x.qty > 1 ? [{ ...x, qty: x.qty - 1 }] : []
          ),
        })),
      clear: () => set({ items: [] }),
      setOpen: (open) => set({ open }),
    }),
    { name: "pita-cart", partialize: (s) => ({ items: s.items }) }
  )
);