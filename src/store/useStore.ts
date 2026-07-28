import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { Product, Category, CartItem, UserProfile, Order, Prescription } from '../types';
import { INITIAL_CATEGORIES, INITIAL_PRODUCTS } from '../data/mockData';

interface AppState {
  // Navigation & UI View State
  activeTab: 'home' | 'catalog' | 'ai-consult' | 'prescriptions' | 'cart' | 'profile';
  setActiveTab: (tab: 'home' | 'catalog' | 'ai-consult' | 'prescriptions' | 'cart' | 'profile') => void;
  
  // Telegram User & Profile State (No hardcoded demo users)
  userProfile: UserProfile | null;
  setUserProfile: (profile: UserProfile | null) => void;
  
  // Products & Categories
  categories: Category[];
  products: Product[];
  selectedCategory: string | null;
  setSelectedCategory: (categoryId: string | null) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  prescriptionOnlyFilter: boolean;
  setPrescriptionOnlyFilter: (val: boolean) => void;
  selectedProductDetail: Product | null;
  setSelectedProductDetail: (product: Product | null) => void;

  // Shopping Cart State
  cart: CartItem[];
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  getCartTotalUZS: () => number;
  getCartTotalUSD: () => number;
  getCartItemCount: () => number;

  // Real Orders History (for currently logged in Telegram user)
  orders: Order[];
  setOrders: (orders: Order[]) => void;
  addOrder: (order: Order) => void;

  // Prescriptions
  prescriptions: Prescription[];
  addPrescription: (rx: Prescription) => void;

  // App UI Modals & Drawers
  isAIConsultOpen: boolean;
  setAIConsultOpen: (open: boolean) => void;
  isRxScannerOpen: boolean;
  setRxScannerOpen: (open: boolean) => void;
  isCheckoutOpen: boolean;
  setCheckoutOpen: (open: boolean) => void;
  activeOrderSuccess: Order | null;
  setActiveOrderSuccess: (order: Order | null) => void;
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      activeTab: 'home',
      setActiveTab: (tab) => set({ activeTab: tab }),

      // STRICT RULE: userProfile is null by default. Populated ONLY from Telegram / Supabase.
      userProfile: null,
      setUserProfile: (profile) => set({ userProfile: profile }),

      categories: INITIAL_CATEGORIES,
      products: INITIAL_PRODUCTS,
      selectedCategory: null,
      setSelectedCategory: (categoryId) => set({ selectedCategory: categoryId }),
      searchQuery: '',
      setSearchQuery: (query) => set({ searchQuery: query }),
      prescriptionOnlyFilter: false,
      setPrescriptionOnlyFilter: (val) => set({ prescriptionOnlyFilter: val }),
      selectedProductDetail: null,
      setSelectedProductDetail: (product) => set({ selectedProductDetail: product }),

      // Cart State (Persisted)
      cart: [],
      addToCart: (product, quantity = 1) => {
        const { cart } = get();
        const existingIndex = cart.findIndex((item) => item.product.id === product.id);
        if (existingIndex > -1) {
          const updated = [...cart];
          updated[existingIndex].quantity += quantity;
          set({ cart: updated });
        } else {
          set({ cart: [...cart, { product, quantity }] });
        }
      },

      removeFromCart: (productId) => {
        set({ cart: get().cart.filter((item) => item.product.id !== productId) });
      },

      updateCartQuantity: (productId, quantity) => {
        if (quantity <= 0) {
          get().removeFromCart(productId);
          return;
        }
        set({
          cart: get().cart.map((item) =>
            item.product.id === productId ? { ...item, quantity } : item
          ),
        });
      },

      clearCart: () => set({ cart: [] }),

      getCartTotalUZS: () => {
        return get().cart.reduce((sum, item) => sum + item.product.price_uzs * item.quantity, 0);
      },

      getCartTotalUSD: () => {
        return get().cart.reduce((sum, item) => sum + item.product.price_usd * item.quantity, 0);
      },

      getCartItemCount: () => {
        return get().cart.reduce((sum, item) => sum + item.quantity, 0);
      },

      // Orders (no fake data)
      orders: [],
      setOrders: (orders) => set({ orders }),
      addOrder: (order) => set({ orders: [order, ...get().orders], cart: [] }),

      // Prescriptions
      prescriptions: [],
      addPrescription: (rx) => set({ prescriptions: [rx, ...get().prescriptions] }),

      // Modals
      isAIConsultOpen: false,
      setAIConsultOpen: (open) => set({ isAIConsultOpen: open }),
      isRxScannerOpen: false,
      setRxScannerOpen: (open) => set({ isRxScannerOpen: open }),
      isCheckoutOpen: false,
      setCheckoutOpen: (open) => set({ isCheckoutOpen: open }),
      activeOrderSuccess: null,
      setActiveOrderSuccess: (order) => set({ activeOrderSuccess: order }),
    }),
    {
      name: 'bonem-pharm-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        cart: state.cart,
        userProfile: state.userProfile,
        orders: state.orders,
        prescriptions: state.prescriptions,
      }),
    }
  )
);
