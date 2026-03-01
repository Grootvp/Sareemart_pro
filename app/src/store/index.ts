import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  User,
  Cart,
  CartItem,
  Wishlist,
  WishlistItem,
  Notification,
  Shop,
  Product,
  Order,
  Category,
  DashboardStats,
  AIRecommendation,
  LiveStream,
  Chat
} from '@/types';
import {
  getCart,
  addToCart,
  removeFromCart,
  updateCartQuantity,
  clearCart as cartClear,
  applyCoupon,
  removeCoupon
} from '@/lib/services/cartService';
import {
  getWishlist,
  addToWishlist,
  removeFromWishlist as removeWish,
  clearWishlist as clearWish,
  moveToCart as moveToCartApi
} from '@/lib/services/wishlistService';
import { followShop, unfollowShop, getFollowedShops } from '@/lib/services/userService';
import { toast } from 'sonner';
import api from '@/lib/api';

// Auth Store
interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  token: string | null;
  refreshToken: string | null;
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  login: (user: User, token: string, refreshToken: string) => void;
  logout: () => void;
  updateUser: (updates: Partial<User>) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      token: null,
      refreshToken: null,
      setUser: (user) => set({ user, isAuthenticated: !!user }),
      setToken: (token) => set({ token }),
      login: (user, token, refreshToken) => set({ user, token, refreshToken, isAuthenticated: true }),
      logout: async () => {
        const { refreshToken } = get();
        try {
          if (refreshToken) {
            await api.post('/auth/logout', { refreshToken });
          }
        } catch (error) {
          console.error('Logout error:', error);
        } finally {
          // Clear auth state
          set({ user: null, token: null, refreshToken: null, isAuthenticated: false });

          // Clear other stores
          useCartStore.getState().clearCart();
          useWishlistStore.getState().clearWishlist();
          useNotificationStore.getState().clearAll();

          // Remove persisted storage
          localStorage.removeItem('auth-storage');
          localStorage.removeItem('cart-storage');
          localStorage.removeItem('wishlist-storage');
        }
      },
      updateUser: (updates) => set((state) => ({
        user: state.user ? { ...state.user, ...updates } : null
      })),
    }),
    {
      name: 'auth-storage',
    }
  )
);

// Theme Store
interface ThemeState {
  theme: 'light' | 'dark' | 'system';
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      theme: 'system',
      setTheme: (theme) => set({ theme }),
      sidebarCollapsed: false,
      toggleSidebar: () => set((state) => ({
        sidebarCollapsed: !state.sidebarCollapsed
      })),
    }),
    {
      name: 'theme-storage',
    }
  )
);

// Cart Store - Local-first with API sync
interface CartState {
  cart: Cart | null;
  isLoading: boolean;
  fetchCart: () => Promise<void>;
  addItem: (product: Product, quantity: number, variantId?: string) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  applyOffer: (code: string) => Promise<void>;
  removeOffer: () => Promise<void>;
}

