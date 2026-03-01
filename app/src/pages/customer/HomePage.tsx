import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ProductQuickView from '@/components/common/ProductQuickView';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronRight,
  Star,
  TrendingUp,
  Zap,
  Video,
  Store,
  ArrowRight,
  Play,
  Heart,
  ShoppingBag,
  Flame,
  Sparkles,
  Gem,
  Crown,
  Palette,
  X,
  Eye,
  Minus,
  Plus,
  Shield,
  Truck,
  RotateCcw
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { useCartStore, useWishlistStore, useAuthStore } from '@/store';
import { getFeaturedProducts, getTrendingProducts, getNewArrivals } from '@/lib/services/productService';
import { getCategories } from '@/lib/services/categoryService';
import { getTopRatedShops } from '@/lib/services/shopService';
import { getLiveStreams } from '@/lib/services/liveStreamService';
import { getOffers } from '@/lib/services/offerService';
import {
  mockProducts,
  mockCategories,
  mockShops,
  mockLiveStreams,
  mockOffers
} from '@/data/mockData';
import type { Product, Category } from '@/types';
import { toast } from 'sonner';

// Hero Carousel Data
const heroSlides = [
  {
    id: 1,
    title: 'Wedding Season Special',
    subtitle: 'Up to 50% Off on Bridal Collection',
    description: 'Discover exquisite bridal sarees from verified sellers across India',
    image: '/images/hero/hero2.jpg',
    cta: 'Shop Now',
    link: '/category/bridal-sarees',
    color: 'from-rose-500 to-pink-600'
  },
  {
    id: 2,
    title: 'Authentic Banarasi Weaves',
    subtitle: 'Direct from Varanasi',
    description: 'Handcrafted by master weavers with generations of expertise',
    image: '/images/hero/hero1.jpg',
    cta: 'Explore Collection',
    link: '/category/banarasi-sarees',
    color: 'from-amber-500 to-orange-600'
  },
  {
    id: 3,
    title: 'Live Shopping Experience',
    subtitle: 'Watch, Chat & Shop',
    description: 'Join live streams from your favorite sellers and get exclusive deals',
    image: '/images/hero/hero3.jpg',
    cta: 'Join Live',
    link: '/live-shopping',
    color: 'from-violet-500 to-purple-600'
  }
];

// Features Data
const features = [
  { icon: Store, title: '500+ Verified Shops', description: 'Trusted sellers across India' },
  { icon: Gem, title: 'Authentic Products', description: '100% genuine guarantee' },
  { icon: Zap, title: 'Fast Delivery', description: 'Pan India shipping' },
  { icon: Sparkles, title: 'Easy Returns', description: '7-day return policy' },
];

