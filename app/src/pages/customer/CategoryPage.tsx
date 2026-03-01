import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import ProductQuickView from '@/components/common/ProductQuickView';
import { Filter, ChevronDown, Grid3X3, List, Heart, ShoppingBag, Star, X, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { mockCategories, mockProducts } from '@/data/mockData';
import type { Category, Product } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';
import { useCartStore, useWishlistStore, useAuthStore } from '@/store';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

const CategoryPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [category, setCategory] = useState<Category | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [sortBy, setSortBy] = useState('popular');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const { addItem: addToCart } = useCartStore();
  const { addItem: addToWishlist, isInWishlist, removeItem: removeFromWishlist } = useWishlistStore();
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    setIsLoading(true);

    // Find category from mock data
    const foundCategory = mockCategories.find(c => c.slug === slug);
    setCategory(foundCategory || null);

    // Find products belonging to this category
    let filteredProducts: Product[] = [];

    if (foundCategory) {
      // First, try to get products whose category matches
      filteredProducts = mockProducts.filter(
        (p) => p.category?.id === foundCategory.id || p.category?.slug === foundCategory.slug
      );

      // If no direct match found, match by name keywords
      if (filteredProducts.length === 0) {
        const keywords = foundCategory.name.toLowerCase().split(' ');
        filteredProducts = mockProducts.filter((p) =>
          keywords.some(
            (kw) =>
              p.name.toLowerCase().includes(kw) ||
              p.tags?.some((t) => t.toLowerCase().includes(kw)) ||
              p.category?.name?.toLowerCase().includes(kw)
          )
        );
      }

      // If still no products, show all products as fallback
      if (filteredProducts.length === 0) {
        filteredProducts = mockProducts;
      }
    }

    // Sort products
    switch (sortBy) {
      case 'price_low':
        filteredProducts.sort((a, b) => a.basePrice - b.basePrice);
        break;
      case 'price_high':
        filteredProducts.sort((a, b) => b.basePrice - a.basePrice);
        break;
      case 'rating':
        filteredProducts.sort((a, b) => (b.ratings?.average || 0) - (a.ratings?.average || 0));
        break;
      case 'newest':
        filteredProducts.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
      default:
        filteredProducts.sort((a, b) => (b.viewCount || 0) - (a.viewCount || 0));
    }

    setProducts(filteredProducts);
    setTimeout(() => setIsLoading(false), 300);
  }, [slug, sortBy]);

  const handleAddToCart = (product: Product) => {
    if (!isAuthenticated) {
      toast.error('Please login to add items to cart');
      navigate('/auth/login');
      return;
    }
    addToCart(product, 1);
  };

  const handleAddToWishlist = (product: Product) => {
    if (!isAuthenticated) {
      toast.error('Please login to add items to wishlist');
      navigate('/auth/login');
      return;
    }
    if (isInWishlist(product.id)) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product);
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="h-10 w-64 mb-4" />
        <Skeleton className="h-6 w-96 mb-8" />
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <Skeleton key={i} className="h-[350px] rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (!category) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold mb-4">Category Not Found</h2>
        <p className="text-muted-foreground mb-6">Sorry, the category you're looking for doesn't exist.</p>
        <Link to="/">
          <Button>Back to Home</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Category Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
          <Link to="/" className="hover:text-foreground transition-colors">Home</Link>
          <span>/</span>
          <span className="font-medium text-foreground">{category.name}</span>
        </div>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">{category.name}</h1>
            <p className="text-muted-foreground mt-1">{category.description}</p>
            <p className="text-sm text-muted-foreground mt-1">{products.length} products found</p>
          </div>

          {/* Filters */}
          <div className="flex items-center gap-3">
            <select
              className="px-3 py-2 border rounded-lg text-sm bg-background"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="popular">Most Popular</option>
              <option value="newest">Newest First</option>
              <option value="price_low">Price: Low to High</option>
              <option value="price_high">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>

            <div className="flex border rounded-lg overflow-hidden">
              <button
                className={`p-2 ${viewMode === 'grid' ? 'bg-primary text-white' : 'hover:bg-muted'}`}
                onClick={() => setViewMode('grid')}
              >
                <Grid3X3 className="w-4 h-4" />
              </button>
              <button
                className={`p-2 ${viewMode === 'list' ? 'bg-primary text-white' : 'hover:bg-muted'}`}
                onClick={() => setViewMode('list')}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Products */}
      {products.length === 0 ? (
        <div className="text-center py-16">
          <ShoppingBag className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-xl font-bold mb-2">No Products Found</h3>
          <p className="text-muted-foreground mb-6">No products available in this category yet.</p>
          <Link to="/">
            <Button>Browse All Products</Button>
          </Link>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {products.map((product, index) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="group overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer border-0 shadow-sm">
                <div className="relative aspect-[3/4] overflow-hidden">
                  <img
                    src={product.images?.[0]?.url}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    onClick={() => setSelectedProduct(product)}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

                  {/* Badges */}
                  <div className="absolute top-2 left-2 flex flex-col gap-1">
                    {product.compareAtPrice && (
                      <Badge variant="destructive" className="text-xs">
                        {Math.round(((product.compareAtPrice - product.basePrice) / product.compareAtPrice) * 100)}% OFF
                      </Badge>
                    )}
                    {product.isTrending && (
                      <Badge className="text-xs bg-orange-500 border-0">🔥 Trending</Badge>
                    )}
                  </div>

                  {/* Wishlist Heart - Always visible */}
                  <button
                    onClick={(e) => { e.stopPropagation(); handleAddToWishlist(product); }}
                    className={`absolute top-2 right-2 z-10 w-9 h-9 rounded-full flex items-center justify-center shadow-lg transition-all duration-300 ${isInWishlist(product.id) ? 'bg-rose-500 text-white scale-110' : 'bg-white/90 text-gray-700 hover:bg-rose-50 hover:scale-110'
                      }`}
                  >
                    <Heart className={`w-4 h-4 transition-all ${isInWishlist(product.id) ? 'fill-white' : ''}`} />
                  </button>

                  {/* Quick actions - Show on hover */}
                  <div className="absolute top-12 right-2 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-4 group-hover:translate-x-0 z-10">
                    <button
                      onClick={(e) => { e.stopPropagation(); setSelectedProduct(product); }}
                      className="w-9 h-9 bg-white rounded-full flex items-center justify-center shadow-lg hover:bg-gray-50 transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleAddToCart(product); }}
                      className="w-9 h-9 bg-white rounded-full flex items-center justify-center shadow-lg hover:bg-primary hover:text-white transition-colors"
                    >
                      <ShoppingBag className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <CardContent className="p-3" onClick={() => setSelectedProduct(product)}>
                  <p className="text-xs text-muted-foreground mb-0.5">{product.shop?.name}</p>
                  <h3 className="font-medium text-sm line-clamp-2 mb-1 group-hover:text-primary transition-colors">
                    {product.name}
                  </h3>
                  <div className="flex items-center gap-1 mb-1">
                    <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                    <span className="text-xs">{product.ratings?.average}</span>
                    <span className="text-xs text-muted-foreground">({product.ratings?.count})</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold">₹{product.basePrice.toLocaleString()}</span>
                    {product.compareAtPrice && (
                      <span className="text-sm text-muted-foreground line-through">
                        ₹{product.compareAtPrice.toLocaleString()}
                      </span>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {products.map((product, index) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="overflow-hidden hover:shadow-lg transition-all cursor-pointer" onClick={() => setSelectedProduct(product)}>
                <CardContent className="p-4 flex gap-4">
                  <img
                    src={product.images?.[0]?.url}
                    alt={product.name}
                    className="w-32 h-32 rounded-lg object-cover flex-shrink-0"
                  />
                  <div className="flex-1">
                    <div className="flex justify-between">
                      <div>
                        <p className="text-xs text-muted-foreground">{product.shop?.name}</p>
                        <h3 className="font-medium mb-1">{product.name}</h3>
                        <p className="text-sm text-muted-foreground line-clamp-2 mb-2">{product.shortDescription}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mb-2">
                      <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                      <span className="text-sm">{product.ratings?.average}</span>
                      <span className="text-xs text-muted-foreground">({product.ratings?.count} reviews)</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-lg font-bold">₹{product.basePrice.toLocaleString()}</span>
                      {product.compareAtPrice && (
                        <span className="text-sm text-muted-foreground line-through">
                          ₹{product.compareAtPrice.toLocaleString()}
                        </span>
                      )}
                      <div className="ml-auto flex gap-2">
                        <Button size="sm" variant="outline" onClick={(e) => { e.stopPropagation(); handleAddToWishlist(product); }}>
                          <Heart className={`w-4 h-4 ${isInWishlist(product.id) ? 'fill-rose-500 text-rose-500' : ''}`} />
                        </Button>
                        <Button size="sm" onClick={(e) => { e.stopPropagation(); handleAddToCart(product); }}>
                          <ShoppingBag className="w-4 h-4 mr-1" />
                          Add to Cart
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {/* Product Quick View Dialog */}
      <ProductQuickView
        product={selectedProduct}
        isOpen={!!selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </div>
  );
};

export default CategoryPage;
