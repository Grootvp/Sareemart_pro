import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Heart, ShoppingBag, Trash2, ArrowRight, ShoppingCart, Share2,
  Star, Package, Clock, AlertCircle, X, Check
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { useWishlistStore, useCartStore, useAuthStore } from '@/store';
import { toast } from 'sonner';

const WishlistPage = () => {
  const navigate = useNavigate();
  const { wishlist, isLoading, fetchWishlist, removeItem, moveToCart, clearWishlist } = useWishlistStore();
  const { addItem: addToCart, cart } = useCartStore();
  const { isAuthenticated } = useAuthStore();
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [movingId, setMovingId] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      toast.error('Please login to view your wishlist');
      navigate('/auth/login');
      return;
    }
    fetchWishlist();
  }, [fetchWishlist, isAuthenticated, navigate]);

  const items = wishlist?.items || [];

  const handleRemove = (productId: string) => {
    setRemovingId(productId);
    setTimeout(() => {
      removeItem(productId);
      setRemovingId(null);
    }, 300);
  };

  const handleMoveToCart = (product: any) => {
    setMovingId(product.id);
    setTimeout(() => {
      moveToCart(product);
      setMovingId(null);
    }, 300);
  };

  const handleMoveAllToCart = () => {
    items.forEach(item => {
      moveToCart(item.product);
    });
    toast.success('All items moved to cart');
  };

  const handleShare = (product: any) => {
    const url = `${window.location.origin}/product/${product.slug}`;
    navigator.clipboard.writeText(url);
    toast.success('Product link copied!');
  };

  const isInCart = (productId: string) => {
    return cart?.items?.some(item => item.productId === productId);
  };

  // Loading skeleton
  if (isLoading && items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="h-10 w-48 mb-2" />
        <Skeleton className="h-5 w-24 mb-8" />
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
            <div key={i} className="space-y-2">
              <Skeleton className="aspect-[3/4] rounded-xl" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-8 w-full" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Empty state
  if (items.length === 0) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-md"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', delay: 0.2 }}
            className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-rose-100 to-pink-100 dark:from-rose-900/30 dark:to-pink-900/30 rounded-full flex items-center justify-center"
          >
            <Heart className="w-12 h-12 text-rose-400" />
          </motion.div>
          <h2 className="text-2xl font-bold mb-2">Your wishlist is empty</h2>
          <p className="text-muted-foreground mb-2">Save items you love to your wishlist and revisit them anytime.</p>
          <p className="text-sm text-muted-foreground mb-6">Tap the ❤️ icon on any product to add it here.</p>
          <Link to="/">
            <Button size="lg" className="bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700">
              Explore Products <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between mb-8 flex-wrap gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
            <Heart className="w-7 h-7 text-rose-500 fill-rose-500" /> My Wishlist
          </h1>
          <p className="text-muted-foreground mt-1">{items.length} {items.length === 1 ? 'item' : 'items'} saved</p>
        </div>
        <div className="flex gap-2">
          {items.length > 1 && (
            <Button variant="outline" size="sm" onClick={handleMoveAllToCart}>
              <ShoppingCart className="w-4 h-4 mr-1" /> Move All to Cart
            </Button>
          )}
          {items.length > 0 && (
            <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-600 hover:bg-red-50"
              onClick={() => { clearWishlist(); toast.success('Wishlist cleared'); }}>
              <Trash2 className="w-4 h-4 mr-1" /> Clear All
            </Button>
          )}
        </div>
      </motion.div>

      {/* Product grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
        <AnimatePresence mode="popLayout">
          {items.map((item, index) => {
            const product = item.product;
            if (!product) return null;
            const hasDiscount = product.compareAtPrice && product.compareAtPrice > (product.basePrice || 0);
            const discountPercent = hasDiscount ? Math.round((1 - (product.basePrice || 0) / product.compareAtPrice!) * 100) : 0;
            const inStock = product.status !== 'out_of_stock' && product.status !== 'inactive';
            const alreadyInCart = isInCart(product.id);
            const isRemoving = removingId === product.id;
            const isMoving = movingId === product.id;

            return (
              <motion.div
                key={product.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: isRemoving || isMoving ? 0 : 1, scale: isRemoving || isMoving ? 0.8 : 1 }}
                exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.2 } }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
              >
                <Card className="overflow-hidden group border-0 shadow-sm hover:shadow-xl transition-all duration-300 h-full flex flex-col">
                  {/* Image */}
                  <div className="relative aspect-[3/4] overflow-hidden bg-muted">
                    <Link to={`/product/${product.slug}`}>
                      <img
                        src={product.images?.[0]?.url}
                        alt={product.name}
                        className={`w-full h-full object-cover transition-transform group-hover:scale-110 duration-700 ${!inStock ? 'opacity-50 grayscale' : ''}`}
                      />
                    </Link>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                    {/* Badges */}
                    <div className="absolute top-2 left-2 flex flex-col gap-1">
                      {hasDiscount && (
                        <Badge className="bg-green-500 text-xs">{discountPercent}% OFF</Badge>
                      )}
                      {!inStock && (
                        <Badge variant="destructive" className="text-xs">Out of Stock</Badge>
                      )}
                    </div>

                    {/* Quick actions overlay */}
                    <div className="absolute top-2 right-2 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-4 group-hover:translate-x-0">
                      <button
                        className="w-9 h-9 bg-white rounded-full flex items-center justify-center shadow-lg hover:bg-red-50 transition-colors text-red-500"
                        onClick={() => handleRemove(product.id)}
                        title="Remove from wishlist"
                      >
                        <X className="w-4 h-4" />
                      </button>
                      <button
                        className="w-9 h-9 bg-white rounded-full flex items-center justify-center shadow-lg hover:bg-blue-50 transition-colors text-gray-600"
                        onClick={() => handleShare(product)}
                        title="Share"
                      >
                        <Share2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Heart badge - always visible */}
                    <div className="absolute bottom-2 right-2">
                      <div className="w-8 h-8 bg-rose-500 rounded-full flex items-center justify-center shadow-lg">
                        <Heart className="w-4 h-4 text-white fill-white" />
                      </div>
                    </div>
                  </div>

                  {/* Content */}
                  <CardContent className="p-3 flex-1 flex flex-col">
                    <Link to={`/product/${product.slug}`}>
                      <h3 className="font-medium text-sm line-clamp-2 hover:text-primary transition-colors mb-1">
                        {product.name}
                      </h3>
                    </Link>
                    <p className="text-xs text-muted-foreground mb-2">{product.shop?.name || 'Unknown Shop'}</p>

                    {/* Rating */}
                    {product.ratings && (
                      <div className="flex items-center gap-1 mb-2">
                        <div className="flex items-center gap-0.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-1.5 py-0.5 rounded text-xs font-semibold">
                          <Star className="w-3 h-3 fill-current" />
                          {product.ratings?.average?.toFixed(1) || '4.0'}
                        </div>
                        <span className="text-xs text-muted-foreground">({product.ratings?.count || 0})</span>
                      </div>
                    )}

                    {/* Price */}
                    <div className="flex items-baseline gap-2 mb-2">
                      <span className="font-bold text-lg">₹{(product.basePrice || 0).toLocaleString()}</span>
                      {hasDiscount && (
                        <span className="text-sm text-muted-foreground line-through">₹{product.compareAtPrice?.toLocaleString()}</span>
                      )}
                    </div>

                    {/* Stock status */}
                    <div className="flex items-center gap-1 mb-3 text-xs">
                      {inStock ? (
                        <span className="text-green-600 flex items-center gap-1"><Check className="w-3 h-3" /> In Stock</span>
                      ) : (
                        <span className="text-red-500 flex items-center gap-1"><AlertCircle className="w-3 h-3" /> Out of Stock</span>
                      )}
                    </div>

                    {/* Added date */}
                    <p className="text-[10px] text-muted-foreground mb-3 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> Added {new Date(item.addedAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </p>

                    {/* Actions - at the bottom */}
                    <div className="mt-auto space-y-2">
                      {inStock ? (
                        alreadyInCart ? (
                          <Button size="sm" variant="outline" className="w-full text-green-600 border-green-200" disabled>
                            <Check className="w-4 h-4 mr-1" /> Already in Cart
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            className="w-full bg-gradient-to-r from-orange-500 to-pink-600 hover:from-orange-600 hover:to-pink-700"
                            onClick={() => handleMoveToCart(product)}
                          >
                            <ShoppingCart className="w-4 h-4 mr-1" /> Move to Cart
                          </Button>
                        )
                      ) : (
                        <Button size="sm" variant="outline" className="w-full" disabled>
                          <Package className="w-4 h-4 mr-1" /> Notify When Available
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="ghost"
                        className="w-full text-red-500 hover:text-red-600 hover:bg-red-50"
                        onClick={() => handleRemove(product.id)}
                      >
                        <Trash2 className="w-3.5 h-3.5 mr-1" /> Remove
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Footer info */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="mt-12 text-center">
        <Separator className="mb-6" />
        <p className="text-sm text-muted-foreground">
          Items in your wishlist are saved for later. Prices and availability may change.
        </p>
        <Link to="/" className="inline-block mt-3">
          <Button variant="outline" size="sm">Continue Shopping <ArrowRight className="w-4 h-4 ml-1" /></Button>
        </Link>
      </motion.div>
    </div>
  );
};

export default WishlistPage;
