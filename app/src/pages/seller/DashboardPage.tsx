import { useState, useEffect } from 'react';
import { getMyShop, getShopDashboard } from '@/lib/services/shopService';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  ShoppingBag,
  Package,
  IndianRupee,
  Eye,
  Star,
  ArrowUpRight,
  Calendar,
  Download,
  Plus,
  Video,
  AlertCircle,
  CheckCircle2,
  Clock,
  Zap,
  BarChart3,
  Sparkles,
  ChevronRight,
  Flame,
  Award,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
} from 'recharts';

/* ─── Fallback data ─── */
const fallbackShop = {
  id: 'demo-shop',
  name: 'Rahul Saree House',
  slug: 'rahul-saree-house',
  logo: '',
  rating: { average: 4.8, count: 156 },
  followers: 1200,
};

const fallbackDashboardData = {
  stats: {
    totalRevenue: 856789,
    totalOrders: 342,
    totalProducts: 67,
    rating: { average: 4.8, count: 156 },
    completedOrders: 298,
    pendingOrders: 18,
    followerCount: 1200,
  },
  salesChart: [
    { label: 'Mon', sales: 12000, orders: 8 },
    { label: 'Tue', sales: 18000, orders: 12 },
    { label: 'Wed', sales: 15000, orders: 10 },
    { label: 'Thu', sales: 22000, orders: 15 },
    { label: 'Fri', sales: 19000, orders: 13 },
    { label: 'Sat', sales: 28000, orders: 20 },
    { label: 'Sun', sales: 24000, orders: 17 },
  ],
  topProducts: [
    { id: '1', name: 'Pure Silk Banarasi', images: [{ url: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=300' }], basePrice: 12999, viewCount: 890, sales: 45, inventory: { available: 12, lowStockThreshold: 5 } },
    { id: '2', name: 'Kanjeevaram Gold', images: [{ url: 'https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=300' }], basePrice: 18500, viewCount: 720, sales: 32, inventory: { available: 8, lowStockThreshold: 5 } },
    { id: '3', name: 'Cotton Handloom', images: [{ url: 'https://images.unsplash.com/photo-1594736797933-d0501ba2fe65?w=300' }], basePrice: 3999, viewCount: 1100, sales: 67, inventory: { available: 25, lowStockThreshold: 10 } },
    { id: '4', name: 'Mysore Silk Special', images: [{ url: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=300' }], basePrice: 8500, viewCount: 540, sales: 28, inventory: { available: 3, lowStockThreshold: 5 } },
    { id: '5', name: 'Chanderi Art Silk', images: [{ url: 'https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=300' }], basePrice: 5200, viewCount: 430, sales: 22, inventory: { available: 15, lowStockThreshold: 5 } },
  ],
  recentOrders: [
    { id: '1', orderNumber: 'SM-2024-0101', items: [{ name: 'Silk Saree' }], total: 12999, status: 'pending', customer: 'Priya Sharma' },
    { id: '2', orderNumber: 'SM-2024-0102', items: [{ name: 'Cotton Saree' }, { name: 'Blouse Piece' }], total: 5400, status: 'processing', customer: 'Anita Rao' },
    { id: '3', orderNumber: 'SM-2024-0103', items: [{ name: 'Kanjeevaram Set' }], total: 18500, status: 'delivered', customer: 'Meena Iyer' },
  ],
};

/* ─── Custom Tooltip ─── */
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-gray-100 rounded-xl shadow-xl p-3 text-sm">
        <p className="font-semibold text-gray-700 mb-1">{label}</p>
        {payload.map((p: any, i: number) => (
          <p key={i} style={{ color: p.color }} className="font-medium">
            {p.name === 'sales' ? `₹${p.value.toLocaleString()}` : `${p.value} orders`}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const BAR_COLORS = ['#8b5cf6', '#6366f1', '#ec4899', '#f59e0b', '#10b981'];

const SellerDashboard = () => {
  const [dateRange, setDateRange] = useState('7d');
  const [loading, setLoading] = useState(true);
  const [myShop, setMyShop] = useState<any>(null);
  const [dashboardData, setDashboardData] = useState<any>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const shopRes = await getMyShop();
        const shop = shopRes.data?.shop || shopRes.shop;
        setMyShop(shop);
        const dashRes = await getShopDashboard(shop.id);
        setDashboardData(dashRes.data || dashRes);
      } catch {
        setMyShop(fallbackShop);
        setDashboardData(fallbackDashboardData);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const stats = dashboardData?.stats;
  const salesData = dashboardData?.salesChart || [];
  const topProducts = dashboardData?.topProducts || [];
  const recentOrders = dashboardData?.recentOrders || [];

  if (loading || !myShop || !stats) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="relative">
          <div className="w-16 h-16 rounded-full border-4 border-purple-100 border-t-purple-600 animate-spin" />
          <Sparkles className="w-6 h-6 text-purple-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
        </div>
        <p className="text-muted-foreground font-medium animate-pulse">Loading your dashboard...</p>
      </div>
    );
  }

  const ratingVal = typeof stats.rating === 'object' ? stats.rating.average : stats.rating;
  const ratingCount = typeof stats.rating === 'object' ? stats.rating?.count : 0;
  const pendingOrders = recentOrders.filter((o: any) => o.status === 'pending' || o.status === 'processing');
  const lowStockProducts = topProducts.filter((p: any) => p.inventory && p.inventory.available < p.inventory.lowStockThreshold);

  const statCards = [
    {
      title: 'Total Revenue',
      value: `₹${(stats.totalRevenue || 0).toLocaleString()}`,
      sub: 'All time earnings',
      icon: IndianRupee,
      gradient: 'from-violet-600 to-purple-700',
      glow: 'shadow-purple-200',
      bg: 'bg-purple-50',
      text: 'text-purple-600',
      change: '+12.5%',
    },
    {
      title: 'Total Orders',
      value: (stats.totalOrders || 0).toLocaleString(),
      sub: `${stats.completedOrders || 0} completed`,
      icon: ShoppingBag,
      gradient: 'from-blue-500 to-indigo-600',
      glow: 'shadow-blue-200',
      bg: 'bg-blue-50',
      text: 'text-blue-600',
      change: '+8.2%',
    },
    {
      title: 'Active Products',
      value: (stats.totalProducts || 0).toLocaleString(),
      sub: 'In your catalog',
      icon: Package,
      gradient: 'from-emerald-500 to-teal-600',
      glow: 'shadow-emerald-200',
      bg: 'bg-emerald-50',
      text: 'text-emerald-600',
      change: '+3',
    },
    {
      title: 'Store Rating',
      value: ratingVal || '—',
      sub: `${ratingCount || 0} reviews`,
      icon: Star,
      gradient: 'from-amber-500 to-orange-500',
      glow: 'shadow-amber-200',
      bg: 'bg-amber-50',
      text: 'text-amber-600',
      change: '+0.2',
    },
  ];

  return (
    <div className="space-y-6 pb-8">

      {/* ══ Hero Header ══ */}
      <div
        className="relative rounded-2xl overflow-hidden p-6 md:p-8"
        style={{
          background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 40%, #db2777 100%)',
        }}
      >
        {/* Decorative blobs */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/4 blur-2xl" />
        <div className="absolute bottom-0 left-1/3 w-48 h-48 bg-white/5 rounded-full translate-y-1/2 blur-2xl" />

        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
          {/* Left: Greeting */}
          <div className="text-white">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-4 h-4 text-yellow-300" />
              <span className="text-white/70 text-sm font-medium">Seller Dashboard</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold mb-1">
              Welcome back, {myShop?.name?.split(' ')[0] || 'Seller'}! 👋
            </h1>
            <p className="text-white/70 text-sm">
              Here's how <span className="text-white font-semibold">{myShop?.name}</span> is performing today.
            </p>

            {/* Mini stats row */}
            <div className="flex flex-wrap gap-4 mt-4">
              {[
                { label: 'Rating', value: `⭐ ${ratingVal}/5`, },
                { label: 'Completed', value: `✅ ${stats.completedOrders || 0} orders` },
                { label: 'Pending', value: `⏳ ${stats.pendingOrders || 0} orders` },
                { label: 'Followers', value: `👥 ${(stats.followerCount || 0).toLocaleString()}` },
              ].map(item => (
                <div key={item.label} className="bg-white/10 backdrop-blur-sm rounded-xl px-3 py-2">
                  <p className="text-white/60 text-[10px] uppercase tracking-wider">{item.label}</p>
                  <p className="text-white font-semibold text-sm">{item.value}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Actions */}
          <div className="flex flex-wrap gap-2 shrink-0">
            <Select value={dateRange} onValueChange={setDateRange}>
              <SelectTrigger className="w-[130px] bg-white/10 border-white/20 text-white backdrop-blur-sm">
                <Calendar className="w-3.5 h-3.5 mr-1.5" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="24h">Today</SelectItem>
                <SelectItem value="7d">This Week</SelectItem>
                <SelectItem value="30d">This Month</SelectItem>
                <SelectItem value="90d">This Quarter</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" className="bg-white/10 border-white/20 text-white hover:bg-white/20 backdrop-blur-sm">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
            <Link to="/seller/products/add">
              <Button className="bg-white text-purple-700 hover:bg-white/90 font-semibold shadow-lg">
                <Plus className="w-4 h-4 mr-2" />
                Add Product
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* ══ Stat Cards ══ */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.08, type: 'spring', stiffness: 260, damping: 24 }}
          >
            <Card className={`border-0 shadow-lg ${stat.glow} hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5 overflow-hidden`}>
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">
                      {stat.title}
                    </p>
                    <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{stat.sub}</p>
                    <div className={`flex items-center gap-1 mt-2 text-xs font-semibold ${stat.text}`}>
                      <ArrowUpRight className="w-3 h-3" />
                      <span>{stat.change}</span>
                      <span className="text-muted-foreground font-normal">vs last period</span>
                    </div>
                  </div>
                  <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center shadow-md flex-shrink-0`}>
                    <stat.icon className="w-6 h-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* ══ Charts Row ══ */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

        {/* Sales Area Chart — wider */}
        <Card className="lg:col-span-3 border-0 shadow-lg">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-purple-500" />
                  Sales Overview
                </CardTitle>
                <CardDescription className="text-xs mt-0.5">Revenue trend for the selected period</CardDescription>
              </div>
              <Badge variant="secondary" className="text-xs bg-purple-50 text-purple-700 border-purple-100">
                ₹{salesData.reduce((s: number, d: any) => s + d.sales, 0).toLocaleString()} total
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={salesData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="ordersGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
                  <XAxis dataKey="label" stroke="#d1d5db" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="#d1d5db" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="sales" name="sales" stroke="#8b5cf6" strokeWidth={2.5} fill="url(#salesGrad)" dot={false} activeDot={{ r: 5, fill: '#8b5cf6', strokeWidth: 2, stroke: '#fff' }} />
                  <Area type="monotone" dataKey="orders" name="orders" stroke="#10b981" strokeWidth={2} fill="url(#ordersGrad)" dot={false} activeDot={{ r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#fff' }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            {/* Legend */}
            <div className="flex items-center gap-4 mt-2 justify-center">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className="w-3 h-0.5 bg-purple-500 rounded-full inline-block" />
                Revenue
              </div>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className="w-3 h-0.5 bg-emerald-500 rounded-full inline-block" />
                Orders
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Top Products Bar Chart */}
        <Card className="lg:col-span-2 border-0 shadow-lg">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <Flame className="w-4 h-4 text-orange-500" />
              Top Products
            </CardTitle>
            <CardDescription className="text-xs">By units sold</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topProducts} layout="vertical" margin={{ top: 0, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" horizontal={false} />
                  <XAxis type="number" stroke="#d1d5db" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis
                    dataKey="name"
                    type="category"
                    stroke="#d1d5db"
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                    width={72}
                    tickFormatter={(v: string) => v.length > 10 ? v.slice(0, 10) + '…' : v}
                  />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#fff', borderRadius: '10px', border: '1px solid #f3f4f6', fontSize: 12 }}
                    formatter={(v: any) => [`${v} sold`, 'Units']}
                  />
                  <Bar dataKey="sales" radius={[0, 6, 6, 0]}>
                    {topProducts.map((_: any, i: number) => (
                      <Cell key={i} fill={BAR_COLORS[i % BAR_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ══ Bottom Row ══ */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Recent Orders */}
        <Card className="lg:col-span-2 border-0 shadow-lg">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-blue-500" />
                  Recent Orders
                </CardTitle>
                <CardDescription className="text-xs mt-0.5">Orders requiring your attention</CardDescription>
              </div>
              <Link to="/seller/orders">
                <Button variant="ghost" size="sm" className="text-xs text-purple-600 hover:text-purple-700 hover:bg-purple-50 gap-1">
                  View All <ChevronRight className="w-3 h-3" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {recentOrders.length > 0 ? recentOrders.map((order: any, i: number) => {
                const statusConfig: Record<string, { color: string; bg: string; icon: any }> = {
                  pending: { color: 'text-amber-700', bg: 'bg-amber-50 border-amber-100', icon: Clock },
                  processing: { color: 'text-blue-700', bg: 'bg-blue-50 border-blue-100', icon: Package },
                  delivered: { color: 'text-emerald-700', bg: 'bg-emerald-50 border-emerald-100', icon: CheckCircle2 },
                };
                const cfg = statusConfig[order.status] || statusConfig.pending;
                const Icon = cfg.icon;
                return (
                  <motion.div
                    key={order.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.06 }}
                    className={`flex items-center justify-between p-3 rounded-xl border ${cfg.bg} transition-all hover:shadow-sm`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${cfg.bg} border ${cfg.bg.replace('50', '100')}`}>
                        <Icon className={`w-4 h-4 ${cfg.color}`} />
                      </div>
                      <div>
                        <p className="font-semibold text-sm text-gray-800">{order.orderNumber}</p>
                        <p className="text-xs text-muted-foreground">
                          {order.customer || 'Customer'} · {order.items?.length || 0} item{(order.items?.length || 0) !== 1 ? 's' : ''}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className="font-bold text-sm text-gray-900">₹{(order.total || 0).toLocaleString()}</p>
                        <span className={`text-[10px] font-semibold uppercase tracking-wide ${cfg.color}`}>
                          {order.status}
                        </span>
                      </div>
                      <Link to="/seller/orders">
                        <Button size="sm" className="h-7 text-xs px-3 bg-gray-900 hover:bg-gray-700 text-white">
                          Process
                        </Button>
                      </Link>
                    </div>
                  </motion.div>
                );
              }) : (
                <div className="text-center py-10">
                  <div className="w-14 h-14 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-3">
                    <CheckCircle2 className="w-7 h-7 text-emerald-500" />
                  </div>
                  <p className="font-semibold text-gray-700">All caught up!</p>
                  <p className="text-sm text-muted-foreground">No pending orders right now.</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Right column */}
        <div className="space-y-5">

          {/* Low Stock Alert */}
          {lowStockProducts.length > 0 && (
            <Card className="border-0 shadow-lg border-l-4 border-l-orange-400">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-bold flex items-center gap-2 text-orange-600">
                  <AlertCircle className="w-4 h-4" />
                  Low Stock Alert
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {lowStockProducts.map((product: any) => (
                    <div key={product.id} className="flex items-center gap-3">
                      <img
                        src={product.images?.[0]?.url || ''}
                        alt={product.name}
                        className="w-9 h-9 rounded-lg object-cover border border-gray-100"
                        onError={(e) => { (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=100'; }}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold truncate text-gray-800">{product.name}</p>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <Progress
                            value={(product.inventory.available / product.inventory.lowStockThreshold) * 100}
                            className="h-1.5 flex-1"
                          />
                          <span className="text-[10px] text-orange-600 font-bold whitespace-nowrap">
                            {product.inventory.available} left
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                  <Link to="/seller/inventory">
                    <Button size="sm" variant="outline" className="w-full text-xs mt-1 border-orange-200 text-orange-700 hover:bg-orange-50">
                      Manage Inventory
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Quick Actions */}
          <Card className="border-0 shadow-lg">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Zap className="w-4 h-4 text-yellow-500" />
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {[
                  { to: '/seller/live-stream', icon: Video, label: 'Start Live Stream', color: 'text-red-600 bg-red-50 hover:bg-red-100 border-red-100' },
                  { to: '/seller/offers', icon: TrendingUp, label: 'Create Offer', color: 'text-emerald-600 bg-emerald-50 hover:bg-emerald-100 border-emerald-100' },
                  { to: '/seller/analytics', icon: BarChart3, label: 'View Analytics', color: 'text-blue-600 bg-blue-50 hover:bg-blue-100 border-blue-100' },
                  { to: '/seller/reviews', icon: Star, label: 'Check Reviews', color: 'text-amber-600 bg-amber-50 hover:bg-amber-100 border-amber-100' },
                ].map(({ to, icon: Icon, label, color }) => (
                  <Link key={to} to={to}>
                    <button className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl border text-sm font-medium transition-all ${color}`}>
                      <Icon className="w-4 h-4 flex-shrink-0" />
                      <span>{label}</span>
                      <ChevronRight className="w-3.5 h-3.5 ml-auto opacity-50" />
                    </button>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Achievement Badge */}
          <Card className="border-0 shadow-lg bg-gradient-to-br from-violet-600 to-purple-700 text-white overflow-hidden relative">
            <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
            <CardContent className="p-5 relative">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                  <Award className="w-5 h-5 text-yellow-300" />
                </div>
                <div>
                  <p className="font-bold text-sm">Premium Seller</p>
                  <p className="text-white/70 text-xs">Top 10% this month</p>
                </div>
              </div>
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-white/70">Monthly Target</span>
                  <span className="font-semibold">78%</span>
                </div>
                <div className="w-full bg-white/20 rounded-full h-2">
                  <div className="bg-yellow-300 h-2 rounded-full" style={{ width: '78%' }} />
                </div>
                <p className="text-white/60 text-[10px]">₹{(856789 * 0.22).toLocaleString()} more to hit target</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* ══ Top Selling Products ══ */}
      <Card className="border-0 shadow-lg">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <Flame className="w-4 h-4 text-orange-500" />
                Top Selling Products
              </CardTitle>
              <CardDescription className="text-xs mt-0.5">Your best performing products this period</CardDescription>
            </div>
            <Link to="/seller/products">
              <Button variant="ghost" size="sm" className="text-xs text-purple-600 hover:text-purple-700 hover:bg-purple-50 gap-1">
                View All <ChevronRight className="w-3 h-3" />
              </Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {topProducts.map((product: any, i: number) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.07 }}
                className="group cursor-pointer"
              >
                <div className="relative aspect-[3/4] rounded-2xl overflow-hidden mb-2 shadow-md">
                  <img
                    src={product.images?.[0]?.url || ''}
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    onError={(e) => { (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=300'; }}
                  />
                  {/* Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  {/* Rank badge */}
                  <div className="absolute top-2 left-2">
                    <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white shadow-lg ${i === 0 ? 'bg-yellow-500' : i === 1 ? 'bg-gray-400' : i === 2 ? 'bg-amber-700' : 'bg-gray-700'
                      }`}>
                      {i + 1}
                    </span>
                  </div>
                  {/* Sales badge */}
                  <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="bg-white text-gray-900 text-[10px] font-bold px-2 py-0.5 rounded-full">
                      {product.sales} sold
                    </span>
                  </div>
                </div>
                <p className="font-semibold text-xs line-clamp-1 text-gray-800">{product.name}</p>
                <p className="text-xs font-bold text-purple-600 mt-0.5">₹{(product.basePrice || 0).toLocaleString()}</p>
                <div className="flex items-center gap-1 mt-1">
                  <Eye className="w-3 h-3 text-muted-foreground" />
                  <span className="text-[10px] text-muted-foreground">{product.viewCount} views</span>
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SellerDashboard;
