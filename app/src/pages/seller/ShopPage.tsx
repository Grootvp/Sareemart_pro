import { useState } from 'react';
import {
  Store, MapPin, Phone, Mail, Globe, Clock, Edit, Camera,
  Save, Star, ShoppingBag, Users, Package, CheckCircle,
  Sparkles, ArrowUpRight, Shield, TruckIcon, RotateCcw,
  X, Building2, Banknote, MessageCircle,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { mockShops } from '@/data/mockData';
import { motion } from 'framer-motion';

const SHOP_TABS = [
  { key: 'basic', label: 'Basic Info', icon: Store },
  { key: 'contact', label: 'Contact', icon: Phone },
  { key: 'hours', label: 'Business Hours', icon: Clock },
  { key: 'policies', label: 'Policies', icon: Shield },
];

const DAY_ORDER = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

const SellerShopPage = () => {
  const shop = mockShops[0];
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState('basic');

  const handleSave = () => {
    toast.success('Shop settings saved successfully!');
    setIsEditing(false);
  };

  return (
    <div className="space-y-6">

      {/* ══ Page Header ══ */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-gray-900">My Shop</h1>
          <p className="text-sm text-gray-400 mt-0.5">Manage your shop profile and settings</p>
        </div>
        <button
          onClick={() => isEditing ? handleSave() : setIsEditing(true)}
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all shadow-sm ${isEditing
              ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-200'
              : 'bg-gray-900 hover:bg-gray-800 text-white shadow-gray-200'
            }`}
        >
          {isEditing ? <><Save className="w-4 h-4" /> Save Changes</> : <><Edit className="w-4 h-4" /> Edit Profile</>}
        </button>
      </div>

      {/* ══ Shop Hero Card ══ */}
      <div className="rounded-2xl overflow-hidden border border-gray-100 shadow-md bg-white">
        {/* Cover banner */}
        <div className="relative h-44 bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-700 overflow-hidden">
          {/* Decorative blobs */}
          <div className="absolute -top-10 -right-10 w-52 h-52 bg-white/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-12 left-1/3 w-36 h-36 bg-white/10 rounded-full blur-2xl" />
          <div className="absolute top-4 left-8 w-16 h-16 bg-white/5 rounded-full" />

          {/* Shop name watermark */}
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-white/5 font-black text-7xl uppercase tracking-[0.3em] select-none">
              Saree
            </span>
          </div>

          {/* Banner edit button */}
          {isEditing && (
            <button className="absolute bottom-3 right-3 flex items-center gap-1.5 bg-black/30 hover:bg-black/50 text-white text-xs font-semibold px-3 py-1.5 rounded-lg border border-white/20 backdrop-blur-sm transition-all">
              <Camera className="w-3.5 h-3.5" /> Change Cover
            </button>
          )}
        </div>

        {/* Logo + Info row */}
        <div className="px-6 pb-5">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 -mt-12 relative z-10">
            {/* Logo */}
            <div className="relative inline-flex flex-shrink-0">
              <div className="w-24 h-24 rounded-2xl border-4 border-white shadow-xl bg-gradient-to-br from-violet-100 to-purple-200 flex items-center justify-center overflow-hidden">
                <img
                  src={shop.logo}
                  alt={shop.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
                <span className="text-3xl font-black text-violet-700 absolute">{shop.name?.charAt(0)}</span>
              </div>
              {isEditing && (
                <button className="absolute -bottom-1.5 -right-1.5 w-7 h-7 bg-violet-600 text-white rounded-full flex items-center justify-center border-2 border-white shadow-md hover:bg-violet-700 transition-colors">
                  <Camera className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Name / location / badges */}
            <div className="flex-1 pt-2 sm:pt-10">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-black text-gray-900">{shop.name}</h2>
                <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 text-[11px] font-bold px-2.5 py-1 rounded-full border border-emerald-100">
                  <CheckCircle className="w-3 h-3" /> Verified
                </span>
                {shop.isWholesale && (
                  <span className="inline-flex items-center gap-1 bg-violet-50 text-violet-700 text-[11px] font-bold px-2.5 py-1 rounded-full border border-violet-100">
                    <Sparkles className="w-3 h-3" /> Wholesale
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5 mt-1 text-sm text-gray-400">
                <MapPin className="w-3.5 h-3.5" />
                <span>{shop.address?.addressLine1}, {shop.city}, {shop.state}</span>
              </div>
              <p className="text-xs text-gray-400 mt-1 line-clamp-2">{shop.description}</p>
            </div>
          </div>
        </div>

        {/* ── Stat Strip ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 divide-x divide-y sm:divide-y-0 border-t border-gray-100">
          {[
            { label: 'Rating', value: `${shop.rating?.average}/5`, sub: `${shop.rating?.count?.toLocaleString()} reviews`, icon: Star, color: 'text-amber-500', bg: 'bg-amber-50' },
            { label: 'Total Sales', value: shop.totalSales?.toLocaleString(), sub: 'All time orders', icon: ShoppingBag, color: 'text-blue-500', bg: 'bg-blue-50' },
            { label: 'Products', value: shop.totalProducts?.toLocaleString(), sub: 'In catalogue', icon: Package, color: 'text-violet-500', bg: 'bg-violet-50' },
            { label: 'Followers', value: shop.followers?.toLocaleString(), sub: 'Shop followers', icon: Users, color: 'text-emerald-500', bg: 'bg-emerald-50' },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              className="flex items-center gap-3 p-4 hover:bg-gray-50 transition-colors"
            >
              <div className={`w-9 h-9 ${stat.bg} rounded-xl flex items-center justify-center flex-shrink-0`}>
                <stat.icon className={`w-4.5 h-4.5 ${stat.color}`} />
              </div>
              <div>
                <p className="text-base font-black text-gray-900">{stat.value}</p>
                <p className="text-[11px] text-gray-400">{stat.sub}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* ══ Tabs + Content ══ */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">

        {/* Tab nav */}
        <div className="flex items-center gap-1 p-2 border-b border-gray-100 overflow-x-auto">
          {SHOP_TABS.map(tab => {
            const Icon = tab.icon;
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all ${active
                    ? 'bg-violet-600 text-white shadow-sm shadow-violet-200'
                    : 'text-gray-500 hover:text-gray-800 hover:bg-gray-100'
                  }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab content */}
        <div className="p-6">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
          >

            {/* ── Basic Info ── */}
            {activeTab === 'basic' && (
              <div className="space-y-5 max-w-2xl">
                <div>
                  <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <Store className="w-4 h-4 text-violet-500" /> Shop Information
                  </h3>
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <Label className="text-sm font-semibold text-gray-600">Shop Name</Label>
                      <Input
                        defaultValue={shop.name}
                        disabled={!isEditing}
                        className={`rounded-xl ${isEditing ? 'border-violet-200 focus-visible:ring-violet-400' : 'bg-gray-50 text-gray-700'}`}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-sm font-semibold text-gray-600">Description</Label>
                      <Textarea
                        defaultValue={shop.description}
                        rows={4}
                        disabled={!isEditing}
                        className={`rounded-xl resize-none ${isEditing ? 'border-violet-200 focus-visible:ring-violet-400' : 'bg-gray-50 text-gray-700'}`}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label className="text-sm font-semibold text-gray-600 flex items-center gap-1.5">
                          <Banknote className="w-3.5 h-3.5 text-gray-400" /> GST Number
                        </Label>
                        <Input
                          defaultValue={shop.gstNumber}
                          disabled={!isEditing}
                          className={`rounded-xl font-mono text-sm ${isEditing ? 'border-violet-200 focus-visible:ring-violet-400' : 'bg-gray-50 text-gray-700'}`}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-sm font-semibold text-gray-600 flex items-center gap-1.5">
                          <ShoppingBag className="w-3.5 h-3.5 text-gray-400" /> Min. Order Amount (₹)
                        </Label>
                        <Input
                          defaultValue={shop.minOrderAmount || 0}
                          disabled={!isEditing}
                          className={`rounded-xl ${isEditing ? 'border-violet-200 focus-visible:ring-violet-400' : 'bg-gray-50 text-gray-700'}`}
                        />
                      </div>
                    </div>
                    {/* Address */}
                    <div className="space-y-1.5">
                      <Label className="text-sm font-semibold text-gray-600 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-gray-400" /> Address
                      </Label>
                      <Input
                        defaultValue={`${shop.address?.addressLine1}, ${shop.address?.addressLine2 || ''}`}
                        disabled={!isEditing}
                        className={`rounded-xl ${isEditing ? 'border-violet-200 focus-visible:ring-violet-400' : 'bg-gray-50 text-gray-700'}`}
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { label: 'City', value: shop.city },
                        { label: 'State', value: shop.state },
                        { label: 'Pincode', value: shop.address?.pincode },
                      ].map(f => (
                        <div key={f.label} className="space-y-1.5">
                          <Label className="text-sm font-semibold text-gray-600">{f.label}</Label>
                          <Input
                            defaultValue={f.value}
                            disabled={!isEditing}
                            className={`rounded-xl ${isEditing ? 'border-violet-200 focus-visible:ring-violet-400' : 'bg-gray-50 text-gray-700'}`}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ── Contact ── */}
            {activeTab === 'contact' && (
              <div className="space-y-5 max-w-2xl">
                <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <Phone className="w-4 h-4 text-blue-500" /> Contact Information
                </h3>
                <div className="space-y-4">
                  {[
                    { label: 'Email Address', value: shop.contactInfo.email, icon: Mail, placeholder: 'your@email.com' },
                    { label: 'Phone Number', value: shop.contactInfo.phone, icon: Phone, placeholder: '+91 98765 43210' },
                    { label: 'WhatsApp Number', value: shop.contactInfo.whatsapp, icon: MessageCircle, placeholder: '+91 98765 43210' },
                    { label: 'Website', value: shop.contactInfo.website, icon: Globe, placeholder: 'www.yourshop.com' },
                  ].map(field => (
                    <div key={field.label} className="space-y-1.5">
                      <Label className="text-sm font-semibold text-gray-600 flex items-center gap-1.5">
                        <field.icon className="w-3.5 h-3.5 text-gray-400" /> {field.label}
                      </Label>
                      <Input
                        defaultValue={field.value}
                        placeholder={field.placeholder}
                        disabled={!isEditing}
                        className={`rounded-xl ${isEditing ? 'border-blue-200 focus-visible:ring-blue-400' : 'bg-gray-50 text-gray-700'}`}
                      />
                    </div>
                  ))}
                </div>

                {/* Quick contact preview */}
                <div className="mt-6 p-4 bg-blue-50 rounded-2xl border border-blue-100">
                  <p className="text-xs font-bold text-blue-600 uppercase tracking-wide mb-3">Visible to customers</p>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { icon: Mail, label: shop.contactInfo.email },
                      { icon: Phone, label: shop.contactInfo.phone },
                      { icon: Globe, label: shop.contactInfo.website },
                      { icon: MapPin, label: `${shop.city}, ${shop.state}` },
                    ].map((c, i) => c.label && (
                      <div key={i} className="flex items-center gap-2 text-xs text-blue-700">
                        <c.icon className="w-3.5 h-3.5 flex-shrink-0" />
                        <span className="truncate">{c.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ── Business Hours ── */}
            {activeTab === 'hours' && (
              <div className="max-w-xl">
                <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-500" /> Business Hours
                </h3>
                <div className="space-y-2">
                  {DAY_ORDER.map(day => {
                    const hours = (shop.businessHours as any)[day];
                    const isClosed = hours?.closed;
                    return (
                      <div
                        key={day}
                        className={`flex items-center justify-between px-4 py-3 rounded-xl border transition-colors ${isClosed
                            ? 'bg-gray-50 border-gray-100 opacity-60'
                            : 'bg-white border-gray-100 hover:border-violet-100'
                          }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-2 h-2 rounded-full ${isClosed ? 'bg-gray-300' : 'bg-emerald-400'}`} />
                          <span className="text-sm font-semibold text-gray-700 capitalize w-24">{day}</span>
                        </div>
                        {isClosed ? (
                          <span className="inline-flex items-center gap-1 bg-gray-100 text-gray-500 text-xs font-bold px-3 py-1 rounded-full">
                            <X className="w-3 h-3" /> Closed
                          </span>
                        ) : (
                          <div className="flex items-center gap-2">
                            {isEditing ? (
                              <>
                                <Input
                                  defaultValue={hours.open}
                                  className="w-24 h-8 rounded-lg text-xs text-center border-violet-200 focus-visible:ring-violet-400"
                                />
                                <span className="text-gray-400 font-medium">–</span>
                                <Input
                                  defaultValue={hours.close}
                                  className="w-24 h-8 rounded-lg text-xs text-center border-violet-200 focus-visible:ring-violet-400"
                                />
                              </>
                            ) : (
                              <span className="text-sm text-gray-600 font-medium bg-gray-50 px-3 py-1 rounded-lg border border-gray-100">
                                {hours.open} – {hours.close}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ── Policies ── */}
            {activeTab === 'policies' && (
              <div className="space-y-5 max-w-2xl">
                <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <Shield className="w-4 h-4 text-emerald-500" /> Shop Policies
                </h3>
                {[
                  {
                    label: 'Return Policy',
                    value: shop.policies.returnPolicy,
                    icon: RotateCcw,
                    color: 'bg-emerald-50 border-emerald-100',
                    iconColor: 'text-emerald-600',
                    focusRing: 'border-emerald-200 focus-visible:ring-emerald-400',
                  },
                  {
                    label: 'Shipping Policy',
                    value: shop.policies.shippingPolicy,
                    icon: TruckIcon,
                    color: 'bg-blue-50 border-blue-100',
                    iconColor: 'text-blue-600',
                    focusRing: 'border-blue-200 focus-visible:ring-blue-400',
                  },
                  {
                    label: 'Cancellation Policy',
                    value: shop.policies.cancellationPolicy,
                    icon: X,
                    color: 'bg-red-50 border-red-100',
                    iconColor: 'text-red-500',
                    focusRing: 'border-red-200 focus-visible:ring-red-400',
                  },
                ].map(policy => (
                  <div key={policy.label} className={`rounded-2xl border p-4 ${isEditing ? 'bg-white' : policy.color}`}>
                    <Label className={`text-sm font-bold flex items-center gap-2 mb-2 ${policy.iconColor}`}>
                      <policy.icon className="w-4 h-4" /> {policy.label}
                    </Label>
                    <Textarea
                      defaultValue={policy.value}
                      rows={3}
                      disabled={!isEditing}
                      className={`rounded-xl resize-none text-sm ${isEditing
                          ? `bg-white ${policy.focusRing}`
                          : 'bg-transparent border-transparent text-gray-700 focus-visible:ring-0'
                        }`}
                    />
                  </div>
                ))}
              </div>
            )}

          </motion.div>
        </div>
      </div>

      {/* ══ Quick Info Footer ══ */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          {
            icon: Building2,
            label: 'GST Number',
            value: shop.gstNumber,
            color: 'from-violet-500 to-purple-600',
            bg: 'bg-violet-50',
            text: 'text-violet-700',
          },
          {
            icon: MapPin,
            label: 'Shop Address',
            value: `${shop.address?.addressLine1}, ${shop.city}`,
            color: 'from-blue-500 to-indigo-600',
            bg: 'bg-blue-50',
            text: 'text-blue-700',
          },
          {
            icon: ArrowUpRight,
            label: 'Shop Since',
            value: new Date(shop.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long' }),
            color: 'from-amber-500 to-orange-600',
            bg: 'bg-amber-50',
            text: 'text-amber-700',
          },
        ].map((item, i) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex items-center gap-4"
          >
            <div className={`w-10 h-10 ${item.bg} rounded-xl flex items-center justify-center flex-shrink-0`}>
              <item.icon className={`w-5 h-5 ${item.text}`} />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] text-gray-400 font-semibold uppercase tracking-wide">{item.label}</p>
              <p className="text-sm font-bold text-gray-800 truncate">{item.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

    </div>
  );
};

export default SellerShopPage;
