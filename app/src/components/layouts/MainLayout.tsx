import { Outlet } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Search,
  ShoppingBag,
  Heart,
  User,
  Menu,
  X,
  MapPin,
  Phone,
  Mail,
  Instagram,
  Facebook,
  Twitter,
  Youtube,
  ChevronDown,
  Sparkles,
  Flame,
  Store,
  Video,
  Tag,
  Star
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAuthStore, useCartStore, useWishlistStore, useNotificationStore } from '@/store';
import { mockCategories, mockProducts } from '@/data/mockData';
import { toast } from 'sonner';

import { searchProducts } from '@/lib/services/productService';
import useDebounce from '@/hooks/use-debounce';

const MainLayout = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const debouncedSearchTerm = useDebounce(searchQuery, 300);

  const searchRef = useRef<HTMLDivElement>(null);
  const mobileSearchRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  const { isAuthenticated, user, logout } = useAuthStore();
  const { cart } = useCartStore();
  const { wishlist } = useWishlistStore();
  const { unreadCount } = useNotificationStore();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close suggestions on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchRef.current && !searchRef.current.contains(event.target as Node) &&
        mobileSearchRef.current && !mobileSearchRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Live search suggestions with debounce
  useEffect(() => {
    const fetchSuggestions = async () => {
      if (debouncedSearchTerm.trim().length >= 2) {
        setIsLoading(true);
        setShowSuggestions(true); // Show dropdown (loading state)
        try {
          const response = await searchProducts(debouncedSearchTerm);
          if (response.success && response.data?.products) {
            setSearchResults(response.data.products);
          } else {
            setSearchResults([]);
          }
        } catch (error) {
          console.error('Search error:', error);
          setSearchResults([]);
        } finally {
          setIsLoading(false);
        }
      } else {
        setSearchResults([]);
        setShowSuggestions(false);
      }
    };

    fetchSuggestions();
  }, [debouncedSearchTerm]);


  const cartItemCount = cart?.itemCount || 0;
  const wishlistCount = wishlist?.items?.length || 0;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setShowSuggestions(false);
      setSearchOpen(false);
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  const handleSuggestionClick = (product: any) => {
    setShowSuggestions(false);
    setSearchQuery('');
    setSearchOpen(false);
    navigate(`/product/${product.slug}`);
  };

  const handleWishlistClick = (e: React.MouseEvent) => {
    if (!isAuthenticated) {
      e.preventDefault();
      toast.error('Please login to view your wishlist');
      navigate('/auth/login');
    }
  };

  const handleCartClick = (e: React.MouseEvent) => {
    if (!isAuthenticated) {
      e.preventDefault();
      toast.error('Please login to view your cart');
      navigate('/auth/login');
    }
  };

  const navLinks = [
    { name: 'Home', href: '/', icon: null },
    { name: 'Shops', href: '/shops', icon: Store },
    { name: 'Categories', href: '#', icon: ChevronDown, dropdown: true },
    { name: 'Live Shopping', href: '/live-shopping', icon: Video, badge: 'LIVE' },
    { name: 'Offers', href: '/offers', icon: Tag, badge: 'SALE' },
  ];

  const SearchSuggestions = () => {
    if (!showSuggestions) return null;

    // Only show if we have results OR if we are loading
    if (!isLoading && searchResults.length === 0 && debouncedSearchTerm.length >= 2) {
      return (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white border rounded-xl shadow-xl z-[100] p-4 text-center">
          <p className="text-muted-foreground text-sm">No products found for "{searchQuery}"</p>
        </div>
      );
    }

    if (searchResults.length === 0 && !isLoading) return null;

    return (
      <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-100 rounded-xl shadow-2xl z-[100] max-h-[450px] overflow-y-auto animate-in fade-in zoom-in-95 duration-200">
        <div className="py-2">
          {isLoading ? (
            <div className="flex items-center justify-center p-4 text-muted-foreground">
              <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin mr-2"></div>
              <span className="text-xs">Searching...</span>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between px-4 py-2 bg-gray-50/50 border-b border-gray-100 mb-1">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Top Results</p>
                <span className="text-[10px] text-gray-400">{searchResults.length} items</span>
              </div>

              {searchResults.map((product) => (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => handleSuggestionClick(product)}
                  className="w-full flex items-center gap-4 px-4 py-3 hover:bg-gray-50 transition-colors text-left group border-b border-gray-50 last:border-0"
                >
                  <div className="w-10 h-10 md:w-12 md:h-12 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0 border border-gray-200 relative">
                    <img
                      src={product.images?.[0]?.url}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                  </div>

                  <div className="flex-1 min-w-0 flex justify-between items-center">
                    <div className="pr-4">
                      <p className="text-sm font-medium text-gray-800 line-clamp-1 group-hover:text-primary transition-colors">
                        {product.name}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">{product.category?.name || 'Saree'}</p>
                    </div>

                    <div className="text-right flex-shrink-0">
                      <span className="text-sm font-bold text-gray-900 block">
                        ₹{(product.basePrice || 0).toLocaleString()}
                      </span>
                      {product.compareAtPrice && (
                        <span className="text-[10px] text-muted-foreground line-through block opacity-70">
                          ₹{product.compareAtPrice.toLocaleString()}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              ))}

              <div className="p-2 mt-1 border-t border-gray-100 bg-gray-50/30">
                <button
                  type="button"
                  onClick={() => {
                    setShowSuggestions(false);
                    navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
                  }}
                  className="w-full flex items-center justify-center gap-2 text-sm text-primary font-medium py-2.5 hover:bg-primary/5 rounded-lg transition-colors"
                >
                  <span>View all results for "{searchQuery}"</span>
                  <Search className="w-3.5 h-3.5" />
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Top Announcement Bar */}
      <div className="bg-gradient-to-r from-rose-600 via-pink-600 to-purple-600 text-white text-xs py-2 hidden md:block overflow-hidden">
        <div className="container mx-auto px-4 flex justify-between items-center">
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-1.5 font-medium">
              <Phone className="w-3 h-3" />
              +91 1800-123-4567
            </span>
            <span className="flex items-center gap-1.5">
              <Mail className="w-3 h-3" />
              support@sareemarket.com
            </span>
          </div>
          <div className="flex items-center gap-1 font-medium">
            <Sparkles className="w-3 h-3 text-yellow-300" />
            <span className="text-yellow-200">Free shipping on orders above ₹999!</span>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/seller/dashboard" className="hover:text-yellow-200 transition-colors font-medium">Become a Seller</Link>
            <span className="opacity-40">|</span>
            <Link to="/track-order" className="hover:text-yellow-200 transition-colors">Track Order</Link>
            <span className="opacity-40">|</span>
            <span className="flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              Mumbai
            </span>
          </div>
        </div>
      </div>

      {/* Header */}
      <header
        className={`sticky top-0 z-50 transition-all duration-500 ${isScrolled
          ? 'bg-white/95 dark:bg-gray-950/95 backdrop-blur-xl shadow-lg shadow-black/5 border-b border-gray-100 dark:border-gray-800'
          : 'bg-white dark:bg-gray-950 border-b border-gray-100 dark:border-gray-800'
          }`}
      >
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16 md:h-[72px]">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2.5 flex-shrink-0">
              <div className="w-10 h-10 bg-gradient-to-br from-rose-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-rose-500/30">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div className="hidden sm:block">
                <h1 className="text-xl font-extrabold bg-gradient-to-r from-rose-500 to-purple-600 bg-clip-text text-transparent leading-none">
                  SareeMarket
                </h1>
                <p className="text-[10px] text-muted-foreground font-medium tracking-widest">PRO</p>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-0.5">
              {navLinks.map((link) => (
                link.dropdown ? (
                  <DropdownMenu key={link.name}>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="flex items-center gap-1 rounded-xl font-medium text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800">
                        {link.name}
                        <ChevronDown className="w-3.5 h-3.5" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-64 rounded-2xl shadow-2xl border-0 p-2" align="start">
                      {mockCategories.slice(0, 6).map((category) => (
                        <DropdownMenuItem key={category.id} asChild>
                          <Link to={`/category/${category.slug}`} className="flex items-center gap-3 rounded-xl px-3 py-2">
                            <span className="w-9 h-9 rounded-lg bg-gradient-to-br from-rose-100 to-purple-100 dark:from-rose-900/30 dark:to-purple-900/30 flex items-center justify-center text-sm font-bold text-rose-600">
                              {category.name.charAt(0)}
                            </span>
                            <div>
                              <p className="font-semibold text-sm">{category.name}</p>
                              <p className="text-xs text-muted-foreground">{category.productCount} products</p>
                            </div>
                          </Link>
                        </DropdownMenuItem>
                      ))}
                      <DropdownMenuSeparator className="my-1" />
                      <DropdownMenuItem asChild>
                        <Link to="/shops" className="text-rose-500 font-semibold rounded-xl px-3 py-2">View All Categories →</Link>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  <Link key={link.name} to={link.href}>
                    <Button
                      variant="ghost"
                      className={`flex items-center gap-1.5 rounded-xl font-medium relative transition-all ${location.pathname === link.href
                          ? 'bg-gradient-to-r from-rose-50 to-purple-50 dark:from-rose-950/30 dark:to-purple-950/30 text-rose-600 dark:text-rose-400'
                          : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800'
                        }`}
                    >
                      {link.icon && <link.icon className="w-4 h-4" />}
                      {link.name}
                      {link.badge && link.badge === 'LIVE' && (
                        <span className="flex items-center gap-0.5 bg-red-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full ml-0.5 animate-pulse shadow-sm shadow-red-400">
                          <span className="w-1.5 h-1.5 bg-white rounded-full" />
                          LIVE
                        </span>
                      )}
                      {link.badge && link.badge === 'SALE' && (
                        <span className="bg-gradient-to-r from-orange-500 to-rose-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full ml-0.5 shadow-sm">
                          SALE
                        </span>
                      )}
                    </Button>
                  </Link>
                )
              ))}
            </nav>

            {/* Search Bar - Desktop */}
            <div className="hidden md:flex flex-1 max-w-lg mx-6 relative" ref={searchRef}>
              <form className="relative w-full" onSubmit={handleSearchSubmit}>
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground z-10" />
                <Input
                  placeholder="Search sarees, shops, categories..."
                  className="pl-11 pr-12 w-full h-11 rounded-2xl border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 focus:bg-white dark:focus:bg-gray-800 focus:border-rose-300 dark:focus:border-rose-700 focus:ring-2 focus:ring-rose-100 dark:focus:ring-rose-900/30 transition-all text-sm"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => { if (searchResults.length > 0) setShowSuggestions(true); }}
                />
                <button
                  type="submit"
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 bg-gradient-to-r from-rose-500 to-purple-600 rounded-xl flex items-center justify-center hover:opacity-90 transition-opacity"
                >
                  <Search className="w-3.5 h-3.5 text-white" />
                </button>
                <SearchSuggestions />
              </form>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1 md:gap-1.5 flex-shrink-0">
              {/* Search Mobile */}
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden rounded-xl w-10 h-10 text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                onClick={() => setSearchOpen(!searchOpen)}
              >
                <Search className="w-5 h-5" />
              </Button>

              {/* Wishlist */}
              <Link to="/wishlist" onClick={handleWishlistClick}>
                <button className="relative w-10 h-10 rounded-xl flex items-center justify-center text-gray-600 dark:text-gray-300 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-all">
                  <Heart className="w-5 h-5" />
                  {wishlistCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-gradient-to-r from-rose-500 to-purple-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-sm">
                      {wishlistCount}
                    </span>
                  )}
                </button>
              </Link>

              {/* Cart */}
              <Link to="/cart" onClick={handleCartClick}>
                <button className="relative w-10 h-10 rounded-xl flex items-center justify-center text-gray-600 dark:text-gray-300 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-all">
                  <ShoppingBag className="w-5 h-5" />
                  {cartItemCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-gradient-to-r from-rose-500 to-purple-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-sm">
                      {cartItemCount}
                    </span>
                  )}
                </button>
              </Link>

              {/* User */}
              {isAuthenticated ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="relative w-10 h-10 rounded-xl flex items-center justify-center hover:ring-2 hover:ring-rose-300 transition-all">
                      <img
                        src={user?.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=user'}
                        alt={user?.name}
                        className="w-9 h-9 rounded-xl object-cover"
                      />
                      {unreadCount > 0 && (
                        <span className="absolute top-0 right-0 w-3 h-3 bg-red-500 rounded-full border-2 border-white" />
                      )}
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-60 rounded-2xl shadow-2xl border-0 p-2">
                    <div className="px-3 py-3 bg-gradient-to-br from-rose-50 to-purple-50 dark:from-rose-950/30 dark:to-purple-950/30 rounded-xl mb-1">
                      <p className="font-bold text-sm">{user?.name}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{user?.email}</p>
                    </div>
                    <DropdownMenuSeparator className="my-1" />
                    <DropdownMenuItem asChild><Link to="/account/profile" className="rounded-xl">👤 Profile</Link></DropdownMenuItem>
                    <DropdownMenuItem asChild><Link to="/account/orders" className="rounded-xl">📦 My Orders</Link></DropdownMenuItem>
                    <DropdownMenuItem asChild><Link to="/account/wallet" className="rounded-xl">💳 Wallet</Link></DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/account/notifications" className="rounded-xl">
                        🔔 Notifications
                        {unreadCount > 0 && (
                          <span className="ml-auto bg-rose-500 text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold">{unreadCount}</span>
                        )}
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="my-1" />
                    {user?.role === 'seller' && (
                      <DropdownMenuItem asChild><Link to="/seller/dashboard" className="rounded-xl">🏪 Seller Dashboard</Link></DropdownMenuItem>
                    )}
                    {user?.role === 'admin' && (
                      <DropdownMenuItem asChild><Link to="/admin/dashboard" className="rounded-xl">⚙️ Admin Dashboard</Link></DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator className="my-1" />
                    <DropdownMenuItem onClick={logout} className="text-red-500 font-semibold rounded-xl">🚪 Logout</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Link to="/auth/login">
                  <Button size="sm" className="hidden sm:flex rounded-xl bg-gradient-to-r from-rose-500 to-purple-600 border-0 text-white hover:opacity-90 px-5 font-semibold shadow-sm">
                    Login
                  </Button>
                  <Button variant="ghost" size="icon" className="sm:hidden rounded-xl">
                    <User className="w-5 h-5" />
                  </Button>
                </Link>
              )}

              {/* Mobile Menu */}
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </Button>
            </div>
          </div>

          {/* Mobile Search */}
          {searchOpen && (
            <div className="md:hidden py-3 border-t relative" ref={mobileSearchRef}>
              <form onSubmit={handleSearchSubmit} className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search..."
                  className="pl-10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  autoFocus
                />
                <SearchSuggestions />
              </form>
            </div>
          )}
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t bg-background">
            <nav className="container mx-auto px-4 py-4 space-y-2">
              {navLinks.filter(l => !l.dropdown).map((link) => (
                <Link
                  key={link.name}
                  to={link.href}
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {link.icon && <link.icon className="w-5 h-5" />}
                  {link.name}
                  {link.badge && (
                    <Badge variant="destructive" className="text-[10px]">{link.badge}</Badge>
                  )}
                </Link>
              ))}
              <div className="pt-2 border-t">
                <p className="text-sm font-medium px-3 py-2 text-muted-foreground">Categories</p>
                {mockCategories.slice(0, 6).map((category) => (
                  <Link
                    key={category.id}
                    to={`/category/${category.slug}`}
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <span className="w-8 h-8 rounded bg-muted flex items-center justify-center text-xs">
                      {category.name.charAt(0)}
                    </span>
                    {category.name}
                  </Link>
                ))}
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="min-h-[calc(100vh-300px)]">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-gray-950 text-gray-300">
        {/* Newsletter Strip */}
        <div className="bg-gradient-to-r from-rose-600 via-pink-600 to-purple-700">
          <div className="container mx-auto px-4 py-8">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div>
                <h3 className="text-white font-bold text-xl">Stay Updated with Exclusive Deals</h3>
                <p className="text-white/75 text-sm mt-1">Subscribe to get the latest offers, new arrivals & style tips</p>
              </div>
              <div className="flex gap-2 w-full md:w-auto">
                <input
                  type="email"
                  placeholder="Enter your email address"
                  className="flex-1 md:w-72 h-11 rounded-xl bg-white/15 backdrop-blur-sm border border-white/20 text-white placeholder:text-white/50 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-white/30"
                />
                <button className="h-11 px-6 bg-white text-rose-600 font-bold rounded-xl hover:bg-white/90 transition-colors text-sm flex-shrink-0">
                  Subscribe
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 py-14">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
            {/* Brand */}
            <div>
              <div className="flex items-center gap-2.5 mb-5">
                <div className="w-10 h-10 bg-gradient-to-br from-rose-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-rose-500/20">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-white">SareeMarket</h3>
                  <p className="text-[10px] text-gray-500 font-semibold tracking-widest">PRO</p>
                </div>
              </div>
              <p className="text-sm text-gray-400 mb-6 leading-relaxed">
                India's premier multi-vendor saree marketplace. Discover authentic sarees from verified sellers across the country.
              </p>
              <div className="flex gap-2">
                {[Facebook, Instagram, Twitter, Youtube].map((Icon, i) => (
                  <button key={i} className="w-9 h-9 rounded-xl bg-gray-800 hover:bg-gradient-to-br hover:from-rose-500 hover:to-purple-600 flex items-center justify-center transition-all hover:shadow-lg hover:shadow-rose-500/20">
                    <Icon className="w-4 h-4 text-gray-400 hover:text-white" />
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="font-bold text-white mb-5 text-sm uppercase tracking-wider">Company</h4>
              <ul className="space-y-3 text-sm">
                {['About Us', 'Contact', 'Careers', 'Blog', 'Press'].map(item => (
                  <li key={item}><Link to="#" className="text-gray-400 hover:text-rose-400 transition-colors">{item}</Link></li>
                ))}
              </ul>
            </div>

            {/* Customer Service */}
            <div>
              <h4 className="font-bold text-white mb-5 text-sm uppercase tracking-wider">Support</h4>
              <ul className="space-y-3 text-sm">
                {['Help Center', 'Returns & Refunds', 'Shipping Info', 'Track Order', 'Size Guide'].map(item => (
                  <li key={item}><Link to="#" className="text-gray-400 hover:text-rose-400 transition-colors">{item}</Link></li>
                ))}
              </ul>
            </div>

            {/* Policies */}
            <div>
              <h4 className="font-bold text-white mb-5 text-sm uppercase tracking-wider">Legal</h4>
              <ul className="space-y-3 text-sm">
                {['Privacy Policy', 'Terms of Service', 'Seller Policy', 'Return Policy', 'Shipping Policy'].map(item => (
                  <li key={item}><Link to="#" className="text-gray-400 hover:text-rose-400 transition-colors">{item}</Link></li>
                ))}
              </ul>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="mt-12 pt-8 border-t border-gray-800 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-gray-500">
              © 2024 SareeMarket Pro. All rights reserved. Made with ❤️ in India.
            </p>
            <div className="flex items-center gap-4">
              <img src="https://upload.wikimedia.org/wikipedia/commons/5/5e/Visa_Inc._logo.svg" alt="Visa" className="h-5 opacity-40 brightness-0 invert" />
              <img src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg" alt="Mastercard" className="h-5 opacity-40 brightness-0 invert" />
              <img src="https://upload.wikimedia.org/wikipedia/commons/f/fa/UPI-Logo.png" alt="UPI" className="h-5 opacity-40 brightness-0 invert" />
              <span className="text-xs text-gray-500 bg-gray-800 px-3 py-1 rounded-lg">Cash on Delivery</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default MainLayout;
