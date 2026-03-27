import { useState, useEffect } from 'react';
import {
  Search,
  Eye,
  Truck,
  Package,
  CheckCircle,
  Clock,
  XCircle,
  LayoutGrid,
  List as ListIcon,
  ShoppingBag,
  Sparkles,
  IndianRupee,
  RefreshCw,
  Download,
  User,
  Calendar,
  MoreHorizontal,
} from 'lucide-react';
import { OrderDetailsDialog } from '@/components/admin/OrderDetailsDialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

import { getAdminOrders, updateAdminOrder, getAdminDashboardStats } from '@/lib/services/adminService';
import { DataPagination } from '@/components/common/DataPagination';

/* ─── Status config map ─── */
const STATUS_CONFIG: Record<string, {
  label: string;
  dot: string;
  pill: string;
  icon: any;
  gradient: string;
  glow: string;
}> = {
  pending: {
    label: 'Pending',
    dot: 'bg-amber-400',
    pill: 'bg-amber-50 text-amber-700 border-amber-200',
    icon: Clock,
    gradient: 'from-amber-500 to-orange-500',
    glow: 'shadow-amber-100',
  },
  processing: {
    label: 'Processing',
    dot: 'bg-blue-500',
    pill: 'bg-blue-50 text-blue-700 border-blue-200',
    icon: Package,
    gradient: 'from-blue-500 to-indigo-600',
    glow: 'shadow-blue-100',
  },
  shipped: {
    label: 'Shipped',
    dot: 'bg-indigo-500',
    pill: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    icon: Truck,
    gradient: 'from-indigo-500 to-violet-600',
    glow: 'shadow-indigo-100',
  },
  delivered: {
    label: 'Delivered',
    dot: 'bg-emerald-500',
    pill: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    icon: CheckCircle,
    gradient: 'from-emerald-500 to-teal-600',
    glow: 'shadow-emerald-100',
  },
  cancelled: {
    label: 'Cancelled',
    dot: 'bg-red-500',
    pill: 'bg-red-50 text-red-700 border-red-200',
    icon: XCircle,
    gradient: 'from-red-500 to-rose-600',
    glow: 'shadow-red-100',
  },
  confirmed: {
    label: 'Confirmed',
    dot: 'bg-teal-500',
    pill: 'bg-teal-50 text-teal-700 border-teal-200',
    icon: CheckCircle,
    gradient: 'from-teal-500 to-cyan-600',
    glow: 'shadow-teal-100',
  },
};

