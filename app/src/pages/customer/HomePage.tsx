import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ProductQuickView from '@/components/common/ProductQuickView';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import {
  ChevronLeft,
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
  Eye,
  Shield,
  Truck,
  RotateCcw,
  Tag,
  BadgeCheck,
  Users,
  ChevronDown,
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
    gradient: 'from-rose-600 via-pink-500 to-purple-600',
    accent: 'rose',
  },
  {
    id: 2,
    title: 'Authentic Banarasi Weaves',
    subtitle: 'Direct from Varanasi',
    description: 'Handcrafted by master weavers with generations of expertise',
    image: '/images/hero/hero1.jpg',
    cta: 'Explore Collection',
    link: '/category/banarasi-sarees',
    gradient: 'from-amber-500 via-orange-500 to-red-600',
    accent: 'amber',
  },
  {
    id: 3,
    title: 'Live Shopping Experience',
    subtitle: 'Watch, Chat & Shop',
    description: 'Join live streams from your favorite sellers and get exclusive deals',
    image: '/images/hero/hero3.jpg',
    cta: 'Join Live',
    link: '/live-shopping',
    gradient: 'from-violet-600 via-purple-500 to-indigo-600',
    accent: 'violet',
  }
];

// Features Data
const features = [
  { icon: BadgeCheck, title: '500+ Verified Shops', description: 'Trusted sellers across India', color: 'from-blue-500 to-cyan-400', bg: 'bg-blue-50 dark:bg-blue-950/30' },
  { icon: Gem, title: 'Authentic Products', description: '100% genuine guarantee', color: 'from-rose-500 to-pink-400', bg: 'bg-rose-50 dark:bg-rose-950/30' },
  { icon: Truck, title: 'Fast Delivery', description: 'Pan India shipping', color: 'from-green-500 to-emerald-400', bg: 'bg-green-50 dark:bg-green-950/30' },
  { icon: RotateCcw, title: 'Easy Returns', description: '7-day return policy', color: 'from-orange-500 to-amber-400', bg: 'bg-orange-50 dark:bg-orange-950/30' },
];

