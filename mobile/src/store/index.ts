import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../lib/api';

interface User {
    id: string;
    name: string;
    email: string;
    role: string;
    avatar?: string;
}

interface AuthState {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (email: string, password: string) => Promise<void>;
    register: (name: string, email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
    loadFromStorage: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: false,

    loadFromStorage: async () => {
        try {
            const token = await AsyncStorage.getItem('auth_token');
            const userStr = await AsyncStorage.getItem('auth_user');
            if (token && userStr) {
                set({ token, user: JSON.parse(userStr), isAuthenticated: true });
            }
        } catch (e) {
            console.warn('Could not load auth from storage', e);
        }
    },

    login: async (email, password) => {
        set({ isLoading: true });
        try {
            const res = await api.post('/auth/login', { email, password });
            const { token, user } = res.data.data;
            await AsyncStorage.setItem('auth_token', token);
            await AsyncStorage.setItem('auth_user', JSON.stringify(user));
            set({ user, token, isAuthenticated: true, isLoading: false });
        } catch (e: any) {
            set({ isLoading: false });
            throw new Error(e.response?.data?.message || 'Login failed');
        }
    },

    register: async (name, email, password) => {
        set({ isLoading: true });
        try {
            const res = await api.post('/auth/register', { name, email, password, role: 'customer' });
            const { token, user } = res.data.data;
            await AsyncStorage.setItem('auth_token', token);
            await AsyncStorage.setItem('auth_user', JSON.stringify(user));
            set({ user, token, isAuthenticated: true, isLoading: false });
        } catch (e: any) {
            set({ isLoading: false });
            throw new Error(e.response?.data?.message || 'Registration failed');
        }
    },

    logout: async () => {
        await AsyncStorage.removeItem('auth_token');
        await AsyncStorage.removeItem('auth_user');
        set({ user: null, token: null, isAuthenticated: false });
    },
}));

// ── Cart Store ────────────────────────────────────────────────────────────────
interface CartItem {
    id: string;
    product: any;
    quantity: number;
    price: number;
}

interface CartState {
    items: CartItem[];
    addItem: (product: any, qty?: number) => void;
    removeItem: (productId: string) => void;
    updateQty: (productId: string, qty: number) => void;
    clearCart: () => void;
    totalCount: () => number;
    totalPrice: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
    items: [],

    addItem: (product, qty = 1) => {
        set((state) => {
            const existing = state.items.find((i) => i.product.id === product.id);
            if (existing) {
                return {
                    items: state.items.map((i) =>
                        i.product.id === product.id ? { ...i, quantity: i.quantity + qty } : i
                    ),
                };
            }
            return {
                items: [...state.items, { id: product.id, product, quantity: qty, price: product.basePrice }],
            };
        });
    },

    removeItem: (productId) =>
        set((state) => ({ items: state.items.filter((i) => i.product.id !== productId) })),

    updateQty: (productId, qty) =>
        set((state) => ({
            items: state.items.map((i) => (i.product.id === productId ? { ...i, quantity: qty } : i)),
        })),

    clearCart: () => set({ items: [] }),

    totalCount: () => get().items.reduce((acc, i) => acc + i.quantity, 0),

    totalPrice: () => get().items.reduce((acc, i) => acc + i.price * i.quantity, 0),
}));

// ── Wishlist Store ────────────────────────────────────────────────────────────
interface WishlistState {
    items: any[];
    addItem: (product: any) => void;
    removeItem: (id: string) => void;
    isInWishlist: (id: string) => boolean;
}

export const useWishlistStore = create<WishlistState>((set, get) => ({
    items: [],
    addItem: (product) => set((s) => ({ items: [...s.items, product] })),
    removeItem: (id) => set((s) => ({ items: s.items.filter((p) => p.id !== id) })),
    isInWishlist: (id) => get().items.some((p) => p.id === id),
}));