const getStatusBadge = (status: string) => {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.pending;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${cfg.pill}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot} inline-block`} />
      {cfg.label}
    </span>
  );
};

const getNextAction = (status: string): { label: string; status: string; color: string } | null => {
  const map: Record<string, { label: string; status: string; color: string }> = {
    pending: { label: 'Process', status: 'processing', color: 'bg-blue-600 hover:bg-blue-700 text-white' },
    processing: { label: 'Ship', status: 'shipped', color: 'bg-indigo-600 hover:bg-indigo-700 text-white' },
    shipped: { label: 'Deliver', status: 'delivered', color: 'bg-emerald-600 hover:bg-emerald-700 text-white' },
  };
  return map[status] || null;
};

const AdminOrdersPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>(() => {
    return (localStorage.getItem('adminOrdersViewMode') as 'list' | 'grid') || 'list';
  });
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(12);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dashStats, setDashStats] = useState<any>({});

  useEffect(() => {
    localStorage.setItem('adminOrdersViewMode', viewMode);
  }, [viewMode]);

  const openOrderDetails = (orderId: string) => {
    setSelectedOrderId(orderId);
    setIsDialogOpen(true);
  };

  const fetchDashStats = async () => {
    try {
      const res = await getAdminDashboardStats();
      setDashStats(res.data?.stats || res.stats || {});
    } catch { /* silent */ }
  };

  useEffect(() => { fetchDashStats(); }, []);

  const fetchOrders = async (pg = page) => {
    setLoading(true);
    try {
      const params: any = { page: pg, limit };
      if (searchQuery) params.search = searchQuery;
      if (activeTab !== 'all') params.status = activeTab;

      const res = await getAdminOrders(params);
      if (res.success) {
        setOrders(res.data.orders);
        setTotalPages(res.data.pagination.pages);
        setTotalItems(res.data.pagination.total);
      }
    } catch {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => { fetchOrders(1); setPage(1); }, 450);
    return () => clearTimeout(timer);
  }, [searchQuery, activeTab, limit]);

  useEffect(() => { fetchOrders(page); }, [page]);

  const handleStatusUpdate = async (id: string, status: string) => {
    try {
      await updateAdminOrder(id, { status });
      toast.success(`Order marked as ${status}`);
      fetchOrders(page);
    } catch {
      toast.error('Action failed');
    }
  };

  const handleBulkStatusUpdate = async (status: string) => {
    toast.info(`Bulk status update to "${status}" — select orders first`);
  };

  /* ── KPI stats from current page data ── */
  const localStats = {
    total: totalItems,
    pending: orders.filter(o => o.status === 'pending').length,
    processing: orders.filter(o => o.status === 'processing').length,
    shipped: orders.filter(o => o.status === 'shipped').length,
    delivered: orders.filter(o => o.status === 'delivered').length,
    revenue: orders.filter(o => o.status !== 'cancelled').reduce((s, o) => s + (o.total || 0), 0),
  };

  const statCards = [
    { label: 'Total Orders', value: totalItems, icon: ShoppingBag, gradient: 'from-violet-600 to-purple-700', glow: 'shadow-purple-100', sub: 'Platform-wide' },
    { label: 'Pending', value: dashStats.pendingOrders ?? localStats.pending, icon: Clock, gradient: 'from-amber-500 to-orange-500', glow: 'shadow-amber-100', sub: 'Awaiting action' },
    { label: 'Processing', value: localStats.processing, icon: Package, gradient: 'from-blue-500 to-indigo-600', glow: 'shadow-blue-100', sub: 'Being prepared' },
    { label: 'Shipped', value: localStats.shipped, icon: Truck, gradient: 'from-indigo-500 to-violet-600', glow: 'shadow-indigo-100', sub: 'On the way' },
    { label: 'Delivered', value: localStats.delivered, icon: CheckCircle, gradient: 'from-emerald-500 to-teal-600', glow: 'shadow-emerald-100', sub: 'Completed' },
    { label: 'Total Revenue', value: `₹${(dashStats.totalRevenue ?? localStats.revenue).toLocaleString()}`, icon: IndianRupee, gradient: 'from-pink-500 to-rose-600', glow: 'shadow-pink-100', sub: 'Excl. cancelled' },
  ];

  const tabCounts: Record<string, number> = {
    all: totalItems,
    pending: dashStats.pendingOrders ?? 0,
    processing: localStats.processing,
    shipped: localStats.shipped,
    delivered: localStats.delivered,
    cancelled: orders.filter(o => o.status === 'cancelled').length,
  };

  return (
    <div className="space-y-6 pb-8">

      {/* ══ Hero Header ══ */}
      <div
        className="relative rounded-2xl overflow-hidden p-6 md:p-8"
        style={{ background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 50%, #db2777 100%)' }}
      >
        <div className="absolute top-0 right-0 w-56 h-56 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/4 blur-2xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-40 h-40 bg-white/5 rounded-full translate-y-1/2 blur-2xl pointer-events-none" />

        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="text-white">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-4 h-4 text-yellow-300" />
              <span className="text-white/70 text-sm font-medium">Admin Center</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold mb-1">Orders</h1>
            <p className="text-white/70 text-sm">Track and manage all customer orders across the platform</p>

            {/* Quick stat pills */}
            <div className="flex flex-wrap gap-3 mt-4">
              {[
                { label: 'Total', value: totalItems, icon: '📦' },
                { label: 'Pending', value: dashStats.pendingOrders ?? localStats.pending, icon: '⏳' },
                { label: 'Shipped', value: localStats.shipped, icon: '🚚' },
                { label: 'Delivered', value: localStats.delivered, icon: '✅' },
              ].map(item => (
                <div key={item.label} className="bg-white/10 backdrop-blur-sm rounded-xl px-3 py-2">
                  <p className="text-white/60 text-[10px] uppercase tracking-wider">{item.label}</p>
                  <p className="text-white font-bold text-sm">{item.icon} {item.value}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-2 shrink-0">
            {/* View toggle */}
            <div className="flex items-center bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-1 gap-1">
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-white text-purple-700 shadow' : 'text-white/70 hover:text-white'}`}
              >
                <ListIcon className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-white text-purple-700 shadow' : 'text-white/70 hover:text-white'}`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
            </div>
            <Button
              variant="outline"
              className="bg-white/10 border-white/20 text-white hover:bg-white/20 backdrop-blur-sm gap-2"
              onClick={() => fetchOrders(page)}
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </Button>
            <Button className="bg-white text-purple-700 hover:bg-white/90 font-semibold shadow-lg gap-2">
              <Download className="w-4 h-4" />
              Export
            </Button>
          </div>
        </div>
      </div>

      {/* ══ Stat Cards ══ */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {statCards.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06, type: 'spring', stiffness: 260, damping: 24 }}
          >
            <Card className={`border-0 shadow-lg ${stat.glow} hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5`}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider truncate">{stat.label}</p>
                    <p className="text-xl font-bold text-gray-900 mt-1 truncate">{stat.value}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5 truncate">{stat.sub}</p>
                  </div>
                  <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center shadow-md flex-shrink-0`}>
                    <stat.icon className="w-4 h-4 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* ══ Orders Panel ══ */}
      <Card className="border-0 shadow-lg overflow-hidden">
        {/* Toolbar */}
        <CardHeader className="border-b bg-gray-50/50 px-5 py-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            {/* Tabs */}
            <Tabs value={activeTab} onValueChange={(v) => { setActiveTab(v); setPage(1); }}>
              <TabsList className="bg-white border shadow-sm flex-wrap h-auto gap-1 p-1">
                {[
                  { value: 'all', label: 'All' },
                  { value: 'pending', label: 'Pending' },
                  { value: 'processing', label: 'Processing' },
                  { value: 'shipped', label: 'Shipped' },
                  { value: 'delivered', label: 'Delivered' },
                  { value: 'cancelled', label: 'Cancelled' },
                ].map(tab => (
                  <TabsTrigger
                    key={tab.value}
                    value={tab.value}
                    className="text-xs gap-1.5 data-[state=active]:bg-purple-600 data-[state=active]:text-white"
                  >
                    {tab.label}
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${activeTab === tab.value ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-500'}`}>
                      {tabCounts[tab.value] ?? 0}
                    </span>
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>

            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search orders or customers..."
                className="pl-9 w-64 bg-white border-gray-200 focus:border-purple-400 text-sm"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-5">
          {/* Loading */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 gap-4">
              <div className="relative">
                <div className="w-14 h-14 rounded-full border-4 border-purple-100 border-t-purple-600 animate-spin" />
                <ShoppingBag className="w-5 h-5 text-purple-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
              </div>
              <p className="text-muted-foreground font-medium animate-pulse">Loading orders...</p>
            </div>
          ) : orders.length === 0 ? (
            /* Empty state */
            <div className="text-center py-16">
              <div className="w-20 h-20 bg-purple-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <ShoppingBag className="w-10 h-10 text-purple-300" />
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-1">No orders found</h3>
              <p className="text-muted-foreground text-sm">
                {searchQuery ? `No results for "${searchQuery}"` : 'No orders match the selected filter'}
              </p>
            </div>
          ) : viewMode === 'list' ? (

            /* ══ LIST VIEW ══ */
            <div className="rounded-xl overflow-hidden border border-gray-100">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50/80 hover:bg-gray-50/80">
                    <TableHead className="font-semibold text-gray-700 pl-4">Order</TableHead>
                    <TableHead className="font-semibold text-gray-700">Customer</TableHead>
                    <TableHead className="font-semibold text-gray-700">Items</TableHead>
                    <TableHead className="font-semibold text-gray-700">Total</TableHead>
                    <TableHead className="font-semibold text-gray-700">Payment</TableHead>
                    <TableHead className="font-semibold text-gray-700">Status</TableHead>
                    <TableHead className="font-semibold text-gray-700">Date</TableHead>
                    <TableHead className="text-right font-semibold text-gray-700 pr-4">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <AnimatePresence>
                    {orders.map((order, idx) => {
                      const oid = order.id || order._id;
                      const nextAction = getNextAction(order.status);
                      const cfg = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
                      return (
                        <motion.tr
                          key={oid}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.03 }}
                          className="group hover:bg-purple-50/40 transition-colors border-b border-gray-50 last:border-0 cursor-pointer"
                          onClick={() => openOrderDetails(oid)}
                        >
                          <TableCell className="pl-4">
                            <div className="flex items-center gap-2">
                              <div className={`w-1.5 h-8 rounded-full bg-gradient-to-b ${cfg.gradient} flex-shrink-0`} />
                              <div>
                                <p className="font-bold text-sm text-gray-800">{order.orderNumber || `#${oid?.substring(0, 8).toUpperCase()}`}</p>
                                <p className="text-[10px] text-muted-foreground font-mono">{oid?.substring(0, 12)}…</p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0">
                                {(order.user?.name || 'G')[0].toUpperCase()}
                              </div>
                              <div>
                                <p className="text-sm font-semibold text-gray-700">{order.user?.name || 'Guest'}</p>
                                <p className="text-[10px] text-muted-foreground">{order.user?.email || ''}</p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <span className="font-semibold text-sm text-gray-700">{order.items?.length || 0}</span>
                            <span className="text-xs text-muted-foreground ml-1">item{(order.items?.length || 0) !== 1 ? 's' : ''}</span>
                          </TableCell>
                          <TableCell>
                            <p className="font-bold text-sm text-gray-900">₹{(order.total || 0).toLocaleString()}</p>
                          </TableCell>
                          <TableCell onClick={e => e.stopPropagation()}>
                            <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${order.paymentStatus === 'paid' || order.paymentStatus === 'completed'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-amber-50 text-amber-700 border-amber-200'
                              }`}>
                              {(order.paymentStatus || 'pending').toUpperCase()}
                            </span>
                          </TableCell>
                          <TableCell>{getStatusBadge(order.status)}</TableCell>
                          <TableCell>
                            <p className="text-xs text-gray-600 font-medium">
                              {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                            </p>
                          </TableCell>
                          <TableCell className="text-right pr-4" onClick={e => e.stopPropagation()}>
                            <div className="flex items-center justify-end gap-2">
                              {nextAction && (
                                <button
                                  onClick={() => handleStatusUpdate(oid, nextAction.status)}
                                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shadow-sm ${nextAction.color}`}
                                >
                                  {nextAction.label}
                                </button>
                              )}
                              <button
                                onClick={() => openOrderDetails(oid)}
                                className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-purple-100 flex items-center justify-center transition-colors"
                              >
                                <Eye className="w-3.5 h-3.5 text-gray-600" />
                              </button>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <button className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors opacity-0 group-hover:opacity-100">
                                    <MoreHorizontal className="w-3.5 h-3.5 text-gray-600" />
                                  </button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-44 shadow-xl border-0 rounded-xl">
                                  <DropdownMenuItem onClick={() => handleStatusUpdate(oid, 'processing')} className="gap-2 cursor-pointer">
                                    <Package className="w-4 h-4 text-blue-500" /> Mark Processing
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleStatusUpdate(oid, 'shipped')} className="gap-2 cursor-pointer">
                                    <Truck className="w-4 h-4 text-indigo-500" /> Mark Shipped
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleStatusUpdate(oid, 'delivered')} className="gap-2 cursor-pointer">
                                    <CheckCircle className="w-4 h-4 text-emerald-500" /> Mark Delivered
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleStatusUpdate(oid, 'cancelled')} className="gap-2 cursor-pointer text-red-600 focus:text-red-600 focus:bg-red-50">
                                    <XCircle className="w-4 h-4" /> Cancel Order
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </div>
                          </TableCell>
                        </motion.tr>
                      );
                    })}
                  </AnimatePresence>
                </TableBody>
              </Table>
            </div>

          ) : (

            /* ══ GRID VIEW ══ */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              <AnimatePresence>
                {orders.map((order, idx) => {
                  const oid = order.id || order._id;
                  const nextAction = getNextAction(order.status);
                  const cfg = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
                  const Icon = cfg.icon;
                  const customerInitial = (order.user?.name || 'G')[0].toUpperCase();
                  const orderDate = order.createdAt
                    ? new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
                    : '—';

                  return (
                    <motion.div
                      key={oid}
                      initial={{ opacity: 0, y: 24, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.94 }}
                      transition={{ delay: idx * 0.05, type: 'spring', stiffness: 240, damping: 22 }}
                    >
                      <div className="rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 bg-white border border-gray-100">

                        {/* Colored gradient header band */}
                        <div className={`bg-gradient-to-r ${cfg.gradient} px-5 py-4 relative overflow-hidden`}>
                          <div className="absolute -top-4 -right-4 w-20 h-20 bg-white/10 rounded-full" />
                          <div className="absolute -bottom-6 right-8 w-14 h-14 bg-white/10 rounded-full" />

                          <div className="relative flex items-start justify-between">
                            <div>
                              <p className="text-white font-bold text-sm tracking-wide">
                                {order.orderNumber || `#${oid?.substring(0, 8).toUpperCase()}`}
                              </p>
                              <div className="flex items-center gap-1.5 mt-1">
                                <Calendar className="w-3 h-3 text-white/70" />
                                <p className="text-white/70 text-[11px]">{orderDate}</p>
                              </div>
                            </div>
                            <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                              <Icon className="w-5 h-5 text-white" />
                            </div>
                          </div>

                          <div className="mt-3">
                            <span className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur-sm text-white text-[11px] font-semibold px-2.5 py-1 rounded-full border border-white/30">
                              <span className="w-1.5 h-1.5 rounded-full bg-white inline-block" />
                              {cfg.label}
                            </span>
                          </div>
                        </div>

                        {/* Card body */}
                        <div className="p-5">

                          {/* Customer row */}
                          <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0 shadow-md">
                              {customerInitial}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="font-semibold text-sm text-gray-800 truncate">{order.user?.name || 'Guest Customer'}</p>
                              <p className="text-[11px] text-muted-foreground truncate">{order.user?.email || 'No email provided'}</p>
                            </div>
                            <User className="w-4 h-4 text-gray-300 flex-shrink-0" />
                          </div>

                          <div className="h-px bg-gray-100 mb-4" />

                          {/* Items + Total stats */}
                          <div className="grid grid-cols-2 gap-3 mb-4">
                            <div className="bg-gray-50 rounded-xl p-3">
                              <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1">Items</p>
                              <p className="text-xl font-bold text-gray-900">{order.items?.length || 0}</p>
                              <p className="text-[10px] text-muted-foreground">product{(order.items?.length || 0) !== 1 ? 's' : ''}</p>
                            </div>
                            <div className={`bg-gradient-to-br ${cfg.gradient} rounded-xl p-3 text-white`}>
                              <p className="text-[10px] font-semibold text-white/70 uppercase tracking-wider mb-1">Total</p>
                              <p className="text-xl font-bold">₹{(order.total || 0).toLocaleString()}</p>
                              <p className="text-[10px] text-white/70">incl. taxes</p>
                            </div>
                          </div>

                          {/* Order items list */}
                          {order.items && order.items.length > 0 && (
                            <div className="mb-4 bg-gray-50 rounded-xl p-3">
                              <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">Order Contents</p>
                              <div className="space-y-2">
                                {order.items.slice(0, 3).map((item: any, i: number) => (
                                  <div key={i} className="flex items-center gap-2.5">
                                    <div className="w-8 h-8 rounded-lg bg-white border border-gray-200 flex-shrink-0 overflow-hidden shadow-sm">
                                      {item.image || item.product?.images?.[0]?.url ? (
                                        <img
                                          src={item.image || item.product?.images?.[0]?.url}
                                          alt={item.name}
                                          className="w-full h-full object-cover"
                                          onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                                        />
                                      ) : (
                                        <div className={`w-full h-full bg-gradient-to-br ${cfg.gradient} opacity-40`} />
                                      )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <p className="text-xs font-medium text-gray-700 truncate">
                                        {item.name || item.product?.name || 'Product'}
                                      </p>
                                      {item.price && (
                                        <p className="text-[10px] text-muted-foreground">₹{item.price.toLocaleString()}</p>
                                      )}
                                    </div>
                                    {item.quantity && (
                                      <span className="text-[10px] font-bold text-gray-500 bg-white border border-gray-200 px-1.5 py-0.5 rounded-md flex-shrink-0">
                                        ×{item.quantity}
                                      </span>
                                    )}
                                  </div>
                                ))}
                                {order.items.length > 3 && (
                                  <p className="text-[10px] text-muted-foreground text-center pt-1">
                                    +{order.items.length - 3} more item{order.items.length - 3 !== 1 ? 's' : ''}
                                  </p>
                                )}
                              </div>
                            </div>
                          )}

                          {/* Action footer */}
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => openOrderDetails(oid)}
                              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-600 text-xs font-semibold transition-all"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              View
                            </button>
                            {nextAction ? (
                              <button
                                onClick={() => handleStatusUpdate(oid, nextAction.status)}
                                className={`flex-[2] flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition-all shadow-sm ${nextAction.color}`}
                              >
                                {nextAction.status === 'processing' && <Package className="w-3.5 h-3.5" />}
                                {nextAction.status === 'shipped' && <Truck className="w-3.5 h-3.5" />}
                                {nextAction.status === 'delivered' && <CheckCircle className="w-3.5 h-3.5" />}
                                {nextAction.label}
                              </button>
                            ) : (
                              <div className={`flex-[2] flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold ${cfg.pill} border`}>
                                <Icon className="w-3.5 h-3.5" />
                                {cfg.label}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}

          {/* Pagination */}
          {!loading && orders.length > 0 && (
            <div className="mt-6 pt-4 border-t border-gray-100">
              <DataPagination
                currentPage={page}
                totalPages={totalPages}
                onPageChange={setPage}
                totalItems={totalItems}
                itemsPerPage={limit}
                onItemsPerPageChange={(v) => { setLimit(v); setPage(1); }}
                label="orders"
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Order Details Dialog */}
      <OrderDetailsDialog
        orderId={selectedOrderId}
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        onUpdate={() => fetchOrders(page)}
      />
    </div>
  );
};

export default AdminOrdersPage;