// Stats
const stats = [
  { value: '2M+', label: 'Happy Customers', icon: Users },
  { value: '500+', label: 'Verified Sellers', icon: BadgeCheck },
  { value: '50K+', label: 'Products Listed', icon: Tag },
  { value: '4.8★', label: 'Average Rating', icon: Star },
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
  const heroRef = useRef<HTMLElement>(null);

  const { addItem } = useCartStore();
  const { addItem: addToWishlist, isInWishlist, removeItem: removeFromWishlist } = useWishlistStore();
  const { isAuthenticated } = useAuthStore();
  const navigate = useNavigate();

  const { scrollY } = useScroll();
  const heroOpacity = useTransform(scrollY, [0, 400], [1, 0]);
  const heroY = useTransform(scrollY, [0, 400], [0, 80]);

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const results = await Promise.allSettled([
          getTrendingProducts().catch(() => ({ products: [] })),
          getFeaturedProducts().catch(() => ({ products: [] })),
          getNewArrivals().catch(() => ({ products: [] })),
          getCategories().catch(() => ({ categories: [] })),
          getTopRatedShops().catch(() => ({ shops: [] })),
          getLiveStreams({ status: 'live' }).catch(() => ({ liveStreams: [] })),
          getOffers().catch(() => ({ offers: [] }))
        ]);

        const [trendingRes, featuredRes, newRes, categoriesRes, shopsRes, liveRes, offersRes] = results;

        let trending: Product[] = [];
        if (trendingRes.status === 'fulfilled') { const d = trendingRes.value; trending = d.data?.products || d.products || []; }
        if (trending.length === 0) trending = mockProducts.filter(p => p.isTrending);
        if (trending.length === 0) trending = mockProducts;
        setTrendingProducts(trending);

        let featured: Product[] = [];
        if (featuredRes.status === 'fulfilled') { const d = featuredRes.value; featured = d.data?.products || d.products || []; }
        if (featured.length === 0) featured = mockProducts.filter(p => p.isFeatured);
        if (featured.length === 0) featured = mockProducts;
        setFeaturedProducts(featured);

        let arrivals: Product[] = [];
        if (newRes.status === 'fulfilled') { const d = newRes.value; arrivals = d.data?.products || d.products || []; }
        if (arrivals.length === 0) arrivals = [...mockProducts].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setNewArrivals(arrivals);

        let cats: Category[] = [];
        if (categoriesRes.status === 'fulfilled') { const d = categoriesRes.value; cats = d.data?.categories || d.categories || []; }
        if (cats.length === 0) cats = mockCategories;
        setCategories(cats);

        let shops: any[] = [];
        if (shopsRes.status === 'fulfilled') { const d = shopsRes.value; shops = d.data?.shops || d.shops || []; }
        if (shops.length === 0) shops = mockShops;
        setTopShops(shops);

        let lives: any[] = [];
        if (liveRes.status === 'fulfilled') { const d = liveRes.value; lives = d.data?.liveStreams || d.liveStreams || []; }
        if (lives.length === 0) lives = mockLiveStreams.filter(s => s.status === 'live');
        setLiveStreams(lives);

        let offrs: any[] = [];
        if (offersRes.status === 'fulfilled') { const d = offersRes.value; offrs = d.data?.offers || d.offers || []; }
        if (offrs.length === 0) offrs = mockOffers;
        setOffers(offrs);
      } catch {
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
    if (!isAuthenticated) { toast.error('Please login to add items to cart'); navigate('/auth/login'); return; }
    addItem(product, qty, variantId);
  };

  const handleAddToWishlist = (product: any) => {
    if (!isAuthenticated) { toast.error('Please login to add items to wishlist'); navigate('/auth/login'); return; }
    if (isInWishlist(product.id)) { removeFromWishlist(product.id); } else { addToWishlist(product); }
  };

  const openProductDialog = (product: Product) => {
    setSelectedProduct(product);
  };

  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % heroSlides.length);

  return (
    <div className="min-h-screen overflow-x-hidden">

      {/* ── HERO SECTION ── */}
      <section ref={heroRef} className="relative h-[90vh] min-h-[600px] max-h-[900px] overflow-hidden">
        {/* Background slides */}
        {heroSlides.map((slide, index) => (
          <motion.div
            key={slide.id}
            initial={false}
            animate={{ opacity: index === currentSlide ? 1 : 0, scale: index === currentSlide ? 1 : 1.08 }}
            transition={{ duration: 1, ease: 'easeInOut' }}
            className="absolute inset-0"
          >
            <div className="absolute inset-0 bg-cover bg-center bg-no-repeat" style={{ backgroundImage: `url(${slide.image})` }} />
            {/* Lighter gradient — keeps image visible */}
            <div className={`absolute inset-0 bg-gradient-to-r ${slide.gradient} opacity-50`} />
            {/* Dark left vignette for text legibility */}
            <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/20 to-transparent" />
            {/* Bottom smoke */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />
          </motion.div>
        ))}

        {/* Parallax scroll effect */}
        <motion.div style={{ opacity: heroOpacity, y: heroY }} className="absolute inset-0 flex items-center z-10">
          <div className="container mx-auto px-6 md:px-12">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentSlide}
                initial={{ opacity: 0, y: 40, filter: 'blur(8px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -30, filter: 'blur(4px)' }}
                transition={{ duration: 0.7, ease: 'easeOut' }}
                className="max-w-2xl text-white"
              >
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 }}
                  className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-md border border-white/25 rounded-full px-4 py-2 mb-6 text-sm font-medium"
                >
                  <Sparkles className="w-4 h-4 text-yellow-300" />
                  {heroSlides[currentSlide].subtitle}
                </motion.div>

                <motion.h1
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="text-5xl md:text-7xl font-extrabold leading-tight mb-5 drop-shadow-lg"
                >
                  {heroSlides[currentSlide].title}
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.35 }}
                  className="text-lg md:text-xl text-white/85 mb-10 max-w-lg leading-relaxed"
                >
                  {heroSlides[currentSlide].description}
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.45 }}
                  className="flex flex-wrap gap-4"
                >
                  <Link to={heroSlides[currentSlide].link}>
                    <Button size="lg" className="bg-white text-gray-900 hover:bg-white/90 font-bold px-8 py-6 text-base rounded-full shadow-2xl hover:shadow-white/20 transition-all duration-300 hover:scale-105">
                      {heroSlides[currentSlide].cta}
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </Button>
                  </Link>
                  <Link to="/shops">
                    <Button size="lg" variant="outline" className="border-white/50 bg-white/10 backdrop-blur-sm text-white hover:bg-white/20 font-semibold px-8 py-6 text-base rounded-full transition-all duration-300">
                      Browse Shops
                    </Button>
                  </Link>
                </motion.div>
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Slide Controls */}
        <div className="absolute inset-y-0 left-4 flex items-center z-20">
          <button
            onClick={prevSlide}
            className="w-11 h-11 rounded-full bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center text-white hover:bg-white/25 transition-all hover:scale-110"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        </div>
        <div className="absolute inset-y-0 right-4 flex items-center z-20">
          <button
            onClick={nextSlide}
            className="w-11 h-11 rounded-full bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center text-white hover:bg-white/25 transition-all hover:scale-110"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Slide Dots */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-2 z-20">
          {heroSlides.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`transition-all duration-500 rounded-full ${index === currentSlide ? 'w-10 h-3 bg-white' : 'w-3 h-3 bg-white/40 hover:bg-white/60'}`}
            />
          ))}
        </div>

        {/* Scroll Hint */}
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="absolute bottom-8 right-8 z-20 hidden md:flex flex-col items-center gap-1 text-white/60 text-xs"
        >
          <ChevronDown className="w-5 h-5" />
          Scroll
        </motion.div>

        {/* Slide Counter */}
        <div className="absolute top-8 right-8 z-20 bg-white/15 backdrop-blur-md border border-white/25 rounded-full px-4 py-1.5 text-white text-sm font-medium">
          {currentSlide + 1} / {heroSlides.length}
        </div>
      </section>

      {/* ── FEATURES STRIP ── */}
      <section className="py-6 bg-gradient-to-r from-rose-600 via-pink-600 to-purple-600 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, white 1px, transparent 1px), radial-gradient(circle at 80% 50%, white 1px, transparent 1px)', backgroundSize: '30px 30px' }} />
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
                className="flex items-center gap-3"
              >
                <div className="w-11 h-11 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center flex-shrink-0">
                  <feature.icon className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="font-bold text-sm">{feature.title}</p>
                  <p className="text-xs text-white/75">{feature.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── STATS SECTION ── */}
      <section className="py-16 bg-gradient-to-br from-slate-900 to-gray-900 text-white overflow-hidden relative">
        <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'linear-gradient(45deg, #f43f5e 25%, transparent 25%), linear-gradient(-45deg, #f43f5e 25%, transparent 25%)', backgroundSize: '60px 60px' }} />
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.1, type: 'spring', stiffness: 200 }}
                viewport={{ once: true }}
                className="text-center group"
              >
                <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-rose-500 to-purple-600 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                  <stat.icon className="w-7 h-7 text-white" />
                </div>
                <div className="text-3xl md:text-4xl font-black text-white mb-1">{stat.value}</div>
                <div className="text-sm text-gray-400">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CATEGORIES SECTION ── */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="inline-flex items-center gap-2 bg-rose-100 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 rounded-full px-4 py-1.5 text-sm font-semibold mb-4"
            >
              <Crown className="w-4 h-4" /> Shop by Category
            </motion.div>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              viewport={{ once: true }}
              className="text-3xl md:text-4xl font-extrabold mb-3"
            >
              Explore Our Collections
            </motion.h2>
            <motion.p
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              viewport={{ once: true }}
              className="text-muted-foreground text-lg max-w-xl mx-auto"
            >
              From traditional weaves to contemporary designs — find your perfect saree
            </motion.p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((category, index) => (
              <Link key={category.id} to={`/category/${category.slug}`}>
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -6 }}
                  transition={{ delay: index * 0.07, duration: 0.4 }}
                  viewport={{ once: true }}
                  className="group cursor-pointer"
                >
                  <div className="relative aspect-[3/4] rounded-2xl overflow-hidden mb-3 shadow-md group-hover:shadow-xl transition-shadow duration-300">
                    <img
                      src={category.image}
                      alt={category.name}
                      className="w-full h-full object-cover transition-transform group-hover:scale-110 duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    <div className="absolute inset-0 bg-gradient-to-br from-rose-500/0 to-purple-600/0 group-hover:from-rose-500/20 group-hover:to-purple-600/30 transition-all duration-500" />
                    <div className="absolute bottom-0 left-0 right-0 p-3">
                      <h3 className="text-white font-bold text-sm leading-tight">{category.name}</h3>
                      <p className="text-white/65 text-xs mt-0.5">{category.productCount} products</p>
                    </div>
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="w-7 h-7 rounded-full bg-white/90 flex items-center justify-center shadow">
                        <ArrowRight className="w-3.5 h-3.5 text-gray-800" />
                      </div>
                    </div>
                  </div>
                </motion.div>
              </Link>
            ))}
          </div>

          <div className="text-center mt-10">
            <Link to="/shops">
              <Button variant="outline" size="lg" className="rounded-full px-8 border-2 hover:border-rose-500 hover:text-rose-500 transition-colors">
                View All Categories <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ── LIVE SHOPPING SECTION ── */}
      {liveStreams.length > 0 && (
        <section className="py-20 bg-gradient-to-br from-red-950/30 via-black/5 to-purple-950/20">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-12">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse" />
                  <span className="text-red-500 font-bold text-sm uppercase tracking-wider">Live Now</span>
                </div>
                <h2 className="text-3xl md:text-4xl font-extrabold">Live Shopping</h2>
                <p className="text-muted-foreground mt-1">Watch live streams and shop in real-time</p>
              </div>
              <Link to="/live-shopping">
                <Button variant="outline" className="rounded-full border-red-200 hover:border-red-500 hover:text-red-500 transition-colors gap-2">
                  <Video className="w-4 h-4" /> View All
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {liveStreams.slice(0, 2).map((stream, i) => (
                <Link key={stream.id} to="/live-shopping">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.15 }}
                    viewport={{ once: true }}
                    whileHover={{ y: -4 }}
                    className="group rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-400 cursor-pointer"
                  >
                    <div className="relative aspect-video">
                      <img src={stream.thumbnail} alt={stream.title} className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-700" />
                      <div className="absolute inset-0 bg-black/40 group-hover:bg-black/30 transition-colors" />

                      {/* Play Button */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-18 h-18 w-16 h-16 rounded-full bg-white/20 backdrop-blur-md border-2 border-white/40 flex items-center justify-center group-hover:scale-110 transition-transform shadow-2xl">
                          <Play className="w-8 h-8 text-white fill-white ml-1" />
                        </div>
                      </div>

                      {/* Live Badge */}
                      {stream.status === 'live' && (
                        <div className="absolute top-4 left-4 flex items-center gap-1.5 bg-red-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg animate-pulse">
                          <span className="w-2 h-2 bg-white rounded-full" /> LIVE
                        </div>
                      )}

                      {/* Viewer Count */}
                      {stream.viewers > 0 && (
                        <div className="absolute top-4 right-4 flex items-center gap-1.5 bg-black/50 backdrop-blur-sm text-white text-xs px-3 py-1.5 rounded-full">
                          <Users className="w-3 h-3" /> {stream.viewers.toLocaleString()}
                        </div>
                      )}

                      {/* Info Overlay */}
                      <div className="absolute bottom-0 left-0 right-0 p-5 bg-gradient-to-t from-black/90 via-black/40 to-transparent">
                        <div className="flex items-center gap-2.5 mb-2">
                          <Avatar className="w-9 h-9 border-2 border-white/50">
                            <AvatarImage src={stream.shop?.logo} />
                            <AvatarFallback className="bg-rose-500 text-white text-xs">{stream.shop?.name?.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="text-white/90 text-sm font-semibold">{stream.shop?.name}</p>
                          </div>
                        </div>
                        <h3 className="text-white font-bold text-lg leading-tight">{stream.title}</h3>
                      </div>
                    </div>
                  </motion.div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── PRODUCTS SECTION ── */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <Tabs defaultValue="trending" className="w-full">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
              <div>
                <div className="inline-flex items-center gap-2 bg-violet-100 dark:bg-violet-950/30 text-violet-600 dark:text-violet-400 rounded-full px-4 py-1.5 text-sm font-semibold mb-3">
                  <Sparkles className="w-4 h-4" /> Discover
                </div>
                <h2 className="text-3xl md:text-4xl font-extrabold">Our Collections</h2>
              </div>
              <div className="flex-shrink-0">
                <TabsList className="rounded-full p-1 h-auto bg-muted/60 backdrop-blur-sm">
                  <TabsTrigger value="trending" className="rounded-full px-4 py-2 text-sm data-[state=active]:bg-gradient-to-r data-[state=active]:from-rose-500 data-[state=active]:to-purple-600 data-[state=active]:text-white gap-1.5">
                    <TrendingUp className="w-4 h-4" /> Trending
                  </TabsTrigger>
                  <TabsTrigger value="featured" className="rounded-full px-4 py-2 text-sm data-[state=active]:bg-gradient-to-r data-[state=active]:from-rose-500 data-[state=active]:to-purple-600 data-[state=active]:text-white gap-1.5">
                    <Crown className="w-4 h-4" /> Featured
                  </TabsTrigger>
                  <TabsTrigger value="new" className="rounded-full px-4 py-2 text-sm data-[state=active]:bg-gradient-to-r data-[state=active]:from-rose-500 data-[state=active]:to-purple-600 data-[state=active]:text-white gap-1.5">
                    <Zap className="w-4 h-4" /> New Arrivals
                  </TabsTrigger>
                </TabsList>
              </div>
            </div>

            {(['trending', 'featured', 'new'] as const).map((tab) => (
              <TabsContent key={tab} value={tab} className="mt-0">
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                  {(tab === 'trending' ? trendingProducts : tab === 'featured' ? featuredProducts : newArrivals).map((product, i) => (
                    <motion.div
                      key={product.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.06 }}
                    >
                      <ProductCard
                        product={product}
                        onQuickView={openProductDialog}
                        onAddToCart={handleAddToCart}
                        onToggleWishlist={handleAddToWishlist}
                        isInWishlist={isInWishlist}
                      />
                    </motion.div>
                  ))}
                </div>
                <div className="text-center mt-10">
                  <Link to={`/search?sort=${tab}`}>
                    <Button variant="outline" size="lg" className="rounded-full px-8 border-2">
                      View All <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </div>
      </section>

      {/* ── PROMO BANNER ── */}
      <section className="py-6 px-4">
        <div className="container mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-rose-500 via-pink-500 to-purple-600 p-10 md:p-16 text-white text-center"
          >
            <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 10% 20%, white 2px, transparent 2px), radial-gradient(circle at 90% 80%, white 2px, transparent 2px), radial-gradient(circle at 50% 50%, white 1px, transparent 1px)', backgroundSize: '50px 50px' }} />
            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-full px-4 py-1.5 text-sm font-semibold mb-5">
                <Flame className="w-4 h-4 text-yellow-300" /> Limited Time Offer
              </div>
              <h2 className="text-4xl md:text-5xl font-black mb-4">Get 30% Off Your First Order!</h2>
              <p className="text-white/85 text-lg mb-8 max-w-lg mx-auto">Sign up today and enjoy exclusive discounts on thousands of sarees from verified sellers.</p>
              <div className="flex flex-wrap justify-center gap-4">
                <Link to="/auth/register">
                  <Button size="lg" className="bg-white text-rose-600 hover:bg-white/90 font-bold rounded-full px-8 shadow-xl hover:scale-105 transition-transform">
                    Claim Offer <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                </Link>
                <Link to="/offers">
                  <Button size="lg" variant="outline" className="border-white/50 bg-white/10 text-white hover:bg-white/20 rounded-full px-8">
                    View All Offers
                  </Button>
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── TOP SHOPS ── */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-12">
            <div>
              <div className="inline-flex items-center gap-2 bg-amber-100 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 rounded-full px-4 py-1.5 text-sm font-semibold mb-3">
                <Star className="w-4 h-4 fill-current" /> Top Rated
              </div>
              <h2 className="text-3xl md:text-4xl font-extrabold">Featured Sellers</h2>
              <p className="text-muted-foreground mt-1">Shop from India's most trusted saree sellers</p>
            </div>
            <Link to="/shops">
              <Button variant="outline" className="rounded-full border-2 hover:border-amber-500 hover:text-amber-600 transition-colors">
                Explore All Shops <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {topShops.slice(0, 3).map((shop, i) => (
              <motion.div
                key={shop.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ y: -4 }}
                className="group"
              >
                <Card className="overflow-hidden border-0 shadow-md hover:shadow-xl transition-all duration-300">
                  {/* Banner */}
                  <div className="relative h-36 overflow-hidden">
                    <img src={shop.banner} alt={shop.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                    {/* Rank Badge */}
                    <div className="absolute top-3 right-3 bg-gradient-to-r from-amber-400 to-orange-500 text-white text-xs font-bold w-9 h-9 rounded-full flex items-center justify-center shadow-lg">
                      #{i + 1}
                    </div>
                    {/* Avatar */}
                    <div className="absolute -bottom-7 left-4">
                      <Avatar className="w-14 h-14 border-4 border-background shadow-lg group-hover:scale-110 transition-transform">
                        <AvatarImage src={shop.logo} />
                        <AvatarFallback className="bg-gradient-to-br from-rose-400 to-purple-500 text-white font-bold">
                          {shop.name?.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                    </div>
                  </div>

                  <CardContent className="pt-10 pb-5">
                    <div className="flex items-start justify-between mb-1">
                      <div>
                        <h3 className="font-bold text-base">{shop.name}</h3>
                        <p className="text-sm text-muted-foreground">{shop.city}, {shop.state}</p>
                      </div>
                      <div className="flex items-center gap-1 bg-amber-50 dark:bg-amber-950/30 text-amber-600 px-2.5 py-1 rounded-full text-sm font-bold">
                        <Star className="w-3.5 h-3.5 fill-current" />
                        {typeof shop.rating === 'object' ? shop.rating.average : shop.rating}
                      </div>
                    </div>

                    <div className="flex items-center gap-4 my-3 text-xs text-muted-foreground border-t border-b py-2">
                      <span className="flex items-center gap-1"><Tag className="w-3 h-3" />{shop.totalProducts} products</span>
                      <span className="flex items-center gap-1"><Users className="w-3 h-3" />{shop.followers?.toLocaleString()} followers</span>
                    </div>

                    <div className="flex gap-2 mt-3">
                      <Link to={`/shop/${shop.slug}`} className="flex-1">
                        <Button variant="outline" size="sm" className="w-full rounded-full hover:border-rose-400 hover:text-rose-500 transition-colors">View Shop</Button>
                      </Link>
                      <Button size="sm" className="rounded-full bg-gradient-to-r from-rose-500 to-purple-600 border-0 hover:opacity-90 text-white">Follow</Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── OFFERS SECTION ── */}
      {offers.length > 0 && (
        <section className="py-20 bg-gradient-to-br from-orange-50/80 via-amber-50/50 to-rose-50/80 dark:from-orange-950/20 dark:via-amber-950/10 dark:to-rose-950/20">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-12">
              <div>
                <div className="inline-flex items-center gap-2 bg-orange-100 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 rounded-full px-4 py-1.5 text-sm font-semibold mb-3">
                  <Flame className="w-4 h-4" /> Hot Deals
                </div>
                <h2 className="text-3xl md:text-4xl font-extrabold">Exclusive Offers</h2>
                <p className="text-muted-foreground mt-1">Limited time offers you don't want to miss</p>
              </div>
              <Link to="/offers">
                <Button variant="outline" className="rounded-full border-2 hover:border-orange-500 hover:text-orange-600 transition-colors">
                  All Offers <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {offers.slice(0, 3).map((offer, i) => (
                <motion.div
                  key={offer.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  viewport={{ once: true }}
                  whileHover={{ y: -4 }}
                >
                  <Card className="overflow-hidden border-0 shadow-md hover:shadow-xl transition-all duration-300 group">
                    {/* Colorful top bar */}
                    <div className="h-1.5 bg-gradient-to-r from-orange-400 to-rose-500" />
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="inline-flex items-center gap-1.5 bg-gradient-to-r from-orange-500 to-rose-500 text-white text-xs font-bold px-3 py-1 rounded-full mb-3 shadow">
                            <Flame className="w-3 h-3" />
                            {offer.type === 'percentage' ? `${offer.value}% OFF` : `₹${offer.value} OFF`}
                          </div>
                          <h3 className="font-extrabold text-lg leading-tight">{offer.name}</h3>
                          <p className="text-sm text-muted-foreground mt-1">{offer.description}</p>
                        </div>
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-100 to-rose-100 dark:from-orange-900/30 dark:to-rose-900/30 flex items-center justify-center flex-shrink-0 ml-3 group-hover:scale-110 transition-transform">
                          <Sparkles className="w-7 h-7 text-orange-500" />
                        </div>
                      </div>

                      <div className="flex items-center justify-between bg-muted/50 rounded-xl px-3 py-2.5 mb-4">
                        <div className="text-sm">
                          <span className="text-muted-foreground text-xs">Coupon Code</span>
                          <code className="block font-mono font-bold text-base tracking-wider">{offer.code}</code>
                        </div>
                        <Button
                          size="sm"
                          className="rounded-lg bg-gradient-to-r from-orange-500 to-rose-500 border-0 hover:opacity-90 text-white font-semibold"
                          onClick={() => { navigator.clipboard.writeText(offer.code); toast.success(`Code "${offer.code}" copied!`); }}
                        >
                          Copy
                        </Button>
                      </div>

                      <div>
                        <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
                          <span>{offer.usageCount} used</span>
                          <span>{offer.usageLimit || '∞'} total</span>
                        </div>
                        <Progress value={(offer.usageCount / (offer.usageLimit || 1)) * 100} className="h-1.5" />
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── AI RECOMMENDATIONS ── */}
      <section className="py-20 bg-gradient-to-br from-violet-50/80 to-indigo-50/80 dark:from-violet-950/20 dark:to-indigo-950/20">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-10">
            <div>
              <div className="inline-flex items-center gap-2 bg-violet-100 dark:bg-violet-950/40 text-violet-600 dark:text-violet-400 rounded-full px-4 py-1.5 text-sm font-semibold mb-3">
                <Sparkles className="w-4 h-4" /> AI Powered
              </div>
              <h2 className="text-3xl md:text-4xl font-extrabold">Recommended For You</h2>
              <p className="text-muted-foreground mt-1">Personalized picks based on your preferences</p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {newArrivals.slice(0, 5).map((product, i) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
              >
                <ProductCard
                  product={product}
                  showAIReason
                  onQuickView={openProductDialog}
                  onAddToCart={handleAddToCart}
                  onToggleWishlist={handleAddToWishlist}
                  isInWishlist={isInWishlist}
                />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── APP DOWNLOAD ── */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-gray-900 via-slate-800 to-gray-900 shadow-2xl"
          >
            <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(ellipse at 30% 50%, #f43f5e 0%, transparent 60%), radial-gradient(ellipse at 70% 50%, #8b5cf6 0%, transparent 60%)' }} />
            <div className="relative z-10 grid md:grid-cols-2 gap-0">
              <div className="p-10 md:p-16 flex flex-col justify-center">
                <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-1.5 text-sm font-semibold text-white/80 mb-6 w-fit">
                  <ShoppingBag className="w-4 h-4 text-rose-400" /> Mobile App
                </div>
                <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-4 leading-tight">
                  Shop on the Go
                </h2>
                <p className="text-gray-400 text-lg mb-8 max-w-md leading-relaxed">
                  Download our mobile app for a seamless shopping experience. Get exclusive app-only deals and notifications.
                </p>
                <div className="flex flex-wrap gap-4">
                  {[
                    { label: 'App Store', path: 'M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.74s1.57-.93 3.11-.79c.53.02 2.01.21 2.96 1.58-.08.05-1.77 1.03-1.75 3.07.02 2.45 2.15 3.27 2.2 3.29-.02.1-.34 1.15-1.11 2.28-.67.99-1.37 1.98-2.49 2.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z' },
                    { label: 'Play Store', path: 'M3.609 1.814L13.792 12 3.61 22.186a.996.996 0 01-.61-.92V2.734a1 1 0 01.609-.92zm10.89 10.893l2.302 2.302-10.937 6.333 8.635-8.635zm3.199-3.198l2.807 1.626a1 1 0 010 1.73l-2.808 1.626L15.206 12l2.492-2.491zM5.864 2.658L16.8 8.99l-2.302 2.302-8.634-8.634z' }
                  ].map((store) => (
                    <Button key={store.label} size="lg" className="bg-white/10 hover:bg-white/20 text-white border border-white/20 rounded-2xl px-6 backdrop-blur-sm hover:scale-105 transition-all">
                      <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" fill="currentColor"><path d={store.path} /></svg>
                      {store.label}
                    </Button>
                  ))}
                </div>
              </div>
              <div className="relative flex items-center justify-center p-10 min-h-[280px]">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-br from-rose-500/30 to-violet-600/30 rounded-3xl blur-3xl scale-150" />
                  <img
                    src="https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=400"
                    alt="Mobile App"
                    className="relative z-10 rounded-[2.5rem] shadow-[0_30px_60px_rgba(0,0,0,0.5)] max-w-[180px] md:max-w-[220px] rotate-6 hover:rotate-3 transition-transform duration-700 border-4 border-white/10"
                  />
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── PRODUCT QUICK VIEW ── */}
      <ProductQuickView
        product={selectedProduct}
        isOpen={!!selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </div>
  );
};

// ─── Product Card Component ───────────────────────────────────────────────────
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
  const discountPct = product.compareAtPrice ? Math.round((1 - product.basePrice / product.compareAtPrice) * 100) : 0;

  return (
    <div className="group relative bg-white dark:bg-gray-900 rounded-2xl overflow-hidden shadow-sm hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-300 border border-gray-100 dark:border-gray-800">
      {/* Image */}
      <div className="relative aspect-[3/4] overflow-hidden bg-gray-50 dark:bg-gray-800">
        <img
          src={product.images?.[0]?.url}
          alt={product.name}
          className="w-full h-full object-cover transition-transform group-hover:scale-110 duration-700 cursor-pointer"
          onClick={() => onQuickView(product)}
        />
        {/* Hover overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

        {/* Badges - top left */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5">
          {product.isTrending && (
            <div className="flex items-center gap-1 bg-rose-500/90 backdrop-blur-sm text-white text-[10px] font-bold px-2.5 py-1 rounded-full shadow">
              <TrendingUp className="w-3 h-3" /> Trending
            </div>
          )}
          {discountPct > 0 && (
            <div className="bg-emerald-500/90 backdrop-blur-sm text-white text-[10px] font-bold px-2.5 py-1 rounded-full shadow">
              {discountPct}% OFF
            </div>
          )}
        </div>

        {/* Wishlist - top right */}
        <button
          className={`absolute top-2.5 right-2.5 z-10 w-9 h-9 rounded-full flex items-center justify-center shadow-lg transition-all duration-300 ${isInWishlist(product.id)
              ? 'bg-rose-500 text-white shadow-rose-300/50'
              : 'bg-white/90 backdrop-blur-sm text-gray-600 hover:bg-rose-500 hover:text-white'
            }`}
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); onToggleWishlist(product); }}
        >
          <Heart className={`w-4 h-4 transition-all ${isInWishlist(product.id) ? 'fill-white' : ''}`} />
        </button>

        {/* Quick View - appears on hover */}
        <div className="absolute top-[52px] right-2.5 z-10 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-2 group-hover:translate-x-0">
          <button
            className="w-9 h-9 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg hover:bg-white transition-colors"
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); onQuickView(product); }}
          >
            <Eye className="w-4 h-4 text-gray-800" />
          </button>
        </div>

        {/* Add to Cart - slides up from bottom */}
        <div className="absolute bottom-0 left-0 right-0 p-3 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-full group-hover:translate-y-0">
          <button
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-purple-600 text-white text-sm font-bold shadow-2xl hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); onAddToCart(product, 1); }}
          >
            <ShoppingBag className="w-4 h-4" /> Add to Cart
          </button>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-3 cursor-pointer" onClick={() => onQuickView(product)}>
        {showAIReason && (
          <p className="text-[11px] text-violet-600 font-semibold mb-1.5 flex items-center gap-1">
            <Sparkles className="w-3 h-3" /> Based on your recent views
          </p>
        )}
        <p className="text-[11px] text-muted-foreground font-medium truncate">{product.shop?.name}</p>
        <h3 className="font-semibold text-sm mt-0.5 line-clamp-2 leading-snug group-hover:text-rose-500 transition-colors">
          {product.name}
        </h3>

        {/* Rating */}
        <div className="flex items-center gap-1 mt-1.5">
          {[1, 2, 3, 4, 5].map(s => (
            <Star key={s} className={`w-3 h-3 ${s <= Math.round(product.ratings?.average || product.rating?.average || 4.5)
                ? 'fill-amber-400 text-amber-400'
                : 'text-gray-200 fill-gray-200'
              }`} />
          ))}
          <span className="text-[11px] text-muted-foreground ml-0.5">({product.ratings?.count || product.rating?.count || 0})</span>
        </div>

        {/* Price */}
        <div className="flex items-baseline gap-2 mt-2">
          <span className="font-extrabold text-base text-gray-900 dark:text-white">₹{(product.basePrice || 0).toLocaleString()}</span>
          {product.compareAtPrice && (
            <span className="text-xs text-gray-400 line-through">₹{(product.compareAtPrice || 0).toLocaleString()}</span>
          )}
          {discountPct > 0 && (
            <span className="text-[11px] text-emerald-600 font-bold">{discountPct}% off</span>
          )}
        </div>
      </div>
    </div>
  );
};

export default HomePage;
