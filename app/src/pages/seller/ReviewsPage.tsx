import { useState, useEffect } from 'react';
import {
  Star, ThumbsUp, MessageSquare, Search,
  LayoutGrid, List as ListIcon, RefreshCw, Sparkles,
  TrendingUp, Award, MessageCircle, CheckCircle,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { motion, AnimatePresence } from 'framer-motion';
import { DataPagination } from '@/components/common/DataPagination';
import { useAuthStore } from '@/store';
import { getMyShop, getShopProducts } from '@/lib/services/shopService';
import { toast } from 'sonner';

/* ── Helpers ─────────────────────────────────── */
const renderStars = (rating: number, size = 'sm') => {
  const cls = size === 'lg' ? 'w-5 h-5' : 'w-3.5 h-3.5';
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className={`${cls} ${i < rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200'}`} />
      ))}
    </div>
  );
};

const ratingColor = (r: number) => {
  if (r >= 4) return { text: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-100' };
  if (r === 3) return { text: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-100' };
  return { text: 'text-red-500', bg: 'bg-red-50', border: 'border-red-100' };
};

const FILTER_TABS = [
  { key: 'all', label: 'All' },
  { key: '5', label: '⭐ 5 Star' },
  { key: '4', label: '⭐ 4 Star' },
  { key: '3', label: '⭐ 3 Star' },
  { key: 'low', label: '⭐ 1-2 Star' },
];

/* ── Component ──────────────────────────────── */
const SellerReviewsPage = () => {
  const { user } = useAuthStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>(() =>
    (localStorage.getItem('sellerReviewsViewMode') as 'list' | 'grid') || 'list'
  );
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  useEffect(() => {
    localStorage.setItem('sellerReviewsViewMode', viewMode);
  }, [viewMode]);

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const shopRes = await getMyShop();
      const shopData = shopRes.data?.shop || shopRes.shop;
      if (!shopData) { setLoading(false); return; }
      const productsRes = await getShopProducts(shopData.slug, { limit: 200 });
      const productsData = productsRes.data?.products || productsRes.products || [];
      const allReviews: any[] = [];
      productsData.forEach((product: any) => {
        (product.reviews || []).forEach((review: any) => {
          allReviews.push({
            ...review,
            id: review._id || review.id,
            productName: product.name,
            productImage: product.images?.[0]?.url,
          });
        });
      });
      setReviews(allReviews);
    } catch {
      toast.error('Failed to load reviews');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchReviews();
    setRefreshing(false);
  };

  useEffect(() => { if (user) fetchReviews(); }, [user]);
  useEffect(() => { setPage(1); }, [searchQuery, activeTab]);

  const filteredReviews = reviews.filter(r => {
    const q = searchQuery.toLowerCase();
    const matchesSearch = r.user?.name?.toLowerCase().includes(q) ||
      r.productName?.toLowerCase().includes(q) ||
      r.comment?.toLowerCase().includes(q);
    const matchesTab =
      activeTab === 'all' ||
      (activeTab === '5' && r.rating === 5) ||
      (activeTab === '4' && r.rating === 4) ||
      (activeTab === '3' && r.rating === 3) ||
      (activeTab === 'low' && r.rating <= 2);
    return matchesSearch && matchesTab;
  });

  const totalPages = Math.ceil(filteredReviews.length / limit);
  const paginated = filteredReviews.slice((page - 1) * limit, page * limit);

  const avgRating = reviews.length > 0
    ? (reviews.reduce((a, r) => a + (r.rating || 0), 0) / reviews.length).toFixed(1)
    : '0';
  const fiveStarCount = reviews.filter(r => r.rating === 5).length;
  const responseRate = reviews.length > 0
    ? Math.round((reviews.filter(r => r.reply).length / reviews.length) * 100)
    : 0;

  /* ── Render ── */
  return (
    <div className="space-y-6">

      {/* ══ Hero Banner ══ */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-amber-500 via-orange-500 to-rose-600 p-6 shadow-xl shadow-orange-200/40">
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
            <h1 className="text-white text-2xl font-black tracking-tight">Customer Reviews</h1>
            <p className="text-white/60 text-sm mt-1">Manage ratings and feedback from your customers</p>

            <div className="flex items-center gap-2 mt-3 flex-wrap">
              <span className="inline-flex items-center gap-1.5 bg-white/15 text-white text-xs font-semibold px-3 py-1.5 rounded-full border border-white/20">
                <Star className="w-3 h-3 fill-white text-white" /> Avg {avgRating}/5
              </span>
              <span className="inline-flex items-center gap-1.5 bg-white/15 text-white text-xs font-semibold px-3 py-1.5 rounded-full border border-white/20">
                <Award className="w-3 h-3" /> {fiveStarCount} Five-star reviews
              </span>
              <span className="inline-flex items-center gap-1.5 bg-white/15 text-white text-xs font-semibold px-3 py-1.5 rounded-full border border-white/20">
                <MessageCircle className="w-3 h-3" /> {reviews.length} Total
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="w-9 h-9 bg-white/15 hover:bg-white/25 rounded-xl flex items-center justify-center border border-white/20 transition-colors"
            >
              <RefreshCw className={`w-4 h-4 text-white ${refreshing ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* ══ Stat Cards ══ */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Average Rating',
            value: `${avgRating}`,
            sub: 'Out of 5 stars',
            icon: Star,
            cardGradient: 'from-amber-500 via-yellow-500 to-orange-500',
            accentBar: 'bg-yellow-300',
            glowShadow: 'shadow-amber-300/40',
            suffix: '/5',
          },
          {
            label: 'Total Reviews',
            value: `${reviews.length}`,
            sub: 'All time feedback',
            icon: MessageSquare,
            cardGradient: 'from-violet-600 via-violet-700 to-purple-800',
            accentBar: 'bg-violet-300',
            glowShadow: 'shadow-violet-300/40',
            suffix: '',
          },
          {
            label: '5-Star Reviews',
            value: `${fiveStarCount}`,
            sub: 'Perfect ratings',
            icon: Award,
            cardGradient: 'from-emerald-500 via-emerald-600 to-teal-700',
            accentBar: 'bg-emerald-300',
            glowShadow: 'shadow-emerald-300/40',
            suffix: '',
          },
          {
            label: 'Response Rate',
            value: `${responseRate}`,
            sub: 'Replied reviews',
            icon: CheckCircle,
            cardGradient: 'from-blue-500 via-blue-600 to-indigo-700',
            accentBar: 'bg-blue-300',
            glowShadow: 'shadow-blue-300/40',
            suffix: '%',
          },
        ].map((card, i) => {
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
                <div className="absolute -top-6 -right-6 w-24 h-24 bg-white/10 rounded-full blur-2xl" />
                <div className="absolute bottom-0 left-0 w-16 h-16 bg-black/10 rounded-full blur-xl" />
                <div className="relative flex items-start justify-between mb-4">
                  <div className="w-11 h-11 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center border border-white/20">
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <TrendingUp className="w-4 h-4 text-white/40" />
                </div>
                <div className="relative">
                  <p className="text-4xl font-black text-white tracking-tight leading-none">
                    {card.value}<span className="text-2xl">{card.suffix}</span>
                  </p>
                  <p className="text-white/80 text-xs font-semibold mt-1.5 uppercase tracking-widest">{card.label}</p>
                  <p className="text-white/50 text-[11px] mt-0.5">{card.sub}</p>
                </div>
                <div className={`absolute bottom-0 left-0 right-0 h-1 ${card.accentBar} opacity-60`} />
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* ══ Reviews Table/Grid ══ */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">

        {/* Toolbar */}
        <div className="px-5 py-4 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
          {/* Filter tabs */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {FILTER_TABS.map(tab => (
              <button
                key={tab.key}
                onClick={() => { setActiveTab(tab.key); setPage(1); }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${activeTab === tab.key
                    ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
                    : 'bg-gray-50 text-gray-500 border-gray-100 hover:border-amber-200 hover:text-amber-600'
                  }`}
              >
                {tab.label}
                {tab.key !== 'all' && (
                  <span className="ml-1.5 opacity-70">
                    ({tab.key === 'low'
                      ? reviews.filter(r => r.rating <= 2).length
                      : reviews.filter(r => r.rating === Number(tab.key)).length})
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Right controls */}
          <div className="flex items-center gap-2 flex-shrink-0">
            {/* View mode */}
            <div className="flex items-center bg-gray-100 rounded-xl p-1 gap-0.5">
              <button
                onClick={() => setViewMode('list')}
                className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${viewMode === 'list' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-400 hover:text-gray-600'
                  }`}
              >
                <ListIcon className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${viewMode === 'grid' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-400 hover:text-gray-600'
                  }`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
            </div>
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
              <input
                type="text"
                placeholder="Search reviews..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="pl-9 pr-4 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl w-52 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent"
              />
            </div>
          </div>
        </div>

        {/* Content area */}
        <div className="p-5">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <div className="w-10 h-10 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
              <p className="text-sm text-gray-400 animate-pulse">Loading reviews...</p>
            </div>

          ) : filteredReviews.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-16 h-16 bg-amber-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Star className="w-8 h-8 text-amber-300" />
              </div>
              <p className="font-bold text-gray-700 text-lg">No reviews found</p>
              <p className="text-gray-400 text-sm mt-1">Reviews will appear here when customers leave feedback</p>
            </div>

          ) : viewMode === 'list' ? (

            /* ── List View ── */
            <div className="overflow-x-auto rounded-xl border border-gray-100">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50 border-b border-gray-100">
                    <TableHead className="font-bold text-gray-600 text-xs uppercase tracking-wide">Customer</TableHead>
                    <TableHead className="font-bold text-gray-600 text-xs uppercase tracking-wide">Product</TableHead>
                    <TableHead className="font-bold text-gray-600 text-xs uppercase tracking-wide">Rating</TableHead>
                    <TableHead className="font-bold text-gray-600 text-xs uppercase tracking-wide">Review</TableHead>
                    <TableHead className="font-bold text-gray-600 text-xs uppercase tracking-wide">Date</TableHead>
                    <TableHead className="font-bold text-gray-600 text-xs uppercase tracking-wide text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <AnimatePresence>
                    {paginated.map((review, idx) => {
                      const rc = ratingColor(review.rating);
                      return (
                        <motion.tr
                          key={review.id || idx}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: idx * 0.04 }}
                          className="group border-b border-gray-50 hover:bg-amber-50/30 transition-colors"
                        >
                          <TableCell>
                            <div className="flex items-center gap-2.5">
                              <Avatar className="h-8 w-8 border border-gray-100">
                                <AvatarImage src={review.user?.avatar} />
                                <AvatarFallback className="bg-amber-50 text-amber-700 text-xs font-bold">
                                  {review.user?.name?.charAt(0) || '?'}
                                </AvatarFallback>
                              </Avatar>
                              <span className="font-semibold text-sm text-gray-800">{review.user?.name || 'Anonymous'}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <span className="text-xs font-semibold bg-violet-50 text-violet-700 px-2.5 py-1 rounded-full border border-violet-100 line-clamp-1">
                              {review.productName || '—'}
                            </span>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col gap-1">
                              {renderStars(review.rating)}
                              <span className={`text-[11px] font-bold ${rc.text}`}>{review.rating}/5</span>
                            </div>
                          </TableCell>
                          <TableCell className="max-w-xs">
                            <p className="text-sm text-gray-600 line-clamp-2 leading-relaxed">{review.comment || '—'}</p>
                          </TableCell>
                          <TableCell>
                            <span className="text-xs text-gray-400 font-medium">
                              {review.createdAt ? new Date(review.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                            </span>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg bg-amber-50 text-amber-600 hover:bg-amber-100 border border-amber-100 font-semibold transition-all">
                                <ThumbsUp className="w-3.5 h-3.5" />
                              </button>
                              <button className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-100 font-semibold transition-all">
                                <MessageSquare className="w-3.5 h-3.5" /> Reply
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

          ) : (

            /* ── Grid View ── */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <AnimatePresence>
                {paginated.map((review, idx) => {
                  const rc = ratingColor(review.rating);
                  return (
                    <motion.div
                      key={review.id || idx}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      whileHover={{ y: -5, transition: { duration: 0.2 } }}
                    >
                      <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col gap-3">

                        {/* Top row: avatar + stars */}
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-2.5">
                            <Avatar className="h-10 w-10 border-2 border-gray-100">
                              <AvatarImage src={review.user?.avatar} />
                              <AvatarFallback className="bg-amber-50 text-amber-700 font-bold text-sm">
                                {review.user?.name?.charAt(0) || '?'}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-bold text-sm text-gray-800">{review.user?.name || 'Anonymous'}</p>
                              <p className="text-[11px] text-gray-400">
                                {review.createdAt ? new Date(review.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : ''}
                              </p>
                            </div>
                          </div>
                          {/* Rating badge */}
                          <div className={`flex items-center gap-1 ${rc.bg} ${rc.text} ${rc.border} border text-sm font-black px-2.5 py-1 rounded-xl`}>
                            <Star className="w-3.5 h-3.5 fill-current" />
                            {review.rating}
                          </div>
                        </div>

                        {/* Stars row */}
                        {renderStars(review.rating)}

                        {/* Comment */}
                        <p className="text-sm text-gray-600 line-clamp-3 leading-relaxed flex-1">
                          {review.comment || 'No comment provided.'}
                        </p>

                        {/* Footer */}
                        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                          <span className="text-[11px] font-bold bg-violet-50 text-violet-700 border border-violet-100 px-2.5 py-1 rounded-full line-clamp-1 max-w-[55%]">
                            {review.productName || '—'}
                          </span>
                          <div className="flex items-center gap-1">
                            <button className="flex items-center gap-1 text-[11px] px-2.5 py-1.5 rounded-lg bg-amber-50 text-amber-600 hover:bg-amber-100 border border-amber-100 font-bold transition-all">
                              <ThumbsUp className="w-3 h-3" /> {review.helpful || 0}
                            </button>
                            <button className="flex items-center gap-1 text-[11px] px-2.5 py-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-100 font-bold transition-all">
                              <MessageSquare className="w-3 h-3" /> Reply
                            </button>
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
          {filteredReviews.length > 0 && (
            <div className="mt-5">
              <DataPagination
                currentPage={page}
                totalPages={totalPages}
                onPageChange={setPage}
                totalItems={filteredReviews.length}
                itemsPerPage={limit}
                onItemsPerPageChange={(n) => { setLimit(n); setPage(1); }}
                label="reviews"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SellerReviewsPage;
