import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ShoppingBag, MapPin, CreditCard, CheckCircle2, ChevronRight, Plus, Truck, Shield,
    ArrowLeft, Smartphone, Wallet, Banknote, Mail, MessageSquare, Phone, Package,
    X, Edit2, Check, RefreshCw, Minus, Trash2, Tag, Star, Clock, Landmark, Calendar
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useCartStore, useAuthStore } from '@/store';
import { toast } from 'sonner';
import { createOrder } from '@/lib/services/orderService';

/* ── Pincode → City/State auto-detect ── */
const pincodeDB: Record<string, { city: string; state: string; days: number }> = {
    '400001': { city: 'Mumbai', state: 'Maharashtra', days: 3 },
    '400002': { city: 'Mumbai', state: 'Maharashtra', days: 3 },
    '110001': { city: 'New Delhi', state: 'Delhi', days: 4 },
    '560001': { city: 'Bangalore', state: 'Karnataka', days: 3 },
    '560066': { city: 'Bangalore', state: 'Karnataka', days: 3 },
    '600001': { city: 'Chennai', state: 'Tamil Nadu', days: 4 },
    '500001': { city: 'Hyderabad', state: 'Telangana', days: 4 },
    '700001': { city: 'Kolkata', state: 'West Bengal', days: 5 },
    '380001': { city: 'Ahmedabad', state: 'Gujarat', days: 4 },
    '411001': { city: 'Pune', state: 'Maharashtra', days: 3 },
    '302001': { city: 'Jaipur', state: 'Rajasthan', days: 5 },
    '226001': { city: 'Lucknow', state: 'Uttar Pradesh', days: 5 },
    '682001': { city: 'Kochi', state: 'Kerala', days: 4 },
    '641001': { city: 'Coimbatore', state: 'Tamil Nadu', days: 4 },
    '625001': { city: 'Madurai', state: 'Tamil Nadu', days: 4 },
    '636001': { city: 'Salem', state: 'Tamil Nadu', days: 4 },
};
const regionPrefixMap: Record<string, { city: string; state: string }> = {
    '11': { city: 'Delhi', state: 'Delhi' }, '40': { city: 'Maharashtra', state: 'Maharashtra' },
    '56': { city: 'Karnataka', state: 'Karnataka' }, '60': { city: 'Tamil Nadu', state: 'Tamil Nadu' },
    '50': { city: 'Telangana', state: 'Telangana' }, '70': { city: 'West Bengal', state: 'West Bengal' },
    '30': { city: 'Rajasthan', state: 'Rajasthan' }, '38': { city: 'Gujarat', state: 'Gujarat' },
    '22': { city: 'Uttar Pradesh', state: 'Uttar Pradesh' }, '68': { city: 'Kerala', state: 'Kerala' },
    '62': { city: 'Tamil Nadu', state: 'Tamil Nadu' }, '63': { city: 'Tamil Nadu', state: 'Tamil Nadu' },
    '64': { city: 'Tamil Nadu', state: 'Tamil Nadu' },
};
const lookupPincode = (pin: string) => {
    if (pin.length !== 6) return null;
    const exact = pincodeDB[pin];
    if (exact) return exact;
    const region = regionPrefixMap[pin.substring(0, 2)];
    if (region) return { ...region, days: 5 };
    return { city: 'India', state: '', days: 7 };
};

/* ── Demo addresses ── */
interface Address {
    id: string; label: string; name: string; phone: string; line1: string; line2: string;
    city: string; state: string; pincode: string; landmark: string; isDefault: boolean;
}
const demoAddresses: Address[] = [
    { id: '1', label: 'Home', name: 'Priya Sharma', phone: '9876543210', line1: '45 Green Park, Near Central Market', line2: '', city: 'Mumbai', state: 'Maharashtra', pincode: '400001', landmark: 'Opposite SBI Bank', isDefault: true },
    { id: '2', label: 'Office', name: 'Priya Sharma', phone: '9876543210', line1: '12th Floor, Tech Park, Whitefield', line2: 'Outer Ring Road', city: 'Bangalore', state: 'Karnataka', pincode: '560066', landmark: '', isDefault: false },
];

/* ── Payment methods ── */
const paymentMethods = [
    { id: 'upi', icon: Smartphone, label: 'UPI', desc: 'Google Pay, PhonePe, Paytm', color: '#22c55e', fee: 0, recommended: true },
    { id: 'card', icon: CreditCard, label: 'Credit / Debit Card', desc: 'Visa, Mastercard, RuPay', color: '#3b82f6', fee: 0, recommended: false },
    { id: 'netbanking', icon: Wallet, label: 'Net Banking', desc: 'All major banks supported', color: '#8b5cf6', fee: 0, recommended: false },
    { id: 'wallet', icon: Wallet, label: 'Wallet', desc: 'Paytm, Amazon Pay, Mobikwik', color: '#f97316', fee: 0, recommended: false },
    { id: 'emi', icon: Calendar, label: 'EMI / Pay Later', desc: 'No cost EMI available', color: '#06b6d4', fee: 0, recommended: false },
    { id: 'cod', icon: Banknote, label: 'Cash on Delivery', desc: 'Pay when you receive', color: '#10b981', fee: 49, recommended: false },
];

const steps = [
    { id: 1, label: 'Order Summary', icon: ShoppingBag },
    { id: 2, label: 'Address', icon: MapPin },
    { id: 3, label: 'Payment', icon: CreditCard },
    { id: 4, label: 'Confirm', icon: CheckCircle2 },
];

