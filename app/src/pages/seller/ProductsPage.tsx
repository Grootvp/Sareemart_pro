import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Plus,
  Package,
  Eye,
  Edit,
  Trash2,
  LayoutGrid,
  List as ListIcon,
  MoreHorizontal,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  ChevronRight,
  ShoppingBag,
  BarChart3,
  Layers,
  Filter,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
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

import { useAuthStore } from '@/store';
import { getMyShop, getShopProducts } from '@/lib/services/shopService';
import { deleteProduct, updateProduct } from '@/lib/services/productService';
import { DataPagination } from '@/components/common/DataPagination';
import SellerProductDetailsDialog from '@/components/seller/SellerProductDetailsDialog';

const SellerProductsPage = () => {
  const { user } = useAuthStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState('all');
  const [products, setProducts] = useState<any[]>([]);
  const [shop, setShop] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>(() => {
    return (localStorage.getItem('sellerProductsViewMode') as 'list' | 'grid') || 'grid';
  });
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(12);
  const [stats, setStats] = useState({ total: 0, active: 0, outOfStock: 0, lowStock: 0, views: 0 });

  // Dialog state
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('sellerProductsViewMode', viewMode);
  }, [viewMode]);

  const fetchShopAndProducts = async () => {
    setLoading(true);
    try {
      const shopRes = await getMyShop();
      const shopData = shopRes.data?.shop || shopRes.shop;
      if (!shopData) { toast.error('Shop not found'); return; }
      setShop(shopData);

      const productsRes = await getShopProducts(shopData.slug, { limit: 100 });
      const productsData = productsRes.data?.products || productsRes.products || [];
      setProducts(productsData);

      setStats({
        total: productsData.length,
        active: productsData.filter((p: any) => p.status === 'active').length,
        outOfStock: productsData.filter((p: any) => p.inventory?.available === 0).length,
        lowStock: productsData.filter((p: any) =>
          p.inventory?.available > 0 && p.inventory?.available < (p.inventory?.lowStockThreshold || 5)
        ).length,
        views: productsData.reduce((acc: number, p: any) => acc + (p.viewCount || 0), 0),
      });
    } catch {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { if (user) fetchShopAndProducts(); }, [user]);
  useEffect(() => { setPage(1); }, [searchQuery, activeTab]);

  const openProductDetails = (productId: string) => {
    setSelectedProductId(productId);
    setIsDialogOpen(true);
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      await deleteProduct(id);
      toast.success('Product deleted successfully');
      fetchShopAndProducts();
    } catch {
      toast.error('Failed to delete product');
    }
  };

  const handleStatusToggle = async (id: string, currentStatus: string) => {
    try {
      const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
      await updateProduct(id, { status: newStatus });
      toast.success(`Product ${newStatus === 'active' ? 'enabled' : 'disabled'} successfully`);
      fetchShopAndProducts();
    } catch {
      toast.error('Failed to update product status');
    }
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch =
      product.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.sku?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTab =
      activeTab === 'all' ||
      product.status === activeTab ||
      (activeTab === 'out_of_stock' && product.inventory?.available === 0);
    return matchesSearch && matchesTab;
  });

  const totalPages = Math.ceil(filteredProducts.length / limit);
  const paginatedProducts = filteredProducts.slice((page - 1) * limit, page * limit);

  const toggleProductSelection = (productId: string) => {
    setSelectedProducts(prev =>
      prev.includes(productId) ? prev.filter(id => id !== productId) : [...prev, productId]
    );
  };

  /* ── Status badge ── */
  const getStatusBadge = (status: string) => {
    const map: Record<string, JSX.Element> = {
      active: <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />Active</span>,
      inactive: <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-gray-50 text-gray-600 border border-gray-200"><span className="w-1.5 h-1.5 rounded-full bg-gray-400 inline-block" />Inactive</span>,
      draft: <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200"><span className="w-1.5 h-1.5 rounded-full bg-blue-400 inline-block" />Draft</span>,
      out_of_stock: <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-red-50 text-red-700 border border-red-200"><span className="w-1.5 h-1.5 rounded-full bg-red-500 inline-block" />Out of Stock</span>,
    };
    return map[status] || <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-gray-50 text-gray-600 border border-gray-200">{status}</span>;
  };

  /* ── Stat cards config ── */
  const statCards = [
    { label: 'Total Products', value: stats.total, icon: Layers, gradient: 'from-violet-600 to-purple-700', glow: 'shadow-purple-100', sub: 'In catalog' },
    { label: 'Active', value: stats.active, icon: CheckCircle2, gradient: 'from-emerald-500 to-teal-600', glow: 'shadow-emerald-100', sub: 'Live listings' },
    { label: 'Out of Stock', value: stats.outOfStock, icon: AlertCircle, gradient: 'from-red-500 to-rose-600', glow: 'shadow-red-100', sub: 'Need restocking' },
    { label: 'Low Stock', value: stats.lowStock, icon: AlertCircle, gradient: 'from-amber-500 to-orange-500', glow: 'shadow-amber-100', sub: 'Running low' },
    { label: 'Total Views', value: stats.views.toLocaleString(), icon: Eye, gradient: 'from-blue-500 to-indigo-600', glow: 'shadow-blue-100', sub: 'All time' },
  ];

  return (
    <div className="space-y-6 pb-8">

      {/* ══ Hero Header ══ */}
      <div
        className="relative rounded-2xl overflow-hidden p-6 md:p-8"
        style={{ background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 50%, #db2777 100%)' }}
      >
        {/* Decorative blobs */}
        <div className="absolute top-0 right-0 w-56 h-56 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/4 blur-2xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-40 h-40 bg-white/5 rounded-full translate-y-1/2 blur-2xl pointer-events-none" />

        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="text-white">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-4 h-4 text-yellow-300" />
              <span className="text-white/70 text-sm font-medium">Seller Center</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold mb-1">Product Catalog</h1>
            <p className="text-white/70 text-sm">
              {shop?.name ? (
                <>Manage all products for <span className="text-white font-semibold">{shop.name}</span></>
              ) : 'Manage your product listings'}
            </p>
            {/* Quick stats inline */}
            <div className="flex flex-wrap gap-3 mt-4">
              {[
                { label: 'Total', value: stats.total, icon: '📦' },
                { label: 'Active', value: stats.active, icon: '✅' },
                { label: 'Low Stock', value: stats.lowStock, icon: '⚠️' },
                { label: 'Views', value: stats.views.toLocaleString(), icon: '👁️' },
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
            <Link to="/seller/products/add">
              <Button className="bg-white text-purple-700 hover:bg-white/90 font-semibold shadow-lg gap-2">
                <Plus className="w-4 h-4" />
                Add Product
              </Button>
            </Link>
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
            <Tabs value={activeTab} onValueChange={(v) => { setActiveTab(v); setPage(1); }}>
              <TabsList className="bg-white border shadow-sm">
                {[
                  { value: 'all', label: 'All', count: stats.total },
                  { value: 'active', label: 'Active', count: stats.active },
                  { value: 'inactive', label: 'Inactive', count: stats.total - stats.active - stats.outOfStock },
                  { value: 'out_of_stock', label: 'Out of Stock', count: stats.outOfStock },
                ].map(tab => (
                  <TabsTrigger
                    key={tab.value}
                    value={tab.value}
                    className="text-xs gap-1.5 data-[state=active]:bg-purple-600 data-[state=active]:text-white"
                  >
                    {tab.label}
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${activeTab === tab.value ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-500'
                      }`}>
                      {tab.count}
                    </span>
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>

            {/* Search + bulk */}
            <div className="flex items-center gap-2">
              {selectedProducts.length > 0 && (
                <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
                  <Button variant="destructive" size="sm" className="text-xs gap-1.5">
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete {selectedProducts.length} selected
                  </Button>
                </motion.div>
              )}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search products..."
                  className="pl-9 w-56 bg-white border-gray-200 focus:border-purple-400 focus:ring-purple-100 text-sm"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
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
          ) : filteredProducts.length === 0 ? (
            /* Empty state */
            <div className="text-center py-16">
              <div className="w-20 h-20 bg-purple-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <Package className="w-10 h-10 text-purple-300" />
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-1">No products found</h3>
              <p className="text-muted-foreground text-sm mb-5">
                {searchQuery ? `No results for "${searchQuery}"` : 'Start building your catalog'}
              </p>
              <Link to="/seller/products/add">
                <Button className="bg-purple-600 hover:bg-purple-700 gap-2">
                  <Plus className="w-4 h-4" /> Add Your First Product
                </Button>
              </Link>
            </div>
          ) : viewMode === 'list' ? (

            /* ══ LIST VIEW ══ */
            <div className="rounded-xl overflow-hidden border border-gray-100">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50/80 hover:bg-gray-50/80">
                    <TableHead className="w-10 pl-4">
                      <Checkbox
                        checked={selectedProducts.length === paginatedProducts.length && paginatedProducts.length > 0}
                        onCheckedChange={(checked) => {
                          setSelectedProducts(checked ? paginatedProducts.map(p => p.id || p._id) : []);
                        }}
                      />
                    </TableHead>
                    <TableHead className="font-semibold text-gray-700">Product</TableHead>
                    <TableHead className="font-semibold text-gray-700">SKU</TableHead>
                    <TableHead className="font-semibold text-gray-700">Price</TableHead>
                    <TableHead className="font-semibold text-gray-700">Stock</TableHead>
                    <TableHead className="font-semibold text-gray-700">Status</TableHead>
                    <TableHead className="font-semibold text-gray-700">Views</TableHead>
                    <TableHead className="text-right font-semibold text-gray-700 pr-4">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <AnimatePresence>
                    {paginatedProducts.map((product, idx) => {
                      const pid = product.id || product._id;
                      const isLowStock = product.inventory?.available > 0 && product.inventory?.available < (product.inventory?.lowStockThreshold || 5);
                      const isOutOfStock = product.inventory?.available === 0;
                      return (
                        <motion.tr
                          key={pid}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.03 }}
                          className="group hover:bg-purple-50/40 transition-colors cursor-pointer border-b border-gray-50 last:border-0"
                          onClick={() => openProductDetails(pid)}
                        >
                          <TableCell className="pl-4" onClick={e => e.stopPropagation()}>
                            <Checkbox
                              checked={selectedProducts.includes(pid)}
                              onCheckedChange={() => toggleProductSelection(pid)}
                            />
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0 shadow-sm">
                                <img
                                  src={product.images?.[0]?.url || ''}
                                  alt={product.name}
                                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                                  onError={(e) => { (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=200'; }}
                                />
                              </div>
                              <div>
                                <p className="font-semibold text-sm text-gray-800 line-clamp-1 group-hover:text-purple-700 transition-colors">{product.name}</p>
                                <p className="text-xs text-muted-foreground">{product.category?.name || 'Uncategorized'}</p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <span className="font-mono text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-md">{product.sku || '—'}</span>
                          </TableCell>
                          <TableCell>
                            <p className="font-bold text-sm text-gray-900">₹{(product.basePrice || 0).toLocaleString()}</p>
                            {product.compareAtPrice && (
                              <p className="text-xs text-muted-foreground line-through">₹{(product.compareAtPrice || 0).toLocaleString()}</p>
                            )}
                          </TableCell>
                          <TableCell>
                            <div>
                              <p className={`text-sm font-semibold ${isOutOfStock ? 'text-red-600' : isLowStock ? 'text-amber-600' : 'text-gray-700'}`}>
                                {product.inventory?.available || 0}
                                {isLowStock && !isOutOfStock && <span className="ml-1 text-[10px]">⚠️</span>}
                                {isOutOfStock && <span className="ml-1 text-[10px]">🚫</span>}
                              </p>
                              <p className="text-xs text-muted-foreground">{product.inventory?.reserved || 0} reserved</p>
                            </div>
                          </TableCell>
                          <TableCell>{getStatusBadge(product.status)}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1 text-sm text-muted-foreground">
                              <Eye className="w-3.5 h-3.5" />
                              <span className="font-medium">{(product.viewCount || 0).toLocaleString()}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-right pr-4" onClick={e => e.stopPropagation()}>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-purple-100">
                                  <MoreHorizontal className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-44 shadow-xl border-0 rounded-xl">
                                <DropdownMenuItem onClick={() => openProductDetails(pid)} className="gap-2 cursor-pointer">
                                  <Eye className="w-4 h-4 text-blue-500" /> View Details
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild>
                                  <Link to={`/seller/products/edit/${pid}`} className="flex items-center gap-2 cursor-pointer">
                                    <Edit className="w-4 h-4 text-purple-500" /> Edit Product
                                  </Link>
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  className="text-red-600 gap-2 cursor-pointer focus:text-red-600 focus:bg-red-50"
                                  onClick={() => handleDeleteProduct(pid)}
                                >
                                  <Trash2 className="w-4 h-4" /> Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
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
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              <AnimatePresence>
                {paginatedProducts.map((product, idx) => {
                  const pid = product.id || product._id;
                  const isLowStock = product.inventory?.available > 0 && product.inventory?.available < (product.inventory?.lowStockThreshold || 5);
                  const isOutOfStock = product.inventory?.available === 0;
                  const discount = product.compareAtPrice
                    ? Math.round((1 - product.basePrice / product.compareAtPrice) * 100)
                    : 0;

                  return (
                    <motion.div
                      key={pid}
                      initial={{ opacity: 0, y: 20, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ delay: idx * 0.04, type: 'spring', stiffness: 260, damping: 24 }}
                    >
                      <Card
                        className="overflow-hidden group hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer border-0 shadow-md bg-white"
                        onClick={() => openProductDetails(pid)}
                      >
                        {/* Image */}
                        <div className="relative aspect-[4/5] overflow-hidden bg-gray-100">
                          <img
                            src={product.images?.[0]?.url || ''}
                            alt={product.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                            onError={(e) => { (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=400'; }}
                          />
                          {/* Gradient overlay */}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                          {/* Status badge top-left */}
                          <div className="absolute top-2.5 left-2.5">
                            {getStatusBadge(product.status)}
                          </div>

                          {/* Discount badge */}
                          {discount > 0 && (
                            <div className="absolute top-2.5 right-2.5">
                              <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                                -{discount}%
                              </span>
                            </div>
                          )}

                          {/* Low stock warning */}
                          {(isLowStock || isOutOfStock) && (
                            <div className="absolute bottom-2.5 left-2.5">
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${isOutOfStock ? 'bg-red-500 text-white' : 'bg-amber-400 text-amber-900'
                                }`}>
                                {isOutOfStock ? '🚫 Out of Stock' : `⚠️ ${product.inventory?.available} left`}
                              </span>
                            </div>
                          )}

                          {/* Hover actions */}
                          <div
                            className="absolute bottom-2.5 right-2.5 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={e => e.stopPropagation()}
                          >
                            <Link to={`/seller/products/edit/${pid}`}>
                              <button className="w-8 h-8 bg-white rounded-full shadow-lg flex items-center justify-center hover:bg-purple-50 transition-colors">
                                <Edit className="w-3.5 h-3.5 text-purple-600" />
                              </button>
                            </Link>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <button className="w-8 h-8 bg-white rounded-full shadow-lg flex items-center justify-center hover:bg-gray-50 transition-colors">
                                  <MoreHorizontal className="w-3.5 h-3.5 text-gray-600" />
                                </button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-44 shadow-xl border-0 rounded-xl">
                                <DropdownMenuItem onClick={() => openProductDetails(pid)} className="gap-2 cursor-pointer">
                                  <Eye className="w-4 h-4 text-blue-500" /> View Details
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild>
                                  <Link to={`/seller/products/edit/${pid}`} className="flex items-center gap-2 cursor-pointer">
                                    <Edit className="w-4 h-4 text-purple-500" /> Edit Product
                                  </Link>
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  className="text-red-600 gap-2 cursor-pointer focus:text-red-600 focus:bg-red-50"
                                  onClick={() => handleDeleteProduct(pid)}
                                >
                                  <Trash2 className="w-4 h-4" /> Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </div>

                        {/* Card body */}
                        <CardContent className="p-4">
                          <h3 className="font-bold text-sm text-gray-800 line-clamp-1 group-hover:text-purple-700 transition-colors">
                            {product.name}
                          </h3>
                          <p className="text-xs text-muted-foreground mt-0.5">{product.category?.name || 'Uncategorized'}</p>

                          <div className="flex items-end justify-between mt-3 pt-3 border-t border-gray-100">
                            <div>
                              <p className="font-bold text-base text-gray-900">₹{(product.basePrice || 0).toLocaleString()}</p>
                              {product.compareAtPrice && (
                                <p className="text-xs text-muted-foreground line-through">₹{(product.compareAtPrice || 0).toLocaleString()}</p>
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
          {!loading && filteredProducts.length > 0 && (
            <div className="mt-6 pt-4 border-t border-gray-100">
              <DataPagination
                currentPage={page}
                totalPages={totalPages}
                onPageChange={setPage}
                totalItems={filteredProducts.length}
                itemsPerPage={limit}
                onItemsPerPageChange={(v) => { setLimit(v); setPage(1); }}
                label="products"
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Product Details Dialog */}
      <SellerProductDetailsDialog
        productId={selectedProductId}
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        onDelete={handleDeleteProduct}
        onStatusToggle={handleStatusToggle}
      />
    </div>
  );
};

export default SellerProductsPage;
