import { useState } from 'react';
import {
  TrendingUp, TrendingDown, DollarSign, ShoppingBag,
  Eye, Users, BarChart3, ArrowUpRight, RefreshCw,
  Sparkles, Calendar,
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar,
} from 'recharts';
import { motion } from 'framer-motion';

/* ─── Mock Data ─── */
const weeklyData = [
  { name: 'Mon', sales: 12000, orders: 8, views: 450 },
  { name: 'Tue', sales: 15000, orders: 12, views: 520 },
  { name: 'Wed', sales: 18000, orders: 15, views: 610 },
  { name: 'Thu', sales: 14000, orders: 10, views: 480 },
  { name: 'Fri', sales: 22000, orders: 18, views: 720 },
  { name: 'Sat', sales: 28000, orders: 22, views: 890 },
  { name: 'Sun', sales: 25000, orders: 20, views: 780 },
];

/* ─── Stat Card Config ─── */
const STAT_CARDS = [
  {
    label: 'Revenue',
    value: '₹1.34L',
    change: '+12.5%',
    positive: true,
    icon: DollarSign,
    cardGradient: 'from-emerald-500 via-emerald-600 to-teal-700',
    accentBar: 'bg-emerald-300',
    glowShadow: 'shadow-emerald-400/40',
    subText: 'This month',
  },
  {
    label: 'Orders',
    value: '105',
    change: '+8.2%',
    positive: true,
    icon: ShoppingBag,
    cardGradient: 'from-blue-500 via-blue-600 to-indigo-700',
    accentBar: 'bg-blue-300',
    glowShadow: 'shadow-blue-400/40',
    subText: 'Total orders',
  },
  {
    label: 'Views',
    value: '4,250',
    change: '-2.1%',
    positive: false,
    icon: Eye,
    cardGradient: 'from-violet-600 via-violet-700 to-purple-800',
    accentBar: 'bg-violet-300',
    glowShadow: 'shadow-violet-400/40',
    subText: 'Page visits',
  },
  {
    label: 'Customers',
    value: '89',
    change: '+15.3%',
    positive: true,
    icon: Users,
    cardGradient: 'from-orange-500 via-orange-600 to-red-600',
    accentBar: 'bg-orange-300',
    glowShadow: 'shadow-orange-400/40',
    subText: 'Unique buyers',
  },
];

/* ─── Chart Tabs ─── */
const CHART_TABS = [
  { key: 'sales', label: 'Sales', color: '#8b5cf6', gradId: 'colorSales', dataKey: 'sales', type: 'area' },
  { key: 'orders', label: 'Orders', color: '#3b82f6', gradId: 'colorOrders', dataKey: 'orders', type: 'bar' },
  { key: 'views', label: 'Views', color: '#10b981', gradId: 'colorViews', dataKey: 'views', type: 'area' },
];

/* ─── Custom Tooltip ─── */
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-gray-900 border border-white/10 rounded-xl px-4 py-3 shadow-2xl">
        <p className="text-white/60 text-xs font-semibold mb-1">{label}</p>
        <p className="text-white font-black text-base">
          {payload[0]?.name === 'sales' ? `₹${Number(payload[0]?.value).toLocaleString()}` : payload[0]?.value?.toLocaleString()}
        </p>
      </div>
    );
  }
  return null;
};

