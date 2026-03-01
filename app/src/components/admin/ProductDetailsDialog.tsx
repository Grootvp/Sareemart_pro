import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    X,
    Eye,
    Trash2,
    Package,
    BarChart3,
    ShoppingCart,
    Loader2,
    Star,
    ChevronLeft,
    ChevronRight,
    Heart,
    RefreshCw,
    IndianRupee,
    Tag,
    Layers,
    CheckCircle,
    XCircle,
    AlertTriangle,
    Building2,
    Clock,
    TrendingUp,
    Power,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { getAdminProduct, updateAdminProduct, deleteAdminProduct } from '@/lib/services/adminService';
import { formatCurrency } from '@/lib/utils';
import { toast } from 'sonner';

interface ProductDetailsDialogProps {
    productId: string | null;
    isOpen: boolean;
    onClose: () => void;
    onUpdate?: () => void;
}

export function ProductDetailsDialog({
    productId,
    isOpen,
    onClose,
    onUpdate,
}: ProductDetailsDialogProps) {
    const [product, setProduct] = useState<any>(null);
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(false);
    const [selectedImageIndex, setSelectedImageIndex] = useState(0);

    const loadProduct = useCallback(async () => {
        if (!productId) return;
        setLoading(true);
        setError(false);
        setProduct(null);
        setStats(null);
        setSelectedImageIndex(0);
        try {
            const res = await getAdminProduct(productId);
            if (res.success) {
                setProduct(res.data.product);
                setStats(res.data.stats);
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
        if (isOpen && productId) loadProduct();
    }, [isOpen, productId, loadProduct]);

    // Body scroll lock
    useEffect(() => {
        if (isOpen) document.body.style.overflow = 'hidden';
        else document.body.style.overflow = '';
        return () => { document.body.style.overflow = ''; };
    }, [isOpen]);

    // Escape key
    useEffect(() => {
        const handleKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
        if (isOpen) window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, [isOpen, onClose]);

    const prevImage = () => {
        if (!product?.images?.length) return;
        setSelectedImageIndex(i => (i === 0 ? product.images.length - 1 : i - 1));
    };
    const nextImage = () => {
        if (!product?.images?.length) return;
        setSelectedImageIndex(i => (i === product.images.length - 1 ? 0 : i + 1));
    };

    const handleStatusUpdate = async (status: string) => {
        if (!productId) return;
        try {
            await updateAdminProduct(productId, { status });
            toast.success(`Product marked as ${status}`);
            loadProduct();
            if (onUpdate) onUpdate();
        } catch {
            toast.error('Failed to update status');
        }
    };

    const handleDelete = async () => {
        if (!productId) return;
        if (!confirm('Are you sure you want to delete this product? This action cannot be undone.')) return;
        try {
            await deleteAdminProduct(productId);
            toast.success('Product deleted successfully');
            onClose();
            if (onUpdate) onUpdate();
        } catch {
            toast.error('Failed to delete product');
        }
    };

    const statusConfig: Record<string, { label: string; bg: string }> = {
        active: { label: 'Active', bg: 'bg-emerald-500' },
        inactive: { label: 'Inactive', bg: 'bg-gray-500' },
        draft: { label: 'Draft', bg: 'bg-blue-500' },
        pending: { label: 'Pending', bg: 'bg-amber-500' },
        rejected: { label: 'Rejected', bg: 'bg-red-500' },
    };
    const statusInfo = statusConfig[product?.status] ?? { label: product?.status ?? '', bg: 'bg-gray-400' };

    if (!isOpen) return null;

    return (
        <div
            style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 99999 }}
        >
            {/* Blurred backdrop */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                style={{
                    position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
                    backgroundColor: 'rgba(15, 15, 15, 0.75)',
                    backdropFilter: 'blur(10px)',
                    WebkitBackdropFilter: 'blur(10px)',
                }}
                onClick={onClose}
            />

            {/* Centering wrapper */}
            <div
                style={{
                    position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
                    display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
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
                    onClick={e => e.stopPropagation()}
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
                    <div
                        className="w-full md:w-[44%] flex-shrink-0 bg-gray-900 relative overflow-hidden"
                        style={{ minHeight: '260px' }}
                    >
                        <AnimatePresence mode="wait">
                            <motion.img
                                key={selectedImageIndex}
                                initial={{ opacity: 0, scale: 1.06 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.96 }}
                                transition={{ duration: 0.28 }}
                                src={
                                    product?.images?.[selectedImageIndex]?.url ||
                                    'https://images.unsplash.com/photo-1551488852-6e212463eeec?w=700'
                                }
                                alt={product?.name || 'Product'}
                                className="absolute inset-0 w-full h-full object-cover"
                                onError={(e) => {
                                    (e.target as HTMLImageElement).src =
                                        'https://images.unsplash.com/photo-1551488852-6e212463eeec?w=700';
                                }}
                            />
                        </AnimatePresence>

                        {/* Gradient overlay */}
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
                                <p className="text-muted-foreground font-medium animate-pulse">Loading product details...</p>
                            </div>
                        ) : error ? (
                            <div className="flex-1 flex flex-col items-center justify-center gap-4 py-16">
                                <Package className="w-12 h-12 text-muted-foreground/30" />
                                <p className="text-muted-foreground font-semibold">Unable to load product details</p>
                                <Button variant="outline" size="sm" onClick={loadProduct}>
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
                                            <span className="text-xs text-muted-foreground flex items-center gap-1 bg-gray-100 px-2 py-0.5 rounded">
                                                <Clock className="w-3 h-3" />
                                                {new Date(product.createdAt).toLocaleDateString()}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Price */}
                                    <div className="flex items-baseline gap-3 flex-wrap">
                                        <span className="text-3xl font-extrabold text-gray-900">
                                            {formatCurrency(product.basePrice || 0)}
                                        </span>
                                        {product.compareAtPrice && product.compareAtPrice > product.basePrice && (
                                            <>
                                                <span className="text-lg text-muted-foreground line-through">
                                                    {formatCurrency(product.compareAtPrice)}
                                                </span>
                                                <Badge className="bg-green-100 text-green-700 border-0 hover:bg-green-100 font-bold">
                                                    {Math.round(((product.compareAtPrice - product.basePrice) / product.compareAtPrice) * 100)}% OFF
                                                </Badge>
                                            </>
                                        )}
                                    </div>

                                    <Separator />

                                    {/* Shop Info */}
                                    {product.shop && (
                                        <div className="flex items-center gap-3 bg-gray-50 rounded-xl p-3 border border-gray-100">
                                            <div className="relative">
                                                <Avatar className="h-10 w-10 border-2 border-white shadow-md">
                                                    <AvatarImage src={product.shop?.logo} />
                                                    <AvatarFallback className="bg-purple-100 text-purple-700 font-bold">
                                                        {product.shop?.name?.charAt(0)}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <div className="absolute -bottom-0.5 -right-0.5 bg-green-500 h-3 w-3 rounded-full border-2 border-white" title="Verified Seller" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="font-semibold text-sm text-gray-900 flex items-center gap-1.5">
                                                    <Building2 className="w-3.5 h-3.5 text-purple-500" />
                                                    {product.shop?.name || 'Unknown Shop'}
                                                </p>
                                                <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                                                    <span className="flex items-center text-amber-500 font-bold">
                                                        <Star className="w-3 h-3 fill-current mr-0.5" />
                                                        {typeof product.shop?.rating === 'object' ? product.shop?.rating?.average : product.shop?.rating || '4.5'}
                                                    </span>
                                                    <span>· {product.shop?.totalSales || 0} sales</span>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Performance KPIs (same as seller) */}
                                    <div>
                                        <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3 flex items-center gap-2">
                                            <BarChart3 className="w-3.5 h-3.5" /> Performance Metrics
                                        </h3>
                                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                                            <KpiCard icon={Package} label="In Stock" value={(product.inventory?.available ?? 0).toLocaleString()} color="blue" />
                                            <KpiCard icon={ShoppingCart} label="Units Sold" value={(stats?.orders ?? 0).toLocaleString()} color="emerald" />
                                            <KpiCard icon={IndianRupee} label="Revenue" value={formatCurrency(stats?.revenue ?? 0)} color="amber" />
                                            <KpiCard icon={Eye} label="Total Views" value={(product.viewCount ?? 0).toLocaleString()} color="violet" />
                                            <KpiCard icon={Heart} label="Wishlisted" value={(stats?.wishlisted ?? 0).toLocaleString()} color="rose" />
                                            <KpiCard icon={TrendingUp} label="Conversion" value={`${stats?.conversionRate ?? '0.0'}%`} color="teal" />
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
                                                            {formatCurrency(v.price)} · {v.inventory?.available ?? 0} left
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

                                    {/* Attributes */}
                                    {product.attributes?.length > 0 && (
                                        <div>
                                            <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2">Details</h3>
                                            <div className="grid grid-cols-2 gap-2">
                                                {product.attributes.map((attr: any, i: number) => (
                                                    <div key={i} className="bg-gray-50 border border-gray-100 rounded-lg px-3 py-2">
                                                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">{attr.name}</p>
                                                        <p className="text-sm font-medium text-gray-800">{attr.value}</p>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Sticky Action Bar */}
                                <div className="border-t bg-gray-50 p-4 md:p-5 flex-shrink-0">
                                    <div className="flex flex-wrap gap-2">
                                        {/* Approve / Reject for pending */}
                                        {product.status === 'pending' && (
                                            <>
                                                <Button
                                                    className="flex-1 min-w-[110px] gap-2 font-semibold bg-emerald-600 hover:bg-emerald-700 text-white"
                                                    onClick={() => handleStatusUpdate('active')}
                                                >
                                                    <CheckCircle className="w-4 h-4" /> Approve
                                                </Button>
                                                <Button
                                                    variant="destructive"
                                                    className="flex-1 min-w-[110px] gap-2 font-semibold"
                                                    onClick={() => handleStatusUpdate('rejected')}
                                                >
                                                    <XCircle className="w-4 h-4" /> Reject
                                                </Button>
                                            </>
                                        )}

                                        {/* Activate / Deactivate for non-pending */}
                                        {product.status !== 'pending' && (
                                            <Button
                                                variant="outline"
                                                className="flex-1 min-w-[110px] gap-2 font-semibold"
                                                onClick={() => handleStatusUpdate(product.status === 'active' ? 'inactive' : 'active')}
                                            >
                                                <Power className={`w-4 h-4 ${product.status === 'active' ? 'text-red-500' : 'text-emerald-500'}`} />
                                                {product.status === 'active' ? 'Deactivate' : 'Activate'}
                                            </Button>
                                        )}

                                        {/* Delete */}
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

                                    {product.updatedAt && (
                                        <p className="text-[10px] text-muted-foreground mt-2 text-right">
                                            Last updated: {new Date(product.updatedAt).toLocaleString()}
                                        </p>
                                    )}
                                </div>
                            </>
                        ) : null}
                    </div>
                </motion.div>
            </div>
        </div>
    );
}

/* ── KPI Card (same as seller) ── */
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
