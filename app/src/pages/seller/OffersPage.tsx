import { useState, useEffect, useRef } from 'react';
import {
  Search, Plus, Tag, Percent, IndianRupee, Calendar,
  Edit, Trash2, LayoutGrid, List as ListIcon, RefreshCw,
  Zap, TrendingUp, Users, Clock, CheckCircle, XCircle,
  Copy, ArrowUpRight, Sparkles, BarChart3, X, Save, Loader2,
  AlertCircle,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { motion, AnimatePresence } from 'framer-motion';
import { DataPagination } from '@/components/common/DataPagination';
import { getOffers, deleteOffer, createOffer, updateOffer } from '@/lib/services/offerService';
import { toast } from 'sonner';

/* ─── Offer type config ─── */
const TYPE_CFG: Record<string, { label: string; gradient: string; bg: string; text: string; border: string }> = {
  percentage: { label: '% OFF', gradient: 'from-violet-500 to-purple-600', bg: 'bg-violet-50', text: 'text-violet-700', border: 'border-violet-200' },
  fixed_amount: { label: '₹ OFF', gradient: 'from-pink-500 to-rose-600', bg: 'bg-pink-50', text: 'text-pink-700', border: 'border-pink-200' },
  free_shipping: { label: 'FREE SHIP', gradient: 'from-blue-500 to-cyan-600', bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
  buy_x_get_y: { label: 'BXGY', gradient: 'from-amber-500 to-orange-500', bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
};

const getTypeCfg = (type: string) => TYPE_CFG[type] || TYPE_CFG.percentage;

const isActive = (offer: any) => {
  if (!offer.isActive) return false;
  const now = new Date();
  const end = offer.endDate ? new Date(offer.endDate) : null;
  return !end || end > now;
};

const formatDiscount = (offer: any) => {
  if (offer.type === 'percentage') return `${offer.value}% OFF`;
  if (offer.type === 'fixed_amount') return `₹${offer.value} OFF`;
  if (offer.type === 'free_shipping') return 'Free Shipping';
  return `${offer.value} OFF`;
};

const formatDate = (d: string) =>
  new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

const toInputDate = (d?: string) => {
  if (!d) return '';
  return new Date(d).toISOString().slice(0, 10);
};

const STAT_CARDS = [
  {
    key: 'total',
    label: 'Total Offers',
    icon: Tag,
    cardGradient: 'from-violet-600 via-violet-700 to-purple-800',
    iconBg: 'bg-white/20',
    accentBar: 'bg-violet-300',
    glowShadow: 'shadow-violet-400/40',
    subText: 'All created offers',
  },
  {
    key: 'active',
    label: 'Active Offers',
    icon: CheckCircle,
    cardGradient: 'from-emerald-500 via-emerald-600 to-teal-700',
    iconBg: 'bg-white/20',
    accentBar: 'bg-emerald-300',
    glowShadow: 'shadow-emerald-400/40',
    subText: 'Currently running',
  },
  {
    key: 'usage',
    label: 'Total Usage',
    icon: Users,
    cardGradient: 'from-pink-500 via-rose-500 to-rose-700',
    iconBg: 'bg-white/20',
    accentBar: 'bg-pink-300',
    glowShadow: 'shadow-pink-400/40',
    subText: 'Times redeemed',
  },
  {
    key: 'expired',
    label: 'Expired Offers',
    icon: Clock,
    cardGradient: 'from-amber-500 via-orange-500 to-orange-600',
    iconBg: 'bg-white/20',
    accentBar: 'bg-amber-300',
    glowShadow: 'shadow-amber-400/40',
    subText: 'No longer active',
  },
];

/* ─── Empty Form State ─── */
const EMPTY_FORM = {
  name: '',
  code: '',
  description: '',
  type: 'percentage' as string,
  value: '',
  minOrderAmount: '',
  maxDiscount: '',
  usageLimit: '',
  startDate: '',
  endDate: '',
  isActive: true,
};

/* ═══════════════════════════════════════════════════════
   Create / Edit Modal Component
═══════════════════════════════════════════════════════ */
interface OfferModalProps {
  offer?: any;           // undefined = create mode
  onClose: () => void;
  onSaved: () => void;
}

const OfferModal = ({ offer, onClose, onSaved }: OfferModalProps) => {
  const isEdit = Boolean(offer);
  const [form, setForm] = useState({
    name: offer?.name || '',
    code: offer?.code || '',
    description: offer?.description || '',
    type: offer?.type || 'percentage',
    value: offer?.value?.toString() || '',
    minOrderAmount: offer?.minOrderAmount?.toString() || '',
    maxDiscount: offer?.maxDiscount?.toString() || '',
    usageLimit: offer?.usageLimit?.toString() || '',
    startDate: toInputDate(offer?.startDate),
    endDate: toInputDate(offer?.endDate),
    isActive: offer?.isActive !== undefined ? offer.isActive : true,
  });
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const overlayRef = useRef<HTMLDivElement>(null);

  const cfg = getTypeCfg(form.type);

  const set = (field: string, val: any) => {
    setForm(f => ({ ...f, [field]: val }));
    setErrors(e => { const n = { ...e }; delete n[field]; return n; });
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (!form.code.trim()) errs.code = 'Code is required';
    if (!/^[A-Z0-9_-]+$/.test(form.code.trim().toUpperCase()))
      errs.code = 'Code must contain only letters, digits, underscores, or dashes';
    if (!form.description.trim()) errs.description = 'Description is required';
    if (!form.type) errs.type = 'Type is required';
    if (!form.value || isNaN(Number(form.value)) || Number(form.value) < 0)
      errs.value = 'Enter a valid positive value';
    if (form.type === 'percentage' && Number(form.value) > 100)
      errs.value = 'Percentage cannot exceed 100';
    if (!form.startDate) errs.startDate = 'Start date is required';
    if (!form.endDate) errs.endDate = 'End date is required';
    if (form.startDate && form.endDate && form.endDate < form.startDate)
      errs.endDate = 'End date must be after start date';
    return errs;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    const payload: any = {
      name: form.name.trim(),
      code: form.code.trim().toUpperCase(),
      description: form.description.trim(),
      type: form.type,
      value: Number(form.value),
      startDate: form.startDate,
      endDate: form.endDate,
      isActive: form.isActive,
    };
    if (form.minOrderAmount) payload.minOrderAmount = Number(form.minOrderAmount);
    if (form.maxDiscount) payload.maxDiscount = Number(form.maxDiscount);
    if (form.usageLimit) payload.usageLimit = Number(form.usageLimit);

    setSaving(true);
    try {
      if (isEdit) {
        await updateOffer(offer._id || offer.id, payload);
        toast.success('Offer updated successfully!');
      } else {
        await createOffer(payload);
        toast.success('Offer created successfully!');
      }
      onSaved();
    } catch (err: any) {
      const msg = err?.response?.data?.error || err?.response?.data?.message || 'Something went wrong';
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  // Close on backdrop click
  const handleBackdrop = (e: React.MouseEvent) => {
    if (e.target === overlayRef.current) onClose();
  };

  return (
    <div
      ref={overlayRef}
      onClick={handleBackdrop}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      style={{ overflowY: 'auto' }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl my-4"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className={`relative overflow-hidden bg-gradient-to-br ${cfg.gradient} rounded-t-2xl px-6 pt-5 pb-4`}>
          <div className="absolute -top-8 -right-8 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
          <div className="relative flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <div className="w-7 h-7 bg-white/20 rounded-lg flex items-center justify-center">
                  <Tag className="w-3.5 h-3.5 text-white" />
                </div>
                <span className="text-white/70 text-xs font-semibold uppercase tracking-widest">
                  {isEdit ? 'Edit Offer' : 'Create New Offer'}
                </span>
              </div>
              <h2 className="text-white text-xl font-black">
                {isEdit ? `Editing: ${offer.name}` : 'New Offer & Promotion'}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 bg-white/20 hover:bg-white/30 rounded-xl flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4 text-white" />
            </button>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto max-h-[70vh]">

          {/* Row: Name + Code */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1.5">
                Offer Name <span className="text-red-500">*</span>
              </label>
              <input
                value={form.name}
                onChange={e => set('name', e.target.value)}
                placeholder="e.g. Summer Sale 20% Off"
                className={`w-full px-3.5 py-2.5 text-sm rounded-xl border ${errors.name ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-gray-50'} focus:outline-none focus:ring-2 focus:ring-pink-300 focus:border-pink-400 transition-all`}
              />
              {errors.name && <p className="text-xs text-red-500 mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.name}</p>}
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1.5">
                Coupon Code <span className="text-red-500">*</span>
              </label>
              <input
                value={form.code}
                onChange={e => set('code', e.target.value.toUpperCase())}
                placeholder="e.g. SUMMER20"
                className={`w-full px-3.5 py-2.5 text-sm rounded-xl border font-mono font-bold tracking-wider uppercase ${errors.code ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-gray-50'} focus:outline-none focus:ring-2 focus:ring-pink-300 focus:border-pink-400 transition-all`}
              />
              {errors.code && <p className="text-xs text-red-500 mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.code}</p>}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-gray-600 mb-1.5">
              Description <span className="text-red-500">*</span>
            </label>
            <textarea
              value={form.description}
              onChange={e => set('description', e.target.value)}
              placeholder="Describe what this offer gives to customers..."
              rows={2}
              className={`w-full px-3.5 py-2.5 text-sm rounded-xl border resize-none ${errors.description ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-gray-50'} focus:outline-none focus:ring-2 focus:ring-pink-300 focus:border-pink-400 transition-all`}
            />
            {errors.description && <p className="text-xs text-red-500 mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.description}</p>}
          </div>

          {/* Row: Type + Value */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1.5">
                Discount Type <span className="text-red-500">*</span>
              </label>
              <select
                value={form.type}
                onChange={e => set('type', e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-200 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-pink-300 focus:border-pink-400 transition-all appearance-none"
              >
                <option value="percentage">Percentage (% OFF)</option>
                <option value="fixed_amount">Fixed Amount (₹ OFF)</option>
                <option value="free_shipping">Free Shipping</option>
                <option value="buy_x_get_y">Buy X Get Y</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1.5">
                Discount Value <span className="text-red-500">*</span>
                {form.type === 'percentage' && <span className="font-normal text-gray-400 ml-1">(1 – 100)</span>}
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-bold">
                  {form.type === 'percentage' ? '%' : '₹'}
                </span>
                <input
                  type="number"
                  min={0}
                  max={form.type === 'percentage' ? 100 : undefined}
                  value={form.value}
                  onChange={e => set('value', e.target.value)}
                  placeholder={form.type === 'percentage' ? '20' : '500'}
                  className={`w-full pl-8 pr-3.5 py-2.5 text-sm rounded-xl border ${errors.value ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-gray-50'} focus:outline-none focus:ring-2 focus:ring-pink-300 focus:border-pink-400 transition-all`}
                />
              </div>
              {errors.value && <p className="text-xs text-red-500 mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.value}</p>}
            </div>
          </div>

          {/* Row: Start Date + End Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1.5">
                Start Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={form.startDate}
                onChange={e => set('startDate', e.target.value)}
                className={`w-full px-3.5 py-2.5 text-sm rounded-xl border ${errors.startDate ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-gray-50'} focus:outline-none focus:ring-2 focus:ring-pink-300 focus:border-pink-400 transition-all`}
              />
              {errors.startDate && <p className="text-xs text-red-500 mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.startDate}</p>}
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1.5">
                End Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={form.endDate}
                onChange={e => set('endDate', e.target.value)}
                className={`w-full px-3.5 py-2.5 text-sm rounded-xl border ${errors.endDate ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-gray-50'} focus:outline-none focus:ring-2 focus:ring-pink-300 focus:border-pink-400 transition-all`}
              />
              {errors.endDate && <p className="text-xs text-red-500 mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.endDate}</p>}
            </div>
          </div>

          {/* Row: Min Order + Max Discount + Usage Limit */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1.5">Min Order (₹)</label>
              <input
                type="number"
                min={0}
                value={form.minOrderAmount}
                onChange={e => set('minOrderAmount', e.target.value)}
                placeholder="0"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-200 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-pink-300 focus:border-pink-400 transition-all"
              />
            </div>
            {form.type === 'percentage' && (
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1.5">Max Discount (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={form.maxDiscount}
                  onChange={e => set('maxDiscount', e.target.value)}
                  placeholder="No limit"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-200 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-pink-300 focus:border-pink-400 transition-all"
                />
              </div>
            )}
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1.5">Usage Limit</label>
              <input
                type="number"
                min={1}
                value={form.usageLimit}
                onChange={e => set('usageLimit', e.target.value)}
                placeholder="Unlimited"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-200 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-pink-300 focus:border-pink-400 transition-all"
              />
            </div>
          </div>

          {/* Active Toggle */}
          <div className="flex items-center gap-3 p-3.5 bg-gray-50 rounded-xl border border-gray-100">
            <button
              type="button"
              onClick={() => set('isActive', !form.isActive)}
              className={`relative w-11 h-6 rounded-full transition-colors flex-shrink-0 ${form.isActive ? 'bg-emerald-500' : 'bg-gray-300'}`}
            >
              <span
                className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${form.isActive ? 'translate-x-5' : 'translate-x-0'}`}
              />
            </button>
            <div>
              <p className="text-sm font-bold text-gray-800">Active Status</p>
              <p className="text-xs text-gray-500">
                {form.isActive ? 'Offer is live and visible to customers' : 'Offer is inactive and hidden from customers'}
              </p>
            </div>
          </div>

          {/* Footer Buttons */}
          <div className="flex items-center justify-end gap-3 pt-2 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="px-5 py-2.5 rounded-xl text-sm font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r ${cfg.gradient} hover:opacity-90 transition-all shadow-md disabled:opacity-60`}
            >
              {saving ? (
                <><Loader2 className="w-4 h-4 animate-spin" />{isEdit ? 'Saving...' : 'Creating...'}</>
              ) : (
                <><Save className="w-4 h-4" />{isEdit ? 'Save Changes' : 'Create Offer'}</>
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};


/* ═══════════════════════════════════════════════════════
   Main Page
═══════════════════════════════════════════════════════ */
const SellerOffersPage = () => {
  const [offers, setOffers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'expired'>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>(() =>
    (localStorage.getItem('sellerOffersViewMode') as 'grid' | 'list') || 'grid'
  );
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(9);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingOffer, setEditingOffer] = useState<any | null>(null);

  useEffect(() => { localStorage.setItem('sellerOffersViewMode', viewMode); }, [viewMode]);
  useEffect(() => { setPage(1); }, [searchQuery, statusFilter]);

  const fetchOffers = async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const res = await getOffers();
      setOffers(res?.data?.offers || res?.offers || res?.data || []);
    } catch {
      setOffers([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { fetchOffers(); }, []);

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}"?`)) return;
    try {
      await deleteOffer(id);
      toast.success('Offer deleted');
      fetchOffers(true);
    } catch {
      toast.error('Failed to delete offer');
    }
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code).then(() => {
      setCopiedCode(code);
      toast.success(`Copied: ${code}`);
      setTimeout(() => setCopiedCode(null), 2000);
    });
  };

  const openCreate = () => { setEditingOffer(null); setModalOpen(true); };
  const openEdit = (offer: any) => { setEditingOffer(offer); setModalOpen(true); };
  const handleModalSaved = () => { setModalOpen(false); fetchOffers(true); };

  /* ── Derived stats ── */
  const activeCount = offers.filter(isActive).length;
  const expiredCount = offers.filter(o => !isActive(o)).length;
  const totalUsage = offers.reduce((s, o) => s + (o.usageCount || 0), 0);

  const statValues: Record<string, number> = {
    total: offers.length, active: activeCount, usage: totalUsage, expired: expiredCount,
  };

  /* ── Filtering ── */
  const filtered = offers.filter(o => {
    const matchSearch = o.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.code?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchStatus = statusFilter === 'all' ||
      (statusFilter === 'active' && isActive(o)) ||
      (statusFilter === 'expired' && !isActive(o));
    return matchSearch && matchStatus;
  });

  const totalPages = Math.ceil(filtered.length / limit);
  const paginated = filtered.slice((page - 1) * limit, page * limit);

  return (
    <>
      {/* ══ Create / Edit Modal ══ */}
      <AnimatePresence>
        {modalOpen && (
          <OfferModal
            offer={editingOffer}
            onClose={() => setModalOpen(false)}
            onSaved={handleModalSaved}
          />
        )}
      </AnimatePresence>

      <div className="space-y-6">

        {/* ══ Hero Banner ══ */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-pink-600 via-rose-500 to-orange-500 p-6 shadow-xl shadow-pink-200">
          <div className="absolute -top-10 -right-10 w-48 h-48 bg-white/10 rounded-full blur-2xl" />
          <div className="absolute -bottom-12 right-32 w-36 h-36 bg-white/10 rounded-full blur-xl" />
          <div className="absolute top-4 left-1/3 w-20 h-20 bg-white/5 rounded-full" />

          <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 bg-white/20 rounded-xl flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <span className="text-white/70 text-xs font-semibold uppercase tracking-widest">Seller Center</span>
              </div>
              <h1 className="text-white text-2xl font-bold tracking-tight">Offers & Promotions</h1>
              <p className="text-white/60 text-sm mt-1">Create and manage discounts to attract more customers</p>

              {/* Quick stat pills */}
              <div className="flex items-center gap-2 mt-3 flex-wrap">
                <span className="inline-flex items-center gap-1.5 bg-white/15 backdrop-blur-sm text-white text-xs font-semibold px-3 py-1.5 rounded-full border border-white/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-white" />
                  {offers.length} Total Offers
                </span>
                {activeCount > 0 && (
                  <span className="inline-flex items-center gap-1.5 bg-emerald-400/20 text-emerald-100 text-xs font-semibold px-3 py-1.5 rounded-full border border-emerald-300/30">
                    <CheckCircle className="w-3 h-3" />
                    {activeCount} Active
                  </span>
                )}
                {totalUsage > 0 && (
                  <span className="inline-flex items-center gap-1.5 bg-white/15 text-white/80 text-xs font-semibold px-3 py-1.5 rounded-full border border-white/20">
                    <Users className="w-3 h-3" />
                    {totalUsage.toLocaleString()} Uses
                  </span>
                )}
              </div>
            </div>

            {/* Right controls */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                onClick={() => fetchOffers(true)}
                disabled={refreshing}
                className="w-9 h-9 bg-white/15 hover:bg-white/25 rounded-xl flex items-center justify-center transition-colors border border-white/20"
              >
                <RefreshCw className={`w-4 h-4 text-white ${refreshing ? 'animate-spin' : ''}`} />
              </button>
              {/* View toggle */}
              <div className="flex items-center bg-white/15 backdrop-blur-sm rounded-xl p-1 border border-white/20">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${viewMode === 'grid' ? 'bg-white text-pink-600 shadow-sm' : 'text-white/70 hover:text-white'}`}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${viewMode === 'list' ? 'bg-white text-pink-600 shadow-sm' : 'text-white/70 hover:text-white'}`}
                >
                  <ListIcon className="w-4 h-4" />
                </button>
              </div>
              {/* Create button — now wired */}
              <button
                onClick={openCreate}
                className="flex items-center gap-2 bg-white text-pink-600 font-bold text-sm px-4 py-2.5 rounded-xl hover:bg-pink-50 transition-colors shadow-md"
              >
                <Plus className="w-4 h-4" />
                Create Offer
              </button>
            </div>
          </div>
        </div>

        {/* ══ Stat Cards ══ */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {STAT_CARDS.map((card, i) => {
            const Icon = card.icon;
            const value = card.key === 'usage' ? statValues[card.key].toLocaleString() : statValues[card.key];
            return (
              <motion.div
                key={card.key}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
                whileHover={{ y: -6, scale: 1.02, transition: { duration: 0.2 } }}
              >
                <div className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${card.cardGradient} p-5 shadow-xl ${card.glowShadow} shadow-lg cursor-pointer`}>
                  <div className="absolute -top-6 -right-6 w-24 h-24 bg-white/10 rounded-full blur-2xl" />
                  <div className="absolute bottom-0 left-0 w-16 h-16 bg-black/10 rounded-full blur-xl" />

                  <div className="relative flex items-start justify-between mb-4">
                    <div className={`w-11 h-11 ${card.iconBg} backdrop-blur-sm rounded-xl flex items-center justify-center border border-white/20`}>
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-white/50" />
                  </div>

                  <div className="relative">
                    <p className="text-4xl font-black text-white tracking-tight leading-none">{value}</p>
                    <p className="text-white/80 text-xs font-semibold mt-1.5 uppercase tracking-widest">{card.label}</p>
                    <p className="text-white/50 text-[11px] mt-0.5">{card.subText}</p>
                  </div>

                  <div className={`absolute bottom-0 left-0 right-0 h-1 ${card.accentBar} opacity-60`} />
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* ══ Main Content ══ */}
        <Card className="border border-gray-100 shadow-sm overflow-hidden">
          {/* Toolbar */}
          <div className="px-5 py-4 border-b border-gray-100 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-pink-500" />
              <h3 className="font-bold text-gray-800">All Offers</h3>
              <span className="text-xs font-bold bg-pink-50 text-pink-700 px-2 py-0.5 rounded-full border border-pink-100">
                {filtered.length} offers
              </span>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {/* Status filter */}
              <div className="flex items-center bg-gray-100 rounded-xl p-1 gap-0.5">
                {(['all', 'active', 'expired'] as const).map(f => (
                  <button
                    key={f}
                    onClick={() => setStatusFilter(f)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all capitalize ${statusFilter === f ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                  >
                    {f}
                  </button>
                ))}
              </div>

              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                <input
                  placeholder="Search offers or codes..."
                  className="pl-9 pr-4 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl w-52 focus:outline-none focus:ring-2 focus:ring-pink-200 focus:border-pink-300 transition-all"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
          </div>

          <CardContent className="p-0">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 gap-4">
                <div className="relative">
                  <div className="w-14 h-14 rounded-full border-4 border-pink-100 border-t-pink-600 animate-spin" />
                  <Tag className="w-5 h-5 text-pink-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                </div>
                <p className="text-muted-foreground text-sm animate-pulse">Loading offers...</p>
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-20">
                <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Tag className="w-8 h-8 text-gray-300" />
                </div>
                <p className="font-semibold text-gray-700">No offers found</p>
                <p className="text-sm text-muted-foreground mt-1">
                  {searchQuery ? 'Try a different search term' : 'Create your first offer to attract customers'}
                </p>
                {!searchQuery && (
                  <button
                    onClick={openCreate}
                    className="mt-4 inline-flex items-center gap-2 bg-gradient-to-r from-pink-500 to-rose-500 text-white font-semibold text-sm px-5 py-2.5 rounded-xl hover:opacity-90 transition-all shadow-md"
                  >
                    <Plus className="w-4 h-4" /> Create Offer
                  </button>
                )}
              </div>
            ) : viewMode === 'grid' ? (

              /* ── Grid View ── */
              <div className="p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                <AnimatePresence>
                  {paginated.map((offer, idx) => {
                    const cfg = getTypeCfg(offer.type);
                    const active = isActive(offer);
                    const usagePct = Math.min(((offer.usageCount || 0) / (offer.usageLimit || 1)) * 100, 100);
                    const daysLeft = offer.endDate
                      ? Math.max(0, Math.ceil((new Date(offer.endDate).getTime() - Date.now()) / 86400000))
                      : null;

                    return (
                      <motion.div
                        key={offer._id || offer.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        whileHover={{ y: -5, transition: { duration: 0.2 } }}
                        className="group"
                      >
                        <div className="rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 border border-gray-100 bg-white flex flex-col">

                          {/* ── Gradient Top Banner ── */}
                          <div className={`relative bg-gradient-to-br ${cfg.gradient} px-5 pt-5 pb-6 overflow-hidden`}>
                            <div className="absolute -top-5 -right-5 w-24 h-24 bg-white/10 rounded-full blur-xl" />
                            <div className="absolute bottom-0 left-1/2 w-16 h-16 bg-black/10 rounded-full blur-lg" />

                            <div className="relative flex items-center justify-between mb-3">
                              <div className="flex items-center gap-1.5 bg-white/20 backdrop-blur-sm border border-white/30 text-white text-xs font-black px-3 py-1.5 rounded-full">
                                {offer.type === 'percentage' ? <Percent className="w-3.5 h-3.5" /> : offer.type === 'free_shipping' ? <Zap className="w-3.5 h-3.5" /> : <IndianRupee className="w-3.5 h-3.5" />}
                                {formatDiscount(offer)}
                              </div>
                              <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full border ${active ? 'bg-white/25 text-white border-white/30' : 'bg-black/25 text-white/70 border-white/10'}`}>
                                {active ? <CheckCircle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                                {active ? 'Active' : 'Expired'}
                              </span>
                            </div>

                            <h3 className="relative text-white font-black text-xl leading-snug line-clamp-1">{offer.name}</h3>
                            <p className="relative text-white/70 text-xs mt-1 line-clamp-1">{offer.description || 'No description provided'}</p>
                          </div>

                          {/* ── White Body ── */}
                          <div className="flex flex-col flex-1 p-4 gap-3 bg-white">

                            {/* Coupon Code Box */}
                            <div className="flex items-center justify-between gap-3 border-2 border-dashed border-gray-200 rounded-xl px-4 py-3 bg-gray-50">
                              <div className="min-w-0">
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Coupon Code</p>
                                <p className={`font-black text-base font-mono tracking-wider ${cfg.text}`}>{offer.code}</p>
                              </div>
                              <button
                                onClick={() => copyCode(offer.code)}
                                className={`flex-shrink-0 flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-lg border transition-all ${cfg.bg} ${cfg.text} ${cfg.border} hover:opacity-80`}
                              >
                                {copiedCode === offer.code ? <CheckCircle className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                                {copiedCode === offer.code ? 'Copied!' : 'Copy'}
                              </button>
                            </div>

                            {/* Usage bar */}
                            <div>
                              <div className="flex justify-between text-[11px] text-gray-400 font-semibold mb-1.5">
                                <span className={`font-bold ${cfg.text}`}>{(offer.usageCount || 0).toLocaleString()} used</span>
                                <span>of {offer.usageLimit ? offer.usageLimit.toLocaleString() : '∞'}</span>
                              </div>
                              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                <motion.div
                                  initial={{ width: 0 }}
                                  animate={{ width: `${usagePct}%` }}
                                  transition={{ duration: 0.7, delay: idx * 0.05 }}
                                  className={`h-full rounded-full bg-gradient-to-r ${cfg.gradient}`}
                                />
                              </div>
                            </div>

                            {/* Meta row */}
                            <div className="flex items-center justify-between text-[11px] text-gray-400 pt-1 border-t border-gray-100">
                              <div className="flex items-center gap-1.5">
                                <Calendar className="w-3.5 h-3.5" />
                                {offer.endDate ? (
                                  active && daysLeft !== null && daysLeft <= 7
                                    ? <span className="text-amber-500 font-bold">⚡ {daysLeft}d left</span>
                                    : <span>Until {formatDate(offer.endDate)}</span>
                                ) : <span className="text-emerald-500 font-semibold">No expiry</span>}
                              </div>
                              {offer.minOrderAmount > 0 && (
                                <span className="bg-gray-100 px-2 py-0.5 rounded-full font-semibold">
                                  Min ₹{offer.minOrderAmount.toLocaleString()}
                                </span>
                              )}
                            </div>

                            {/* Action buttons — now wired */}
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => openEdit(offer)}
                                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold transition-all"
                              >
                                <Edit className="w-3.5 h-3.5" /> Edit
                              </button>
                              <button
                                onClick={() => handleDelete(offer._id || offer.id, offer.name)}
                                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold transition-all border border-red-100"
                              >
                                <Trash2 className="w-3.5 h-3.5" /> Delete
                              </button>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>

            ) : (

              /* ── List View ── */
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50/80 hover:bg-gray-50/80">
                      {['Offer', 'Code', 'Discount', 'Usage', 'Validity', 'Status', 'Actions'].map(h => (
                        <TableHead key={h} className="text-xs font-bold text-gray-500 uppercase tracking-wider pl-5 first:pl-5">
                          {h}
                        </TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <AnimatePresence>
                      {paginated.map((offer, idx) => {
                        const cfg = getTypeCfg(offer.type);
                        const active = isActive(offer);
                        const usagePct = Math.min(((offer.usageCount || 0) / (offer.usageLimit || 1)) * 100, 100);
                        return (
                          <motion.tr
                            key={offer._id || offer.id}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: idx * 0.03 }}
                            className="group border-b border-gray-50 hover:bg-pink-50/20 transition-colors"
                          >
                            {/* Offer name */}
                            <TableCell className="pl-5 py-3">
                              <div className="flex items-center gap-3">
                                <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${cfg.gradient} flex items-center justify-center shadow-sm flex-shrink-0`}>
                                  {offer.type === 'percentage' ? <Percent className="w-4 h-4 text-white" /> : <IndianRupee className="w-4 h-4 text-white" />}
                                </div>
                                <div className="min-w-0">
                                  <p className="font-semibold text-sm text-gray-800 truncate max-w-[160px]">{offer.name}</p>
                                  <p className="text-[11px] text-muted-foreground truncate max-w-[160px]">{offer.description}</p>
                                </div>
                              </div>
                            </TableCell>

                            {/* Code */}
                            <TableCell>
                              <button
                                onClick={() => copyCode(offer.code)}
                                className={`flex items-center gap-1.5 font-mono text-xs font-bold px-2.5 py-1.5 rounded-lg border transition-all ${cfg.bg} ${cfg.text} ${cfg.border} hover:opacity-80`}
                              >
                                {copiedCode === offer.code ? <CheckCircle className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                                {offer.code}
                              </button>
                            </TableCell>

                            {/* Discount */}
                            <TableCell>
                              <span className={`text-sm font-bold ${cfg.text}`}>{formatDiscount(offer)}</span>
                            </TableCell>

                            {/* Usage */}
                            <TableCell>
                              <div className="w-28">
                                <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
                                  <span>{offer.usageCount || 0}</span>
                                  <span>{offer.usageLimit || '∞'}</span>
                                </div>
                                <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                  <div
                                    className={`h-full rounded-full bg-gradient-to-r ${cfg.gradient}`}
                                    style={{ width: `${usagePct}%` }}
                                  />
                                </div>
                              </div>
                            </TableCell>

                            {/* Validity */}
                            <TableCell>
                              <div className="text-xs text-gray-600 space-y-0.5">
                                {offer.startDate && <p className="text-muted-foreground">{formatDate(offer.startDate)}</p>}
                                {offer.endDate && <p className="font-medium">→ {formatDate(offer.endDate)}</p>}
                                {!offer.endDate && <p className="text-emerald-600 font-medium">No expiry</p>}
                              </div>
                            </TableCell>

                            {/* Status */}
                            <TableCell>
                              <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full border ${active
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-red-50 text-red-600 border-red-200'
                                }`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-emerald-400' : 'bg-red-400'}`} />
                                {active ? 'Active' : 'Expired'}
                              </span>
                            </TableCell>

                            {/* Actions — now wired */}
                            <TableCell className="pr-5">
                              <div className="flex items-center gap-1.5">
                                <button
                                  onClick={() => openEdit(offer)}
                                  title="Edit offer"
                                  className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
                                >
                                  <Edit className="w-3.5 h-3.5 text-gray-600" />
                                </button>
                                <button
                                  onClick={() => handleDelete(offer._id || offer.id, offer.name)}
                                  title="Delete offer"
                                  className="w-8 h-8 rounded-lg bg-red-50 hover:bg-red-100 flex items-center justify-center transition-colors"
                                >
                                  <Trash2 className="w-3.5 h-3.5 text-red-500" />
                                </button>
                              </div>
                            </TableCell>
                          </motion.tr>
                        );
                      })}
                    </AnimatePresence>
                  </TableBody>
                </Table>
              </div>
            )}

            {/* Pagination */}
            {!loading && filtered.length > 0 && (
              <div className="border-t border-gray-100 px-5 py-3">
                <DataPagination
                  currentPage={page}
                  totalPages={totalPages}
                  onPageChange={setPage}
                  totalItems={filtered.length}
                  itemsPerPage={limit}
                  onItemsPerPageChange={n => { setLimit(n); setPage(1); }}
                  label="offers"
                />
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
};

export default SellerOffersPage;