const SellerAnalyticsPage = () => {
  const [activeTab, setActiveTab] = useState('sales');
  const [refreshing, setRefreshing] = useState(false);

  const activeChart = CHART_TABS.find(t => t.key === activeTab)!;

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1200);
  };

  return (
    <div className="space-y-6">

      {/* ══ Hero Banner ══ */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 p-6 shadow-xl shadow-violet-300/30">
        <div className="absolute -top-10 -right-10 w-52 h-52 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-12 right-36 w-36 h-36 bg-white/10 rounded-full blur-2xl" />
        <div className="absolute top-6 left-1/3 w-20 h-20 bg-white/5 rounded-full" />

        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 bg-white/20 rounded-xl flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="text-white/70 text-xs font-semibold uppercase tracking-widest">Seller Center</span>
            </div>
            <h1 className="text-white text-2xl font-black tracking-tight">Analytics & Insights</h1>
            <p className="text-white/60 text-sm mt-1">Track your shop performance and growth metrics</p>

            {/* Quick stat pills */}
            <div className="flex items-center gap-2 mt-3 flex-wrap">
              <span className="inline-flex items-center gap-1.5 bg-white/15 backdrop-blur-sm text-white text-xs font-semibold px-3 py-1.5 rounded-full border border-white/20">
                <TrendingUp className="w-3 h-3" /> Revenue ₹1.34L
              </span>
              <span className="inline-flex items-center gap-1.5 bg-emerald-400/20 text-emerald-200 text-xs font-semibold px-3 py-1.5 rounded-full border border-emerald-300/30">
                <ShoppingBag className="w-3 h-3" /> 105 Orders
              </span>
              <span className="inline-flex items-center gap-1.5 bg-white/10 text-white/70 text-xs font-semibold px-3 py-1.5 rounded-full border border-white/15">
                <Calendar className="w-3 h-3" /> Last 7 days
              </span>
            </div>
          </div>

          {/* Refresh button */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="w-9 h-9 bg-white/15 hover:bg-white/25 rounded-xl flex items-center justify-center transition-colors border border-white/20"
            >
              <RefreshCw className={`w-4 h-4 text-white ${refreshing ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* ══ Stat Cards ══ */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {STAT_CARDS.map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              whileHover={{ y: -6, scale: 1.02, transition: { duration: 0.2 } }}
            >
              <div className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${card.cardGradient} p-5 shadow-xl ${card.glowShadow} shadow-lg cursor-pointer`}>
                {/* Blobs */}
                <div className="absolute -top-6 -right-6 w-24 h-24 bg-white/10 rounded-full blur-2xl" />
                <div className="absolute bottom-0 left-0 w-16 h-16 bg-black/10 rounded-full blur-xl" />

                {/* Icon + arrow */}
                <div className="relative flex items-start justify-between mb-4">
                  <div className="w-11 h-11 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center border border-white/20">
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-white/50" />
                </div>

                {/* Value */}
                <div className="relative">
                  <p className="text-4xl font-black text-white tracking-tight leading-none">{card.value}</p>
                  <p className="text-white/80 text-xs font-semibold mt-1.5 uppercase tracking-widest">{card.label}</p>
                  <p className="text-white/50 text-[11px] mt-0.5">{card.subText}</p>
                  {/* Change badge */}
                  <div className={`inline-flex items-center gap-1 mt-2 text-[11px] font-bold px-2 py-0.5 rounded-full ${card.positive ? 'bg-white/20 text-white' : 'bg-black/20 text-white/70'
                    }`}>
                    {card.positive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                    {card.change} vs last week
                  </div>
                </div>

                {/* Bottom accent bar */}
                <div className={`absolute bottom-0 left-0 right-0 h-1 ${card.accentBar} opacity-60`} />
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* ══ Charts Section ══ */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {/* Toolbar */}
        <div className="px-5 py-4 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-violet-500" />
            <h3 className="font-bold text-gray-800">Performance Overview</h3>
            <span className="text-xs font-bold bg-violet-50 text-violet-700 px-2 py-0.5 rounded-full border border-violet-100">
              Weekly
            </span>
          </div>

          {/* Tab switcher */}
          <div className="flex items-center bg-gray-100 rounded-xl p-1 gap-0.5">
            {CHART_TABS.map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${activeTab === tab.key ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                  }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Chart body */}
        <div className="p-5">
          {/* Chart title row */}
          <div className="flex items-center justify-between mb-5">
            <div>
              <h4 className="font-bold text-gray-800 text-base">
                {activeTab === 'sales' ? 'Sales Overview' : activeTab === 'orders' ? 'Order Trends' : 'Page Views'}
              </h4>
              <p className="text-xs text-gray-400 mt-0.5">Last 7 days performance</p>
            </div>
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: activeChart.color, boxShadow: `0 0 8px ${activeChart.color}` }}
            />
          </div>

          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="h-[350px]"
          >
            <ResponsiveContainer width="100%" height="100%">
              {activeChart.type === 'bar' ? (
                <BarChart data={weeklyData} barSize={32}>
                  <defs>
                    <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={activeChart.color} stopOpacity={1} />
                      <stop offset="100%" stopColor={activeChart.color} stopOpacity={0.5} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f8fafc' }} />
                  <Bar dataKey={activeChart.dataKey} fill="url(#barGrad)" radius={[6, 6, 0, 0]} />
                </BarChart>
              ) : (
                <AreaChart data={weeklyData}>
                  <defs>
                    <linearGradient id={activeChart.gradId} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={activeChart.color} stopOpacity={0.25} />
                      <stop offset="95%" stopColor={activeChart.color} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey={activeChart.dataKey}
                    stroke={activeChart.color}
                    strokeWidth={3}
                    fill={`url(#${activeChart.gradId})`}
                    dot={{ fill: activeChart.color, strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, fill: activeChart.color, stroke: '#fff', strokeWidth: 2 }}
                  />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </motion.div>

          {/* Summary footer */}
          <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-3 gap-4">
            {weeklyData.slice(-3).map((d, i) => (
              <div key={i} className="text-center">
                <p className="text-xs text-gray-400 font-semibold">{d.name}</p>
                <p className="font-black text-gray-800 text-sm mt-0.5">
                  {activeTab === 'sales'
                    ? `₹${(d.sales / 1000).toFixed(0)}K`
                    : activeTab === 'orders' ? d.orders : d.views.toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
};

export default SellerAnalyticsPage;
