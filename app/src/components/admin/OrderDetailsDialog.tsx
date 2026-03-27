import { useEffect, useState } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { getAdminOrder, updateAdminOrder } from '@/lib/services/adminService';
import { toast } from 'sonner';
import {
    Package, Truck, CheckCircle, Clock, User, MapPin,
    Phone, Mail, XCircle, IndianRupee, ShoppingBag,
    Calendar, X, ArrowRight, CreditCard, Hash, Building2,
} from 'lucide-react';

/* ─── Status config ─── */
const STATUS_CFG: Record<string, {
    label: string; gradient: string; lightBg: string;
    text: string; border: string; dot: string; icon: any;
}> = {
    pending: { label: 'Pending', gradient: 'from-amber-500 to-orange-500', lightBg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', dot: 'bg-amber-400', icon: Clock },
    processing: { label: 'Processing', gradient: 'from-blue-500 to-indigo-600', lightBg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', dot: 'bg-blue-500', icon: Package },
    shipped: { label: 'Shipped', gradient: 'from-indigo-500 to-violet-600', lightBg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-200', dot: 'bg-indigo-500', icon: Truck },
    delivered: { label: 'Delivered', gradient: 'from-emerald-500 to-teal-600', lightBg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', dot: 'bg-emerald-500', icon: CheckCircle },
    cancelled: { label: 'Cancelled', gradient: 'from-red-500 to-rose-600', lightBg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200', dot: 'bg-red-500', icon: XCircle },
    confirmed: { label: 'Confirmed', gradient: 'from-teal-500 to-cyan-600', lightBg: 'bg-teal-50', text: 'text-teal-700', border: 'border-teal-200', dot: 'bg-teal-500', icon: CheckCircle },
};

const STEPS = [
    { id: 'pending', label: 'Placed', icon: Clock },
    { id: 'processing', label: 'Processing', icon: Package },
    { id: 'shipped', label: 'Shipped', icon: Truck },
    { id: 'delivered', label: 'Delivered', icon: CheckCircle },
];

const NEXT_ACTION: Record<string, { label: string; status: string; gradient: string }> = {
    pending: { label: 'Mark as Processing', status: 'processing', gradient: 'from-blue-500 to-indigo-600' },
    processing: { label: 'Mark as Shipped', status: 'shipped', gradient: 'from-indigo-500 to-violet-600' },
    shipped: { label: 'Mark as Delivered', status: 'delivered', gradient: 'from-emerald-500 to-teal-600' },
};

const safeStr = (v: any): string => {
    if (!v) return '';
    if (typeof v === 'string') return v;
    if (typeof v === 'number') return String(v);
    return JSON.stringify(v);
};

const variantLabel = (v: any): string => {
    if (!v) return '';
    if (typeof v === 'string') return v;
    if (v.name) return v.name;
    if (v.sku) return v.sku;
    if (Array.isArray(v.options)) return v.options.map((o: any) => o?.value || o?.name || safeStr(o)).filter(Boolean).join(' · ');
    return '';
};

interface OrderDetailsDialogProps {
    orderId: string | null;
    isOpen: boolean;
    onClose: () => void;
    onUpdate?: () => void;
}

export function OrderDetailsDialog({ orderId, isOpen, onClose, onUpdate }: OrderDetailsDialogProps) {
    const [order, setOrder] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [updating, setUpdating] = useState(false);

    useEffect(() => {
        if (isOpen && orderId) loadOrder();
        else setOrder(null);
    }, [isOpen, orderId]);

    const loadOrder = async () => {
        if (!orderId) return;
        setLoading(true);
        try {
            const res = await getAdminOrder(orderId);
            if (res.success) {
                setOrder(res.data.order);
            } else {
                throw new Error('Order not found');
            }
        } catch (err: any) {
            toast.error(err?.response?.data?.error || 'Failed to load order details');
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (status: string) => {
        if (!orderId) return;
        setUpdating(true);
        try {
            await updateAdminOrder(orderId, { status });
            toast.success(`Order marked as ${status}`);
            loadOrder();
            onUpdate?.();
        } catch {
            toast.error('Failed to update status');
        } finally {
            setUpdating(false);
        }
    };

    const cfg = STATUS_CFG[order?.status] || STATUS_CFG.pending;
    const StatusIcon = cfg.icon;
    const nextAction = order ? NEXT_ACTION[order.status] : null;
    const stepIdx = STEPS.findIndex(s => s.id === order?.status);

    const payment = order?.payments?.[0];
    const payStatus = safeStr(payment?.status || order?.paymentStatus || 'pending');
    const payMethod = safeStr(payment?.method || order?.paymentMethod || '');
    const isPaid = ['paid', 'completed'].includes(payStatus.toLowerCase());

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-2xl p-0 gap-0 overflow-hidden rounded-2xl border-0 shadow-2xl max-h-[92vh] flex flex-col">

                {/* ══ Gradient Header ══ */}
                <div className={`bg-gradient-to-br ${cfg.gradient} relative overflow-hidden flex-shrink-0`}>
                    {/* Decorative blobs */}
                    <div className="absolute -top-8 -right-8 w-36 h-36 bg-white/10 rounded-full" />
                    <div className="absolute -bottom-10 right-20 w-24 h-24 bg-white/10 rounded-full" />
                    <div className="absolute top-4 left-1/2 w-16 h-16 bg-white/5 rounded-full" />

                    <div className="relative px-6 pt-5 pb-6">
                        {/* Top row */}
                        <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 bg-white/20 rounded-xl flex items-center justify-center">
                                    <StatusIcon className="w-4 h-4 text-white" />
                                </div>
                                <span className="text-white/70 text-xs font-semibold uppercase tracking-widest">Admin · Order Details</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur-sm text-white text-xs font-bold px-3 py-1.5 rounded-full border border-white/30">
                                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                                    {cfg.label}
                                </span>
                                <button
                                    onClick={onClose}
                                    className="w-7 h-7 bg-white/20 hover:bg-white/30 rounded-lg flex items-center justify-center transition-colors"
                                >
                                    <X className="w-3.5 h-3.5 text-white" />
                                </button>
                            </div>
                        </div>

                        {/* Order number + date */}
                        <h2 className="text-white text-2xl font-bold tracking-tight mb-1">
                            {order?.orderNumber || (orderId ? `#${orderId.substring(0, 8).toUpperCase()}` : '...')}
                        </h2>
                        <div className="flex items-center gap-4 flex-wrap">
                            {order?.createdAt && (
                                <div className="flex items-center gap-1.5">
                                    <Calendar className="w-3.5 h-3.5 text-white/60" />
                                    <span className="text-white/70 text-sm">
                                        {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                                    </span>
                                </div>
                            )}
                            {order?.items?.length > 0 && (
                                <div className="flex items-center gap-1.5">
                                    <ShoppingBag className="w-3.5 h-3.5 text-white/60" />
                                    <span className="text-white/70 text-sm">{order.items.length} item{order.items.length !== 1 ? 's' : ''}</span>
                                </div>
                            )}
                            {order?.total > 0 && (
                                <div className="flex items-center gap-1.5">
                                    <IndianRupee className="w-3.5 h-3.5 text-white/60" />
                                    <span className="text-white font-bold text-sm">₹{order.total.toLocaleString()}</span>
                                </div>
                            )}
                            {/* Shop info in header */}
                            {order?.shop?.name && (
                                <div className="flex items-center gap-1.5">
                                    <Building2 className="w-3.5 h-3.5 text-white/60" />
                                    <span className="text-white/70 text-sm">{order.shop.name}</span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Status Timeline (inside header) */}
                    {order && order.status !== 'cancelled' && (
                        <div className="px-6 pb-5">
                            <div className="bg-white/10 backdrop-blur-sm rounded-2xl px-4 py-3">
                                <div className="flex items-center justify-between">
                                    {STEPS.map((step, i) => {
                                        const Icon = step.icon;
                                        const done = stepIdx >= 0 && i <= stepIdx;
                                        const current = i === stepIdx;
                                        return (
                                            <div key={step.id} className="flex flex-col items-center relative flex-1">
                                                {i < STEPS.length - 1 && (
                                                    <div className={`absolute top-4 left-1/2 w-full h-0.5 ${i < stepIdx ? 'bg-white' : 'bg-white/20'}`} />
                                                )}
                                                <div className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all ${done ? 'bg-white border-white' : 'bg-white/10 border-white/30'
                                                    } ${current ? 'ring-4 ring-white/20 scale-110' : ''}`}>
                                                    <Icon className={`w-3.5 h-3.5 ${done ? cfg.text : 'text-white/50'}`} />
                                                </div>
                                                <span className={`text-[10px] mt-1.5 font-semibold text-center ${done ? 'text-white' : 'text-white/40'}`}>
                                                    {step.label}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* ══ Body ══ */}
                <div className="overflow-y-auto flex-1 bg-gray-50/50">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-20 gap-4">
                            <div className="relative">
                                <div className="w-14 h-14 rounded-full border-4 border-purple-100 border-t-purple-600 animate-spin" />
                                <ShoppingBag className="w-5 h-5 text-purple-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                            </div>
                            <p className="text-muted-foreground text-sm animate-pulse">Loading order details...</p>
                        </div>
                    ) : !order ? (
                        <div className="text-center py-20">
                            <ShoppingBag className="w-14 h-14 text-gray-200 mx-auto mb-3" />
                            <p className="text-gray-400 font-medium">Order not found</p>
                        </div>
                    ) : (
                        <div className="p-5 space-y-4">

                            {/* ── Row 1: Customer + Address ── */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                                {/* Customer Card */}
                                <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-3 flex items-center gap-1.5">
                                        <User className="w-3 h-3" /> Customer
                                    </p>
                                    <div className="flex items-center gap-3 mb-3">
                                        <div className="w-11 h-11 rounded-full bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center text-white font-bold text-base shadow-md flex-shrink-0">
                                            {(order.user?.name || 'G')[0].toUpperCase()}
                                        </div>
                                        <div className="min-w-0">
                                            <p className="font-bold text-sm text-gray-900 truncate">{order.user?.name || 'Guest'}</p>
                                            <p className="text-[11px] text-muted-foreground">Customer</p>
                                        </div>
                                    </div>
                                    <div className="space-y-2 pt-2 border-t border-gray-50">
                                        {order.user?.email && (
                                            <div className="flex items-center gap-2 text-xs text-gray-600">
                                                <div className="w-6 h-6 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                                    <Mail className="w-3 h-3 text-gray-400" />
                                                </div>
                                                <span className="truncate">{order.user.email}</span>
                                            </div>
                                        )}
                                        {order.user?.phone && (
                                            <div className="flex items-center gap-2 text-xs text-gray-600">
                                                <div className="w-6 h-6 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                                    <Phone className="w-3 h-3 text-gray-400" />
                                                </div>
                                                <span>{order.user.phone}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Shipping Address Card */}
                                <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-3 flex items-center gap-1.5">
                                        <MapPin className="w-3 h-3" /> Delivery Address
                                    </p>
                                    {order.shippingAddress ? (
                                        <div className="space-y-1">
                                            <p className="font-bold text-sm text-gray-900">
                                                {order.shippingAddress.fullName || order.user?.name}
                                            </p>
                                            <p className="text-xs text-gray-600 leading-relaxed">
                                                {[
                                                    order.shippingAddress.street || order.shippingAddress.addressLine1,
                                                    order.shippingAddress.city,
                                                    order.shippingAddress.state,
                                                    order.shippingAddress.zipCode || order.shippingAddress.pincode,
                                                    order.shippingAddress.country,
                                                ].filter(Boolean).join(', ')}
                                            </p>
                                            {order.shippingAddress.phone && (
                                                <div className="flex items-center gap-1.5 pt-2 mt-1 border-t border-gray-50">
                                                    <Phone className="w-3 h-3 text-gray-400" />
                                                    <span className="text-xs text-gray-600">{order.shippingAddress.phone}</span>
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-center justify-center h-20 text-center">
                                            <MapPin className="w-8 h-8 text-gray-200 mb-1" />
                                            <p className="text-xs text-muted-foreground">No address provided</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* ── Order Items ── */}
                            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                                <div className="px-5 py-3.5 border-b border-gray-50 flex items-center justify-between">
                                    <p className="font-bold text-sm text-gray-800 flex items-center gap-2">
                                        <ShoppingBag className="w-4 h-4 text-purple-500" />
                                        Order Items
                                    </p>
                                    <span className="text-xs font-bold bg-purple-50 text-purple-700 px-2.5 py-1 rounded-full border border-purple-100">
                                        {order.items?.length || 0} item{(order.items?.length || 0) !== 1 ? 's' : ''}
                                    </span>
                                </div>
                                <div className="divide-y divide-gray-50">
                                    {order.items?.map((item: any, i: number) => {
                                        const imgSrc = item.image || item.product?.images?.[0]?.url || '';
                                        const name = item.name || item.product?.name || 'Product';
                                        const price = item.price || 0;
                                        const qty = item.quantity || 1;
                                        const vLabel = variantLabel(item.variant);
                                        const shopName = item.product?.shop?.name || item.shop?.name;
                                        return (
                                            <div key={i} className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50/80 transition-colors">
                                                {/* Product image */}
                                                <div className="w-14 h-14 rounded-xl overflow-hidden bg-gray-100 border border-gray-200 flex-shrink-0 shadow-sm">
                                                    {imgSrc ? (
                                                        <img
                                                            src={imgSrc}
                                                            alt={name}
                                                            className="w-full h-full object-cover"
                                                            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                                                        />
                                                    ) : (
                                                        <div className={`w-full h-full bg-gradient-to-br ${cfg.gradient} opacity-30 flex items-center justify-center`}>
                                                            <ShoppingBag className="w-5 h-5 text-white" />
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Details */}
                                                <div className="flex-1 min-w-0">
                                                    <p className="font-semibold text-sm text-gray-800 truncate">{name}</p>
                                                    {shopName && (
                                                        <p className="text-[11px] text-muted-foreground flex items-center gap-1">
                                                            <Building2 className="w-3 h-3" /> {shopName}
                                                        </p>
                                                    )}
                                                    <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                                                        <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-100 px-2 py-0.5 rounded-full">
                                                            Qty: {qty}
                                                        </span>
                                                        {vLabel && (
                                                            <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-medium">
                                                                {vLabel}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Price */}
                                                <div className="text-right flex-shrink-0">
                                                    <p className="font-bold text-sm text-gray-900">₹{price.toLocaleString()}</p>
                                                    {qty > 1 && (
                                                        <p className="text-[10px] text-muted-foreground mt-0.5">
                                                            ₹{(price * qty).toLocaleString()} total
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* ── Row 2: Payment Summary + Admin Actions ── */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                                {/* Payment Summary */}
                                <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-3 flex items-center gap-1.5">
                                        <CreditCard className="w-3 h-3" /> Payment Summary
                                    </p>
                                    <div className="space-y-2">
                                        {[
                                            { label: 'Subtotal', value: order.subtotal || order.total || 0 },
                                            { label: 'Shipping', value: order.shippingCost || order.shipping || 0 },
                                            { label: 'Tax', value: order.tax || 0 },
                                        ].map(row => (
                                            <div key={row.label} className="flex justify-between text-sm text-gray-600">
                                                <span>{row.label}</span>
                                                <span className="font-medium">₹{row.value.toLocaleString()}</span>
                                            </div>
                                        ))}
                                        {(order.discount || 0) > 0 && (
                                            <div className="flex justify-between text-sm text-emerald-600">
                                                <span>Discount</span>
                                                <span className="font-medium">-₹{order.discount.toLocaleString()}</span>
                                            </div>
                                        )}
                                        <div className="h-px bg-gray-100 my-1" />
                                        <div className="flex justify-between font-bold text-base text-gray-900">
                                            <span>Total</span>
                                            <span>₹{(order.total || 0).toLocaleString()}</span>
                                        </div>
                                    </div>

                                    {/* Payment status chip */}
                                    <div className={`mt-3 flex items-center justify-between p-3 rounded-xl border ${isPaid ? 'bg-emerald-50 border-emerald-100' : 'bg-amber-50 border-amber-100'}`}>
                                        <div className="flex items-center gap-2">
                                            <CreditCard className={`w-3.5 h-3.5 ${isPaid ? 'text-emerald-500' : 'text-amber-500'}`} />
                                            <span className="text-xs font-semibold text-gray-600">Payment</span>
                                        </div>
                                        <div className="text-right">
                                            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${isPaid ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                                                {payStatus.toUpperCase()}
                                            </span>
                                            {payMethod && (
                                                <p className="text-[10px] text-muted-foreground mt-0.5">via {payMethod}</p>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Admin Status Update Actions */}
                                <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex flex-col">
                                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-3 flex items-center gap-1.5">
                                        <ArrowRight className="w-3 h-3" /> Update Status
                                    </p>

                                    <div className="flex-1 flex flex-col gap-2 justify-center">
                                        {nextAction ? (
                                            <button
                                                disabled={updating}
                                                onClick={() => handleStatusUpdate(nextAction.status)}
                                                className={`w-full py-3 rounded-xl text-sm font-bold text-white bg-gradient-to-r ${nextAction.gradient} shadow-md hover:shadow-lg hover:opacity-90 transition-all flex items-center justify-center gap-2 disabled:opacity-60`}
                                            >
                                                {updating ? (
                                                    <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                                                ) : (
                                                    <>
                                                        {nextAction.status === 'processing' && <Package className="w-4 h-4" />}
                                                        {nextAction.status === 'shipped' && <Truck className="w-4 h-4" />}
                                                        {nextAction.status === 'delivered' && <CheckCircle className="w-4 h-4" />}
                                                        {nextAction.label}
                                                    </>
                                                )}
                                            </button>
                                        ) : (
                                            <div className={`w-full py-3 rounded-xl text-sm font-bold text-center ${cfg.lightBg} ${cfg.text} border ${cfg.border}`}>
                                                <StatusIcon className="w-4 h-4 inline mr-2" />
                                                {cfg.label}
                                            </div>
                                        )}

                                        {/* Admin-specific: allow jumping to any status */}
                                        {order.status !== 'cancelled' && order.status !== 'delivered' && (
                                            <button
                                                disabled={updating}
                                                onClick={() => handleStatusUpdate('cancelled')}
                                                className="w-full py-2.5 rounded-xl text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 transition-all flex items-center justify-center gap-1.5 disabled:opacity-60"
                                            >
                                                <XCircle className="w-3.5 h-3.5" />
                                                Cancel Order
                                            </button>
                                        )}

                                        {/* Admin extra: force-deliver if stuck in shipped */}
                                        {order.status === 'shipped' && (
                                            <button
                                                disabled={updating}
                                                onClick={() => handleStatusUpdate('delivered')}
                                                className="w-full py-2.5 rounded-xl text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-all flex items-center justify-center gap-1.5 disabled:opacity-60"
                                            >
                                                <CheckCircle className="w-3.5 h-3.5" />
                                                Force Deliver
                                            </button>
                                        )}

                                        {/* Order ID reference */}
                                        <div className="mt-auto pt-3 border-t border-gray-50">
                                            <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                                                <Hash className="w-3 h-3" />
                                                <span className="font-mono truncate">{order._id}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
