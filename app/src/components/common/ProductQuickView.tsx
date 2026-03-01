import { motion, AnimatePresence } from 'framer-motion';
import { X, Minus, Plus, ShoppingBag, Heart, Star, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { type Product } from '@/types';
import { useCartStore, useWishlistStore, useAuthStore } from '@/store';
import { toast } from 'sonner';

interface ProductQuickViewProps {
    product: Product | null;
    isOpen: boolean;
    onClose: () => void;
}

// Helper to determine theme colors based on product name/description
const getThemeColors = (product: Product | null) => {
    if (!product) return { bg: 'from-white to-gray-50', shadow: 'rgba(0,0,0,0.1)', text: 'text-gray-900', accent: 'bg-gray-900', btnGradient: 'linear-gradient(135deg, #1f2937 0%, #000000 100%)', btnShadow: '0 4px 12px rgba(0,0,0,0.1)' };

    const text = (product.name + ' ' + product.description).toLowerCase();

    const colors: Record<string, { from: string; to: string; shadow: string; text: string; accent: string; btnStart: string; btnEnd: string }> = {
        red: { from: '#fef2f2', to: '#fee2e2', shadow: 'rgba(239, 68, 68, 0.25)', text: 'text-red-900', accent: 'text-red-600', btnStart: '#dc2626', btnEnd: '#991b1b' },
        maroon: { from: '#fff1f2', to: '#ffe4e6', shadow: 'rgba(190, 18, 60, 0.25)', text: 'text-rose-950', accent: 'text-rose-700', btnStart: '#be123c', btnEnd: '#881337' },
        pink: { from: '#fdf2f8', to: '#fce7f3', shadow: 'rgba(219, 39, 119, 0.25)', text: 'text-pink-900', accent: 'text-pink-600', btnStart: '#db2777', btnEnd: '#be185d' },
        rose: { from: '#fff1f2', to: '#ffe4e6', shadow: 'rgba(225, 29, 72, 0.25)', text: 'text-rose-900', accent: 'text-rose-600', btnStart: '#e11d48', btnEnd: '#be123c' },
        orange: { from: '#fff7ed', to: '#ffedd5', shadow: 'rgba(234, 88, 12, 0.25)', text: 'text-orange-900', accent: 'text-orange-600', btnStart: '#ea580c', btnEnd: '#c2410c' },
        yellow: { from: '#fefce8', to: '#fef9c3', shadow: 'rgba(202, 138, 4, 0.25)', text: 'text-yellow-900', accent: 'text-yellow-600', btnStart: '#ca8a04', btnEnd: '#a16207' },
        gold: { from: '#fffbeb', to: '#fef3c7', shadow: 'rgba(180, 83, 9, 0.25)', text: 'text-amber-900', accent: 'text-amber-600', btnStart: '#d97706', btnEnd: '#b45309' },
        green: { from: '#f0fdf4', to: '#dcfce7', shadow: 'rgba(21, 128, 61, 0.25)', text: 'text-green-900', accent: 'text-green-600', btnStart: '#16a34a', btnEnd: '#15803d' },
        emerald: { from: '#ecfdf5', to: '#d1fae5', shadow: 'rgba(5, 150, 105, 0.25)', text: 'text-emerald-900', accent: 'text-emerald-600', btnStart: '#059669', btnEnd: '#047857' },
        teal: { from: '#f0fdfa', to: '#ccfbf1', shadow: 'rgba(13, 148, 136, 0.25)', text: 'text-teal-900', accent: 'text-teal-600', btnStart: '#0d9488', btnEnd: '#0f766e' },
        cyan: { from: '#ecfeff', to: '#cffafe', shadow: 'rgba(8, 145, 178, 0.25)', text: 'text-cyan-900', accent: 'text-cyan-600', btnStart: '#0891b2', btnEnd: '#0e7490' },
        blue: { from: '#eff6ff', to: '#dbeafe', shadow: 'rgba(37, 99, 235, 0.25)', text: 'text-blue-900', accent: 'text-blue-600', btnStart: '#2563eb', btnEnd: '#1d4ed8' },
        indigo: { from: '#eef2ff', to: '#e0e7ff', shadow: 'rgba(79, 70, 229, 0.25)', text: 'text-indigo-900', accent: 'text-indigo-600', btnStart: '#4f46e5', btnEnd: '#4338ca' },
        violet: { from: '#f5f3ff', to: '#ede9fe', shadow: 'rgba(124, 58, 237, 0.25)', text: 'text-violet-900', accent: 'text-violet-600', btnStart: '#7c3aed', btnEnd: '#6d28d9' },
        purple: { from: '#faf5ff', to: '#f3e8ff', shadow: 'rgba(147, 51, 234, 0.25)', text: 'text-purple-900', accent: 'text-purple-600', btnStart: '#9333ea', btnEnd: '#7e22ce' },
        fuchsia: { from: '#fdf4ff', to: '#fae8ff', shadow: 'rgba(192, 38, 211, 0.25)', text: 'text-fuchsia-900', accent: 'text-fuchsia-600', btnStart: '#c026d3', btnEnd: '#a21caf' },
        gray: { from: '#f9fafb', to: '#f3f4f6', shadow: 'rgba(75, 85, 99, 0.25)', text: 'text-gray-900', accent: 'text-gray-600', btnStart: '#4b5563', btnEnd: '#374151' },
        black: { from: '#f9fafb', to: '#e5e7eb', shadow: 'rgba(0, 0, 0, 0.3)', text: 'text-gray-900', accent: 'text-black', btnStart: '#000000', btnEnd: '#333333' },
        white: { from: '#ffffff', to: '#f9fafb', shadow: 'rgba(0, 0, 0, 0.15)', text: 'text-gray-900', accent: 'text-gray-600', btnStart: '#374151', btnEnd: '#111827' },
    };

    const matchedColor = Object.keys(colors).find(color => text.includes(color));

    if (matchedColor) {
        const theme = colors[matchedColor];
        return {
            bg: `from-[${theme.from}] to-[${theme.to}]`,
            styleBg: `linear-gradient(135deg, ${theme.from} 0%, ${theme.to} 100%)`,
            styleShadow: `0 20px 40px -10px ${theme.shadow}, 0 0 0 1px rgba(255,255,255,0.6) inset`,
            text: theme.text,
            accent: theme.accent,
            rawColor: theme.from,
            btnGradient: `linear-gradient(135deg, ${theme.btnStart} 0%, ${theme.btnEnd} 100%)`,
            btnShadow: `0 4px 12px ${theme.shadow}`
        };
    }

    return {
        bg: 'from-white to-gray-50',
        styleBg: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
        styleShadow: '0 20px 40px -10px rgba(0,0,0,0.1), 0 0 0 1px rgba(255,255,255,0.6) inset',
        text: 'text-gray-900',
        accent: 'text-gray-900',
        rawColor: '#ffffff',
        btnGradient: 'linear-gradient(135deg, #1f2937 0%, #000000 100%)',
        btnShadow: '0 4px 12px rgba(0,0,0,0.1)'
    };
};

const ProductQuickView = ({ product, isOpen, onClose }: ProductQuickViewProps) => {
    const [selectedVariant, setSelectedVariant] = useState<string | null>(null);
    const [selectedImageIndex, setSelectedImageIndex] = useState(0);
    const [quantity, setQuantity] = useState(1);
    const { addItem } = useCartStore();
    const { addItem: addToWishlist, isInWishlist, removeItem: removeFromWishlist } = useWishlistStore();
    const { isAuthenticated } = useAuthStore();
    const [theme, setTheme] = useState(getThemeColors(null));

    useEffect(() => {
        if (product) {
            setTheme(getThemeColors(product));
            if (product.variants && product.variants.length > 0) {
                setSelectedVariant(product.variants[0].id);
            }
            setQuantity(1);
            setSelectedImageIndex(0);
        }
    }, [product]);

    const handleAddToCart = () => {
        if (!product) return;
        if (!isAuthenticated) {
            toast.error('Please login to add items to cart');
            return;
        }
        addItem(product, quantity, selectedVariant || undefined);
        onClose();
    };

    const handleToggleWishlist = () => {
        if (!product) return;
        if (!isAuthenticated) {
            toast.error('Please login to add items to wishlist');
            return;
        }
        if (isInWishlist(product.id)) {
            removeFromWishlist(product.id);
        } else {
            addToWishlist(product);
        }
    };

    useEffect(() => {
        if (isOpen) document.body.style.overflow = 'hidden';
        else document.body.style.overflow = 'unset';
        return () => { document.body.style.overflow = 'unset'; };
    }, [isOpen]);

    if (!product) return null;

    const currentVariant = product.variants?.find(v => v.id === selectedVariant);
    const price = currentVariant ? currentVariant.price : product.basePrice;
    const compareAtPrice = product.compareAtPrice;
    const discount = compareAtPrice ? Math.round(((compareAtPrice - price) / compareAtPrice) * 100) : 0;

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-0 md:p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                    />

                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        transition={{ type: "spring", duration: 0.5, bounce: 0.2 }}
                        className="relative w-full md:max-w-4xl h-[100dvh] md:h-auto md:max-h-[85vh] overflow-hidden md:rounded-3xl bg-white shadow-2xl flex flex-col md:flex-row"
                        style={{
                            background: theme.styleBg,
                            boxShadow: theme.styleShadow
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Close Button */}
                        <button
                            onClick={onClose}
                            className="absolute top-4 right-4 z-20 p-2 rounded-full bg-white/60 hover:bg-white text-gray-700 transition-colors backdrop-blur-md shadow-sm"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        {/* Left: Product Image (Fixed ratio, bounded) */}
                        <div className="w-full md:w-[45%] h-[40vh] md:h-auto bg-white/40 flex flex-col items-center justify-center p-6 relative">
                            <motion.div
                                className="relative w-full h-full flex items-center justify-center"
                                layoutId={`image-${product.id}`}
                            >
                                <img
                                    src={product.images?.[selectedImageIndex]?.url}
                                    alt={product.name}
                                    className="max-w-full max-h-[100%] object-contain drop-shadow-xl"
                                />
                            </motion.div>

                            {/* Thumbnail Strip */}
                            <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2 px-4">
                                {product.images?.slice(0, 4).map((img, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => setSelectedImageIndex(idx)}
                                        className={`w-10 h-10 rounded-lg overflow-hidden border-2 transition-all shadow-sm ${selectedImageIndex === idx
                                                ? `border-white ring-2 ring-black/10 scale-110`
                                                : 'border-white/50 opacity-70 hover:opacity-100 hover:scale-105'
                                            }`}
                                    >
                                        <img src={img.url} alt="" className="w-full h-full object-cover" />
                                    </button>
                                ))}
                            </div>

                            {/* Discount Badge */}
                            {discount > 0 && (
                                <Badge className="absolute top-4 left-4 bg-rose-500/90 hover:bg-rose-600 border-0 backdrop-blur-sm shadow-md text-white">
                                    {discount}% OFF
                                </Badge>
                            )}
                        </div>

                        {/* Right: Content (Compact, no scroll mostly) */}
                        <div className="flex-1 flex flex-col p-5 md:p-8 h-full overflow-hidden relative">

                            {/* 1. Header: Title | Rating */}
                            <div className="flex justify-between items-start mb-2">
                                <div>
                                    <h4 className={`text-xs font-bold uppercase tracking-widest mb-1 opacity-60 ${theme.text}`}>
                                        {product.shop?.name}
                                    </h4>
                                    <h2 className={`text-xl md:text-2xl font-bold leading-tight ${theme.text} line-clamp-2`}>
                                        {product.name}
                                    </h2>
                                </div>
                                <div className="flex flex-col items-end">
                                    <div className="flex items-center gap-1 bg-yellow-400/20 px-1.5 py-0.5 rounded text-yellow-700 font-bold text-xs">
                                        <Star className="w-3 h-3 fill-current" />
                                        <span>{product.ratings?.average || 4.5}</span>
                                    </div>
                                    <span className="text-[10px] text-muted-foreground mt-0.5">{product.ratings?.count || 0} rev</span>
                                </div>
                            </div>

                            {/* 2. Price */}
                            <div className="flex items-baseline gap-2 mb-4">
                                <span className={`text-3xl font-bold ${theme.text}`}>
                                    ₹{price.toLocaleString()}
                                </span>
                                {compareAtPrice && compareAtPrice > price && (
                                    <span className="text-sm text-muted-foreground line-through opacity-60">
                                        ₹{compareAtPrice.toLocaleString()}
                                    </span>
                                )}
                                <span className={`text-xs ml-auto font-medium ${theme.accent}`}>
                                    {(product.inventory?.available ?? 0) > 0 ? 'In Stock' : 'Out of Stock'}
                                </span>
                            </div>

                            {/* 3. Compact Details & Variants */}
                            <div className="flex-1 space-y-4 overflow-y-auto pr-1 -mr-1">
                                {/* Colors */}
                                {product.variants && product.variants.length > 0 && (
                                    <div className="space-y-1.5">
                                        <span className={`text-xs font-bold uppercase opacity-70 ${theme.text}`}>Select Color</span>
                                        <div className="flex flex-wrap gap-2">
                                            {product.variants.map((v) => (
                                                <button
                                                    key={v.id}
                                                    onClick={() => setSelectedVariant(v.id)}
                                                    className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all border ${selectedVariant === v.id
                                                            ? `bg-white/80 text-black border-black/20 shadow-sm ring-1 ring-black/5`
                                                            : `bg-white/40 text-gray-600 border-transparent hover:bg-white/60`
                                                        }`}
                                                >
                                                    {v.name}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Attributes Grid */}
                                <div className="grid grid-cols-2 gap-2">
                                    {product.attributes?.slice(0, 4).map((attr, idx) => (
                                        <div key={idx} className="bg-white/40 rounded px-2.5 py-1.5 border border-white/50">
                                            <span className="text-[10px] uppercase tracking-wider opacity-60 block">{attr.name}</span>
                                            <span className={`text-xs font-semibold ${theme.text}`}>{attr.value}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* 4. Bottom Actions (Sticky on mobile) */}
                            <div className="mt-auto pt-4 flex gap-3 items-center border-t border-black/5">
                                {/* Quantity */}
                                <div className="flex items-center bg-white/60 rounded-lg p-0.5 border border-white/60 shadow-sm h-12">
                                    <button
                                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                        className={`w-10 h-full flex items-center justify-center hover:bg-white rounded-md transition-colors ${theme.accent}`}
                                    >
                                        <Minus className="w-4 h-4" />
                                    </button>
                                    <span className={`w-10 text-center font-bold ${theme.text}`}>{quantity}</span>
                                    <button
                                        onClick={() => setQuantity(quantity + 1)}
                                        className={`w-10 h-full flex items-center justify-center hover:bg-white rounded-md transition-colors ${theme.accent}`}
                                    >
                                        <Plus className="w-4 h-4" />
                                    </button>
                                </div>

                                <Button
                                    className="flex-1 h-12 text-sm font-bold shadow-lg text-white border-0 tracking-wide"
                                    style={{
                                        background: theme.btnGradient,
                                        boxShadow: theme.btnShadow
                                    }}
                                    onClick={handleAddToCart}
                                >
                                    <ShoppingBag className="w-4 h-4 mr-2" />
                                    Add to Cart
                                </Button>

                                <Button
                                    variant="outline"
                                    className={`h-12 w-12 border-0 bg-white/60 hover:bg-white shadow-sm transition-all ${isInWishlist(product.id) ? 'text-rose-500' : theme.accent
                                        }`}
                                    onClick={handleToggleWishlist}
                                >
                                    <Heart className={`w-5 h-5 ${isInWishlist(product.id) ? 'fill-current' : ''}`} />
                                </Button>
                            </div>

                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default ProductQuickView;