const generateCaptcha = () => {
    const a = Math.floor(Math.random() * 10) + 1;
    const b = Math.floor(Math.random() * 10) + 1;
    return { question: `${a} + ${b} = ?`, answer: String(a + b) };
};

const emptyAddr: Omit<Address, 'id' | 'isDefault'> = { label: '', name: '', phone: '', line1: '', line2: '', city: '', state: '', pincode: '', landmark: '' };

/* ══════════════════════════════════════════════ */
const CheckoutPage = () => {
    const { cart, clearCart, removeItem, updateQuantity, applyOffer } = useCartStore();
    const { isAuthenticated, user } = useAuthStore();
    const navigate = useNavigate();

    const [step, setStep] = useState(1);
    const [addresses, setAddresses] = useState<Address[]>(demoAddresses);
    const [selectedAddr, setSelectedAddr] = useState(demoAddresses[0]?.id || '');
    const [showAddrForm, setShowAddrForm] = useState(false);
    const [editAddrId, setEditAddrId] = useState<string | null>(null);
    const [addrForm, setAddrForm] = useState(emptyAddr);

    const [selectedPay, setSelectedPay] = useState('upi');
    const [saveCard, setSaveCard] = useState(false);
    const [couponCode, setCouponCode] = useState('');

    const [captcha, setCaptcha] = useState(generateCaptcha());
    const [captchaInput, setCaptchaInput] = useState('');
    const [captchaOk, setCaptchaOk] = useState(false);

    const [orderPlaced, setOrderPlaced] = useState(false);
    const [orderId, setOrderId] = useState('');
    const [processing, setProcessing] = useState(false);
    const [orderedItems, setOrderedItems] = useState<any[]>([]);
    const [showConfetti, setShowConfetti] = useState(false);
    const [anim, setAnim] = useState(0);

    useEffect(() => {
        if (!isAuthenticated) { navigate('/auth/login'); return; }
        if (!orderPlaced && (!cart || cart.items.length === 0)) navigate('/cart');
    }, [isAuthenticated, cart, navigate, orderPlaced]);

    // Sequenced success animation
    useEffect(() => {
        if (!orderPlaced) return;
        const t = [
            setTimeout(() => setAnim(1), 300), setTimeout(() => setShowConfetti(true), 600),
            setTimeout(() => setAnim(2), 1000), setTimeout(() => setAnim(3), 1600),
            setTimeout(() => setAnim(4), 2200), setTimeout(() => setAnim(5), 3000),
        ];
        return () => t.forEach(clearTimeout);
    }, [orderPlaced]);

    // Auto-fill city/state when pincode changes in address form
    useEffect(() => {
        if (addrForm.pincode.length === 6) {
            const r = lookupPincode(addrForm.pincode);
            if (r && r.city !== 'India') setAddrForm(f => ({ ...f, city: r.city, state: r.state }));
        }
    }, [addrForm.pincode]);

    const payMethod = paymentMethods.find(p => p.id === selectedPay)!;
    const addr = addresses.find(a => a.id === selectedAddr);
    const platformFee = 10;
    const codFee = selectedPay === 'cod' ? 49 : 0;
    const grandTotal = (cart?.total || 0) + platformFee + codFee;
    const deliveryDate = useMemo(() => {
        const d = new Date(); d.setDate(d.getDate() + (addr ? (lookupPincode(addr.pincode)?.days || 5) : 5));
        return d.toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' });
    }, [addr]);

    if (!orderPlaced && (!cart || cart.items.length === 0)) return null;

    /* ── Handlers ── */
    const handleAddrSave = () => {
        const { name, phone, line1, city, state, pincode } = addrForm;
        if (!name || !phone || !line1 || !city || !state || !pincode) { toast.error('Fill all required fields'); return; }
        if (phone.length !== 10) { toast.error('Enter valid 10-digit phone'); return; }
        if (pincode.length !== 6) { toast.error('Enter valid 6-digit pincode'); return; }
        if (editAddrId) {
            setAddresses(prev => prev.map(a => a.id === editAddrId ? { ...a, ...addrForm } : a));
            toast.success('Address updated');
        } else {
            const a: Address = { ...addrForm, id: `addr-${Date.now()}`, isDefault: addresses.length === 0 };
            setAddresses(prev => [...prev, a]);
            setSelectedAddr(a.id);
            toast.success('Address added');
        }
        setShowAddrForm(false); setEditAddrId(null); setAddrForm(emptyAddr);
    };

    const handleAddrEdit = (a: Address) => {
        setAddrForm({ label: a.label, name: a.name, phone: a.phone, line1: a.line1, line2: a.line2, city: a.city, state: a.state, pincode: a.pincode, landmark: a.landmark });
        setEditAddrId(a.id); setShowAddrForm(true);
    };
    const handleAddrDelete = (id: string) => {
        setAddresses(prev => prev.filter(a => a.id !== id));
        if (selectedAddr === id) setSelectedAddr(addresses[0]?.id || '');
        toast.success('Address removed');
    };

    const handleConfirmOrder = async () => {
        if (!cart || !addr) return;

        setProcessing(true);
        try {
            // Construct payload for API
            const orderPayload = {
                items: cart.items.map(item => ({
                    product: item.product?._id || item.productId, // Handle both if populated or not
                    variant: item.variant ? {
                        sku: item.variant.id || item.variant.sku // Ensure SKU is passed
                    } : undefined,
                    quantity: item.quantity
                })),
                shippingAddress: {
                    name: addr.name,
                    phone: addr.phone,
                    addressLine1: addr.line1,
                    addressLine2: addr.line2,
                    city: addr.city,
                    state: addr.state,
                    pincode: addr.pincode,
                    landmark: addr.landmark,
                    type: addr.label.toLowerCase()
                },
                billingAddress: { // Use same as shipping for now
                    name: addr.name,
                    phone: addr.phone,
                    addressLine1: addr.line1,
                    addressLine2: addr.line2,
                    city: addr.city,
                    state: addr.state,
                    pincode: addr.pincode,
                    landmark: addr.landmark,
                    type: addr.label.toLowerCase()
                },
                paymentMethod: selectedPay,
                couponCode: couponCode || undefined
            };

            const response = await createOrder(orderPayload);

            if (response.success) {
                setOrderedItems(cart.items.map(i => ({ ...i })));
                setOrderId(response.data.order.orderNumber);

                // Keep animation logic
                setAnim(0); setShowConfetti(false);
                setOrderPlaced(true);
                clearCart();
            } else {
                toast.error(response.error || 'Failed to place order');
            }
        } catch (error: any) {
            console.error('Order creation failed:', error);
            toast.error(error.response?.data?.error || 'Failed to place order. Please try again.');
        } finally {
            setProcessing(false);
        }
    };

    /* ── Confetti data ── */
    const confettiColors = ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#FF9FF3', '#F368E0', '#10ac84', '#ee5a24', '#6c5ce7', '#e17055'];
    const particles = useMemo(() => Array.from({ length: 50 }, (_, i) => ({
        id: i, x: Math.random() * 100, delay: Math.random() * 0.8, dur: 2 + Math.random() * 2,
        size: 6 + Math.random() * 10, color: confettiColors[i % 10], rot: Math.random() * 360, type: i % 3,
    })), []);

    /* ══════════ STEP 5 + 6: FULL-PAGE SUCCESS ══════════ */
    if (orderPlaced) {
        const trackSteps = [
            { label: 'Order Confirmed', icon: Check, done: true, time: 'Just now' },
            { label: 'Payment Received', icon: CreditCard, done: true, time: 'Just now' },
            { label: 'Packed', icon: Package, done: false, time: 'Expected tomorrow' },
            { label: 'Shipped', icon: Truck, done: false, time: `Expected ${deliveryDate}` },
            { label: 'Delivered', icon: MapPin, done: false, time: `By ${deliveryDate}` },
        ];
        return (
            <div className="fixed inset-0 z-[200] overflow-y-auto" style={{ background: 'linear-gradient(135deg, #0f0f23 0%, #1a1a3e 30%, #0d2137 60%, #0a1628 100%)' }}>
                {/* Confetti */}
                {showConfetti && <div className="fixed inset-0 pointer-events-none overflow-hidden z-[201]">
                    {particles.map(p => (
                        <motion.div key={p.id} initial={{ y: -20, x: `${p.x}vw`, opacity: 1, rotate: 0, scale: 0 }}
                            animate={{ y: '110vh', opacity: [1, 1, 0], rotate: p.rot + 720, scale: [0, 1.2, 1, 0.5] }}
                            transition={{ duration: p.dur, delay: p.delay, ease: 'linear' }}
                            style={{ position: 'absolute', width: p.size, height: p.size }}>
                            {p.type === 0 && <div className="w-full h-full rounded-full" style={{ background: p.color }} />}
                            {p.type === 1 && <div className="w-full h-full rounded-sm" style={{ background: p.color, transform: 'rotate(45deg)' }} />}
                            {p.type === 2 && <svg viewBox="0 0 24 24" className="w-full h-full" fill={p.color}><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>}
                        </motion.div>
                    ))}
                </div>}
                {/* Glow */}
                {anim >= 1 && <motion.div initial={{ scale: 0, opacity: 0 }} animate={{ scale: [0, 1.5, 1], opacity: [0, 0.4, 0.15] }}
                    transition={{ duration: 1.2 }} className="fixed inset-0 flex items-center justify-center pointer-events-none z-[202]">
                    <div className="w-[500px] h-[500px] rounded-full" style={{ background: 'radial-gradient(circle,rgba(16,185,129,0.3)0%,transparent 70%)' }} />
                </motion.div>}

                <div className="relative z-[203] min-h-screen flex flex-col items-center justify-center px-4 py-12">
                    {/* Animated tick */}
                    <motion.div initial={{ scale: 0 }} animate={anim >= 1 ? { scale: 1 } : {}} transition={{ type: 'spring', stiffness: 200, damping: 12 }} className="relative mb-8">
                        {anim >= 1 && <motion.div className="absolute inset-0 rounded-full" initial={{ scale: 1, opacity: 0.6 }}
                            animate={{ scale: [1, 1.8, 2.2], opacity: [0.6, 0.2, 0] }} transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 2 }}
                            style={{ background: 'linear-gradient(135deg,#10b981,#059669)', width: 140, height: 140 }} />}
                        <div className="relative w-[140px] h-[140px] rounded-full flex items-center justify-center"
                            style={{ background: 'linear-gradient(135deg,#10b981,#059669,#047857)', boxShadow: '0 0 60px rgba(16,185,129,0.5),0 0 120px rgba(16,185,129,0.2)' }}>
                            <svg viewBox="0 0 52 52" className="w-20 h-20">
                                <motion.circle cx="26" cy="26" r="24" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="2"
                                    initial={{ pathLength: 0 }} animate={anim >= 1 ? { pathLength: 1 } : {}} transition={{ duration: 0.6 }} />
                                <motion.path fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" d="M14 27l8 8 16-16"
                                    initial={{ pathLength: 0 }} animate={anim >= 1 ? { pathLength: 1 } : {}} transition={{ duration: 0.5, delay: 0.4 }} />
                            </svg>
                        </div>
                    </motion.div>
                    {/* Heading */}
                    {anim >= 2 && <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
                        <h1 className="text-4xl md:text-5xl font-bold text-white mb-3" style={{ textShadow: '0 0 40px rgba(16,185,129,0.3)' }}>Order Confirmed!</h1>
                        <p className="text-lg text-gray-400 mb-4">Your beautiful sarees are on their way ✨</p>
                        <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.2 }}
                            className="inline-block px-6 py-2 rounded-full text-sm font-bold" style={{ background: 'linear-gradient(135deg,#d4af37,#f5d060)', color: '#1a1a3e' }}>
                            Order ID: {orderId}
                        </motion.span>
                    </motion.div>}
                    {/* Product thumbnails */}
                    {anim >= 3 && orderedItems.length > 0 && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-wrap justify-center gap-4 mb-10 max-w-lg">
                        {orderedItems.map((item, i) => (
                            <motion.div key={item.id} initial={{ opacity: 0, y: 40, scale: 0.5 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                                transition={{ delay: i * 0.15, type: 'spring', stiffness: 150 }} className="relative">
                                <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-white/20" style={{ boxShadow: '0 8px 30px rgba(0,0,0,0.4)' }}>
                                    <img src={item.product?.images?.[0]?.url} alt="" className="w-full h-full object-cover" />
                                </div>
                                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.15 + 0.3, type: 'spring' }}
                                    className="absolute -top-1 -right-1 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center border-2 border-[#1a1a3e]">
                                    <Check className="w-3 h-3 text-white" strokeWidth={3} />
                                </motion.div>
                                <p className="text-[10px] text-gray-400 text-center mt-1 max-w-[80px] truncate">{item.product?.name}</p>
                            </motion.div>
                        ))}
                    </motion.div>}
                    {/* Notifications */}
                    {anim >= 4 && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full max-w-md space-y-3 mb-8">
                        {[
                            { icon: Mail, color: '#10b981', title: 'Email Confirmation Sent', sub: `Sent to ${user?.email || 'your email'}` },
                            { icon: Phone, color: '#3b82f6', title: 'SMS Notification Sent', sub: `Sent to ${addr?.phone || 'your phone'}` },
                            { icon: MessageSquare, color: '#22c55e', title: 'WhatsApp Update Sent', sub: 'Track your order on WhatsApp' },
                        ].map((n, i) => (
                            <motion.div key={i} initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.15, type: 'spring' }}
                                className="flex items-center gap-3 p-4 rounded-xl" style={{ background: `${n.color}15`, border: `1px solid ${n.color}40` }}>
                                <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: `${n.color}22` }}>
                                    <n.icon className="w-5 h-5" style={{ color: n.color }} /></div>
                                <div className="flex-1"><p className="font-medium text-sm text-white">{n.title}</p><p className="text-xs text-gray-400">{n.sub}</p></div>
                                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.15 + 0.3, type: 'spring' }}>
                                    <Check className="w-5 h-5" style={{ color: n.color }} /></motion.div>
                            </motion.div>
                        ))}
                    </motion.div>}
                    {/* Tracking timeline */}
                    {anim >= 4 && <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="w-full max-w-md mb-10">
                        <h3 className="text-white font-semibold text-sm mb-4 text-center">📦 Shipment Tracking</h3>
                        <div className="relative">
                            {trackSteps.map((s, i) => (
                                <div key={i} className="flex items-start gap-3 mb-4 last:mb-0 relative">
                                    <div className="flex flex-col items-center">
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${s.done ? 'bg-green-500 border-green-400' : 'bg-gray-700 border-gray-600'}`}>
                                            <s.icon className="w-4 h-4 text-white" /></div>
                                        {i < trackSteps.length - 1 && <div className={`w-0.5 h-8 ${s.done ? 'bg-green-500' : 'bg-gray-700'}`} />}
                                    </div>
                                    <div className="pt-1"><p className={`text-sm font-medium ${s.done ? 'text-white' : 'text-gray-500'}`}>{s.label}</p>
                                        <p className="text-xs text-gray-500">{s.time}</p></div>
                                </div>
                            ))}
                        </div>
                    </motion.div>}
                    {/* Buttons */}
                    {anim >= 5 && <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-wrap gap-3 justify-center">
                        <Button size="lg" onClick={() => navigate('/account/orders')} className="h-12 px-8 text-base font-semibold"
                            style={{ background: 'linear-gradient(135deg,#3b82f6,#6366f1)', border: 'none' }}>
                            <Package className="w-5 h-5 mr-2" /> Track Order</Button>
                        <Link to="/"><Button size="lg" variant="outline" className="h-12 px-8 text-base font-semibold border-white/20 text-white hover:bg-white/10">Continue Shopping</Button></Link>
                    </motion.div>}
                </div>
            </div>
        );
    }

    /* ══════════ CHECKOUT STEPS ══════════ */
    return (
        <div className="container mx-auto px-4 py-6 max-w-5xl">
            {/* Back */}
            <Button variant="ghost" size="sm" onClick={() => step === 1 ? navigate('/cart') : setStep(s => s - 1)} className="mb-4">
                <ArrowLeft className="w-4 h-4 mr-1" /> {step === 1 ? 'Back to Cart' : 'Previous Step'}
            </Button>

            {/* ── Progress stepper ── */}
            <div className="flex items-center justify-between mb-8 max-w-xl mx-auto">
                {steps.map((s, i) => (
                    <div key={s.id} className="flex items-center">
                        <button onClick={() => s.id < step && setStep(s.id)}
                            className={`flex flex-col items-center gap-1 ${s.id <= step ? 'cursor-pointer' : 'cursor-default'}`}>
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all ${s.id < step ? 'bg-green-500 text-white' : s.id === step ? 'bg-primary text-white ring-4 ring-primary/20' : 'bg-muted text-muted-foreground'}`}>
                                {s.id < step ? <Check className="w-5 h-5" /> : <s.icon className="w-5 h-5" />}
                            </div>
                            <span className={`text-xs font-medium hidden sm:block ${s.id <= step ? 'text-foreground' : 'text-muted-foreground'}`}>{s.label}</span>
                        </button>
                        {i < steps.length - 1 && <div className={`w-12 sm:w-20 h-0.5 mx-1 ${s.id < step ? 'bg-green-500' : 'bg-muted'}`} />}
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* ═══ Main panel ═══ */}
                <div className="lg:col-span-2">
                    <AnimatePresence mode="wait">

                        {/* ──────── STEP 1: ORDER SUMMARY ──────── */}
                        {step === 1 && cart && (
                            <motion.div key="s1" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
                                <Card>
                                    <CardHeader><CardTitle className="flex items-center gap-2"><ShoppingBag className="w-5 h-5" /> Order Summary</CardTitle></CardHeader>
                                    <CardContent className="space-y-4">
                                        {cart.items.map(item => {
                                            const p = item.product;
                                            return (
                                                <div key={item.id} className="flex gap-4 p-3 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors">
                                                    <img src={p?.images?.[0]?.url} alt={p?.name} className="w-20 h-24 rounded-lg object-cover" />
                                                    <div className="flex-1 min-w-0">
                                                        <h4 className="font-medium text-sm line-clamp-1">{p?.name}</h4>
                                                        <p className="text-xs text-muted-foreground">{p?.shop?.name}</p>
                                                        {item.variant && <p className="text-xs text-muted-foreground">Color: {item.variant.name}</p>}
                                                        {p?.attributes?.fabric && <p className="text-xs text-muted-foreground">Fabric: {p.attributes.fabric}</p>}
                                                        <div className="flex items-center gap-2 mt-2">
                                                            <Button size="icon" variant="outline" className="w-7 h-7"
                                                                onClick={() => item.quantity > 1 && updateQuantity(item.id, item.quantity - 1)}><Minus className="w-3 h-3" /></Button>
                                                            <span className="text-sm font-medium w-6 text-center">{item.quantity}</span>
                                                            <Button size="icon" variant="outline" className="w-7 h-7"
                                                                onClick={() => updateQuantity(item.id, item.quantity + 1)}><Plus className="w-3 h-3" /></Button>
                                                            <Button size="icon" variant="ghost" className="w-7 h-7 ml-2 text-red-500 hover:text-red-600 hover:bg-red-50"
                                                                onClick={() => removeItem(item.id)}><Trash2 className="w-3.5 h-3.5" /></Button>
                                                        </div>
                                                    </div>
                                                    <span className="font-bold text-sm whitespace-nowrap">₹{(item.total || 0).toLocaleString()}</span>
                                                </div>
                                            );
                                        })}

                                        {/* Coupon */}
                                        <div className="flex gap-2">
                                            <div className="flex-1 relative">
                                                <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                                <Input placeholder="Enter coupon code" className="pl-9" value={couponCode} onChange={e => setCouponCode(e.target.value.toUpperCase())} />
                                            </div>
                                            <Button variant="outline" onClick={() => { if (couponCode.trim()) { applyOffer(couponCode.trim()); setCouponCode(''); } }}>Apply</Button>
                                        </div>

                                        <Separator />
                                        {/* Price breakdown */}
                                        <div className="space-y-2 text-sm">
                                            <div className="flex justify-between"><span className="text-muted-foreground">Subtotal ({cart.itemCount} items)</span><span>₹{(cart.subtotal || 0).toLocaleString()}</span></div>
                                            <div className="flex justify-between"><span className="text-muted-foreground">GST (5%)</span><span>₹{(cart.tax || 0).toLocaleString()}</span></div>
                                            <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span>{cart.shipping === 0 ? <span className="text-green-600 font-medium">FREE</span> : `₹${cart.shipping}`}</span></div>
                                            <div className="flex justify-between"><span className="text-muted-foreground">Platform Fee</span><span>₹{platformFee}</span></div>
                                            {(cart.discount || 0) > 0 && <div className="flex justify-between"><span className="text-muted-foreground">Discount</span><span className="text-green-600">-₹{(cart.discount || 0).toLocaleString()}</span></div>}
                                        </div>
                                        <Separator />
                                        <div className="flex justify-between text-lg font-bold"><span>Total</span><span>₹{(grandTotal).toLocaleString()}</span></div>
                                        <Button className="w-full" size="lg" onClick={() => setStep(2)}>Continue to Address <ChevronRight className="w-4 h-4 ml-1" /></Button>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        )}

                        {/* ──────── STEP 2: ADDRESS ──────── */}
                        {step === 2 && (
                            <motion.div key="s2" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
                                <Card>
                                    <CardHeader>
                                        <div className="flex items-center justify-between">
                                            <CardTitle className="flex items-center gap-2"><MapPin className="w-5 h-5" /> Delivery Address</CardTitle>
                                            <Button size="sm" variant="outline" onClick={() => { setEditAddrId(null); setAddrForm(emptyAddr); setShowAddrForm(!showAddrForm); }}>
                                                <Plus className="w-4 h-4 mr-1" /> Add New</Button>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        {/* Address form */}
                                        <AnimatePresence>
                                            {showAddrForm && (
                                                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                                                    <div className="border rounded-xl p-4 space-y-3 mb-4 bg-muted/20">
                                                        <p className="font-semibold text-sm">{editAddrId ? 'Edit Address' : 'New Address'}</p>
                                                        <div className="grid grid-cols-2 gap-3">
                                                            <Input placeholder="Label (e.g. Home)" value={addrForm.label} onChange={e => setAddrForm({ ...addrForm, label: e.target.value })} />
                                                            <Input placeholder="Full Name *" value={addrForm.name} onChange={e => setAddrForm({ ...addrForm, name: e.target.value })} />
                                                        </div>
                                                        <Input placeholder="Mobile Number *" value={addrForm.phone} maxLength={10}
                                                            onChange={e => setAddrForm({ ...addrForm, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })} />
                                                        {addrForm.phone.length > 0 && addrForm.phone.length !== 10 && <p className="text-xs text-red-500">Must be 10 digits</p>}
                                                        <Input placeholder="Address Line 1 *" value={addrForm.line1} onChange={e => setAddrForm({ ...addrForm, line1: e.target.value })} />
                                                        <Input placeholder="Address Line 2" value={addrForm.line2} onChange={e => setAddrForm({ ...addrForm, line2: e.target.value })} />
                                                        <div className="grid grid-cols-3 gap-3">
                                                            <Input placeholder="Pincode *" value={addrForm.pincode} maxLength={6}
                                                                onChange={e => setAddrForm({ ...addrForm, pincode: e.target.value.replace(/\D/g, '').slice(0, 6) })} />
                                                            <Input placeholder="City *" value={addrForm.city} onChange={e => setAddrForm({ ...addrForm, city: e.target.value })} />
                                                            <Input placeholder="State *" value={addrForm.state} onChange={e => setAddrForm({ ...addrForm, state: e.target.value })} />
                                                        </div>
                                                        {addrForm.pincode.length === 6 && lookupPincode(addrForm.pincode) && (
                                                            <p className="text-xs text-green-600 flex items-center gap-1"><Check className="w-3 h-3" /> Auto-detected: {lookupPincode(addrForm.pincode)!.city}, {lookupPincode(addrForm.pincode)!.state}</p>
                                                        )}
                                                        <div className="relative">
                                                            <Landmark className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                                            <Input placeholder="Landmark (optional)" className="pl-9" value={addrForm.landmark} onChange={e => setAddrForm({ ...addrForm, landmark: e.target.value })} />
                                                        </div>
                                                        <div className="flex gap-2">
                                                            <Button size="sm" onClick={handleAddrSave}>{editAddrId ? 'Update' : 'Save'} Address</Button>
                                                            <Button size="sm" variant="ghost" onClick={() => { setShowAddrForm(false); setEditAddrId(null); setAddrForm(emptyAddr); }}>Cancel</Button>
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>

                                        {addresses.length === 0 ? (
                                            <div className="text-center py-8">
                                                <MapPin className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
                                                <p className="font-medium mb-1">No saved addresses</p>
                                                <p className="text-sm text-muted-foreground mb-3">Add a delivery address to continue</p>
                                                <Button onClick={() => setShowAddrForm(true)}><Plus className="w-4 h-4 mr-1" /> Add Address</Button>
                                            </div>
                                        ) : (
                                            <div className="space-y-3">
                                                {addresses.map(a => (
                                                    <label key={a.id} className={`block p-4 border-2 rounded-xl cursor-pointer transition-all ${selectedAddr === a.id ? 'border-primary bg-primary/5 ring-2 ring-primary/10' : 'border-muted hover:border-muted-foreground/30'}`}>
                                                        <div className="flex items-start gap-3">
                                                            <input type="radio" name="addr" checked={selectedAddr === a.id} onChange={() => setSelectedAddr(a.id)} className="mt-1 w-4 h-4 accent-primary" />
                                                            <div className="flex-1">
                                                                <div className="flex items-center gap-2 mb-1">
                                                                    <span className="font-semibold text-sm">{a.label || 'Address'}</span>
                                                                    {a.isDefault && <Badge variant="secondary" className="text-xs">Default</Badge>}
                                                                </div>
                                                                <p className="text-sm font-medium">{a.name} • {a.phone}</p>
                                                                <p className="text-sm text-muted-foreground">{a.line1}{a.line2 ? `, ${a.line2}` : ''}</p>
                                                                <p className="text-sm text-muted-foreground">{a.city}, {a.state} - {a.pincode}</p>
                                                                {a.landmark && <p className="text-xs text-muted-foreground flex items-center gap-1"><Landmark className="w-3 h-3" />{a.landmark}</p>}
                                                            </div>
                                                            <div className="flex gap-1">
                                                                <Button size="icon" variant="ghost" className="w-7 h-7" onClick={(e) => { e.preventDefault(); handleAddrEdit(a); }}><Edit2 className="w-3.5 h-3.5" /></Button>
                                                                <Button size="icon" variant="ghost" className="w-7 h-7 text-red-500 hover:text-red-600" onClick={(e) => { e.preventDefault(); handleAddrDelete(a.id); }}><Trash2 className="w-3.5 h-3.5" /></Button>
                                                            </div>
                                                        </div>
                                                    </label>
                                                ))}
                                            </div>
                                        )}
                                        {addresses.length > 0 && <Button className="w-full" size="lg" onClick={() => setStep(3)} disabled={!selectedAddr}>
                                            Continue to Payment <ChevronRight className="w-4 h-4 ml-1" /></Button>}
                                    </CardContent>
                                </Card>
                            </motion.div>
                        )}

                        {/* ──────── STEP 3: PAYMENT ──────── */}
                        {step === 3 && (
                            <motion.div key="s3" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
                                <Card>
                                    <CardHeader><CardTitle className="flex items-center gap-2"><CreditCard className="w-5 h-5" /> Payment Method</CardTitle></CardHeader>
                                    <CardContent className="space-y-3">
                                        {paymentMethods.map(m => (
                                            <label key={m.id} className={`flex items-center gap-4 p-4 border-2 rounded-xl cursor-pointer transition-all ${selectedPay === m.id ? 'border-primary bg-primary/5 ring-2 ring-primary/10' : 'border-muted hover:border-muted-foreground/30'}`}>
                                                <input type="radio" name="pay" checked={selectedPay === m.id} onChange={() => setSelectedPay(m.id)} className="w-4 h-4 accent-primary" />
                                                <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center" style={{ color: m.color }}><m.icon className="w-5 h-5" /></div>
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2">
                                                        <p className="font-medium text-sm">{m.label}</p>
                                                        {m.recommended && <Badge className="text-[10px] px-1.5 py-0 bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300">Recommended</Badge>}
                                                    </div>
                                                    <p className="text-xs text-muted-foreground">{m.desc}</p>
                                                </div>
                                                {m.fee > 0 && <Badge variant="outline" className="text-xs">+ ₹{m.fee} fee</Badge>}
                                            </label>
                                        ))}

                                        {/* Save card toggle */}
                                        {selectedPay === 'card' && (
                                            <label className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 cursor-pointer">
                                                <input type="checkbox" checked={saveCard} onChange={e => setSaveCard(e.target.checked)} className="w-4 h-4 accent-primary rounded" />
                                                <div><p className="text-sm font-medium">Save card for future payments</p><p className="text-xs text-muted-foreground">Encrypted & secure • PCI-DSS compliant</p></div>
                                                <Shield className="w-4 h-4 text-green-500 ml-auto" />
                                            </label>
                                        )}

                                        {/* Transaction info */}
                                        {payMethod.fee > 0 && <div className="flex items-center gap-2 p-3 bg-amber-50 dark:bg-amber-950/30 rounded-lg text-sm">
                                            <Tag className="w-4 h-4 text-amber-500" /><span className="text-amber-700 dark:text-amber-400">COD fee of ₹{payMethod.fee} will be added to your order total</span>
                                        </div>}

                                        <Button className="w-full mt-2" size="lg" onClick={() => { setCaptchaOk(false); setCaptchaInput(''); setCaptcha(generateCaptcha()); setStep(4); }}>
                                            Review & Confirm <ChevronRight className="w-4 h-4 ml-1" /></Button>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        )}

                        {/* ──────── STEP 4: REVIEW + CONFIRM ──────── */}
                        {step === 4 && cart && (
                            <motion.div key="s4" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
                                <Card>
                                    <CardHeader><CardTitle className="flex items-center gap-2"><CheckCircle2 className="w-5 h-5" /> Review & Confirm</CardTitle></CardHeader>
                                    <CardContent className="space-y-5">
                                        {/* Products */}
                                        <div className="rounded-xl bg-muted/30 p-4">
                                            <h4 className="font-semibold text-sm mb-3">Order Items ({cart.itemCount})</h4>
                                            {cart.items.map(item => (
                                                <div key={item.id} className="flex items-center gap-3 mb-2 last:mb-0">
                                                    <img src={item.product?.images?.[0]?.url} alt="" className="w-10 h-10 rounded object-cover" />
                                                    <span className="text-sm flex-1 line-clamp-1">{item.product?.name}</span>
                                                    <span className="text-sm text-muted-foreground">×{item.quantity}</span>
                                                    <span className="text-sm font-bold">₹{(item.total || 0).toLocaleString()}</span>
                                                </div>
                                            ))}
                                        </div>
                                        {/* Address */}
                                        {addr && <div className="rounded-xl bg-muted/30 p-4">
                                            <div className="flex items-center justify-between mb-2">
                                                <h4 className="font-semibold text-sm flex items-center gap-1.5"><MapPin className="w-4 h-4" /> Delivery Address</h4>
                                                <Button size="sm" variant="ghost" onClick={() => setStep(2)}><Edit2 className="w-3 h-3 mr-1" /> Change</Button>
                                            </div>
                                            <p className="text-sm font-medium">{addr.name} • {addr.phone}</p>
                                            <p className="text-sm text-muted-foreground">{addr.line1}{addr.line2 ? `, ${addr.line2}` : ''}, {addr.city}, {addr.state} - {addr.pincode}</p>
                                            {addr.landmark && <p className="text-xs text-muted-foreground">Landmark: {addr.landmark}</p>}
                                            <p className="text-xs text-green-600 mt-1 flex items-center gap-1"><Truck className="w-3 h-3" /> Est. delivery by {deliveryDate}</p>
                                        </div>}
                                        {/* Payment */}
                                        <div className="rounded-xl bg-muted/30 p-4">
                                            <div className="flex items-center justify-between mb-2">
                                                <h4 className="font-semibold text-sm flex items-center gap-1.5"><CreditCard className="w-4 h-4" /> Payment</h4>
                                                <Button size="sm" variant="ghost" onClick={() => setStep(3)}><Edit2 className="w-3 h-3 mr-1" /> Change</Button>
                                            </div>
                                            <p className="text-sm">{payMethod.label} — {payMethod.desc}</p>
                                        </div>
                                        {/* Stock check */}
                                        <div className="flex items-center gap-2 p-3 bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800 rounded-lg">
                                            <Check className="w-4 h-4 text-green-600" /><span className="text-sm text-green-700 dark:text-green-400">All items are in stock and ready to ship</span>
                                        </div>
                                        <Separator />
                                        {/* CAPTCHA */}
                                        <div className="rounded-xl border-2 border-dashed p-4">
                                            <h4 className="font-semibold text-sm mb-3 flex items-center gap-2"><Shield className="w-4 h-4" /> Security Verification</h4>
                                            {captchaOk ? (
                                                <div className="flex items-center gap-2 text-green-600"><Check className="w-5 h-5" /><span className="text-sm font-medium">Verified</span></div>
                                            ) : (
                                                <div className="flex items-center gap-3 flex-wrap">
                                                    <div className="bg-muted rounded-lg px-4 py-2 font-mono text-lg font-bold tracking-widest select-none">{captcha.question}</div>
                                                    <Input placeholder="Answer" value={captchaInput} onChange={e => setCaptchaInput(e.target.value)} className="w-24"
                                                        onKeyDown={e => { if (e.key === 'Enter') { captchaInput.trim() === captcha.answer ? (setCaptchaOk(true), toast.success('Verified!')) : (toast.error('Incorrect'), setCaptcha(generateCaptcha()), setCaptchaInput('')); } }} />
                                                    <Button size="sm" onClick={() => { captchaInput.trim() === captcha.answer ? (setCaptchaOk(true), toast.success('Verified!')) : (toast.error('Incorrect'), setCaptcha(generateCaptcha()), setCaptchaInput('')); }}>Verify</Button>
                                                    <Button size="sm" variant="ghost" onClick={() => { setCaptcha(generateCaptcha()); setCaptchaInput(''); }}><RefreshCw className="w-4 h-4" /></Button>
                                                </div>
                                            )}
                                        </div>
                                        {/* Total */}
                                        <div className="space-y-2 text-sm">
                                            <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>₹{(cart.subtotal || 0).toLocaleString()}</span></div>
                                            <div className="flex justify-between"><span className="text-muted-foreground">GST</span><span>₹{(cart.tax || 0).toLocaleString()}</span></div>
                                            <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span>{cart.shipping === 0 ? <span className="text-green-600">FREE</span> : `₹${cart.shipping}`}</span></div>
                                            <div className="flex justify-between"><span className="text-muted-foreground">Platform Fee</span><span>₹{platformFee}</span></div>
                                            {codFee > 0 && <div className="flex justify-between"><span className="text-muted-foreground">COD Fee</span><span>₹{codFee}</span></div>}
                                            {(cart.discount || 0) > 0 && <div className="flex justify-between"><span className="text-muted-foreground">Discount</span><span className="text-green-600">-₹{(cart.discount || 0).toLocaleString()}</span></div>}
                                        </div>
                                        <Separator />
                                        <div className="flex justify-between text-lg font-bold"><span>Amount Payable</span><span>₹{grandTotal.toLocaleString()}</span></div>
                                        <Button className="w-full h-14 text-base bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700" size="lg"
                                            disabled={!captchaOk || processing} onClick={handleConfirmOrder}>
                                            {processing ? <><RefreshCw className="w-5 h-5 mr-2 animate-spin" /> Processing...</> : <><CheckCircle2 className="w-5 h-5 mr-2" /> Confirm Order — ₹{grandTotal.toLocaleString()}</>}
                                        </Button>
                                        {!captchaOk && <p className="text-xs text-center text-muted-foreground">Complete security verification to place order</p>}
                                        <p className="text-xs text-muted-foreground text-center">By placing this order, you agree to our Terms of Service and Privacy Policy</p>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* ═══ Sidebar ═══ */}
                <div className="hidden lg:block">
                    <Card className="sticky top-24">
                        <CardHeader><CardTitle className="text-sm">Price Details</CardTitle></CardHeader>
                        <CardContent className="space-y-3 text-sm">
                            {cart && <>
                                <div className="flex justify-between"><span className="text-muted-foreground">Items ({cart.itemCount})</span><span>₹{(cart.subtotal || 0).toLocaleString()}</span></div>
                                <div className="flex justify-between"><span className="text-muted-foreground">GST (5%)</span><span>₹{(cart.tax || 0).toLocaleString()}</span></div>
                                <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span>{cart.shipping === 0 ? <span className="text-green-600">FREE</span> : `₹${cart.shipping}`}</span></div>
                                <div className="flex justify-between"><span className="text-muted-foreground">Platform Fee</span><span>₹{platformFee}</span></div>
                                {codFee > 0 && <div className="flex justify-between"><span className="text-muted-foreground">COD Fee</span><span>₹{codFee}</span></div>}
                                {(cart.discount || 0) > 0 && <div className="flex justify-between"><span className="text-muted-foreground">Discount</span><span className="text-green-600">-₹{(cart.discount || 0).toLocaleString()}</span></div>}
                                <Separator />
                                <div className="flex justify-between font-bold text-base"><span>Total</span><span>₹{grandTotal.toLocaleString()}</span></div>
                            </>}
                            <div className="flex items-center gap-2 pt-2 text-xs text-muted-foreground"><Shield className="w-4 h-4" /><span>Safe & Secure Payments</span></div>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground"><Truck className="w-4 h-4" /><span>Est. delivery: {deliveryDate}</span></div>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground"><Clock className="w-4 h-4" /><span>7-day easy returns</span></div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default CheckoutPage;
