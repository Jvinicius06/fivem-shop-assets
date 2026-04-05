import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { LicenseType, SupportedCurrency } from '@loja-fivem/shared';

export interface CartItem {
  scriptId: string;
  scriptName: string;
  price: number;
  currency: SupportedCurrency;
  licenseType: LicenseType;
  thumbnail: string;
}

interface CartState {
  items: CartItem[];
  couponCode: string | null;
  couponDiscount: number;

  addItem: (item: CartItem) => void;
  removeItem: (scriptId: string) => void;
  clearCart: () => void;
  setCoupon: (code: string | null, discount: number) => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      couponCode: null,
      couponDiscount: 0,

      addItem: (item) => {
        const { items } = get();
        if (items.some((i) => i.scriptId === item.scriptId)) return;
        set({ items: [...items, item] });
      },

      removeItem: (scriptId) =>
        set((state) => ({
          items: state.items.filter((i) => i.scriptId !== scriptId),
        })),

      clearCart: () => set({ items: [], couponCode: null, couponDiscount: 0 }),

      setCoupon: (code, discount) => set({ couponCode: code, couponDiscount: discount }),
    }),
    {
      name: 'loja-fivem-cart',
    },
  ),
);
