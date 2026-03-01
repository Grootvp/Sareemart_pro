import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    X,
    Eye,
    Edit,
    Trash2,
    Package,
    TrendingUp,
    BarChart3,
    ShoppingCart,
    Loader2,
    ExternalLink,
    Power,
    Star,
    ChevronLeft,
    ChevronRight,
    Heart,
    RefreshCw,
    IndianRupee,
    Tag,
    Layers,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { getSellerProductById } from '@/lib/services/productService';
import { toast } from 'sonner';
import { Link, useNavigate } from 'react-router-dom';

interface SellerProductDetailsDialogProps {
    productId: string | null;
    isOpen: boolean;
    onClose: () => void;
    onDelete: (id: string) => void;
    onStatusToggle: (id: string, currentStatus: string) => void;
}

const SellerProductDetailsDialog = ({
    productId,
    isOpen,
    onClose,
    onDelete,
    onStatusToggle,
}: SellerProductDetailsDialogProps) => {
    const navigate = useNavigate();
    const [product, setProduct] = useState<any>(null);
    const [analytics, setAnalytics] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(false);
    const [selectedImageIndex, setSelectedImageIndex] = useState(0);

    const fetchProductDetails = useCallback(async () => {
        if (!productId) return;
        setLoading(true);
        setError(false);
        setProduct(null);
        setAnalytics(null);
        setSelectedImageIndex(0);
        try {
            const res = await getSellerProductById(productId);
            if (res.success) {
                setProduct(res.data.product);
                setAnalytics(res.data.analytics);
            } else {
                setError(true);
            }
        } catch {
            setError(true);
            toast.error('Failed to load product details');
        } finally {
            setLoading(false);
        }
    }, [productId]);

    useEffect(() => {
        if (productId && isOpen) {
            fetchProductDetails();
        }
    }, [productId, isOpen, fetchProductDetails]);

    // Lock body scroll when open
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => { document.body.style.overflow = ''; };
    }, [isOpen]);

    // Close on Escape key
    useEffect(() => {
        const handleKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        if (isOpen) window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, [isOpen, onClose]);

    const prevImage = () => {
        if (!product?.images?.length) return;
        setSelectedImageIndex((i) => (i === 0 ? product.images.length - 1 : i - 1));
    };
    const nextImage = () => {
        if (!product?.images?.length) return;
        setSelectedImageIndex((i) => (i === product.images.length - 1 ? 0 : i + 1));
    };

    const handleDelete = () => {
        if (!product) return;
        onDelete(product.id || product._id);
        onClose();
    };

    const handleStatusToggle = () => {
        if (!product) return;
        onStatusToggle(product.id || product._id, product.status);
        onClose();
    };

    const handleEdit = () => {
        if (!product) return;
        navigate(`/seller/products/edit/${product.id || product._id}`);
        onClose();
    };

    const statusConfig: Record<string, { label: string; bg: string }> = {
        active: { label: 'Active', bg: 'bg-emerald-500' },
        inactive: { label: 'Inactive', bg: 'bg-gray-500' },
        draft: { label: 'Draft', bg: 'bg-yellow-500' },
        out_of_stock: { label: 'Out of Stock', bg: 'bg-red-500' },
    };
    const statusInfo = statusConfig[product?.status] ?? { label: product?.status ?? '', bg: 'bg-gray-400' };

    if (!isOpen) return null;

    return (
        /* ── Full-screen fixed portal — z-index escapes all parent stacking contexts ── */
        <div
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                zIndex: 99999,
            }}
        >
            {/* Single backdrop: dark + blur combined on one element so backdrop-filter
                blurs the actual page content (not a sibling overlay) */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    width: '100vw',
                    height: '100vh',
                    backgroundColor: 'rgba(15, 15, 15, 0.75)',
                    backdropFilter: 'blur(10px)',
                    WebkitBackdropFilter: 'blur(10px)',
                }}
                onClick={onClose}
            />

            {/* Centering wrapper — also fixed so it can't be clipped */}
            <div
                style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    width: '100vw',
                    height: '100vh',
                    display: 'flex',
                    alignItems: 'flex-end',
                    justifyContent: 'center',
                    pointerEvents: 'none',
                }}
                className="md:items-center md:p-6"
            >
                <motion.div
                    initial={{ opacity: 0, y: 80, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 80, scale: 0.96 }}
                    transition={{ type: 'spring', damping: 30, stiffness: 340 }}
                    className="relative w-full md:max-w-5xl flex flex-col md:flex-row overflow-hidden rounded-t-3xl md:rounded-2xl shadow-2xl"
                    style={{ maxHeight: 'min(92dvh, 700px)', pointerEvents: 'auto' }}
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Mobile drag handle */}
                    <div className="md:hidden absolute top-0 left-0 right-0 z-20 flex justify-center pt-2.5 pb-1">
                        <div className="w-10 h-1 rounded-full bg-white/40" />
                    </div>

                    {/* Close button */}
                    <button
                        onClick={onClose}
                        className="absolute top-3 right-3 z-30 p-2 rounded-full bg-black/30 hover:bg-black/50 text-white transition-all shadow-lg backdrop-blur-sm"
                    >
                        <X className="w-4 h-4" />
                    </button>

                    {/* ══════════════════════════════════════════
              LEFT — Image Gallery
          ══════════════════════════════════════════ */}
                    <div className="w-full md:w-[44%] flex-shrink-0 bg-gray-900 relative overflow-hidden"
                        style={{ minHeight: '260px' }}>
                        {/* Main image */}
                        <AnimatePresence mode="wait">
                            <motion.img
                                key={selectedImageIndex}
                                initial={{ opacity: 0, scale: 1.06 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.96 }}
                                transition={{ duration: 0.28 }}
                                src={
                                    product?.images?.[selectedImageIndex]?.url ||
                                    'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=700'
                                }
                                alt={product?.name || 'Product'}
                                className="absolute inset-0 w-full h-full object-cover"
                                style={{ height: '100%' }}
                                onError={(e) => {
                                    (e.target as HTMLImageElement).src =
                                        'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=700';
                                }}
                            />
                        </AnimatePresence>

                        {/* Gradient overlays */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 pointer-events-none" />

                        {/* Status badge */}
                        <div className="absolute top-4 left-4 z-10">
                            <span className={`text-xs font-bold px-2.5 py-1 rounded-full shadow-lg text-white ${statusInfo.bg}`}>
                                {statusInfo.label}
                            </span>
                        </div>

                        {/* Nav arrows */}
                        {product?.images?.length > 1 && (
                            <>
                                <button
                                    onClick={prevImage}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 z-10 p-2 rounded-full bg-black/40 hover:bg-black/60 text-white shadow-lg transition-all hover:scale-110 backdrop-blur-sm"
                                >
                                    <ChevronLeft className="w-4 h-4" />
                                </button>
                                <button
                                    onClick={nextImage}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 z-10 p-2 rounded-full bg-black/40 hover:bg-black/60 text-white shadow-lg transition-all hover:scale-110 backdrop-blur-sm"
                                >
                                    <ChevronRight className="w-4 h-4" />
                                </button>
                            </>
                        )}

                        {/* Thumbnails */}
                        {product?.images?.length > 1 && (
                            <div className="absolute bottom-4 left-0 right-0 z-10 flex justify-center gap-2 px-4">
                                {product.images.slice(0, 6).map((img: any, idx: number) => (
                                    <button
                                        key={idx}
                                        onClick={() => setSelectedImageIndex(idx)}
                                        className={`w-10 h-10 rounded-lg overflow-hidden border-2 transition-all flex-shrink-0 ${selectedImageIndex === idx
                                            ? 'border-white ring-2 ring-white/50 scale-110 shadow-lg'
                                            : 'border-white/30 opacity-60 hover:opacity-90 hover:scale-105'
                                            }`}
                                    >
                                        <img src={img.url} alt="" className="w-full h-full object-cover" />
                                    </button>
                                ))}
                            </div>
                        )}

                        {/* Image counter */}
                        {product?.images?.length > 1 && (
                            <div className="absolute bottom-4 right-4 z-10 bg-black/50 text-white text-xs px-2 py-0.5 rounded-full backdrop-blur-sm">
                                {selectedImageIndex + 1}/{product.images.length}
                            </div>
                        )}
                    </div>

                    {/* ══════════════════════════════════════════
              RIGHT — Info + Analytics + Actions
          ══════════════════════════════════════════ */}
                    <div className="flex-1 flex flex-col overflow-hidden bg-white">
                        {loading ? (
                            <div className="flex-1 flex flex-col items-center justify-center gap-4 py-16">
                                <Loader2 className="w-10 h-10 animate-spin text-primary" />
                                <p className="text-muted-foreground font-medium animate-pulse">Loading product insights...</p>
                            </div>
                        ) : error ? (
                            <div className="flex-1 flex flex-col items-center justify-center gap-4 py-16">
                                <Package className="w-12 h-12 text-muted-foreground/30" />
                                <p className="text-muted-foreground font-semibold">Unable to load product details</p>
                                <Button variant="outline" size="sm" onClick={fetchProductDetails}>
                                    <RefreshCw className="w-4 h-4 mr-2" /> Retry
                                </Button>
                            </div>
                        ) : product ? (
                            <>
                                {/* Scrollable content */}
                                <div className="flex-1 overflow-y-auto p-6 md:p-7 space-y-5 pt-8 md:pt-6">

                                    {/* Category breadcrumb */}
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                        {product.category && (
                                            <Badge variant="outline" className="text-[10px] uppercase tracking-widest font-semibold">
                                                {product.category.name}
                                            </Badge>
                                        )}
                                        {product.subcategory && (
                                            <>
                                                <span className="text-muted-foreground text-xs">›</span>
                                                <Badge variant="outline" className="text-[10px] uppercase tracking-widest font-semibold">
                                                    {product.subcategory.name}
                                                </Badge>
                                            </>
                                        )}
                                    </div>

                                    {/* Title + rating */}
                                    <div>
                                        <h2 className="text-xl md:text-2xl font-bold text-gray-900 leading-tight">
                                            {product.name}
                                        </h2>
                                        <div className="flex items-center gap-3 mt-2 flex-wrap">
                                            <div className="flex items-center gap-1 bg-amber-50 text-amber-700 px-2 py-0.5 rounded-md">
                                                <Star className="w-3.5 h-3.5 fill-current" />
                                                <span className="text-sm font-bold">{(product.rating?.average || 0).toFixed(1)}</span>
                                                <span className="text-xs text-amber-600">({product.rating?.count || 0})</span>
                                            </div>
                                            {product.sku && (
                                                <span className="text-xs text-muted-foreground bg-gray-100 px-2 py-0.5 rounded font-mono">
                                                    SKU: {product.sku}
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Price */}
                                    <div className="flex items-baseline gap-3 flex-wrap">
                                        <span className="text-3xl font-extrabold text-gray-900">
                                            ₹{(product.basePrice || 0).toLocaleString('en-IN')}
                                        </span>
                                        {product.compareAtPrice && product.compareAtPrice > product.basePrice && (
                                            <>
                                                <span className="text-lg text-muted-foreground line-through">
                                                    ₹{product.compareAtPrice.toLocaleString('en-IN')}
                                                </span>
                                                <Badge className="bg-green-100 text-green-700 border-0 hover:bg-green-100 font-bold">
                                                    {Math.round(((product.compareAtPrice - product.basePrice) / product.compareAtPrice) * 100)}% OFF
                                                </Badge>
                                            </>
                                        )}
                                    </div>

                                    <Separator />

                                    {/* Analytics KPIs */}
                                    <div>
                                        <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3 flex items-center gap-2">
                                            <BarChart3 className="w-3.5 h-3.5" /> Performance Metrics
                                        </h3>
                                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                                            <KpiCard icon={Package} label="In Stock" value={(analytics?.currentStock ?? 0).toLocaleString()} color="blue" />
                                            <KpiCard icon={ShoppingCart} label="Units Sold" value={(analytics?.totalSales ?? 0).toLocaleString()} color="emerald" />
                                            <KpiCard icon={IndianRupee} label="Revenue" value={`₹${(analytics?.totalRevenue ?? 0).toLocaleString('en-IN')}`} color="amber" />
                                            <KpiCard icon={Eye} label="Total Views" value={(analytics?.totalViews ?? 0).toLocaleString()} color="violet" />
                                            <KpiCard icon={Heart} label="Wishlisted" value={(analytics?.wishlistCount ?? 0).toLocaleString()} color="rose" />
                                            <KpiCard icon={TrendingUp} label="Conversion" value={`${analytics?.conversionRate ?? '0.0'}%`} color="teal" />
                                        </div>
                                    </div>

                                    {/* Variants */}
                                    {product.variants?.length > 0 && (
                                        <div>
                                            <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2 flex items-center gap-2">
                                                <Layers className="w-3.5 h-3.5" /> Variants ({product.variants.length})
                                            </h3>
                                            <div className="flex flex-wrap gap-2">
                                                {product.variants.map((v: any) => (
                                                    <div
                                                        key={v._id || v.id}
                                                        className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-xs"
                                                    >
                                                        <p className="font-semibold text-gray-800">{v.name}</p>
                                                        <p className="text-muted-foreground">
                                                            ₹{v.price?.toLocaleString()} · {v.inventory?.available ?? 0} left
                                                        </p>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Description */}
                                    {product.description && (
                                        <div>
                                            <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2 flex items-center gap-2">
                                                <Tag className="w-3.5 h-3.5" /> Description
                                            </h3>
                                            <p className="text-sm text-gray-600 leading-relaxed line-clamp-4">
                                                {product.description}
                                            </p>
                                        </div>
                                    )}
                                </div>

                                {/* Sticky Action Bar */}
                                <div className="border-t bg-gray-50 p-4 md:p-5 flex-shrink-0">
                                    <div className="flex flex-wrap gap-2">
                                        <Button className="flex-1 min-w-[110px] gap-2 font-semibold" onClick={handleEdit}>
                                            <Edit className="w-4 h-4" /> Edit Product
                                        </Button>
                                        <Button
                                            variant="outline"
                                            className="flex-1 min-w-[110px] gap-2 font-semibold"
                                            onClick={handleStatusToggle}
                                        >
                                            <Power className={`w-4 h-4 ${product.status === 'active' ? 'text-red-500' : 'text-emerald-500'}`} />
                                            {product.status === 'active' ? 'Disable' : 'Enable'}
                                        </Button>
                                        <Link to={`/product/${product.slug}`} target="_blank" onClick={onClose} className="flex-shrink-0">
                                            <Button variant="secondary" className="gap-2 font-semibold">
                                                <ExternalLink className="w-4 h-4" /> Live
                                            </Button>
                                        </Link>
                                        <Button
                                            variant="destructive"
                                            size="icon"
                                            className="flex-shrink-0"
                                            onClick={handleDelete}
                                            title="Delete product"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </div>
                            </>
                        ) : null}
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

/* ── KPI Card ── */
const colorMap: Record<string, string> = {
    blue: 'bg-blue-50   text-blue-700   border-blue-100',
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    amber: 'bg-amber-50  text-amber-700  border-amber-100',
    violet: 'bg-violet-50 text-violet-700 border-violet-100',
    rose: 'bg-rose-50   text-rose-700   border-rose-100',
    teal: 'bg-teal-50   text-teal-700   border-teal-100',
};

const KpiCard = ({
    icon: Icon,
    label,
    value,
    color,
}: {
    icon: React.ElementType;
    label: string;
    value: string | number;
    color: string;
}) => (
    <div className={`flex items-start gap-2.5 p-3 rounded-xl border ${colorMap[color] ?? colorMap.blue}`}>
        <div className="p-1.5 rounded-lg bg-white/70 shadow-sm flex-shrink-0">
            <Icon className="w-3.5 h-3.5" />
        </div>
        <div className="min-w-0">
            <p className="text-[9px] font-bold uppercase tracking-widest opacity-60 leading-none mb-1">{label}</p>
            <p className="text-base font-extrabold leading-none truncate">{value}</p>
        </div>
    </div>
);

export default SellerProductDetailsDialog;