const recalculateCart = (cart: Cart): Cart => {
  const subtotal = cart.items.reduce((sum, item) => sum + item.total, 0);
  const tax = Math.round(subtotal * 0.05);
  const shipping = subtotal > 999 ? 0 : 99;
  const discount = cart.offerDiscount || 0;
  return {
    ...cart,
    subtotal,
    tax,
    shipping,
    discount,
    total: subtotal + tax + shipping - discount,
    itemCount: cart.items.reduce((sum, item) => sum + item.quantity, 0),
    updatedAt: new Date().toISOString(),
  };
};

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      cart: null,
      isLoading: false,
      fetchCart: async () => {
        try {
          set({ isLoading: true });
          const response = await getCart();
          set({ cart: response.data?.cart || response.cart || null });
        } catch (error) {
          // Keep local cart if API fails
          console.warn('Fetch cart from API failed, using local cart');
        } finally {
          set({ isLoading: false });
        }
      },
      addItem: (product, quantity, variantId) => {
        const { cart } = get();
        const variant = variantId ? product.variants?.find(v => v.id === variantId) : product.variants?.[0];
        const price = variant?.price || product.basePrice || 0;

        const newItem: CartItem = {
          id: `local-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          productId: product.id,
          product: product,
          variantId: variant?.id,
          variant: variant,
          quantity,
          price,
          total: price * quantity,
          addedAt: new Date().toISOString(),
        };

        if (cart) {
          const existingIndex = cart.items.findIndex(
            (item) => item.productId === product.id && item.variantId === (variant?.id || undefined)
          );

          let updatedItems;
          if (existingIndex >= 0) {
            updatedItems = [...cart.items];
            updatedItems[existingIndex] = {
              ...updatedItems[existingIndex],
              quantity: updatedItems[existingIndex].quantity + quantity,
              total: (updatedItems[existingIndex].quantity + quantity) * updatedItems[existingIndex].price,
            };
          } else {
            updatedItems = [...cart.items, newItem];
          }

          const updatedCart = recalculateCart({ ...cart, items: updatedItems });
          set({ cart: updatedCart });
        } else {
          const newCart: Cart = {
            id: 'local-cart',
            userId: 'local',
            items: [newItem],
            subtotal: 0,
            discount: 0,
            tax: 0,
            shipping: 0,
            total: 0,
            offerDiscount: 0,
            itemCount: 0,
            updatedAt: new Date().toISOString(),
          };
          set({ cart: recalculateCart(newCart) });
        }
        toast.success('Added to cart');

        // Try API sync in background
        addToCart(product.id, quantity, variantId).catch(() => { });
      },
      removeItem: (itemId) => {
        const { cart } = get();
        if (!cart) return;

        const updatedItems = cart.items.filter((item) => item.id !== itemId);
        if (updatedItems.length === 0) {
          set({ cart: null });
        } else {
          set({ cart: recalculateCart({ ...cart, items: updatedItems }) });
        }
        toast.success('Removed from cart');

        // Try API sync in background
        removeFromCart(itemId).catch(() => { });
      },
      updateQuantity: (itemId, quantity) => {
        const { cart } = get();
        if (!cart) return;

        const updatedItems = cart.items.map((item) =>
          item.id === itemId
            ? { ...item, quantity, total: item.price * quantity }
            : item
        );
        set({ cart: recalculateCart({ ...cart, items: updatedItems }) });

        // Try API sync in background
        updateCartQuantity(itemId, quantity).catch(() => { });
      },
      clearCart: () => {
        set({ cart: null });
        cartClear().catch(() => { });
      },
      applyOffer: async (code) => {
        try {
          const response = await applyCoupon(code);
          if (response.data?.cart) {
            set({ cart: response.data.cart });
          }
          toast.success('Coupon applied');
        } catch (error) {
          toast.error('Invalid coupon');
        }
      },
      removeOffer: async () => {
        try {
          const response = await removeCoupon();
          if (response.data?.cart) {
            set({ cart: response.data.cart });
          }
        } catch (error) {
          console.error('Remove offer error:', error);
        }
      },
    }),
    {
      name: 'cart-storage',
    }
  )
);

// Wishlist Store - Local-first with API sync
interface WishlistState {
  wishlist: Wishlist | null;
  isLoading: boolean;
  fetchWishlist: () => Promise<void>;
  addItem: (product: Product) => void;
  removeItem: (productId: string) => void;
  moveToCart: (product: Product) => void;
  isInWishlist: (productId: string) => boolean;
  clearWishlist: () => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      wishlist: null,
      isLoading: false,
      fetchWishlist: async () => {
        try {
          set({ isLoading: true });
          const response = await getWishlist();
          // Backend returns { data: { wishlist: Product[] } } — a flat array of products
          // We need to transform it into { id, userId, items: WishlistItem[], createdAt }
          const rawWishlist = response.data?.wishlist || response.wishlist;
          if (rawWishlist && Array.isArray(rawWishlist)) {
            // Transform flat product array into WishlistItem array
            const items: WishlistItem[] = rawWishlist.map((product: any) => ({
              id: `wl-${product._id || product.id}`,
              productId: product._id || product.id,
              product: { ...product, id: product._id || product.id },
              addedAt: product.addedAt || new Date().toISOString(),
            }));
            set({
              wishlist: {
                id: 'api-wishlist',
                userId: 'api',
                items,
                createdAt: new Date().toISOString(),
              },
            });
          } else if (rawWishlist && rawWishlist.items) {
            // Already in correct format
            set({ wishlist: rawWishlist });
          }
        } catch (error) {
          console.warn('Fetch wishlist from API failed, using local');
        } finally {
          set({ isLoading: false });
        }
      },
      addItem: (product) => {
        const { wishlist, isInWishlist } = get();
        if (isInWishlist(product.id)) {
          toast.info('Already in wishlist');
          return;
        }

        const newItem: WishlistItem = {
          id: `wl-${Date.now()}`,
          productId: product.id,
          product,
          addedAt: new Date().toISOString(),
        };

        // Safely get existing items (defensive against corrupted state)
        const existingItems = Array.isArray(wishlist?.items) ? wishlist.items : [];

        if (wishlist && Array.isArray(wishlist.items)) {
          set({
            wishlist: {
              ...wishlist,
              items: [...existingItems, newItem],
            },
          });
        } else {
          set({
            wishlist: {
              id: 'local-wishlist',
              userId: 'local',
              items: [...existingItems, newItem],
              createdAt: new Date().toISOString(),
            },
          });
        }
        toast.success('Added to wishlist');

        // Try API sync
        addToWishlist(product.id).catch(() => { });
      },
      removeItem: (productId) => {
        const { wishlist } = get();
        if (!wishlist) return;

        const currentItems = Array.isArray(wishlist.items) ? wishlist.items : [];
        const updatedItems = currentItems.filter(
          (item) => item.product?.id !== productId && item.productId !== productId
        );

        if (updatedItems.length === 0) {
          set({ wishlist: null });
        } else {
          set({ wishlist: { ...wishlist, items: updatedItems } });
        }
        toast.success('Removed from wishlist');

        removeWish(productId).catch(() => { });
      },
      isInWishlist: (productId) => {
        const { wishlist } = get();
        const items = Array.isArray(wishlist?.items) ? wishlist.items : [];
        return items.some(
          (item) => item.product?.id === productId || item.productId === productId
        );
      },
      moveToCart: (product) => {
        const { removeItem } = get();
        // Remove from wishlist locally
        removeItem(product.id);
        // Add to cart via cart store
        useCartStore.getState().addItem(product, 1);
        toast.success('Moved to cart');
        // Sync with backend
        moveToCartApi(product.id).catch(() => { });
      },
      clearWishlist: () => {
        set({ wishlist: null });
        clearWish().catch(() => { });
      },
    }),
    {
      name: 'wishlist-storage',
      version: 2,
      migrate: (persistedState: any) => {
        // Clear corrupted wishlist data from old versions
        if (persistedState?.wishlist && !Array.isArray(persistedState.wishlist?.items)) {
          persistedState.wishlist = null;
        }
        return persistedState;
      },
    }
  )
);

// Notification Store
interface NotificationState {
  notifications: Notification[];
  unreadCount: number;
  isLoading: boolean;
  addNotification: (notification: Notification) => void;
  markAsRead: (notificationId: string) => void;
  markAllAsRead: () => void;
  removeNotification: (notificationId: string) => void;
  clearAll: () => void;
}

export const useNotificationStore = create<NotificationState>((set, get) => ({
  notifications: [],
  unreadCount: 0,
  isLoading: false,
  addNotification: (notification) => {
    set((state) => ({
      notifications: [notification, ...state.notifications],
      unreadCount: state.unreadCount + 1,
    }));
  },
  markAsRead: (notificationId) => {
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === notificationId ? { ...n, isRead: true } : n
      ),
      unreadCount: Math.max(0, state.unreadCount - 1),
    }));
  },
  markAllAsRead: () => {
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, isRead: true })),
      unreadCount: 0,
    }));
  },
  removeNotification: (notificationId) => {
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== notificationId),
    }));
  },
  clearAll: () => set({ notifications: [], unreadCount: 0 }),
}));

// Shop Store
interface ShopState {
  shops: Shop[];
  currentShop: Shop | null;
  isLoading: boolean;
  setShops: (shops: Shop[]) => void;
  setCurrentShop: (shop: Shop | null) => void;
  followShop: (shopId: string) => void;
  unfollowShop: (shopId: string) => void;
}

export const useShopStore = create<ShopState>((set) => ({
  shops: [],
  currentShop: null,
  isLoading: false,
  setShops: (shops) => set({ shops }),
  setCurrentShop: (shop) => set({ currentShop: shop }),
  followShop: async (shopId) => {
    try {
      await followShop(shopId);
      toast.success('Shop followed');
    } catch (error) {
      toast.error('Failed to follow shop');
    }
  },
  unfollowShop: async (shopId) => {
    try {
      await unfollowShop(shopId);
      toast.success('Shop unfollowed');
    } catch (error) {
      toast.error('Failed to unfollow shop');
    }
  },
}));

// Product Store
interface ProductState {
  products: Product[];
  currentProduct: Product | null;
  categories: Category[];
  isLoading: boolean;
  filters: ProductFilters;
  setProducts: (products: Product[]) => void;
  setCurrentProduct: (product: Product | null) => void;
  setCategories: (categories: Category[]) => void;
  setFilters: (filters: Partial<ProductFilters>) => void;
  clearFilters: () => void;
}

export interface ProductFilters {
  category?: string;
  priceMin?: number;
  priceMax?: number;
  rating?: number;
  shop?: string;
  inStock?: boolean;
  sortBy?: 'price_asc' | 'price_desc' | 'newest' | 'popular' | 'rating';
  search?: string;
}

export const useProductStore = create<ProductState>((set) => ({
  products: [],
  currentProduct: null,
  categories: [],
  isLoading: false,
  filters: {},
  setProducts: (products) => set({ products }),
  setCurrentProduct: (product) => set({ currentProduct: product }),
  setCategories: (categories) => set({ categories }),
  setFilters: (filters) => set((state) => ({ filters: { ...state.filters, ...filters } })),
  clearFilters: () => set({ filters: {} }),
}));

// Order Store
interface OrderState {
  orders: Order[];
  currentOrder: Order | null;
  isLoading: boolean;
  setOrders: (orders: Order[]) => void;
  setCurrentOrder: (order: Order | null) => void;
  cancelOrder: (orderId: string) => void;
  trackOrder: (orderId: string) => void;
}

export const useOrderStore = create<OrderState>((set) => ({
  orders: [],
  currentOrder: null,
  isLoading: false,
  setOrders: (orders) => set({ orders }),
  setCurrentOrder: (order) => set({ currentOrder: order }),
  cancelOrder: (orderId) => {
    console.log('Cancelling order:', orderId);
  },
  trackOrder: (orderId) => {
    console.log('Tracking order:', orderId);
  },
}));

// Admin Dashboard Store
interface AdminDashboardState {
  stats: DashboardStats | null;
  isLoading: boolean;
  dateRange: { start: string; end: string };
  setStats: (stats: DashboardStats | null) => void;
  setDateRange: (range: { start: string; end: string }) => void;
  refreshStats: () => void;
}

export const useAdminDashboardStore = create<AdminDashboardState>((set) => ({
  stats: null,
  isLoading: false,
  dateRange: { start: '', end: '' },
  setStats: (stats) => set({ stats }),
  setDateRange: (dateRange) => set({ dateRange }),
  refreshStats: () => {
    console.log('Refreshing admin stats');
  },
}));

// Seller Dashboard Store
interface SellerDashboardState {
  shopStats: any | null;
  products: Product[];
  orders: Order[];
  isLoading: boolean;
  dateRange: { start: string; end: string };
  setShopStats: (stats: any | null) => void;
  setProducts: (products: Product[]) => void;
  setOrders: (orders: Order[]) => void;
  setDateRange: (range: { start: string; end: string }) => void;
}

export const useSellerDashboardStore = create<SellerDashboardState>((set) => ({
  shopStats: null,
  products: [],
  orders: [],
  isLoading: false,
  dateRange: { start: '', end: '' },
  setShopStats: (shopStats) => set({ shopStats }),
  setProducts: (products) => set({ products }),
  setOrders: (orders) => set({ orders }),
  setDateRange: (dateRange) => set({ dateRange }),
}));

// AI Recommendation Store
interface AIRecommendationState {
  recommendations: AIRecommendation[];
  isLoading: boolean;
  setRecommendations: (recommendations: AIRecommendation[]) => void;
  refreshRecommendations: () => void;
}

export const useAIRecommendationStore = create<AIRecommendationState>((set) => ({
  recommendations: [],
  isLoading: false,
  setRecommendations: (recommendations) => set({ recommendations }),
  refreshRecommendations: () => {
    console.log('Refreshing AI recommendations');
  },
}));

// Live Stream Store
interface LiveStreamState {
  streams: LiveStream[];
  currentStream: LiveStream | null;
  isWatching: boolean;
  setStreams: (streams: LiveStream[]) => void;
  setCurrentStream: (stream: LiveStream | null) => void;
  startWatching: () => void;
  stopWatching: () => void;
}

export const useLiveStreamStore = create<LiveStreamState>((set) => ({
  streams: [],
  currentStream: null,
  isWatching: false,
  setStreams: (streams) => set({ streams }),
  setCurrentStream: (stream) => set({ currentStream: stream }),
  startWatching: () => set({ isWatching: true }),
  stopWatching: () => set({ isWatching: false }),
}));

// Chat Store
interface ChatState {
  chats: Chat[];
  currentChat: Chat | null;
  isLoading: boolean;
  unreadCount: number;
  setChats: (chats: Chat[]) => void;
  setCurrentChat: (chat: Chat | null) => void;
  sendMessage: (chatId: string, content: string) => void;
  markAsRead: (chatId: string) => void;
}

export const useChatStore = create<ChatState>((set) => ({
  chats: [],
  currentChat: null,
  isLoading: false,
  unreadCount: 0,
  setChats: (chats) => set({ chats }),
  setCurrentChat: (chat) => set({ currentChat: chat }),
  sendMessage: (chatId, content) => {
    console.log('Sending message:', { chatId, content });
  },
  markAsRead: (chatId) => {
    console.log('Marking chat as read:', chatId);
  },
}));

// UI Store
interface UIState {
  sidebarOpen: boolean;
  mobileMenuOpen: boolean;
  searchOpen: boolean;
  cartOpen: boolean;
  notificationOpen: boolean;
  profileOpen: boolean;
  toggleSidebar: () => void;
  toggleMobileMenu: () => void;
  toggleSearch: () => void;
  toggleCart: () => void;
  toggleNotification: () => void;
  toggleProfile: () => void;
  closeAll: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: true,
  mobileMenuOpen: false,
  searchOpen: false,
  cartOpen: false,
  notificationOpen: false,
  profileOpen: false,
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  toggleMobileMenu: () => set((state) => ({ mobileMenuOpen: !state.mobileMenuOpen })),
  toggleSearch: () => set((state) => ({ searchOpen: !state.searchOpen })),
  toggleCart: () => set((state) => ({ cartOpen: !state.cartOpen })),
  toggleNotification: () => set((state) => ({ notificationOpen: !state.notificationOpen })),
  toggleProfile: () => set((state) => ({ profileOpen: !state.profileOpen })),
  closeAll: () => set({
    mobileMenuOpen: false,
    searchOpen: false,
    cartOpen: false,
    notificationOpen: false,
    profileOpen: false,
  }),
}));
