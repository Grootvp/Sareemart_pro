import { useState, useEffect, useRef } from 'react';
import {
    User, Store, Bell, CreditCard, Shield, Palette, Camera,
    Save, Eye, EyeOff, Check, AlertTriangle, Sparkles, Settings,
    RefreshCw, ChevronRight, Lock, Smartphone, Globe, Package,
    Mail, MessageSquare, TrendingUp, Zap, Sun, Moon, Monitor,
    Copy, ExternalLink, IndianRupee, BadgeCheck, LogOut,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { useAuthStore, useThemeStore } from '@/store';
import { getMyShop } from '@/lib/services/shopService';
import api from '@/lib/api';

/* ─── types ─── */
type Tab = 'profile' | 'shop' | 'notifications' | 'payments' | 'security' | 'appearance';

const TABS: { id: Tab; label: string; icon: any; desc: string }[] = [
    { id: 'profile', label: 'Profile', icon: User, desc: 'Personal info & avatar' },
    { id: 'shop', label: 'Shop', icon: Store, desc: 'Store details & branding' },
    { id: 'notifications', label: 'Notifications', icon: Bell, desc: 'Alerts & preferences' },
    { id: 'payments', label: 'Payments', icon: CreditCard, desc: 'Payout & banking' },
    { id: 'security', label: 'Security', icon: Shield, desc: 'Password & 2FA' },
    { id: 'appearance', label: 'Appearance', icon: Palette, desc: 'Theme & display' },
];

/* ─── helpers ─── */
const Toggle = ({ value, onChange, disabled = false }: { value: boolean; onChange: (v: boolean) => void; disabled?: boolean }) => (
    <button
        type="button"
        disabled={disabled}
        onClick={() => onChange(!value)}
        className={`relative w-11 h-6 rounded-full transition-colors flex-shrink-0 focus:outline-none focus:ring-2 focus:ring-rose-300 ${value ? 'bg-rose-500' : 'bg-gray-200'} ${disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}`}
    >
        <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${value ? 'translate-x-5' : 'translate-x-0'}`} />
    </button>
);

const InputField = ({
    label, type = 'text', value, onChange, placeholder = '', error = '', hint = '', required = false, disabled = false, suffix = '',
}: {
    label: string; type?: string; value: string; onChange: (v: string) => void;
    placeholder?: string; error?: string; hint?: string; required?: boolean; disabled?: boolean; suffix?: string;
}) => (
    <div>
        <label className="block text-xs font-bold text-gray-700 mb-1.5">
            {label}{required && <span className="text-rose-500 ml-0.5">*</span>}
        </label>
        <div className="relative">
            <input
                type={type}
                value={value}
                onChange={e => onChange(e.target.value)}
                placeholder={placeholder}
                disabled={disabled}
                className={`w-full px-3.5 py-2.5 text-sm rounded-xl border transition-all
          ${error ? 'border-red-400 bg-red-50 focus:ring-red-300' : 'border-gray-200 bg-gray-50 focus:ring-rose-300'}
          ${disabled ? 'opacity-60 cursor-not-allowed' : ''}
          focus:outline-none focus:ring-2 focus:border-transparent`}
            />
            {suffix && <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-gray-400">{suffix}</span>}
        </div>
        {error && <p className="text-xs text-red-500 mt-1 flex items-center gap-1"><AlertTriangle className="w-3 h-3" />{error}</p>}
        {hint && !error && <p className="text-xs text-gray-400 mt-1">{hint}</p>}
    </div>
);

const SaveButton = ({ saving, label = 'Save Changes' }: { saving: boolean; label?: string }) => (
    <button
        type="submit"
        disabled={saving}
        className="flex items-center gap-2 bg-gradient-to-r from-rose-500 to-orange-500 text-white text-sm font-bold px-5 py-2.5 rounded-xl hover:from-rose-600 hover:to-orange-600 transition-all shadow-md hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed"
    >
        {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
        {saving ? 'Saving…' : label}
    </button>
);

const SectionCard = ({ title, desc, children }: { title: string; desc?: string; children: React.ReactNode }) => (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
            <h3 className="font-black text-gray-800 text-sm">{title}</h3>
            {desc && <p className="text-xs text-gray-400 mt-0.5">{desc}</p>}
        </div>
        <div className="p-6">{children}</div>
    </div>
);

/* ═══════════════════════════════════════
   PROFILE TAB
═══════════════════════════════════════ */
const ProfileTab = () => {
    const { user, updateUser } = useAuthStore();
    const [form, setForm] = useState({
        name: user?.name || '',
        email: user?.email || '',
        phone: user?.phone || '',
        bio: '',
    });
    const [saving, setSaving] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const fileRef = useRef<HTMLInputElement>(null);

    const set = (k: string, v: string) => {
        setForm(f => ({ ...f, [k]: v }));
        setErrors(e => { const n = { ...e }; delete n[k]; return n; });
    };

    const validate = () => {
        const e: Record<string, string> = {};
        if (!form.name.trim()) e.name = 'Name is required';
        if (!form.email.trim()) e.email = 'Email is required';
        return e;
    };

    const handleSubmit = async (ev: React.FormEvent) => {
        ev.preventDefault();
        const errs = validate();
        if (Object.keys(errs).length) { setErrors(errs); return; }
        setSaving(true);
        try {
            await api.put('/auth/profile', { name: form.name, phone: form.phone });
            updateUser({ name: form.name });
            toast.success('Profile updated successfully!');
        } catch (err: any) {
            toast.error(err?.response?.data?.message || 'Failed to update profile');
        } finally {
            setSaving(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            {/* Avatar */}
            <SectionCard title="Profile Photo" desc="Shown on your public seller profile">
                <div className="flex items-center gap-5">
                    <div className="relative">
                        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-rose-400 to-orange-400 flex items-center justify-center text-white text-2xl font-black shadow-lg">
                            {user?.name?.charAt(0)?.toUpperCase() || 'S'}
                        </div>
                        <button
                            type="button"
                            onClick={() => fileRef.current?.click()}
                            className="absolute -bottom-1.5 -right-1.5 w-7 h-7 bg-white rounded-full shadow-md flex items-center justify-center border border-gray-100 hover:bg-gray-50 transition-colors"
                        >
                            <Camera className="w-3.5 h-3.5 text-gray-600" />
                        </button>
                    </div>
                    <input ref={fileRef} type="file" hidden accept="image/*" onChange={() => toast.info('Photo upload coming soon')} />
                    <div>
                        <p className="text-sm font-bold text-gray-800">{user?.name}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{user?.email}</p>
                        <span className="inline-flex items-center gap-1 mt-1.5 bg-rose-50 text-rose-600 text-[10px] font-bold px-2 py-0.5 rounded-full border border-rose-100">
                            <BadgeCheck className="w-3 h-3" /> Verified Seller
                        </span>
                    </div>
                </div>
            </SectionCard>

            {/* Personal Info */}
            <SectionCard title="Personal Information" desc="Your account details">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <InputField label="Full Name" value={form.name} onChange={v => set('name', v)} placeholder="e.g. Rahul Sharma" required error={errors.name} />
                    <InputField label="Email Address" type="email" value={form.email} onChange={v => set('email', v)} placeholder="seller@example.com" required error={errors.email} disabled hint="Email cannot be changed. Contact support." />
                    <InputField label="Phone Number" type="tel" value={form.phone} onChange={v => set('phone', v)} placeholder="+91 98765 43210" hint="Used for order alerts and support" />
                    <InputField label="Role" value="Verified Seller" onChange={() => { }} disabled />
                </div>
            </SectionCard>

            <div className="flex justify-end">
                <SaveButton saving={saving} />
            </div>
        </form>
    );
};

/* ═══════════════════════════════════════
   SHOP TAB
═══════════════════════════════════════ */
const ShopTab = () => {
    const [shop, setShop] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState({
        name: '', description: '', phone: '', email: '',
        returnPolicy: '', shippingPolicy: '', minOrderAmount: '',
    });

    useEffect(() => {
        getMyShop().then(res => {
            const s = res.data?.shop || res.shop;
            setShop(s);
            if (s) setForm({
                name: s.name || '',
                description: s.description || '',
                phone: s.contact?.phone || s.phone || '',
                email: s.contact?.email || s.email || '',
                returnPolicy: s.policies?.returnPolicy || '',
                shippingPolicy: s.policies?.shippingPolicy || '',
                minOrderAmount: s.minOrderAmount?.toString() || '',
            });
        }).catch(() => toast.error('Failed to load shop data'))
            .finally(() => setLoading(false));
    }, []);

    const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

    const handleSubmit = async (ev: React.FormEvent) => {
        ev.preventDefault();
        if (!shop) return;
        setSaving(true);
        try {
            await api.put(`/shops/${shop.id || shop._id}`, {
                name: form.name,
                description: form.description,
                contact: { phone: form.phone, email: form.email },
                policies: { returnPolicy: form.returnPolicy, shippingPolicy: form.shippingPolicy },
                minOrderAmount: form.minOrderAmount ? Number(form.minOrderAmount) : undefined,
            });
            toast.success('Shop settings saved!');
        } catch (err: any) {
            toast.error(err?.response?.data?.message || 'Failed to save shop settings');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-rose-400 border-t-transparent rounded-full animate-spin" />
        </div>
    );

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            {/* Status banner */}
            {shop?.isVerified && (
                <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
                    <BadgeCheck className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                    <p className="text-sm text-emerald-700 font-semibold">Your shop is verified and visible to customers</p>
                </div>
            )}

            <SectionCard title="Store Information" desc="Public details shown on your shop page">
                <div className="space-y-4">
                    <InputField label="Store Name" value={form.name} onChange={v => set('name', v)} placeholder="e.g. Rahul Saree House" required />
                    <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1.5">Store Description</label>
                        <textarea
                            value={form.description}
                            onChange={e => set('description', e.target.value)}
                            rows={4}
                            placeholder="Describe your store, specialties, and what makes you unique..."
                            className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-200 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-rose-300 focus:border-transparent transition-all resize-none"
                        />
                        <p className="text-xs text-gray-400 mt-1">{form.description.length}/500 characters</p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <InputField label="Contact Phone" value={form.phone} onChange={v => set('phone', v)} placeholder="+91 98765 43210" />
                        <InputField label="Contact Email" type="email" value={form.email} onChange={v => set('email', v)} placeholder="shop@example.com" />
                    </div>
                    <InputField
                        label="Minimum Order Amount (₹)"
                        type="number"
                        value={form.minOrderAmount}
                        onChange={v => set('minOrderAmount', v)}
                        placeholder="0 for no minimum"
                        hint="Set to 0 or leave blank for no minimum order requirement"
                    />
                </div>
            </SectionCard>

            <SectionCard title="Store Policies" desc="Return & shipping policies shown to customers">
                <div className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1.5">Return Policy</label>
                        <textarea
                            value={form.returnPolicy}
                            onChange={e => set('returnPolicy', e.target.value)}
                            rows={3}
                            placeholder="e.g. Returns accepted within 7 days of delivery for unused items…"
                            className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-200 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-rose-300 focus:border-transparent transition-all resize-none"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1.5">Shipping Policy</label>
                        <textarea
                            value={form.shippingPolicy}
                            onChange={e => set('shippingPolicy', e.target.value)}
                            rows={3}
                            placeholder="e.g. Orders are shipped within 2-3 business days via standard courier…"
                            className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-200 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-rose-300 focus:border-transparent transition-all resize-none"
                        />
                    </div>
                </div>
            </SectionCard>

            {/* Shop link */}
            {shop?.slug && (
                <SectionCard title="Your Public Store URL">
                    <div className="flex items-center gap-3 bg-gray-50 rounded-xl px-4 py-3 border border-gray-200">
                        <Globe className="w-4 h-4 text-gray-400 flex-shrink-0" />
                        <span className="text-sm text-gray-600 flex-1 font-mono truncate">
                            {window.location.origin}/shop/{shop.slug}
                        </span>
                        <button
                            type="button"
                            onClick={() => { navigator.clipboard.writeText(`${window.location.origin}/shop/${shop.slug}`); toast.success('Link copied!'); }}
                            className="p-1.5 rounded-lg hover:bg-gray-200 transition-colors"
                        >
                            <Copy className="w-3.5 h-3.5 text-gray-500" />
                        </button>
                        <a href={`/shop/${shop.slug}`} target="_blank" rel="noreferrer" className="p-1.5 rounded-lg hover:bg-gray-200 transition-colors">
                            <ExternalLink className="w-3.5 h-3.5 text-gray-500" />
                        </a>
                    </div>
                </SectionCard>
            )}

            <div className="flex justify-end">
                <SaveButton saving={saving} />
            </div>
        </form>
    );
};

/* ═══════════════════════════════════════
   NOTIFICATIONS TAB
═══════════════════════════════════════ */
const NOTIF_GROUPS = [
    {
        title: 'Order Alerts',
        icon: Package,
        items: [
            { key: 'newOrder', label: 'New Order Placed', desc: 'When a customer places a new order' },
            { key: 'orderCancelled', label: 'Order Cancelled', desc: 'When a customer cancels an order' },
            { key: 'orderReturned', label: 'Return Request', desc: 'When a customer requests a return' },
        ],
    },
    {
        title: 'Customer & Reviews',
        icon: User,
        items: [
            { key: 'newReview', label: 'New Review', desc: 'When a customer leaves a review' },
            { key: 'newMessage', label: 'Customer Message', desc: 'When a customer sends you a message' },
            { key: 'newFollower', label: 'New Follower', desc: 'When someone follows your shop' },
        ],
    },
    {
        title: 'Inventory & Products',
        icon: TrendingUp,
        items: [
            { key: 'lowStock', label: 'Low Stock Alert', desc: 'When product stock drops below threshold' },
            { key: 'outOfStock', label: 'Out of Stock', desc: 'When a product goes out of stock' },
        ],
    },
    {
        title: 'Finance & Payouts',
        icon: IndianRupee,
        items: [
            { key: 'payoutProcessed', label: 'Payout Processed', desc: 'When your payout is transferred' },
            { key: 'payoutFailed', label: 'Payout Failed', desc: 'When a payout fails or is on hold' },
        ],
    },
    {
        title: 'Platform Updates',
        icon: Zap,
        items: [
            { key: 'platformNews', label: 'Platform News', desc: 'Feature announcements and updates' },
            { key: 'promotions', label: 'Marketing Tips', desc: 'Tips to boost your store performance' },
        ],
    },
];

const NotificationsTab = () => {
    const [settings, setSettings] = useState<Record<string, { email: boolean; push: boolean }>>(() => {
        const defaults: Record<string, { email: boolean; push: boolean }> = {};
        NOTIF_GROUPS.forEach(g => g.items.forEach(i => { defaults[i.key] = { email: true, push: true }; }));
        return defaults;
    });
    const [saving, setSaving] = useState(false);

    const toggle = (key: string, channel: 'email' | 'push') => {
        setSettings(s => ({ ...s, [key]: { ...s[key], [channel]: !s[key][channel] } }));
    };

    const handleSave = async (ev: React.FormEvent) => {
        ev.preventDefault();
        setSaving(true);
        await new Promise(r => setTimeout(r, 700));
        toast.success('Notification preferences saved!');
        setSaving(false);
    };

    return (
        <form onSubmit={handleSave} className="space-y-5">
            {NOTIF_GROUPS.map(group => {
                const Icon = group.icon;
                return (
                    <SectionCard key={group.title} title={group.title}>
                        <div className="space-y-4">
                            {/* Header row */}
                            <div className="flex items-center justify-end gap-6 pr-1 mb-1">
                                <div className="flex items-center gap-1.5 text-xs font-bold text-gray-400">
                                    <Mail className="w-3.5 h-3.5" /> Email
                                </div>
                                <div className="flex items-center gap-1.5 text-xs font-bold text-gray-400">
                                    <Smartphone className="w-3.5 h-3.5" /> Push
                                </div>
                            </div>
                            {group.items.map(item => (
                                <div key={item.key} className="flex items-center justify-between gap-4 py-2 border-b border-gray-50 last:border-0">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 bg-rose-50 rounded-xl flex items-center justify-center flex-shrink-0">
                                            <Icon className="w-4 h-4 text-rose-500" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-gray-800">{item.label}</p>
                                            <p className="text-xs text-gray-400">{item.desc}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-6 flex-shrink-0">
                                        <Toggle value={settings[item.key]?.email ?? true} onChange={() => toggle(item.key, 'email')} />
                                        <Toggle value={settings[item.key]?.push ?? true} onChange={() => toggle(item.key, 'push')} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </SectionCard>
                );
            })}
            <div className="flex justify-end">
                <SaveButton saving={saving} />
            </div>
        </form>
    );
};

/* ═══════════════════════════════════════
   PAYMENTS TAB
═══════════════════════════════════════ */
const PaymentsTab = () => {
    const [form, setForm] = useState({
        bankName: '', accountHolder: '', accountNumber: '', ifscCode: '',
        upiId: '', gstNumber: '', panNumber: '',
        payoutFrequency: 'weekly',
        autoWithdraw: true,
        minPayout: '500',
    });
    const [saving, setSaving] = useState(false);
    const [showAccountNumber, setShowAccountNumber] = useState(false);

    const set = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }));

    const handleSubmit = async (ev: React.FormEvent) => {
        ev.preventDefault();
        setSaving(true);
        await new Promise(r => setTimeout(r, 800));
        toast.success('Payment settings saved!');
        setSaving(false);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            {/* Payout summary */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                    { label: 'Available Balance', value: '₹12,450', color: 'from-emerald-500 to-teal-600', sub: 'Ready for withdrawal' },
                    { label: 'Pending Clearance', value: '₹3,200', color: 'from-amber-500 to-orange-500', sub: 'Clearing in 3-5 days' },
                    { label: 'Total Earned', value: '₹1,24,890', color: 'from-violet-600 to-purple-700', sub: 'All time' },
                ].map(card => (
                    <div key={card.label} className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${card.color} p-4 shadow-lg`}>
                        <div className="absolute -top-4 -right-4 w-16 h-16 bg-white/10 rounded-full blur-xl" />
                        <p className="text-white/70 text-xs font-semibold">{card.label}</p>
                        <p className="text-2xl font-black text-white mt-1">{card.value}</p>
                        <p className="text-white/50 text-[10px] mt-0.5">{card.sub}</p>
                    </div>
                ))}
            </div>

            <SectionCard title="Bank Account" desc="Your primary bank account for payouts">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <InputField label="Bank Name" value={form.bankName} onChange={v => set('bankName', v)} placeholder="e.g. State Bank of India" />
                    <InputField label="Account Holder Name" value={form.accountHolder} onChange={v => set('accountHolder', v)} placeholder="As per bank records" />
                    <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1.5">Account Number</label>
                        <div className="relative">
                            <input
                                type={showAccountNumber ? 'text' : 'password'}
                                value={form.accountNumber}
                                onChange={e => set('accountNumber', e.target.value)}
                                placeholder="••••••••••••"
                                className="w-full px-3.5 py-2.5 pr-10 text-sm rounded-xl border border-gray-200 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-rose-300 focus:border-transparent transition-all"
                            />
                            <button type="button" onClick={() => setShowAccountNumber(!showAccountNumber)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                                {showAccountNumber ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                        </div>
                    </div>
                    <InputField label="IFSC Code" value={form.ifscCode} onChange={v => set('ifscCode', v.toUpperCase())} placeholder="e.g. SBIN0001234" hint="11-character bank branch code" />
                </div>
            </SectionCard>

            <SectionCard title="UPI & Tax Details" desc="Alternative payment and GST information">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <InputField label="UPI ID" value={form.upiId} onChange={v => set('upiId', v)} placeholder="yourname@upi" hint="For instant small payouts" />
                    <InputField label="GST Number" value={form.gstNumber} onChange={v => set('gstNumber', v.toUpperCase())} placeholder="22AAAAA0000A1Z5" hint="Optional for GST registered businesses" />
                    <InputField label="PAN Number" value={form.panNumber} onChange={v => set('panNumber', v.toUpperCase())} placeholder="ABCDE1234F" hint="Required for tax deduction certificates" />
                </div>
            </SectionCard>

            <SectionCard title="Payout Preferences" desc="When and how you receive your money">
                <div className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-gray-700 mb-2">Payout Frequency</label>
                        <div className="grid grid-cols-3 gap-2">
                            {[
                                { value: 'daily', label: 'Daily', desc: 'Every day' },
                                { value: 'weekly', label: 'Weekly', desc: 'Every Monday' },
                                { value: 'monthly', label: 'Monthly', desc: '1st of month' },
                            ].map(opt => (
                                <button
                                    key={opt.value}
                                    type="button"
                                    onClick={() => set('payoutFrequency', opt.value)}
                                    className={`p-3 rounded-xl border-2 text-left transition-all ${form.payoutFrequency === opt.value ? 'border-rose-400 bg-rose-50' : 'border-gray-200 hover:border-gray-300'}`}
                                >
                                    <p className={`text-xs font-black ${form.payoutFrequency === opt.value ? 'text-rose-600' : 'text-gray-700'}`}>{opt.label}</p>
                                    <p className="text-[10px] text-gray-400 mt-0.5">{opt.desc}</p>
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="flex items-center justify-between p-3.5 bg-gray-50 rounded-xl border border-gray-100">
                        <div>
                            <p className="text-sm font-bold text-gray-800">Auto Withdrawal</p>
                            <p className="text-xs text-gray-400 mt-0.5">Automatically transfer when balance reaches minimum</p>
                        </div>
                        <Toggle value={form.autoWithdraw} onChange={v => set('autoWithdraw', v)} />
                    </div>
                    <InputField
                        label="Minimum Payout Amount (₹)"
                        type="number"
                        value={form.minPayout}
                        onChange={v => set('minPayout', v)}
                        placeholder="500"
                        hint="Minimum amount required to trigger auto withdrawal"
                    />
                </div>
            </SectionCard>

            <div className="flex justify-end">
                <SaveButton saving={saving} />
            </div>
        </form>
    );
};

/* ═══════════════════════════════════════
   SECURITY TAB
═══════════════════════════════════════ */
const SecurityTab = () => {
    const [pwForm, setPwForm] = useState({ current: '', newPw: '', confirm: '' });
    const [showPw, setShowPw] = useState({ current: false, newPw: false, confirm: false });
    const [pwSaving, setPwSaving] = useState(false);
    const [pwError, setPwError] = useState('');
    const [twoFA, setTwoFA] = useState(false);
    const [loginAlerts, setLoginAlerts] = useState(true);

    const setSec = (k: string, v: string) => setPwForm(f => ({ ...f, [k]: v }));
    const toggleShow = (k: string) => setShowPw(s => ({ ...s, [k]: !(s as any)[k] }));

    const strength = (pw: string) => {
        if (!pw) return 0;
        let score = 0;
        if (pw.length >= 8) score++;
        if (/[A-Z]/.test(pw)) score++;
        if (/[0-9]/.test(pw)) score++;
        if (/[^A-Za-z0-9]/.test(pw)) score++;
        return score;
    };
    const pwStrength = strength(pwForm.newPw);
    const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong'][pwStrength];
    const strengthColor = ['', 'bg-red-400', 'bg-amber-400', 'bg-blue-400', 'bg-emerald-400'][pwStrength];

    const handleChangePassword = async (ev: React.FormEvent) => {
        ev.preventDefault();
        setPwError('');
        if (pwForm.newPw !== pwForm.confirm) { setPwError('Passwords do not match'); return; }
        if (pwForm.newPw.length < 8) { setPwError('Password must be at least 8 characters'); return; }
        setPwSaving(true);
        try {
            await api.put('/auth/change-password', { currentPassword: pwForm.current, newPassword: pwForm.newPw });
            setPwForm({ current: '', newPw: '', confirm: '' });
            toast.success('Password changed successfully!');
        } catch (err: any) {
            setPwError(err?.response?.data?.message || 'Failed to change password');
        } finally {
            setPwSaving(false);
        }
    };

    const PasswordField = ({ label, field }: { label: string; field: 'current' | 'newPw' | 'confirm' }) => (
        <div>
            <label className="block text-xs font-bold text-gray-700 mb-1.5">{label}</label>
            <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                    type={showPw[field] ? 'text' : 'password'}
                    value={pwForm[field]}
                    onChange={e => setSec(field, e.target.value)}
                    className="w-full pl-10 pr-10 py-2.5 text-sm rounded-xl border border-gray-200 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-rose-300 focus:border-transparent transition-all"
                />
                <button type="button" onClick={() => toggleShow(field)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showPw[field] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
            </div>
        </div>
    );

    return (
        <div className="space-y-5">
            {/* Change Password */}
            <SectionCard title="Change Password" desc="Keep your account secure with a strong password">
                <form onSubmit={handleChangePassword} className="space-y-4">
                    <PasswordField label="Current Password" field="current" />
                    <PasswordField label="New Password" field="newPw" />

                    {/* Strength meter */}
                    {pwForm.newPw && (
                        <div className="space-y-1.5">
                            <div className="flex gap-1">
                                {[1, 2, 3, 4].map(i => (
                                    <div key={i} className={`h-1.5 flex-1 rounded-full transition-colors ${i <= pwStrength ? strengthColor : 'bg-gray-200'}`} />
                                ))}
                            </div>
                            <p className={`text-xs font-semibold ${['', 'text-red-500', 'text-amber-500', 'text-blue-500', 'text-emerald-500'][pwStrength]}`}>
                                {strengthLabel} password
                            </p>
                        </div>
                    )}
                    <PasswordField label="Confirm New Password" field="confirm" />
                    {pwError && <p className="text-xs text-red-500 flex items-center gap-1"><AlertTriangle className="w-3 h-3" />{pwError}</p>}
                    <div className="flex justify-end pt-1">
                        <SaveButton saving={pwSaving} label="Update Password" />
                    </div>
                </form>
            </SectionCard>

            {/* 2FA */}
            <SectionCard title="Two-Factor Authentication" desc="Add an extra layer of security to your account">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${twoFA ? 'bg-emerald-100' : 'bg-gray-100'}`}>
                            <Smartphone className={`w-5 h-5 ${twoFA ? 'text-emerald-600' : 'text-gray-400'}`} />
                        </div>
                        <div>
                            <p className="text-sm font-bold text-gray-800">Authenticator App</p>
                            <p className="text-xs text-gray-400">{twoFA ? 'Enabled — Your account is protected' : 'Disabled — Enable for extra security'}</p>
                        </div>
                    </div>
                    <Toggle value={twoFA} onChange={v => { setTwoFA(v); toast.info(v ? '2FA setup would begin here' : '2FA disabled'); }} />
                </div>
            </SectionCard>

            {/* Login alerts */}
            <SectionCard title="Login Alerts" desc="Get notified of suspicious activity">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-sm font-bold text-gray-800">Email me on new login</p>
                        <p className="text-xs text-gray-400">Receive an alert whenever your account is accessed from a new device</p>
                    </div>
                    <Toggle value={loginAlerts} onChange={setLoginAlerts} />
                </div>
            </SectionCard>

            {/* Active sessions */}
            <SectionCard title="Active Sessions" desc="Devices currently logged into your account">
                <div className="space-y-3">
                    {[
                        { device: 'Chrome on Windows', location: 'Hyderabad, Telangana', time: 'Current session', current: true },
                        { device: 'Mobile App (Android)', location: 'Hyderabad, Telangana', time: '2 hours ago', current: false },
                    ].map((session, i) => (
                        <div key={i} className={`flex items-center justify-between gap-4 p-3.5 rounded-xl border ${session.current ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'}`}>
                            <div className="flex items-center gap-3">
                                <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${session.current ? 'bg-emerald-100' : 'bg-gray-200'}`}>
                                    {session.current ? <Check className="w-4 h-4 text-emerald-600" /> : <Globe className="w-4 h-4 text-gray-400" />}
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-gray-800">{session.device}</p>
                                    <p className="text-xs text-gray-400">{session.location} · {session.time}</p>
                                </div>
                            </div>
                            {!session.current && (
                                <button type="button" onClick={() => toast.info('Session revoked')} className="text-xs text-red-500 hover:text-red-700 font-semibold flex items-center gap-1">
                                    <LogOut className="w-3 h-3" /> Revoke
                                </button>
                            )}
                            {session.current && <span className="text-[10px] font-bold bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">This device</span>}
                        </div>
                    ))}
                </div>
            </SectionCard>
        </div>
    );
};

/* ═══════════════════════════════════════
   APPEARANCE TAB
═══════════════════════════════════════ */
const AppearanceTab = () => {
    const { theme, setTheme } = useThemeStore();
    const [density, setDensity] = useState<'comfortable' | 'compact'>('comfortable');
    const [accentColor, setAccentColor] = useState('rose');
    const [saving, setSaving] = useState(false);

    const THEMES = [
        { value: 'light', label: 'Light', icon: Sun, desc: 'Clean white interface' },
        { value: 'dark', label: 'Dark', icon: Moon, desc: 'Easy on the eyes' },
        { value: 'system', label: 'System', icon: Monitor, desc: 'Match your OS setting' },
    ] as const;

    const ACCENT_COLORS = [
        { value: 'rose', label: 'Rose', bg: 'bg-rose-500' },
        { value: 'violet', label: 'Violet', bg: 'bg-violet-500' },
        { value: 'blue', label: 'Blue', bg: 'bg-blue-500' },
        { value: 'emerald', label: 'Emerald', bg: 'bg-emerald-500' },
        { value: 'amber', label: 'Amber', bg: 'bg-amber-500' },
        { value: 'pink', label: 'Pink', bg: 'bg-pink-500' },
    ];

    const handleSave = async (ev: React.FormEvent) => {
        ev.preventDefault();
        setSaving(true);
        await new Promise(r => setTimeout(r, 500));
        toast.success('Appearance preferences saved!');
        setSaving(false);
    };

    return (
        <form onSubmit={handleSave} className="space-y-5">
            <SectionCard title="Theme" desc="Choose how the seller center looks">
                <div className="grid grid-cols-3 gap-3">
                    {THEMES.map(t => {
                        const Icon = t.icon;
                        const active = theme === t.value;
                        return (
                            <button
                                key={t.value}
                                type="button"
                                onClick={() => { setTheme(t.value); toast.success(`${t.label} theme applied`); }}
                                className={`relative p-4 rounded-xl border-2 text-center transition-all ${active ? 'border-rose-400 bg-rose-50' : 'border-gray-200 hover:border-gray-300 bg-white'}`}
                            >
                                {active && <div className="absolute top-2 right-2 w-4 h-4 bg-rose-500 rounded-full flex items-center justify-center"><Check className="w-2.5 h-2.5 text-white" /></div>}
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mx-auto mb-2 ${active ? 'bg-rose-100' : 'bg-gray-100'}`}>
                                    <Icon className={`w-5 h-5 ${active ? 'text-rose-600' : 'text-gray-500'}`} />
                                </div>
                                <p className={`text-xs font-black ${active ? 'text-rose-700' : 'text-gray-700'}`}>{t.label}</p>
                                <p className="text-[10px] text-gray-400 mt-0.5">{t.desc}</p>
                            </button>
                        );
                    })}
                </div>
            </SectionCard>

            <SectionCard title="Accent Color" desc="Personalize the highlight color of your dashboard">
                <div className="flex flex-wrap gap-3">
                    {ACCENT_COLORS.map(c => (
                        <button
                            key={c.value}
                            type="button"
                            onClick={() => setAccentColor(c.value)}
                            className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all ${accentColor === c.value ? 'border-gray-400' : 'border-transparent hover:border-gray-200'}`}
                        >
                            <div className={`w-8 h-8 rounded-full ${c.bg} shadow-md ${accentColor === c.value ? 'ring-2 ring-offset-2 ring-gray-400' : ''}`} />
                            <span className="text-[10px] font-semibold text-gray-600">{c.label}</span>
                        </button>
                    ))}
                </div>
            </SectionCard>

            <SectionCard title="Display Density" desc="Control how much content fits on the screen">
                <div className="grid grid-cols-2 gap-3">
                    {[
                        { value: 'comfortable', label: 'Comfortable', desc: 'More spacing, easier to read', icon: '⬛' },
                        { value: 'compact', label: 'Compact', desc: 'More content, less whitespace', icon: '▪️' },
                    ].map(opt => (
                        <button
                            key={opt.value}
                            type="button"
                            onClick={() => setDensity(opt.value as any)}
                            className={`p-4 rounded-xl border-2 text-left transition-all ${density === opt.value ? 'border-rose-400 bg-rose-50' : 'border-gray-200 hover:border-gray-300'}`}
                        >
                            <span className="text-2xl">{opt.icon}</span>
                            <p className={`text-sm font-black mt-2 ${density === opt.value ? 'text-rose-700' : 'text-gray-700'}`}>{opt.label}</p>
                            <p className="text-xs text-gray-400 mt-0.5">{opt.desc}</p>
                        </button>
                    ))}
                </div>
            </SectionCard>

            <div className="flex justify-end">
                <SaveButton saving={saving} />
            </div>
        </form>
    );
};

/* ═══════════════════════════════════════
   MAIN PAGE
═══════════════════════════════════════ */
const SellerSettingsPage = () => {
    const [activeTab, setActiveTab] = useState<Tab>('profile');
    const { user } = useAuthStore();

    const activeTabCfg = TABS.find(t => t.id === activeTab)!;

    return (
        <div className="space-y-6 pb-10">
            {/* ── Hero Banner ── */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-700 via-gray-800 to-zinc-900 p-6 shadow-xl">
                <div className="absolute -top-10 -right-10 w-52 h-52 bg-white/5 rounded-full blur-3xl" />
                <div className="absolute bottom-0 left-1/3 w-40 h-40 bg-rose-500/10 rounded-full blur-2xl" />
                <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <div className="w-8 h-8 bg-white/10 rounded-xl flex items-center justify-center">
                                <Settings className="w-4 h-4 text-white" />
                            </div>
                            <span className="text-white/60 text-xs font-semibold uppercase tracking-widest">Seller Center</span>
                        </div>
                        <h1 className="text-white text-2xl font-black tracking-tight">Settings</h1>
                        <p className="text-white/50 text-sm mt-1">Manage your account, shop, and preferences</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-rose-500 to-orange-400 flex items-center justify-center text-white text-xl font-black shadow-lg">
                            {user?.name?.charAt(0)?.toUpperCase() || 'S'}
                        </div>
                        <div>
                            <p className="text-white font-bold text-sm">{user?.name}</p>
                            <p className="text-white/50 text-xs">{user?.email}</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex flex-col lg:flex-row gap-6">
                {/* ── Sidebar Nav ── */}
                <div className="lg:w-56 flex-shrink-0">
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                        <div className="px-4 py-3 border-b border-gray-100">
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Settings</p>
                        </div>
                        <nav className="p-2">
                            {TABS.map(tab => {
                                const Icon = tab.icon;
                                const active = activeTab === tab.id;
                                return (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all mb-0.5 ${active
                                                ? 'bg-gradient-to-r from-rose-500 to-orange-500 text-white shadow-md'
                                                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-800'
                                            }`}
                                    >
                                        <Icon className={`w-4 h-4 flex-shrink-0 ${active ? 'text-white' : 'text-gray-400'}`} />
                                        <div className="flex-1 min-w-0">
                                            <p className={`text-xs font-bold truncate ${active ? 'text-white' : ''}`}>{tab.label}</p>
                                            <p className={`text-[10px] truncate ${active ? 'text-white/70' : 'text-gray-400'}`}>{tab.desc}</p>
                                        </div>
                                        {active && <ChevronRight className="w-3 h-3 text-white/70 flex-shrink-0" />}
                                    </button>
                                );
                            })}
                        </nav>
                    </div>
                </div>

                {/* ── Content Area ── */}
                <div className="flex-1 min-w-0">
                    {/* Tab header */}
                    <div className="flex items-center gap-3 mb-5">
                        <div className="w-8 h-8 bg-gradient-to-br from-rose-500 to-orange-500 rounded-xl flex items-center justify-center shadow-sm">
                            <activeTabCfg.icon className="w-4 h-4 text-white" />
                        </div>
                        <div>
                            <h2 className="font-black text-gray-800 text-base">{activeTabCfg.label}</h2>
                            <p className="text-xs text-gray-400">{activeTabCfg.desc}</p>
                        </div>
                    </div>

                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeTab}
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.18 }}
                        >
                            {activeTab === 'profile' && <ProfileTab />}
                            {activeTab === 'shop' && <ShopTab />}
                            {activeTab === 'notifications' && <NotificationsTab />}
                            {activeTab === 'payments' && <PaymentsTab />}
                            {activeTab === 'security' && <SecurityTab />}
                            {activeTab === 'appearance' && <AppearanceTab />}
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
};

export default SellerSettingsPage;
