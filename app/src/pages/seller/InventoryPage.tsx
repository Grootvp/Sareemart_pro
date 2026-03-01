import { useState, useEffect } from 'react';
import {
  Search, AlertTriangle, Package, LayoutGrid, List as ListIcon,
  Boxes, TrendingDown, ShieldAlert, RefreshCw, Filter,
  ArrowUpRight, BarChart3, Tag, Hash,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { motion, AnimatePresence } from 'framer-motion';
import { DataPagination } from '@/components/common/DataPagination';
import { useAuthStore } from '@/store';
import { getMyShop, getShopProducts } from '@/lib/services/shopService';
import { toast } from 'sonner';

/* ─── Stock helpers ─── */
const getStockLevel = (product: any) => {
  const available = product.inventory?.available ?? 0;
  const threshold = product.inventory?.lowStockThreshold ?? 5;
  if (available === 0) return 'out';
  if (available < threshold) return 'low';
  return 'ok';
};

const STOCK_CFG = {
  ok: { label: 'In Stock', dot: 'bg-emerald-400', pill: 'bg-emerald-50 text-emerald-700 border-emerald-200', bar: 'bg-emerald-500', text: 'text-emerald-600' },
  low: { label: 'Low Stock', dot: 'bg-amber-400', pill: 'bg-amber-50 text-amber-700 border-amber-200', bar: 'bg-amber-500', text: 'text-amber-600' },
  out: { label: 'Out of Stock', dot: 'bg-red-400', pill: 'bg-red-50 text-red-700 border-red-200', bar: 'bg-red-500', text: 'text-red-600' },
};

const STAT_CARDS = [
  {
    key: 'total',
    label: 'Total Products',
    icon: Boxes,
    cardGradient: 'from-violet-600 via-violet-700 to-purple-800',
    iconBg: 'bg-white/20',
    accentBar: 'bg-violet-300',
    glowShadow: 'shadow-violet-400/40',
    subText: 'All listed items',
  },
  {
    key: 'instock',
    label: 'In Stock',
    icon: Package,
    cardGradient: 'from-emerald-500 via-emerald-600 to-teal-700',
    iconBg: 'bg-white/20',
    accentBar: 'bg-emerald-300',
    glowShadow: 'shadow-emerald-400/40',
    subText: 'Available to sell',
  },
  {
    key: 'low',
    label: 'Low Stock',
    icon: TrendingDown,
    cardGradient: 'from-amber-500 via-orange-500 to-orange-600',
    iconBg: 'bg-white/20',
    accentBar: 'bg-amber-300',
    glowShadow: 'shadow-amber-400/40',
    subText: 'Needs restocking',
  },
  {
    key: 'out',
    label: 'Out of Stock',
    icon: ShieldAlert,
    cardGradient: 'from-red-500 via-rose-600 to-rose-700',
    iconBg: 'bg-white/20',
    accentBar: 'bg-red-300',
    glowShadow: 'shadow-red-400/40',
    subText: 'Requires attention',
  },
];

const SellerInventoryPage = () => {
  const { user } = useAuthStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stockFilter, setStockFilter] = useState<'all' | 'ok' | 'low' | 'out'>('all');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>(() =>
    (localStorage.getItem('sellerInventoryViewMode') as 'list' | 'grid') || 'list'
  );
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(12);

  useEffect(() => { localStorage.setItem('sellerInventoryViewMode', viewMode); }, [viewMode]);
  useEffect(() => { setPage(1); }, [searchQuery, stockFilter]);

  const fetchProducts = async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const shopRes = await getMyShop();
      const shopData = shopRes.data?.shop || shopRes.shop;
      if (!shopData) { toast.error('Shop not found'); return; }
      const productsRes = await getShopProducts(shopData.slug, { limit: 200 });
      setProducts(productsRes.data?.products || productsRes.products || []);
    } catch {
      toast.error('Failed to load inventory');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { if (user) fetchProducts(); }, [user]);

  /* ── Derived stats ── */
  const inStockCount = products.filter(p => getStockLevel(p) === 'ok').length;
  const lowStockCount = products.filter(p => getStockLevel(p) === 'low').length;
  const outStockCount = products.filter(p => getStockLevel(p) === 'out').length;

  const statValues: Record<string, number> = {
    total: products.length,
    instock: inStockCount,
    low: lowStockCount,
    out: outStockCount,
  };

  /* ── Filtering ── */
  const filteredProducts = products.filter(p => {
    const matchSearch = p.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchStock = stockFilter === 'all' || getStockLevel(p) === stockFilter;
    return matchSearch && matchStock;
  });

  const totalPages = Math.ceil(filteredProducts.length / limit);
  const paginatedProducts = filteredProducts.slice((page - 1) * limit, page * limit);

  return (
    <div className="space-y-6">

      {/* ══ Hero Banner ══ */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-700 p-6 shadow-xl shadow-violet-200">
        {/* Decorative blobs */}
        <div className="absolute -top-10 -right-10 w-48 h-48 bg-white/10 rounded-full blur-2xl" />
        <div className="absolute -bottom-12 right-32 w-36 h-36 bg-white/10 rounded-full blur-xl" />
        <div className="absolute top-4 left-1/3 w-20 h-20 bg-white/5 rounded-full" />

        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 bg-white/20 rounded-xl flex items-center justify-center">
                <Boxes className="w-4 h-4 text-white" />
              </div>
              <span className="text-white/70 text-xs font-semibold uppercase tracking-widest">Seller Center</span>
            </div>
            <h1 className="text-white text-2xl font-bold tracking-tight">Inventory Management</h1>
            <p className="text-white/60 text-sm mt-1">Track and manage your stock levels in real time</p>

            {/* Quick stat pills */}
            <div className="flex items-center gap-2 mt-3 flex-wrap">
              <span className="inline-flex items-center gap-1.5 bg-white/15 backdrop-blur-sm text-white text-xs font-semibold px-3 py-1.5 rounded-full border border-white/20">
                <span className="w-1.5 h-1.5 rounded-full bg-white" />
                {products.length} Products
              </span>
              {lowStockCount > 0 && (
                <span className="inline-flex items-center gap-1.5 bg-amber-400/20 text-amber-200 text-xs font-semibold px-3 py-1.5 rounded-full border border-amber-300/30">
                  <AlertTriangle className="w-3 h-3" />
                  {lowStockCount} Low Stock
                </span>
              )}
              {outStockCount > 0 && (
                <span className="inline-flex items-center gap-1.5 bg-red-400/20 text-red-200 text-xs font-semibold px-3 py-1.5 rounded-full border border-red-300/30">
                  <ShieldAlert className="w-3 h-3" />
                  {outStockCount} Out of Stock
                </span>
              )}
            </div>
          </div>

          {/* Right controls */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={() => fetchProducts(true)}
              disabled={refreshing}
              className="w-9 h-9 bg-white/15 hover:bg-white/25 rounded-xl flex items-center justify-center transition-colors border border-white/20"
            >
              <RefreshCw className={`w-4 h-4 text-white ${refreshing ? 'animate-spin' : ''}`} />
            </button>
            {/* View toggle */}
            <div className="flex items-center bg-white/15 backdrop-blur-sm rounded-xl p-1 border border-white/20">
              <button
                onClick={() => setViewMode('list')}
                className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${viewMode === 'list' ? 'bg-white text-violet-600 shadow-sm' : 'text-white/70 hover:text-white'}`}
              >
                <ListIcon className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${viewMode === 'grid' ? 'bg-white text-violet-600 shadow-sm' : 'text-white/70 hover:text-white'}`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ══ Stat Cards ══ */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {STAT_CARDS.map((card, i) => {
          const Icon = card.icon;
          const value = statValues[card.key];
          return (
            <motion.div
              key={card.key}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              whileHover={{ y: -6, scale: 1.02, transition: { duration: 0.2 } }}
            >
              <div className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${card.cardGradient} p-5 shadow-xl ${card.glowShadow} shadow-lg cursor-pointer`}>
                {/* Decorative blob */}
                <div className="absolute -top-6 -right-6 w-24 h-24 bg-white/10 rounded-full blur-2xl" />
                <div className="absolute bottom-0 left-0 w-16 h-16 bg-black/10 rounded-full blur-xl" />

                {/* Top row: icon + arrow */}
                <div className="relative flex items-start justify-between mb-4">
                  <div className={`w-11 h-11 ${card.iconBg} backdrop-blur-sm rounded-xl flex items-center justify-center border border-white/20`}>
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-white/50" />
                </div>

                {/* Value */}
                <div className="relative">
                  <p className="text-4xl font-black text-white tracking-tight leading-none">{value}</p>
                  <p className="text-white/80 text-xs font-semibold mt-1.5 uppercase tracking-widest">{card.label}</p>
                  <p className="text-white/50 text-[11px] mt-0.5">{card.subText}</p>
                </div>

                {/* Bottom accent bar */}
                <div className={`absolute bottom-0 left-0 right-0 h-1 ${card.accentBar} opacity-60`} />
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* ══ Main Content Card ══ */}
      <Card className="border border-gray-100 shadow-sm overflow-hidden">
        {/* Toolbar */}
        <div className="px-5 py-4 border-b border-gray-100 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-violet-500" />
            <h3 className="font-bold text-gray-800">Stock Levels</h3>
            <span className="text-xs font-bold bg-violet-50 text-violet-700 px-2 py-0.5 rounded-full border border-violet-100">
              {filteredProducts.length} items
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Stock filter tabs */}
            <div className="flex items-center bg-gray-100 rounded-xl p-1 gap-0.5">
              {(['all', 'ok', 'low', 'out'] as const).map(f => (
                <button
                  key={f}
                  onClick={() => setStockFilter(f)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${stockFilter === f
                    ? 'bg-white text-gray-800 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                    }`}
                >
                  {f === 'all' ? 'All' : f === 'ok' ? 'In Stock' : f === 'low' ? 'Low' : 'Out'}
                </button>
              ))}
            </div>

            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
              <input
                placeholder="Search products or SKU..."
                className="pl-9 pr-4 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl w-52 focus:outline-none focus:ring-2 focus:ring-violet-200 focus:border-violet-300 transition-all"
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
                <div className="w-14 h-14 rounded-full border-4 border-violet-100 border-t-violet-600 animate-spin" />
                <Boxes className="w-5 h-5 text-violet-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
              </div>
              <p className="text-muted-foreground text-sm animate-pulse">Loading inventory...</p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Package className="w-8 h-8 text-gray-300" />
              </div>
              <p className="font-semibold text-gray-700">No products found</p>
              <p className="text-sm text-muted-foreground mt-1">
                {searchQuery ? 'Try a different search term' : 'Add products to start tracking inventory'}
              </p>
            </div>
          ) : viewMode === 'list' ? (

            /* ── List View ── */
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50/80 hover:bg-gray-50/80">
                    <TableHead className="pl-5 text-xs font-bold text-gray-500 uppercase tracking-wider">Product</TableHead>
                    <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider">SKU</TableHead>
                    <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider">Available</TableHead>
                    <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider">Reserved</TableHead>
                    <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider w-44">Stock Level</TableHead>
                    <TableHead className="text-xs font-bold text-gray-500 uppercase tracking-wider">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <AnimatePresence>
                    {paginatedProducts.map((product, idx) => {
                      const level = getStockLevel(product);
                      const cfg = STOCK_CFG[level];
                      const available = product.inventory?.available ?? 0;
                      const total = Math.max(product.inventory?.quantity ?? 1, 1);
                      const pct = Math.min((available / total) * 100, 100);
                      return (
                        <motion.tr
                          key={product._id || product.id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.03 }}
                          className="group border-b border-gray-50 hover:bg-violet-50/30 transition-colors"
                        >
                          {/* Product */}
                          <TableCell className="pl-5 py-3">
                            <div className="flex items-center gap-3">
                              <div className={`w-1 h-10 rounded-full ${cfg.dot} flex-shrink-0`} />
                              <div className="w-11 h-11 rounded-xl overflow-hidden bg-gray-100 border border-gray-200 flex-shrink-0 shadow-sm">
                                <img
                                  src={product.images?.[0]?.url}
                                  alt={product.name}
                                  className="w-full h-full object-cover"
                                  onError={e => { (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=200'; }}
                                />
                              </div>
                              <div className="min-w-0">
                                <p className="font-semibold text-sm text-gray-800 truncate max-w-[180px]">{product.name}</p>
                                <p className="text-[11px] text-muted-foreground">{product.category?.name || 'Uncategorized'}</p>
                              </div>
                            </div>
                          </TableCell>

                          {/* SKU */}
                          <TableCell>
                            <span className="font-mono text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-lg">
                              {product.sku || '—'}
                            </span>
                          </TableCell>

                          {/* Available */}
                          <TableCell>
                            <span className={`text-lg font-bold ${cfg.text}`}>{available}</span>
                            <span className="text-xs text-muted-foreground ml-1">/ {total}</span>
                          </TableCell>

                          {/* Reserved */}
                          <TableCell>
                            <span className="text-sm font-medium text-gray-600">{product.inventory?.reserved ?? 0}</span>
                          </TableCell>

                          {/* Progress bar */}
                          <TableCell>
                            <div className="w-36">
                              <div className="flex justify-between text-[10px] text-muted-foreground mb-1.5">
                                <span>{Math.round(pct)}% stocked</span>
                                <span>{available} left</span>
                              </div>
                              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                <motion.div
                                  initial={{ width: 0 }}
                                  animate={{ width: `${pct}%` }}
                                  transition={{ duration: 0.6, delay: idx * 0.03 }}
                                  className={`h-full rounded-full ${cfg.bar}`}
                                />
                              </div>
                            </div>
                          </TableCell>

                          {/* Status badge */}
                          <TableCell>
                            <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full border ${cfg.pill}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                              {cfg.label}
                            </span>
                          </TableCell>
                        </motion.tr>
                      );
                    })}
                  </AnimatePresence>
                </TableBody>
              </Table>
            </div>

          ) : (

            /* ── Grid View ── */
            <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              <AnimatePresence>
                {paginatedProducts.map((product, idx) => {
                  const level = getStockLevel(product);
                  const cfg = STOCK_CFG[level];
                  const available = product.inventory?.available ?? 0;
                  const total = Math.max(product.inventory?.quantity ?? 1, 1);
                  const pct = Math.min((available / total) * 100, 100);
                  return (
                    <motion.div
                      key={product._id || product.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: idx * 0.04 }}
                      whileHover={{ y: -4, transition: { duration: 0.2 } }}
                    >
                      <Card className="overflow-hidden group hover:shadow-lg transition-all duration-300 border border-gray-100">
                        {/* Image */}
                        <div className="relative h-36 overflow-hidden bg-gray-100">
                          <img
                            src={product.images?.[0]?.url}
                            alt={product.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            onError={e => { (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=400'; }}
                          />
                          {/* Gradient overlay */}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                          {/* Status badge */}
                          <div className="absolute top-2.5 right-2.5">
                            <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded-full border backdrop-blur-sm ${cfg.pill}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                              {cfg.label}
                            </span>
                          </div>
                          {/* Available count overlay */}
                          <div className="absolute bottom-2 left-2.5">
                            <span className={`text-2xl font-black text-white drop-shadow-lg`}>{available}</span>
                            <span className="text-white/70 text-xs ml-1">left</span>
                          </div>
                        </div>

                        {/* Content */}
                        <CardContent className="p-4">
                          <h3 className="font-bold text-sm text-gray-800 line-clamp-1 mb-0.5">{product.name}</h3>
                          <div className="flex items-center gap-1.5 mb-3">
                            <Hash className="w-3 h-3 text-gray-400" />
                            <span className="font-mono text-[10px] text-gray-500">{product.sku || 'No SKU'}</span>
                          </div>

                          {/* Progress bar */}
                          <div className="mb-3">
                            <div className="flex justify-between text-[10px] text-muted-foreground mb-1.5">
                              <span className={`font-bold ${cfg.text}`}>{available} available</span>
                              <span>{product.inventory?.reserved ?? 0} reserved</span>
                            </div>
                            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${pct}%` }}
                                transition={{ duration: 0.6, delay: idx * 0.04 }}
                                className={`h-full rounded-full ${cfg.bar}`}
                              />
                            </div>
                          </div>

                          {/* Footer */}
                          <div className="flex justify-between items-center pt-3 border-t border-gray-50 text-[11px]">
                            <div className="flex items-center gap-1 text-muted-foreground">
                              <Tag className="w-3 h-3" />
                              <span>{product.category?.name || 'Uncategorized'}</span>
                            </div>
                            <span className="font-semibold text-gray-600">{Math.round(pct)}% stocked</span>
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
          {!loading && filteredProducts.length > 0 && (
            <div className="border-t border-gray-100 px-5 py-3">
              <DataPagination
                currentPage={page}
                totalPages={totalPages}
                onPageChange={setPage}
                totalItems={filteredProducts.length}
                itemsPerPage={limit}
                onItemsPerPageChange={n => { setLimit(n); setPage(1); }}
                label="products"
              />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default SellerInventoryPage;
