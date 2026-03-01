import { useState, useEffect } from 'react';
import {
  Search,
  MoreHorizontal,
  Eye,
  Trash2,
  CheckCircle,
  XCircle,
  LayoutGrid,
  List as ListIcon,
  Loader2,
  Package,
  Clock,
  Sparkles,
  Layers,
  AlertCircle,
  CheckCircle2,
  ShoppingBag,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Checkbox } from '@/components/ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

import { getAdminProducts, updateAdminProduct, deleteAdminProduct, getAdminDashboardStats } from '@/lib/services/adminService';
import { ProductDetailsDialog } from '@/components/admin/ProductDetailsDialog';
import { formatCurrency } from '@/lib/utils';
import { DataPagination } from '@/components/common/DataPagination';

const AdminProductsPage = () => {
  const [viewMode, setViewMode] = useState<'list' | 'grid'>(() => {
    return (localStorage.getItem('adminProductsViewMode') as 'list' | 'grid') || 'list';
  });

  useEffect(() => {
    localStorage.setItem('adminProductsViewMode', viewMode);
  }, [viewMode]);

  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, limit: 12, total: 0, pages: 1 });
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [stats, setStats] = useState<any>({});

  const fetchStats = async () => {
    try {
      const res = await getAdminDashboardStats();
      setStats(res.data?.stats || res.stats || {});
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProducts(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery, activeTab, pagination.limit]);

  const fetchProducts = async (page = 1) => {
    setLoading(true);
    try {
      const params: any = { page, limit: pagination.limit };
      if (searchQuery) params.search = searchQuery;
      const statusMap: Record<string, string> = {
        active: 'active',
        pending: 'pending',
        inactive: 'inactive',
        rejected: 'rejected',
      };
      if (activeTab !== 'all' && statusMap[activeTab]) params.status = statusMap[activeTab];

      const res = await getAdminProducts(params);
      if (res.success) {
        setProducts(res.data.products);
        setPagination(res.data.pagination);
        setSelectedProductIds([]);
      }
    } catch (error) {
      console.error('Failed to fetch products:', error);
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= pagination.pages) {
      fetchProducts(newPage);
    }
  };

  const handleItemsPerPageChange = (newLimit: number) => {
    setPagination(prev => ({ ...prev, limit: newLimit, page: 1 }));
  };

  const handleStatusUpdate = async (id: string, status: string) => {
    try {
      await updateAdminProduct(id, { status });
      toast.success(`Product ${status} successfully`);
      fetchProducts(pagination.page);
    } catch (error) {
      toast.error('Action failed');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      await deleteAdminProduct(id);
      toast.success('Product deleted');
      fetchProducts(pagination.page);
    } catch (error) {
      toast.error('Delete failed');
    }
  };

  const handleBulkDelete = async () => {
    if (!confirm(`Are you sure you want to delete ${selectedProductIds.length} products?`)) return;
    try {
      await Promise.all(selectedProductIds.map(id => deleteAdminProduct(id)));
      toast.success(`${selectedProductIds.length} products deleted`);
      fetchProducts(pagination.page);
      setSelectedProductIds([]);
    } catch {
      toast.error('Bulk delete failed');
    }
  };

  const handleBulkStatusUpdate = async (status: string) => {
    try {
      await Promise.all(selectedProductIds.map(id => updateAdminProduct(id, { status })));
      toast.success(`${selectedProductIds.length} products updated to ${status}`);
      fetchProducts(pagination.page);
      setSelectedProductIds([]);
    } catch {
      toast.error('Bulk update failed');
    }
  };

  const openDetails = (id: string) => {
    setSelectedProductId(id);
    setIsDialogOpen(true);
  };

  /* ── Status badge (same style as seller) ── */
  const getStatusBadge = (status: string) => {
    const map: Record<string, JSX.Element> = {
      active: <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />Active</span>,
      inactive: <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-gray-50 text-gray-600 border border-gray-200"><span className="w-1.5 h-1.5 rounded-full bg-gray-400 inline-block" />Inactive</span>,
      draft: <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200"><span className="w-1.5 h-1.5 rounded-full bg-blue-400 inline-block" />Draft</span>,
      pending: <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200"><span className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block" />Pending</span>,
      rejected: <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-red-50 text-red-700 border border-red-200"><span className="w-1.5 h-1.5 rounded-full bg-red-500 inline-block" />Rejected</span>,
    };
    return map[status] || <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-gray-50 text-gray-600 border border-gray-200">{status}</span>;
  };

  const activeCount = products.filter(p => p.status === 'active').length;
  const pendingCount = stats.pendingProducts || 0;
  const lowStockCount = products.filter(p => (p.inventory?.available || 0) < 5).length;

  const statCards = [
    { label: 'Total Products', value: pagination.total, icon: Layers, gradient: 'from-violet-600 to-purple-700', glow: 'shadow-purple-100', sub: 'In catalog' },
    { label: 'Active', value: activeCount, icon: CheckCircle2, gradient: 'from-emerald-500 to-teal-600', glow: 'shadow-emerald-100', sub: 'Live listings' },
    { label: 'Pending Review', value: pendingCount, icon: Clock, gradient: 'from-amber-500 to-orange-500', glow: 'shadow-amber-100', sub: 'Awaiting approval' },
    { label: 'Low Stock', value: lowStockCount, icon: AlertCircle, gradient: 'from-red-500 to-rose-600', glow: 'shadow-red-100', sub: 'Need restocking' },
    { label: 'Total Views', value: (stats.totalViews || 0).toLocaleString(), icon: Eye, gradient: 'from-blue-500 to-indigo-600', glow: 'shadow-blue-100', sub: 'All time' },
  ];

  const tabCounts: Record<string, number> = {
    all: pagination.total,
    active: activeCount,
    pending: pendingCount,
    inactive: products.filter(p => p.status === 'inactive').length,
    rejected: products.filter(p => p.status === 'rejected').length,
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
            <h1 className="text-2xl md:text-3xl font-bold mb-1">Product Catalog</h1>
            <p className="text-white/70 text-sm">Manage and monitor all products across the platform</p>
            <div className="flex flex-wrap gap-3 mt-4">
              {[
                { label: 'Total', value: pagination.total, icon: '📦' },
                { label: 'Active', value: activeCount, icon: '✅' },
                { label: 'Pending', value: pendingCount, icon: '⏳' },
                { label: 'Low Stock', value: lowStockCount, icon: '⚠️' },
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
            {/* Bulk actions */}
            {selectedProductIds.length > 0 && (
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex gap-2">
                <Button variant="destructive" size="sm" onClick={handleBulkDelete} className="text-xs gap-1.5">
                  <Trash2 className="w-3.5 h-3.5" /> Delete ({selectedProductIds.length})
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm" className="text-xs bg-white/10 border-white/20 text-white hover:bg-white/20">
                      Bulk Status <MoreHorizontal className="w-3.5 h-3.5 ml-1" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onClick={() => handleBulkStatusUpdate('active')}>Mark Active</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleBulkStatusUpdate('inactive')}>Mark Inactive</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </motion.div>
            )}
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
          </div>
        </div>
      </div>

      {/* ══ Stat Cards ══ */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {statCards.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07, type: 'spring', stiffness: 260, damping: 24 }}
          >
            <Card className={`border-0 shadow-lg ${stat.glow} hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5 overflow-hidden`}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">{stat.label}</p>
                    <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">{stat.sub}</p>
                  </div>
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center shadow-md flex-shrink-0`}>
                    <stat.icon className="w-5 h-5 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* ══ Products Panel ══ */}
      <Card className="border-0 shadow-lg overflow-hidden">
        {/* Toolbar */}
        <CardHeader className="border-b bg-gray-50/50 px-5 py-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            {/* Tabs */}
            <Tabs value={activeTab} onValueChange={(v) => { setActiveTab(v); }}>
              <TabsList className="bg-white border shadow-sm">
                {[
                  { value: 'all', label: 'All' },
                  { value: 'active', label: 'Active' },
                  { value: 'pending', label: 'Pending' },
                  { value: 'inactive', label: 'Inactive' },
                  { value: 'rejected', label: 'Rejected' },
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
                placeholder="Search by name, SKU..."
                className="pl-9 w-56 bg-white border-gray-200 focus:border-purple-400 focus:ring-purple-100 text-sm"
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
                <Package className="w-5 h-5 text-purple-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
              </div>
              <p className="text-muted-foreground font-medium animate-pulse">Loading products...</p>
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-20 h-20 bg-purple-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <Package className="w-10 h-10 text-purple-300" />
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-1">No products found</h3>
              <p className="text-muted-foreground text-sm">
                {searchQuery ? `No results for "${searchQuery}"` : 'No products match the selected filter'}
              </p>
            </div>
          ) : viewMode === 'list' ? (

            /* ══ LIST VIEW ══ */
            <div className="rounded-xl overflow-hidden border border-gray-100">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50/80 hover:bg-gray-50/80">
                    <TableHead className="w-10 pl-4">
                      <Checkbox
                        checked={selectedProductIds.length === products.length && products.length > 0}
                        onCheckedChange={(checked) => {
                          setSelectedProductIds(checked ? products.map(p => p._id) : []);
                        }}
                      />
                    </TableHead>
                    <TableHead className="font-semibold text-gray-700">Product</TableHead>
                    <TableHead className="font-semibold text-gray-700">Shop</TableHead>
                    <TableHead className="font-semibold text-gray-700">Category</TableHead>
                    <TableHead className="font-semibold text-gray-700">Price</TableHead>
                    <TableHead className="font-semibold text-gray-700">Stock</TableHead>
                    <TableHead className="font-semibold text-gray-700">Status</TableHead>
                    <TableHead className="text-right font-semibold text-gray-700 pr-4">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <AnimatePresence>
                    {products.map((product, idx) => (
                      <motion.tr
                        key={product._id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.03 }}
                        className="group hover:bg-purple-50/40 transition-colors cursor-pointer border-b border-gray-50 last:border-0"
                        onClick={() => openDetails(product._id)}
                      >
                        <TableCell className="pl-4" onClick={e => e.stopPropagation()}>
                          <Checkbox
                            checked={selectedProductIds.includes(product._id)}
                            onCheckedChange={(checked) => {
                              setSelectedProductIds(prev =>
                                checked ? [...prev, product._id] : prev.filter(id => id !== product._id)
                              );
                            }}
                          />
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0 shadow-sm">
                              <img
                                src={product.images?.[0]?.url || ''}
                                alt={product.name}
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                                onError={(e) => { (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1551488852-6e212463eeec?w=200'; }}
                              />
                            </div>
                            <div>
                              <p className="font-semibold text-sm text-gray-800 line-clamp-1 group-hover:text-purple-700 transition-colors">{product.name}</p>
                              <p className="text-xs text-muted-foreground font-mono">{product.sku || 'No SKU'}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-gray-600">{product.shop?.name || 'Unknown'}</TableCell>
                        <TableCell className="text-sm text-gray-600">{product.category?.name || '—'}</TableCell>
                        <TableCell>
                          <p className="font-bold text-sm text-gray-900">{formatCurrency(product.basePrice)}</p>
                          {product.compareAtPrice > product.basePrice && (
                            <p className="text-xs text-muted-foreground line-through">{formatCurrency(product.compareAtPrice)}</p>
                          )}
                        </TableCell>
                        <TableCell>
                          <span className={`text-sm font-semibold ${(product.inventory?.available || 0) === 0 ? 'text-red-600' : (product.inventory?.available || 0) < 5 ? 'text-amber-600' : 'text-gray-700'}`}>
                            {product.inventory?.available || 0}
                          </span>
                        </TableCell>
                        <TableCell>{getStatusBadge(product.status)}</TableCell>
                        <TableCell className="text-right pr-4" onClick={e => e.stopPropagation()}>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-purple-100">
                                <MoreHorizontal className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-44 shadow-xl border-0 rounded-xl">
                              <DropdownMenuItem onClick={() => openDetails(product._id)} className="gap-2 cursor-pointer">
                                <Eye className="w-4 h-4 text-blue-500" /> View Details
                              </DropdownMenuItem>
                              {product.status === 'pending' && (
                                <>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem onClick={() => handleStatusUpdate(product._id, 'active')} className="gap-2 cursor-pointer text-emerald-600 focus:text-emerald-600 focus:bg-emerald-50">
                                    <CheckCircle className="w-4 h-4" /> Approve
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleStatusUpdate(product._id, 'rejected')} className="gap-2 cursor-pointer text-red-600 focus:text-red-600 focus:bg-red-50">
                                    <XCircle className="w-4 h-4" /> Reject
                                  </DropdownMenuItem>
                                </>
                              )}
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                className="text-red-600 gap-2 cursor-pointer focus:text-red-600 focus:bg-red-50"
                                onClick={() => handleDelete(product._id)}
                              >
                                <Trash2 className="w-4 h-4" /> Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </TableBody>
              </Table>
            </div>

          ) : (

            /* ══ GRID VIEW ══ */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              <AnimatePresence>
                {products.map((product, idx) => {
                  const isLowStock = (product.inventory?.available || 0) > 0 && (product.inventory?.available || 0) < 5;
                  const isOutOfStock = (product.inventory?.available || 0) === 0;
                  const discount = product.compareAtPrice > product.basePrice
                    ? Math.round((1 - product.basePrice / product.compareAtPrice) * 100)
                    : 0;

                  return (
                    <motion.div
                      key={product._id}
                      initial={{ opacity: 0, y: 20, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ delay: idx * 0.04, type: 'spring', stiffness: 260, damping: 24 }}
                    >
                      <Card
                        className="overflow-hidden group hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer border-0 shadow-md bg-white"
                        onClick={() => openDetails(product._id)}
                      >
                        {/* Image */}
                        <div className="relative aspect-[4/5] overflow-hidden bg-gray-100">
                          <img
                            src={product.images?.[0]?.url || ''}
                            alt={product.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                            onError={(e) => { (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1551488852-6e212463eeec?w=400'; }}
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                          {/* Checkbox top-left */}
                          <div className="absolute top-2.5 left-2.5 z-10" onClick={e => e.stopPropagation()}>
                            <Checkbox
                              checked={selectedProductIds.includes(product._id)}
                              onCheckedChange={(checked) => {
                                setSelectedProductIds(prev =>
                                  checked ? [...prev, product._id] : prev.filter(id => id !== product._id)
                                );
                              }}
                              className="bg-white/80 backdrop-blur-sm border-gray-400"
                            />
                          </div>

                          {/* Status badge */}
                          <div className="absolute top-2.5 right-2.5">
                            {getStatusBadge(product.status)}
                          </div>

                          {/* Discount badge */}
                          {discount > 0 && (
                            <div className="absolute top-9 right-2.5 mt-1">
                              <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                                -{discount}%
                              </span>
                            </div>
                          )}

                          {/* Stock warning */}
                          {(isLowStock || isOutOfStock) && (
                            <div className="absolute bottom-2.5 left-2.5">
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${isOutOfStock ? 'bg-red-500 text-white' : 'bg-amber-400 text-amber-900'}`}>
                                {isOutOfStock ? '🚫 Out of Stock' : `⚠️ ${product.inventory?.available} left`}
                              </span>
                            </div>
                          )}

                          {/* Quick view */}
                          <div className="absolute bottom-2.5 right-2.5 opacity-0 group-hover:opacity-100 transition-opacity" onClick={e => e.stopPropagation()}>
                            <button
                              onClick={() => openDetails(product._id)}
                              className="w-8 h-8 bg-white rounded-full shadow-lg flex items-center justify-center hover:bg-purple-50 transition-colors"
                            >
                              <Eye className="w-3.5 h-3.5 text-purple-600" />
                            </button>
                          </div>
                        </div>

                        {/* Card body */}
                        <CardContent className="p-4">
                          <h3 className="font-bold text-sm text-gray-800 line-clamp-1 group-hover:text-purple-700 transition-colors">
                            {product.name}
                          </h3>
                          <p className="text-xs text-muted-foreground mt-0.5">{product.shop?.name || 'Unknown Shop'}</p>

                          <div className="flex items-end justify-between mt-3 pt-3 border-t border-gray-100">
                            <div>
                              <p className="font-bold text-base text-gray-900">{formatCurrency(product.basePrice)}</p>
                              {product.compareAtPrice > product.basePrice && (
                                <p className="text-xs text-muted-foreground line-through">{formatCurrency(product.compareAtPrice)}</p>
                              )}
                            </div>
                            <div className="text-right">
                              <p className={`text-xs font-semibold ${isOutOfStock ? 'text-red-600' : isLowStock ? 'text-amber-600' : 'text-emerald-600'}`}>
                                {product.inventory?.available || 0} in stock
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center justify-between mt-2 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Eye className="w-3 h-3" />
                              {(product.viewCount || 0).toLocaleString()} views
                            </span>
                            <span className="font-mono bg-gray-50 px-1.5 py-0.5 rounded text-[10px]">
                              {product.sku || '—'}
                            </span>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}

          {/* Pagination */}
          {!loading && products.length > 0 && (
            <div className="mt-6 pt-4 border-t border-gray-100">
              <DataPagination
                currentPage={pagination.page}
                totalPages={pagination.pages}
                onPageChange={handlePageChange}
                totalItems={pagination.total}
                itemsPerPage={pagination.limit}
                onItemsPerPageChange={handleItemsPerPageChange}
                label="products"
              />
            </div>
          )}
        </CardContent>
      </Card>

      <ProductDetailsDialog
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        productId={selectedProductId}
        onUpdate={() => fetchProducts(pagination.page)}
      />
    </div>
  );
};

export default AdminProductsPage;
