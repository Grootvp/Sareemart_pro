import { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore, useThemeStore } from '@/store';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  LayoutDashboard,
  Package,
  Plus,
  ShoppingCart,
  Warehouse,
  Sparkles,
  BarChart3,
  Store,
  Star,
  Users,
  Video,
  Wallet,
  Headphones,
  Bell,
  Search,
  Menu,
  X,
  Moon,
  Sun,
  LogOut,
  ChevronDown,
  TrendingUp,
  Zap,
  AlertTriangle,
  Settings,
} from 'lucide-react';
import { toast } from 'sonner';

const SellerLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { theme, setTheme } = useThemeStore();

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      toast.success('Successfully logged out', {
        description: 'See you again soon!'
      });
      navigate('/auth/login', { replace: true });
    } catch (error) {
      toast.error('Logout failed');
    } finally {
      setIsLoggingOut(false);
      setLogoutDialogOpen(false);
    }
  };

  const navigation = [
    { name: 'Dashboard', href: '/seller/dashboard', icon: LayoutDashboard },
    {
      name: 'Products',
      href: '/seller/products',
      icon: Package,
      children: [
        { name: 'All Products', href: '/seller/products' },
        { name: 'Add Product', href: '/seller/products/add' },
      ]
    },
    { name: 'Orders', href: '/seller/orders', icon: ShoppingCart, badge: '12' },
    { name: 'Inventory', href: '/seller/inventory', icon: Warehouse },
    { name: 'Offers', href: '/seller/offers', icon: Sparkles },
    { name: 'Analytics', href: '/seller/analytics', icon: BarChart3 },
    { name: 'My Shop', href: '/seller/shop', icon: Store },
    { name: 'Reviews', href: '/seller/reviews', icon: Star },
    { name: 'Customers', href: '/seller/customers', icon: Users },
    { name: 'Live Stream', href: '/seller/live-stream', icon: Video, badge: 'NEW' },
    { name: 'Finance', href: '/seller/finance', icon: Wallet },
    { name: 'Support', href: '/seller/support', icon: Headphones },
    { name: 'Settings', href: '/seller/settings', icon: Settings },
  ];

  const isActive = (path: string) => location.pathname === path;
  const isParentActive = (item: any) => {
    if (item.children) {
      return item.children.some((child: any) => location.pathname === child.href);
    }
    return false;
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col border-r bg-card transition-all duration-300 ${sidebarOpen ? 'w-72' : 'w-20'
          }`}
      >
        {/* Logo */}
        <div className="h-16 flex items-center px-4 border-b">
          <Link to="/seller/dashboard" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-rose-500 to-orange-500 rounded-lg flex items-center justify-center flex-shrink-0">
              <Store className="w-4 h-4 text-white" />
            </div>
            {sidebarOpen && (
              <div>
                <h1 className="font-bold text-sm">Seller Center</h1>
                <p className="text-[10px] text-muted-foreground">SareeMarket Pro</p>
              </div>
            )}
          </Link>
        </div>

        {/* Shop Stats */}
        {sidebarOpen && (
          <div className="p-4 border-b">
            <div className="flex items-center gap-3 mb-3">
              <Avatar className="w-10 h-10">
                <AvatarImage src="https://api.dicebear.com/7.x/initials/svg?seed=RS&backgroundColor=c7d2fe" />
                <AvatarFallback>RS</AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">Rahul Saree House</p>
                <div className="flex items-center gap-1">
                  <Zap className="w-3 h-3 text-yellow-500" />
                  <span className="text-xs text-muted-foreground">Premium Seller</span>
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Shop Rating</span>
                <span className="font-medium">4.8/5.0</span>
              </div>
              <Progress value={96} className="h-1.5" />
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Monthly Target</span>
                <span className="font-medium">78%</span>
              </div>
              <Progress value={78} className="h-1.5" />
            </div>
          </div>
        )}

        {/* Navigation */}
        <ScrollArea className="flex-1 py-4">
          <nav className="px-2 space-y-1">
            {navigation.map((item) => (
              <div key={item.name}>
                <Link to={item.href}>
                  <Button
                    variant={isActive(item.href) || isParentActive(item) ? 'secondary' : 'ghost'}
                    className={`w-full justify-start gap-3 ${!sidebarOpen && 'justify-center px-2'
                      }`}
                  >
                    <item.icon className="w-5 h-5 flex-shrink-0" />
                    {sidebarOpen && (
                      <>
                        <span className="flex-1 text-left">{item.name}</span>
                        {item.badge && (
                          <Badge
                            variant={item.badge === 'NEW' ? 'default' : 'secondary'}
                            className="text-[10px]"
                          >
                            {item.badge}
                          </Badge>
                        )}
                      </>
                    )}
                  </Button>
                </Link>
                {sidebarOpen && item.children && isParentActive(item) && (
                  <div className="ml-9 mt-1 space-y-1">
                    {item.children.map((child: any) => (
                      <Link key={child.name} to={child.href}>
                        <Button
                          variant={isActive(child.href) ? 'secondary' : 'ghost'}
                          size="sm"
                          className="w-full justify-start"
                        >
                          {child.name}
                        </Button>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </nav>
        </ScrollArea>

        {/* Quick Actions */}
        {sidebarOpen && (
          <div className="p-4 border-t">
            <p className="text-xs font-medium text-muted-foreground mb-2">Quick Actions</p>
            <Link to="/seller/products/add">
              <Button size="sm" className="w-full">
                <Plus className="w-4 h-4 mr-2" />
                Add Product
              </Button>
            </Link>
          </div>
        )}

        {/* Sidebar Toggle */}
        <div className="p-4 border-t">
          <Button
            variant="ghost"
            size="sm"
            className="w-full"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? (
              <>
                <X className="w-4 h-4 mr-2" />
                Collapse
              </>
            ) : (
              <Menu className="w-4 h-4" />
            )}
          </Button>
        </div>
      </aside>

      {/* Mobile Sidebar */}
      {mobileSidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <aside className="absolute left-0 top-0 bottom-0 w-72 bg-card border-r">
            <div className="h-16 flex items-center justify-between px-4 border-b">
              <Link to="/seller/dashboard" className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-rose-500 to-orange-500 rounded-lg flex items-center justify-center">
                  <Store className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h1 className="font-bold text-sm">Seller Center</h1>
                  <p className="text-[10px] text-muted-foreground">SareeMarket Pro</p>
                </div>
              </Link>
              <Button variant="ghost" size="icon" onClick={() => setMobileSidebarOpen(false)}>
                <X className="w-5 h-5" />
              </Button>
            </div>
            <ScrollArea className="h-[calc(100vh-64px)] py-4">
              <nav className="px-2 space-y-1">
                {navigation.map((item) => (
                  <Link
                    key={item.name}
                    to={item.href}
                    onClick={() => setMobileSidebarOpen(false)}
                  >
                    <Button
                      variant={isActive(item.href) ? 'secondary' : 'ghost'}
                      className="w-full justify-start gap-3"
                    >
                      <item.icon className="w-5 h-5" />
                      <span className="flex-1 text-left">{item.name}</span>
                      {item.badge && (
                        <Badge
                          variant={item.badge === 'NEW' ? 'default' : 'secondary'}
                          className="text-[10px]"
                        >
                          {item.badge}
                        </Badge>
                      )}
                    </Button>
                  </Link>
                ))}
              </nav>
            </ScrollArea>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
        {/* Header */}
        <header className="h-16 border-b bg-card flex items-center justify-between px-4 lg:px-6">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setMobileSidebarOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </Button>
            <div className="hidden md:flex items-center gap-2 text-sm text-muted-foreground">
              <span>Seller</span>
              <span>/</span>
              <span className="text-foreground capitalize">
                {location.pathname.split('/').pop()?.replace('-', ' ')}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Search */}
            <div className="hidden md:flex items-center">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search..."
                  className="pl-10 pr-4 py-2 rounded-md border bg-background text-sm w-64"
                />
              </div>
            </div>

            {/* Theme Toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </Button>

            {/* Notifications */}
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
            </Button>

            {/* User */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-2">
                  <Avatar className="w-8 h-8">
                    <AvatarImage src={user?.avatar} />
                    <AvatarFallback>{user?.name?.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="hidden md:block text-left">
                    <p className="text-sm font-medium">{user?.name}</p>
                    <p className="text-xs text-muted-foreground">Seller</p>
                  </div>
                  <ChevronDown className="w-4 h-4 hidden md:block" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/seller/settings">Settings</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/seller/finance">Finance</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/">View Store</Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => setLogoutDialogOpen(true)}
                  className="text-red-600 cursor-pointer"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto p-4 lg:p-6">
          <Outlet />
        </main>
      </div>

      {/* Logout Confirmation Dialog */}
      <Dialog open={logoutDialogOpen} onOpenChange={setLogoutDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                <LogOut className="w-5 h-5 text-red-600" />
              </div>
              <DialogTitle className="text-xl">Confirm Logout</DialogTitle>
            </div>
            <DialogDescription className="text-base">
              Are you sure you want to end your session? You will need to log in again to access the seller center.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-6 flex gap-2">
            <Button
              variant="outline"
              onClick={() => setLogoutDialogOpen(false)}
              disabled={isLoggingOut}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="flex-1 bg-red-600 hover:bg-red-700"
            >
              {isLoggingOut ? 'Logging out...' : 'Sign Out'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SellerLayout;

