import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users, Search, Mail, ShoppingBag, TrendingUp,
  LayoutGrid, List as ListIcon, Sparkles, ArrowUpRight,
  Crown, RefreshCw, ExternalLink,
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { DataPagination } from '@/components/common/DataPagination';
import { useAuthStore } from '@/store';
import { getMyShop, getShopOrders } from '@/lib/services/shopService';

const SellerCustomersPage = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>(() =>
    (localStorage.getItem('sellerCustomersViewMode') as 'list' | 'grid') || 'list'
  );
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  useEffect(() => {
    localStorage.setItem('sellerCustomersViewMode', viewMode);
  }, [viewMode]);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const shopRes = await getMyShop();
      const shopData = shopRes.data?.shop || shopRes.shop;
      if (!shopData) { toast.error('Shop not found'); setLoading(false); return; }
      const ordersRes = await getShopOrders(shopData.id || shopData._id, { limit: 500 });
      const orders = ordersRes.data?.orders || ordersRes.orders || [];
      const customerMap = new Map();
      orders.forEach((order: any) => {
        const userId = order.user?._id || order.user?.id;
        if (!userId) return;
        if (!customerMap.has(userId)) {
          customerMap.set(userId, {
            id: userId, name: order.user?.name || 'Unknown',
            email: order.user?.email || '', avatar: order.user?.avatar || '',
            orders: 0, spent: 0, lastOrder: order.createdAt,
          });
        }
        const c = customerMap.get(userId);
        c.orders += 1;
        c.spent += (order.total || 0);
        if (new Date(order.createdAt) > new Date(c.lastOrder)) c.lastOrder = order.createdAt;
      });
      setCustomers(Array.from(customerMap.values()));
    } catch {
      toast.error('Failed to load customers');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchCustomers();
    setRefreshing(false);
  };

  useEffect(() => { if (user) fetchCustomers(); }, [user]);
  useEffect(() => { setPage(1); }, [searchQuery]);

  /* ── Actions ── */
  const handleEmail = (customer: any) => {
    if (!customer.email) {
      toast.error('No email address available for this customer');
      return;
    }
    // Open native mail client
    window.location.href = `mailto:${customer.email}`;
  };

  const handleViewOrders = (customer: any) => {
    // Navigate to orders page pre-filtered by this customer's name/email
    const query = encodeURIComponent(customer.email || customer.name);
    navigate(`/seller/orders?customer=${query}`);
  };

  /* ── Derived data ── */
  const filtered = customers.filter(c =>
    c.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalPages = Math.ceil(filtered.length / limit);
  const paginated = filtered.slice((page - 1) * limit, page * limit);

  const totalSpent = customers.reduce((a, c) => a + c.spent, 0);
  const totalOrders = customers.reduce((a, c) => a + c.orders, 0);
  const avgOrderValue = totalOrders > 0 ? totalSpent / totalOrders : 0;
  const repeatCustomers = customers.filter(c => c.orders > 1).length;

  const STAT_CARDS = [
    { label: 'Total Customers', value: customers.length, sub: 'All time', icon: Users, gradient: 'from-blue-500 via-blue-600 to-indigo-700', accent: 'bg-blue-300', glow: 'shadow-blue-300/40', format: (v: number) => v.toString() },
    { label: 'Total Revenue', value: totalSpent, sub: 'From all orders', icon: ArrowUpRight, gradient: 'from-emerald-500 via-emerald-600 to-teal-700', accent: 'bg-emerald-300', glow: 'shadow-emerald-300/40', format: (v: number) => `₹${v.toLocaleString()}` },
    { label: 'Repeat Customers', value: repeatCustomers, sub: 'Ordered 2+ times', icon: Crown, gradient: 'from-amber-500 via-yellow-500 to-orange-500', accent: 'bg-yellow-300', glow: 'shadow-amber-300/40', format: (v: number) => v.toString() },
    { label: 'Avg. Order Value', value: Math.round(avgOrderValue), sub: 'Per transaction', icon: TrendingUp, gradient: 'from-violet-600 via-violet-700 to-purple-800', accent: 'bg-violet-300', glow: 'shadow-violet-300/40', format: (v: number) => `₹${v.toLocaleString()}` },
  ];

  return (
    <div className="space-y-6">
      {/* ── Hero Banner ── */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-700 p-6 shadow-xl shadow-blue-200/40">
        <div className="absolute -top-10 -right-10 w-52 h-52 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-12 right-36 w-36 h-36 bg-white/10 rounded-full blur-2xl" />

        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 bg-white/20 rounded-xl flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="text-white/70 text-xs font-semibold uppercase tracking-widest">Seller Center</span>
            </div>
            <h1 className="text-white text-2xl font-black tracking-tight">Customers</h1>
            <p className="text-white/60 text-sm mt-1">Manage and explore your customer relationships</p>
            <div className="flex flex-wrap gap-2 mt-3">
              <span className="inline-flex items-center gap-1.5 bg-white/15 text-white text-xs font-semibold px-3 py-1.5 rounded-full border border-white/20">
                <Users className="w-3 h-3" /> {customers.length} Customers
              </span>
              <span className="inline-flex items-center gap-1.5 bg-white/15 text-white text-xs font-semibold px-3 py-1.5 rounded-full border border-white/20">
                <Crown className="w-3 h-3" /> {repeatCustomers} Repeat buyers
              </span>
            </div>
          </div>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="w-9 h-9 bg-white/15 hover:bg-white/25 rounded-xl flex items-center justify-center border border-white/20 transition-colors flex-shrink-0"
          >
            <RefreshCw className={`w-4 h-4 text-white ${refreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* ── Stat Cards ── */}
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
              <div className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${card.gradient} p-5 shadow-xl ${card.glow} shadow-lg`}>
                <div className="absolute -top-6 -right-6 w-24 h-24 bg-white/10 rounded-full blur-2xl" />
                <div className="relative flex items-start justify-between mb-4">
                  <div className="w-11 h-11 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center border border-white/20">
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <TrendingUp className="w-4 h-4 text-white/40" />
                </div>
                <div className="relative">
                  <p className="text-3xl font-black text-white tracking-tight leading-none">{card.format(card.value)}</p>
                  <p className="text-white/80 text-xs font-semibold mt-1.5 uppercase tracking-widest">{card.label}</p>
                  <p className="text-white/50 text-[11px] mt-0.5">{card.sub}</p>
                </div>
                <div className={`absolute bottom-0 left-0 right-0 h-1 ${card.accent} opacity-60`} />
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* ── Table / Grid ── */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {/* Toolbar */}
        <div className="px-5 py-4 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="font-black text-gray-800 text-sm">Customer List
            <span className="ml-2 text-xs text-gray-400 font-normal">{filtered.length} customers</span>
          </h3>
          <div className="flex items-center gap-2">
            {/* View toggle */}
            <div className="flex items-center bg-gray-100 rounded-xl p-1 gap-0.5">
              <button onClick={() => setViewMode('list')} className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${viewMode === 'list' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}>
                <ListIcon className="w-4 h-4" />
              </button>
              <button onClick={() => setViewMode('grid')} className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${viewMode === 'grid' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}>
                <LayoutGrid className="w-4 h-4" />
              </button>
            </div>
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
              <input
                type="text"
                placeholder="Search customers..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="pl-9 pr-4 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl w-52 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent"
              />
            </div>
          </div>
        </div>

        <div className="p-5">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <div className="w-10 h-10 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
              <p className="text-sm text-gray-400 animate-pulse">Loading customers...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-blue-300" />
              </div>
              <p className="font-bold text-gray-700 text-lg">No customers found</p>
              <p className="text-gray-400 text-sm mt-1">Customers appear here when they place orders</p>
            </div>
          ) : viewMode === 'list' ? (

            /* ── List / Table View ── */
            <div className="overflow-x-auto rounded-xl border border-gray-100">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50">
                    <TableHead className="font-bold text-gray-600 text-xs uppercase tracking-wide">Customer</TableHead>
                    <TableHead className="font-bold text-gray-600 text-xs uppercase tracking-wide">Email</TableHead>
                    <TableHead className="font-bold text-gray-600 text-xs uppercase tracking-wide">Orders</TableHead>
                    <TableHead className="font-bold text-gray-600 text-xs uppercase tracking-wide">Total Spent</TableHead>
                    <TableHead className="font-bold text-gray-600 text-xs uppercase tracking-wide">Last Order</TableHead>
                    <TableHead className="font-bold text-gray-600 text-xs uppercase tracking-wide text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <AnimatePresence>
                    {paginated.map((c, idx) => (
                      <motion.tr
                        key={c.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: idx * 0.04 }}
                        className="group border-b border-gray-50 hover:bg-blue-50/30 transition-colors"
                      >
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="h-9 w-9 border border-gray-100">
                              <AvatarImage src={c.avatar} />
                              <AvatarFallback className="bg-blue-50 text-blue-700 font-bold text-sm">{c.name?.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-bold text-sm text-gray-800">{c.name}</p>
                              {c.orders > 1 && <span className="text-[10px] font-bold bg-amber-50 text-amber-600 px-1.5 py-0.5 rounded-full border border-amber-100">Repeat</span>}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-gray-500">{c.email || '—'}</TableCell>
                        <TableCell>
                          <span className="bg-blue-50 text-blue-700 border border-blue-100 text-xs font-black px-2.5 py-1 rounded-full">{c.orders}</span>
                        </TableCell>
                        <TableCell className="font-bold text-gray-800">₹{c.spent.toLocaleString()}</TableCell>
                        <TableCell className="text-xs text-gray-400 font-medium">
                          {c.lastOrder ? new Date(c.lastOrder).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1.5">
                            {/* Email button */}
                            <button
                              onClick={() => handleEmail(c)}
                              title={c.email ? `Email ${c.email}` : 'No email available'}
                              disabled={!c.email}
                              className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-100 font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                              <Mail className="w-3.5 h-3.5" /> Email
                            </button>
                            {/* Orders button */}
                            <button
                              onClick={() => handleViewOrders(c)}
                              title={`View orders for ${c.name}`}
                              className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border border-emerald-100 font-semibold transition-all"
                            >
                              <ShoppingBag className="w-3.5 h-3.5" /> Orders
                            </button>
                          </div>
                        </TableCell>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </TableBody>
              </Table>
            </div>

          ) : (

            /* ── Grid View ── */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              <AnimatePresence>
                {paginated.map((c, idx) => (
                  <motion.div
                    key={c.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    whileHover={{ y: -5, transition: { duration: 0.2 } }}
                  >
                    <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all text-center">
                      <div className="relative inline-flex mb-3">
                        <Avatar className="h-16 w-16 border-2 border-gray-100">
                          <AvatarImage src={c.avatar} />
                          <AvatarFallback className="bg-blue-50 text-blue-700 text-lg font-black">{c.name?.charAt(0)}</AvatarFallback>
                        </Avatar>
                        {c.orders > 1 && (
                          <div className="absolute -top-1 -right-1 w-5 h-5 bg-amber-400 rounded-full flex items-center justify-center">
                            <Crown className="w-3 h-3 text-white" />
                          </div>
                        )}
                      </div>
                      <h3 className="font-black text-gray-800 text-sm">{c.name}</h3>
                      <p className="text-xs text-gray-400 truncate mt-0.5">{c.email || 'No email'}</p>

                      <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-gray-100">
                        <div className="bg-blue-50 rounded-xl p-2">
                          <p className="text-[11px] text-blue-500 font-semibold">Orders</p>
                          <p className="font-black text-blue-700 text-lg leading-none mt-0.5">{c.orders}</p>
                        </div>
                        <div className="bg-emerald-50 rounded-xl p-2">
                          <p className="text-[11px] text-emerald-500 font-semibold">Spent</p>
                          <p className="font-black text-emerald-700 text-sm leading-none mt-0.5">₹{c.spent.toLocaleString()}</p>
                        </div>
                      </div>

                      <div className="flex gap-2 mt-4">
                        {/* Email button */}
                        <button
                          onClick={() => handleEmail(c)}
                          disabled={!c.email}
                          title={c.email ? `Send email to ${c.email}` : 'No email available'}
                          className="flex-1 flex items-center justify-center gap-1 text-xs py-2 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-100 font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          <Mail className="w-3.5 h-3.5" /> Email
                        </button>
                        {/* Orders button */}
                        <button
                          onClick={() => handleViewOrders(c)}
                          title={`View orders for ${c.name}`}
                          className="flex-1 flex items-center justify-center gap-1 text-xs py-2 rounded-xl bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border border-emerald-100 font-semibold transition-all"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" /> Orders
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}

          {filtered.length > 0 && (
            <div className="mt-5">
              <DataPagination
                currentPage={page} totalPages={totalPages} onPageChange={setPage}
                totalItems={filtered.length} itemsPerPage={limit}
                onItemsPerPageChange={(n) => { setLimit(n); setPage(1); }}
                label="customers"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SellerCustomersPage;