const HomePage = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [trendingProducts, setTrendingProducts] = useState<Product[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [liveStreams, setLiveStreams] = useState<any[]>([]);
  const [topShops, setTopShops] = useState<any[]>([]);
  const [offers, setOffers] = useState<any[]>([]);
  const [isLoadingHome, setIsLoadingHome] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);

  const { addItem } = useCartStore();
  const { addItem: addToWishlist, isInWishlist, removeItem: removeFromWishlist } = useWishlistStore();
  const { isAuthenticated } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {

    const fetchHomeData = async () => {
      try {
        const results = await Promise.allSettled([
          getTrendingProducts().catch(err => { console.warn('Trending fetch failed', err); return { products: [] }; }),
          getFeaturedProducts().catch(err => { console.warn('Featured fetch failed', err); return { products: [] }; }),
          getNewArrivals().catch(err => { console.warn('New Arrivals fetch failed', err); return { products: [] }; }),
          getCategories().catch(err => { console.warn('Categories fetch failed', err); return { categories: [] }; }),
          getTopRatedShops().catch(err => { console.warn('Shops fetch failed', err); return { shops: [] }; }),
          getLiveStreams({ status: 'live' }).catch(err => { console.warn('Live streams fetch failed (ignoring 404)', err); return { liveStreams: [] }; }),
          getOffers().catch(err => { console.warn('Offers fetch failed', err); return { offers: [] }; })
        ]);

        const [
          trendingRes,
          featuredRes,
          newRes,
          categoriesRes,
          shopsRes,
          liveRes,
          offersRes
        ] = results;

        // Trending products - fallback to mock
        let trending: Product[] = [];
        if (trendingRes.status === 'fulfilled') {
          const data = trendingRes.value;
          trending = data.data?.products || data.products || [];
        }
        if (trending.length === 0) trending = mockProducts.filter(p => p.isTrending);
        if (trending.length === 0) trending = mockProducts;
        setTrendingProducts(trending);

        // Featured products - fallback to mock
        let featured: Product[] = [];
        if (featuredRes.status === 'fulfilled') {
          const data = featuredRes.value;
          featured = data.data?.products || data.products || [];
        }
        if (featured.length === 0) featured = mockProducts.filter(p => p.isFeatured);
        if (featured.length === 0) featured = mockProducts;
        setFeaturedProducts(featured);

        // New arrivals - fallback to mock
        let arrivals: Product[] = [];
        if (newRes.status === 'fulfilled') {
          const data = newRes.value;
          arrivals = data.data?.products || data.products || [];
        }
        if (arrivals.length === 0) arrivals = [...mockProducts].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setNewArrivals(arrivals);

        // Categories - fallback to mock
        let cats: Category[] = [];
        if (categoriesRes.status === 'fulfilled') {
          const data = categoriesRes.value;
          cats = data.data?.categories || data.categories || [];
        }
        if (cats.length === 0) cats = mockCategories;
        setCategories(cats);

        // Top shops - fallback to mock
        let shops: any[] = [];
        if (shopsRes.status === 'fulfilled') {
          const data = shopsRes.value;
          shops = data.data?.shops || data.shops || [];
        }
        if (shops.length === 0) shops = mockShops;
        setTopShops(shops);

        // Live streams - fallback to mock
        let lives: any[] = [];
        if (liveRes.status === 'fulfilled') {
          const data = liveRes.value;
          lives = data.data?.liveStreams || data.liveStreams || [];
        }
        if (lives.length === 0) lives = mockLiveStreams.filter(s => s.status === 'live');
        setLiveStreams(lives);

        // Offers - fallback to mock
        let offrs: any[] = [];
        if (offersRes.status === 'fulfilled') {
          const data = offersRes.value;
          offrs = data.data?.offers || data.offers || [];
        }
        if (offrs.length === 0) offrs = mockOffers;
        setOffers(offrs);

      } catch (error) {
        console.error('Critical error fetching home data:', error);
        // Ultimate fallback - use all mock data
        setTrendingProducts(mockProducts.filter(p => p.isTrending));
        setFeaturedProducts(mockProducts.filter(p => p.isFeatured));
        setNewArrivals(mockProducts);
        setCategories(mockCategories);
        setTopShops(mockShops);
        setLiveStreams(mockLiveStreams.filter(s => s.status === 'live'));
        setOffers(mockOffers);
      } finally {
        setIsLoadingHome(false);
      }
    };


    fetchHomeData();

    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const handleAddToCart = (product: any, qty = 1, variantId?: string) => {
    if (!isAuthenticated) {
      toast.error('Please login to add items to cart');
      navigate('/auth/login');
      return;
    }
    addItem(product, qty, variantId);
  };

  const handleAddToWishlist = (product: any) => {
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

  const openProductDialog = (product: Product) => {
    setSelectedProduct(product);
    setSelectedImageIndex(0);
    setSelectedVariant(product.variants?.[0]?.id || null);
    setQuantity(1);
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[500px] md:h-[600px] overflow-hidden">
        {heroSlides.map((slide, index) => (
          <motion.div
            key={slide.id}
            initial={{ opacity: 0 }}
            animate={{
              opacity: index === currentSlide ? 1 : 0,
              scale: index === currentSlide ? 1 : 1.1
            }}
            transition={{ duration: 0.8 }}
            className="absolute inset-0"
          >
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${slide.image})` }}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent" />
            <div className="absolute inset-0 flex items-center">
              <div className="container mx-auto px-4">
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{
                    opacity: index === currentSlide ? 1 : 0,
                    y: index === currentSlide ? 0 : 30
                  }}
                  transition={{ delay: 0.3, duration: 0.6 }}
                  className="max-w-xl text-white"
                >
                  <Badge className={`mb-4 bg-gradient-to-r ${slide.color} border-0`}>
                    <Sparkles className="w-3 h-3 mr-1" />
                    {slide.subtitle}
                  </Badge>
                  <h1 className="text-4xl md:text-6xl font-bold mb-4">
                    {slide.title}
                  </h1>
                  <p className="text-lg md:text-xl text-white/80 mb-8">
                    {slide.description}
                  </p>
                  <Link to={slide.link}>
                    <Button size="lg" className={`bg-gradient-to-r ${slide.color} border-0`}>
                      {slide.cta}
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                </motion.div>
              </div>
            </div>
          </motion.div>
        ))}

        {/* Slide Indicators */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
          {heroSlides.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`w-2 h-2 rounded-full transition-all ${index === currentSlide ? 'w-8 bg-white' : 'bg-white/50'
                }`}
            />
          ))}
        </div>
      </section>

      {/* Features Bar */}
      <section className="py-8 bg-muted/50 border-y">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {features.map((feature, index) => (
              <div key={index} className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <feature.icon className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-sm">{feature.title}</p>
                  <p className="text-xs text-muted-foreground">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Live Shopping Section */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
                <Video className="w-6 h-6 text-red-500" />
                Live Shopping
              </h2>
              <p className="text-muted-foreground">Watch live streams and shop in real-time</p>
            </div>
            <Link to="/live-shopping">
              <Button variant="outline">View All</Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {liveStreams.length > 0 ? (
              liveStreams.slice(0, 2).map((stream) => (
                <Link key={stream.id} to="/live-shopping">
                  <Card className="overflow-hidden group cursor-pointer">
                    <div className="relative aspect-video">
                      <img
                        src={stream.thumbnail}
                        alt={stream.title}
                        className="w-full h-full object-cover transition-transform group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                        <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                          <Play className="w-8 h-8 text-white fill-white" />
                        </div>
                      </div>
                      {stream.status === 'live' && (
                        <Badge className="absolute top-4 left-4 bg-red-500 animate-pulse">
                          <span className="w-2 h-2 bg-white rounded-full mr-1" />
                          LIVE
                        </Badge>
                      )}
                      <div className="absolute bottom-4 left-4 right-4">
                        <div className="flex items-center gap-2 mb-2">
                          <Avatar className="w-8 h-8">
                            <AvatarImage src={stream.shop?.logo} />
                            <AvatarFallback>{stream.shop?.name?.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <span className="text-white text-sm font-medium">{stream.shop?.name}</span>
                        </div>
                        <h3 className="text-white font-semibold">{stream.title}</h3>
                        {stream.viewers > 0 && (
                          <p className="text-white/80 text-sm">{stream.viewers.toLocaleString()} watching</p>
                        )}
                      </div>
                    </div>
                  </Card>
                </Link>
              ))
            ) : (
              <div className="md:col-span-2 text-center py-12 bg-muted/20 rounded-xl border-2 border-dashed">
                <Video className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No live streams right now</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-12 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-bold mb-2">Shop by Category</h2>
            <p className="text-muted-foreground">Explore our wide range of saree collections</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((category, index) => (
              <Link key={category.id} to={`/category/${category.slug}`}>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className="group"
                >
                  <div className="relative aspect-square rounded-xl overflow-hidden mb-3">
                    <img
                      src={category.image}
                      alt={category.name}
                      className="w-full h-full object-cover transition-transform group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute bottom-3 left-3 right-3">
                      <h3 className="text-white font-semibold text-sm">{category.name}</h3>
                      <p className="text-white/70 text-xs">{category.productCount} products</p>
                    </div>
                  </div>
                </motion.div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Trending Products */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <Tabs defaultValue="trending" className="w-full">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl md:text-3xl font-bold">Discover</h2>
              <TabsList>
                <TabsTrigger value="trending" className="flex items-center gap-1">
                  <TrendingUp className="w-4 h-4" />
                  Trending
                </TabsTrigger>
                <TabsTrigger value="featured" className="flex items-center gap-1">
                  <Crown className="w-4 h-4" />
                  Featured
                </TabsTrigger>
                <TabsTrigger value="new" className="flex items-center gap-1">
                  <Sparkles className="w-4 h-4" />
                  New Arrivals
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="trending" className="mt-0">
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                {trendingProducts.map((product) => (
                  <ProductCard key={product.id} product={product} onQuickView={openProductDialog} onAddToCart={handleAddToCart} onToggleWishlist={handleAddToWishlist} isInWishlist={isInWishlist} />
                ))}
              </div>
            </TabsContent>

            <TabsContent value="featured" className="mt-0">
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                {featuredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} onQuickView={openProductDialog} onAddToCart={handleAddToCart} onToggleWishlist={handleAddToWishlist} isInWishlist={isInWishlist} />
                ))}
              </div>
            </TabsContent>

            <TabsContent value="new" className="mt-0">
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                {newArrivals.map((product) => (
                  <ProductCard key={product.id} product={product} onQuickView={openProductDialog} onAddToCart={handleAddToCart} onToggleWishlist={handleAddToWishlist} isInWishlist={isInWishlist} />
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </section>

      {/* Top Shops */}
      <section className="py-12 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
                <Store className="w-6 h-6" />
                Top Rated Shops
              </h2>
              <p className="text-muted-foreground">Discover products from our best sellers</p>
            </div>
            <Link to="/shops">
              <Button variant="outline">Explore All Shops</Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {(topShops.length > 0 ? topShops : []).slice(0, 3).map((shop) => (
              <Card key={shop.id} className="overflow-hidden group">
                <div className="relative h-32">
                  <img
                    src={shop.banner}
                    alt={shop.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <div className="absolute -bottom-8 left-4">
                    <Avatar className="w-16 h-16 border-4 border-background">
                      <AvatarImage src={shop.logo} />
                      <AvatarFallback>{shop.name?.charAt(0)}</AvatarFallback>
                    </Avatar>
                  </div>
                </div>
                <CardContent className="pt-10 pb-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold">{shop.name}</h3>
                      <p className="text-sm text-muted-foreground">{shop.city}, {shop.state}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      <span className="font-medium">
                        {typeof shop.rating === 'object' ? shop.rating.average : shop.rating}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground">
                    <span>{shop.totalProducts} products</span>
                    <span>{shop.followers?.toLocaleString()} followers</span>
                  </div>
                  <div className="flex gap-2 mt-4">
                    <Link to={`/shop/${shop.slug}`} className="flex-1">
                      <Button variant="outline" size="sm" className="w-full">View Shop</Button>
                    </Link>
                    <Button size="sm" variant="secondary">Follow</Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Offers Section */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
                <Flame className="w-6 h-6 text-orange-500" />
                Hot Deals & Offers
              </h2>
              <p className="text-muted-foreground">Limited time offers you don't want to miss</p>
            </div>
            <Link to="/offers">
              <Button variant="outline">View All Offers</Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {(offers.length > 0 ? offers : []).slice(0, 3).map((offer) => (
              <Card key={offer.id} className="overflow-hidden bg-gradient-to-br from-orange-50 to-rose-50 dark:from-orange-950/30 dark:to-rose-950/30 border-orange-200">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <Badge className="mb-2 bg-orange-500">{offer.type === 'percentage' ? `${offer.value}% OFF` : `₹${offer.value} OFF`}</Badge>
                      <h3 className="font-bold text-lg">{offer.name}</h3>
                      <p className="text-sm text-muted-foreground">{offer.description}</p>
                    </div>
                    <div className="w-12 h-12 rounded-full bg-orange-100 dark:bg-orange-900 flex items-center justify-center">
                      <Sparkles className="w-6 h-6 text-orange-600" />
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="text-sm">
                      <span className="text-muted-foreground">Code: </span>
                      <code className="bg-background px-2 py-1 rounded font-mono">{offer.code}</code>
                    </div>
                    <Button size="sm" onClick={() => {
                      navigator.clipboard.writeText(offer.code);
                      toast.success(`Code "${offer.code}" copied!`);
                    }}>Copy</Button>
                  </div>
                  <div className="mt-4">
                    <div className="flex justify-between text-xs text-muted-foreground mb-1">
                      <span>{offer.usageCount} used</span>
                      <span>{offer.usageLimit || '∞'} total</span>
                    </div>
                    <Progress value={(offer.usageCount / (offer.usageLimit || 1)) * 100} className="h-1" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* AI Recommendations */}
      <section className="py-12 bg-gradient-to-r from-violet-50 to-purple-50 dark:from-violet-950/30 dark:to-purple-950/30">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
                <Sparkles className="w-6 h-6 text-violet-500" />
                Recommended For You
              </h2>
              <p className="text-muted-foreground">Personalized picks based on your preferences</p>
            </div>
            <Badge variant="outline" className="text-violet-600 border-violet-200">
              AI Powered
            </Badge>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {newArrivals.slice(0, 5).map((product) => (
              <ProductCard key={product.id} product={product} showAIReason onQuickView={openProductDialog} onAddToCart={handleAddToCart} onToggleWishlist={handleAddToWishlist} isInWishlist={isInWishlist} />
            ))}
          </div>
        </div>
      </section>

      {/* App Download CTA */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <Card className="overflow-hidden">
            <div className="grid md:grid-cols-2">
              <div className="p-8 md:p-12 flex flex-col justify-center">
                <Badge className="w-fit mb-4 bg-gradient-to-r from-rose-500 to-purple-600">Download App</Badge>
                <h2 className="text-3xl md:text-4xl font-bold mb-4">
                  Shop on the Go
                </h2>
                <p className="text-muted-foreground mb-6">
                  Download our mobile app for a seamless shopping experience. Get exclusive app-only deals and notifications.
                </p>
                <div className="flex gap-4">
                  <Button className="bg-black hover:bg-gray-800">
                    <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.74s1.57-.93 3.11-.79c.53.02 2.01.21 2.96 1.58-.08.05-1.77 1.03-1.75 3.07.02 2.45 2.15 3.27 2.2 3.29-.02.1-.34 1.15-1.11 2.28-.67.99-1.37 1.98-2.49 2.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
                    </svg>
                    App Store
                  </Button>
                  <Button className="bg-black hover:bg-gray-800">
                    <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M3.609 1.814L13.792 12 3.61 22.186a.996.996 0 01-.61-.92V2.734a1 1 0 01.609-.92zm10.89 10.893l2.302 2.302-10.937 6.333 8.635-8.635zm3.199-3.198l2.807 1.626a1 1 0 010 1.73l-2.808 1.626L15.206 12l2.492-2.491zM5.864 2.658L16.8 8.99l-2.302 2.302-8.634-8.634z" />
                    </svg>
                    Play Store
                  </Button>
                </div>
              </div>
              <div className="relative bg-gradient-to-br from-rose-100 to-purple-100 dark:from-rose-900/30 dark:to-purple-900/30 flex items-center justify-center p-8">
                <img
                  src="https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=400"
                  alt="Mobile App"
                  className="rounded-2xl shadow-2xl max-w-[200px] rotate-12"
                />
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* Product Detail Dialog */}
      <ProductQuickView
        product={selectedProduct}
        isOpen={!!selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </div>
  );
};

// Product Card Component
const ProductCard = ({
  product,
  showAIReason,
  onQuickView,
  onAddToCart,
  onToggleWishlist,
  isInWishlist,
}: {
  product: any;
  showAIReason?: boolean;
  onQuickView: (p: Product) => void;
  onAddToCart: (p: any, qty?: number) => void;
  onToggleWishlist: (p: any) => void;
  isInWishlist: (id: string) => boolean;
}) => {
  return (
    <Card className="overflow-hidden group border-0 shadow-sm hover:shadow-xl transition-all duration-300">
      <div className="relative aspect-[3/4] overflow-hidden">
        <img
          src={product.images?.[0]?.url}
          alt={product.name}
          className="w-full h-full object-cover transition-transform group-hover:scale-110 duration-700 cursor-pointer"
          onClick={() => onQuickView(product)}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {product.isTrending && (
            <Badge className="bg-rose-500 text-xs">
              <TrendingUp className="w-3 h-3 mr-1" />
              Trending
            </Badge>
          )}
          {product.compareAtPrice && (
            <Badge className="bg-green-500 text-xs">
              {Math.round((1 - product.basePrice / product.compareAtPrice) * 100)}% OFF
            </Badge>
          )}
        </div>

        {/* Wishlist Heart - Always visible */}
        <button
          className={`absolute top-2 right-2 z-10 w-9 h-9 rounded-full flex items-center justify-center shadow-lg transition-all duration-300 ${isInWishlist(product.id) ? 'bg-rose-500 text-white scale-110' : 'bg-white/90 text-gray-700 hover:bg-rose-50 hover:scale-110'
            }`}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onToggleWishlist(product);
          }}
        >
          <Heart className={`w-4 h-4 transition-all ${isInWishlist(product.id) ? 'fill-white' : ''}`} />
        </button>

        {/* Quick View - Show on hover */}
        <div className="absolute top-12 right-2 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-4 group-hover:translate-x-0 z-10">
          <button
            className="w-9 h-9 bg-white rounded-full flex items-center justify-center shadow-lg hover:bg-gray-50 transition-colors"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onQuickView(product);
            }}
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>

        {/* Add to Cart */}
        <div className="absolute bottom-0 left-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-4 group-hover:translate-y-0">
          <Button
            className="w-full"
            size="sm"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onAddToCart(product, 1);
            }}
          >
            <ShoppingBag className="w-4 h-4 mr-2" />
            Add to Cart
          </Button>
        </div>
      </div>

      <CardContent className="p-3 cursor-pointer" onClick={() => onQuickView(product)}>
        {showAIReason && (
          <p className="text-xs text-violet-600 mb-1">Based on your recent views</p>
        )}
        <p className="text-xs text-muted-foreground">{product.shop?.name}</p>
        <h3 className="font-medium text-sm line-clamp-2 hover:text-primary transition-colors">
          {product.name}
        </h3>
        <div className="flex items-center gap-1 mt-1">
          <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
          <span className="text-xs">{product.ratings?.average || product.rating?.average}</span>
          <span className="text-xs text-muted-foreground">({product.ratings?.count || product.rating?.count})</span>
        </div>
        <div className="flex items-center gap-2 mt-2">
          <span className="font-bold">₹{(product.basePrice || 0).toLocaleString()}</span>
          {product.compareAtPrice && (
            <span className="text-sm text-muted-foreground line-through">
              ₹{(product.compareAtPrice || 0).toLocaleString()}
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default HomePage;
