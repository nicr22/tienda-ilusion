import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
  id: string;
  nombre: string;
  precio: number;
  imagen_url: string | null;
  cantidad: number;
  stock: number;
}

interface CartState {
  items: CartItem[];
  addItem: (item: Omit<CartItem, 'cantidad'>) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, cantidad: number) => void;
  clearCart: () => void;
  getTotal: () => number;
  getItemCount: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      
      addItem: (item) => {
        set((state) => {
          const existingItem = state.items.find((i) => i.id === item.id);
          if (existingItem) {
            const newQuantity = Math.min(existingItem.cantidad + 1, item.stock);
            return {
              items: state.items.map((i) =>
                i.id === item.id ? { ...i, cantidad: newQuantity } : i
              ),
            };
          }
          return {
            items: [...state.items, { ...item, cantidad: 1 }],
          };
        });
      },
      
      removeItem: (id) => {
        set((state) => ({
          items: state.items.filter((i) => i.id !== id),
        }));
      },
      
      updateQuantity: (id, cantidad) => {
        set((state) => ({
          items: state.items.map((i) =>
            i.id === id ? { ...i, cantidad: Math.max(1, Math.min(cantidad, i.stock)) } : i
          ),
        }));
      },
      
      clearCart: () => set({ items: [] }),
      
      getTotal: () => {
        const state = get();
        return state.items.reduce((acc, item) => acc + item.precio * item.cantidad, 0);
      },
      
      getItemCount: () => {
        const state = get();
        return state.items.reduce((acc, item) => acc + item.cantidad, 0);
      },
    }),
    {
      name: 'cart-storage',
    }
  )
);
