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
      {/* Top Bar */}
      <div className="bg-primary text-primary-foreground text-xs py-2 hidden md:block">
        <div className="container mx-auto px-4 flex justify-between items-center">
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-1">
              <Phone className="w-3 h-3" />
              +91 1800-123-4567
            </span>
            <span className="flex items-center gap-1">
              <Mail className="w-3 h-3" />
              support@sareemarket.com
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/seller/dashboard" className="hover:underline">Become a Seller</Link>
            <span>|</span>
            <Link to="/track-order" className="hover:underline">Track Order</Link>
            <span>|</span>
            <span className="flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              Deliver to: Mumbai
            </span>
          </div>
        </div>
      </div>

      {/* Header */}
      <header
        className={`sticky top-0 z-50 transition-all duration-300 ${isScrolled
          ? 'bg-background/95 backdrop-blur-md shadow-md'
          : 'bg-background'
          }`}
      >
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16 md:h-20">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-to-br from-rose-500 to-purple-600 rounded-lg flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div className="hidden sm:block">
                <h1 className="text-xl font-bold bg-gradient-to-r from-rose-500 to-purple-600 bg-clip-text text-transparent">
                  SareeMarket
                </h1>
                <p className="text-[10px] text-muted-foreground -mt-1">Pro</p>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-1">
              {navLinks.map((link) => (
                link.dropdown ? (
                  <DropdownMenu key={link.name}>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="flex items-center gap-1">
                        {link.name}
                        <ChevronDown className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-64">
                      {mockCategories.slice(0, 6).map((category) => (
                        <DropdownMenuItem key={category.id} asChild>
                          <Link to={`/category/${category.slug}`} className="flex items-center gap-2">
                            <span className="w-8 h-8 rounded bg-muted flex items-center justify-center text-xs">
                              {category.name.charAt(0)}
                            </span>
                            <div>
                              <p className="font-medium">{category.name}</p>
                              <p className="text-xs text-muted-foreground">{category.productCount} products</p>
                            </div>
                          </Link>
                        </DropdownMenuItem>
                      ))}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild>
                        <Link to="/shops" className="text-primary">View All Categories</Link>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  <Link key={link.name} to={link.href}>
                    <Button
                      variant={location.pathname === link.href ? 'default' : 'ghost'}
                      className="flex items-center gap-1 relative"
                    >
                      {link.icon && <link.icon className="w-4 h-4" />}
                      {link.name}
                      {link.badge && (
                        <Badge
                          variant={link.badge === 'LIVE' ? 'destructive' : 'default'}
                          className="text-[8px] ml-1 animate-pulse"
                        >
                          {link.badge}
                        </Badge>
                      )}
                    </Button>
                  </Link>
                )
              ))}
            </nav>

            {/* Search Bar - Desktop */}
            <div className="hidden md:flex flex-1 max-w-md mx-4 relative" ref={searchRef}>
              <form
                className="relative w-full"
                onSubmit={handleSearchSubmit}
              >
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search for sarees, shops, categories..."
                  className="pl-10 pr-4 w-full"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => { if (searchResults.length > 0) setShowSuggestions(true); }}
                />
                <SearchSuggestions />
              </form>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1 md:gap-2">
              {/* Search Mobile */}
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden"
                onClick={() => setSearchOpen(!searchOpen)}
              >
                <Search className="w-5 h-5" />
              </Button>

              {/* Wishlist */}
              <Link to="/wishlist" onClick={handleWishlistClick}>
                <Button variant="ghost" size="icon" className="relative">
                  <Heart className="w-5 h-5" />
                  {wishlistCount > 0 && (
                    <Badge className="absolute -top-1 -right-1 w-5 h-5 p-0 flex items-center justify-center text-xs">
                      {wishlistCount}
                    </Badge>
                  )}
                </Button>
              </Link>

              {/* Cart */}
              <Link to="/cart" onClick={handleCartClick}>
                <Button variant="ghost" size="icon" className="relative">
                  <ShoppingBag className="w-5 h-5" />
                  {cartItemCount > 0 && (
                    <Badge className="absolute -top-1 -right-1 w-5 h-5 p-0 flex items-center justify-center text-xs">
                      {cartItemCount}
                    </Badge>
                  )}
                </Button>
              </Link>

              {/* User */}
              {isAuthenticated ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="relative">
                      <img
                        src={user?.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=user'}
                        alt={user?.name}
                        className="w-8 h-8 rounded-full"
                      />
                      {unreadCount > 0 && (
                        <span className="absolute top-0 right-0 w-3 h-3 bg-red-500 rounded-full border-2 border-background" />
                      )}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <div className="px-3 py-2">
                      <p className="font-medium">{user?.name}</p>
                      <p className="text-xs text-muted-foreground">{user?.email}</p>
                    </div>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link to="/account/profile">Profile</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/account/orders">My Orders</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/account/wallet">Wallet</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/account/notifications">
                        Notifications
                        {unreadCount > 0 && (
                          <Badge className="ml-auto">{unreadCount}</Badge>
                        )}
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    {user?.role === 'seller' && (
                      <DropdownMenuItem asChild>
                        <Link to="/seller/dashboard">Seller Dashboard</Link>
                      </DropdownMenuItem>
                    )}
                    {user?.role === 'admin' && (
                      <DropdownMenuItem asChild>
                        <Link to="/admin/dashboard">Admin Dashboard</Link>
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={logout} className="text-red-600">
                      Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Link to="/auth/login">
                  <Button variant="default" size="sm" className="hidden sm:flex">
                    Login
                  </Button>
                  <Button variant="ghost" size="icon" className="sm:hidden">
                    <User className="w-5 h-5" />
                  </Button>
                </Link>
              )}

              {/* Mobile Menu */}
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden"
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
      <footer className="bg-muted/50 border-t">
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Brand */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-rose-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <h3 className="text-lg font-bold">SareeMarket Pro</h3>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                India's premier multi-vendor saree marketplace. Discover authentic sarees from verified sellers across the country.
              </p>
              <div className="flex gap-3">
                <Button variant="outline" size="icon" className="w-8 h-8">
                  <Facebook className="w-4 h-4" />
                </Button>
                <Button variant="outline" size="icon" className="w-8 h-8">
                  <Instagram className="w-4 h-4" />
                </Button>
                <Button variant="outline" size="icon" className="w-8 h-8">
                  <Twitter className="w-4 h-4" />
                </Button>
                <Button variant="outline" size="icon" className="w-8 h-8">
                  <Youtube className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-sm">
                <li><Link to="/about" className="text-muted-foreground hover:text-foreground">About Us</Link></li>
                <li><Link to="/contact" className="text-muted-foreground hover:text-foreground">Contact</Link></li>
                <li><Link to="/careers" className="text-muted-foreground hover:text-foreground">Careers</Link></li>
                <li><Link to="/blog" className="text-muted-foreground hover:text-foreground">Blog</Link></li>
                <li><Link to="/press" className="text-muted-foreground hover:text-foreground">Press</Link></li>
              </ul>
            </div>

            {/* Customer Service */}
            <div>
              <h4 className="font-semibold mb-4">Customer Service</h4>
              <ul className="space-y-2 text-sm">
                <li><Link to="/help" className="text-muted-foreground hover:text-foreground">Help Center</Link></li>
                <li><Link to="/returns" className="text-muted-foreground hover:text-foreground">Returns & Refunds</Link></li>
                <li><Link to="/shipping" className="text-muted-foreground hover:text-foreground">Shipping Info</Link></li>
                <li><Link to="/track-order" className="text-muted-foreground hover:text-foreground">Track Order</Link></li>
                <li><Link to="/size-guide" className="text-muted-foreground hover:text-foreground">Size Guide</Link></li>
              </ul>
            </div>

            {/* Policies */}
            <div>
              <h4 className="font-semibold mb-4">Policies</h4>
              <ul className="space-y-2 text-sm">
                <li><Link to="/privacy" className="text-muted-foreground hover:text-foreground">Privacy Policy</Link></li>
                <li><Link to="/terms" className="text-muted-foreground hover:text-foreground">Terms of Service</Link></li>
                <li><Link to="/seller-policy" className="text-muted-foreground hover:text-foreground">Seller Policy</Link></li>
                <li><Link to="/return-policy" className="text-muted-foreground hover:text-foreground">Return Policy</Link></li>
                <li><Link to="/shipping-policy" className="text-muted-foreground hover:text-foreground">Shipping Policy</Link></li>
              </ul>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="mt-12 pt-8 border-t flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-muted-foreground">
              © 2024 SareeMarket Pro. All rights reserved.
            </p>
            <div className="flex items-center gap-4">
              <img src="https://upload.wikimedia.org/wikipedia/commons/5/5e/Visa_Inc._logo.svg" alt="Visa" className="h-6 opacity-50" />
              <img src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg" alt="Mastercard" className="h-6 opacity-50" />
              <img src="https://upload.wikimedia.org/wikipedia/commons/f/fa/UPI-Logo.png" alt="UPI" className="h-6 opacity-50" />
              <span className="text-sm text-muted-foreground">Cash on Delivery</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default MainLayout;
