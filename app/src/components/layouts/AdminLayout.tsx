import { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore, useThemeStore } from '@/store';
import {
  LayoutDashboard, Users, Store, Package, ShoppingCart, Tags,
  BarChart3, Flag, Settings, Video, Bell, Search, Menu, X,
  Moon, Sun, LogOut, ChevronDown, Shield, Sparkles, AlertTriangle,
  ChevronRight, TrendingUp, Zap,
} from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { theme, setTheme } = useThemeStore();

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      toast.success('Successfully logged out', { description: 'See you again soon!' });
      navigate('/auth/login', { replace: true });
    } catch {
      toast.error('Logout failed');
    } finally {
      setIsLoggingOut(false);
      setLogoutDialogOpen(false);
    }
  };

  const NAV_SECTIONS = [
    {
      label: 'Overview',
      items: [
        { name: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
        { name: 'Analytics', href: '/admin/analytics', icon: BarChart3 },
      ],
    },
    {
      label: 'Management',
      items: [
        { name: 'Users', href: '/admin/users', icon: Users, badge: '2.4k' },
        { name: 'Shops', href: '/admin/shops', icon: Store, badge: '89' },
        { name: 'Products', href: '/admin/products', icon: Package, badge: '12k' },
        { name: 'Orders', href: '/admin/orders', icon: ShoppingCart, badge: '156' },
        { name: 'Categories', href: '/admin/categories', icon: Tags },
        { name: 'Offers', href: '/admin/offers', icon: Sparkles },
      ],
    },
    {
      label: 'Moderation',
      items: [
        { name: 'Reports', href: '/admin/reports', icon: Flag, badge: '12', badgeColor: 'bg-red-500' },
        { name: 'Live Streams', href: '/admin/live-streams', icon: Video, badge: 'LIVE', badgeColor: 'bg-red-500' },
      ],
    },
    {
      label: 'System',
      items: [
        { name: 'Settings', href: '/admin/settings', icon: Settings },
      ],
    },
  ];

  const isActive = (path: string) => location.pathname === path;

  const currentPageName = location.pathname
    .split('/')
    .pop()
    ?.replace(/-/g, ' ')
    .replace(/\b\w/g, c => c.toUpperCase()) || 'Dashboard';

  const SidebarContent = ({ collapsed = false }: { collapsed?: boolean }) => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className={`flex items-center gap-3 px-4 py-5 ${collapsed ? 'justify-center' : ''}`}>
        <div className="w-9 h-9 bg-gradient-to-br from-violet-500 via-purple-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-violet-500/30 flex-shrink-0">
          <Shield className="w-4.5 h-4.5 text-white" />
        </div>
        {!collapsed && (
          <div>
            <h1 className="font-black text-sm text-white tracking-tight">Admin Panel</h1>
            <p className="text-[10px] text-violet-300 font-medium">SareeMarket Pro</p>
          </div>
        )}
      </div>

      {/* Divider */}
      <div className="mx-4 h-px bg-violet-500/20 mb-3" />

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 pb-4 space-y-6 scrollbar-hide">
        {NAV_SECTIONS.map(section => (
          <div key={section.label}>
            {!collapsed && (
              <p className="text-[10px] font-bold uppercase tracking-widest text-violet-400 px-2 mb-2">
                {section.label}
              </p>
            )}
            <div className="space-y-0.5">
              {section.items.map(item => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    onClick={() => setMobileSidebarOpen(false)}
                    title={collapsed ? item.name : undefined}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 group relative
                      ${active
                        ? 'bg-white/15 text-white shadow-sm'
                        : 'text-violet-200 hover:bg-white/8 hover:text-white'
                      } ${collapsed ? 'justify-center' : ''}`}
                  >
                    {active && (
                      <motion.div
                        layoutId={`admin-nav-pill-${section.label}`}
                        className="absolute inset-0 bg-white/15 rounded-xl"
                        transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                      />
                    )}
                    <div className={`relative flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-all
                      ${active ? 'bg-white/20' : 'bg-transparent group-hover:bg-white/10'}`}>
                      <item.icon className={`w-4 h-4 ${active ? 'text-white' : 'text-violet-300 group-hover:text-white'}`} />
                    </div>
                    {!collapsed && (
                      <>
                        <span className="flex-1 relative">{item.name}</span>
                        {item.badge && (
                          <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-md ${item.badgeColor || 'bg-violet-500/40 text-violet-100'}`}>
                            {item.badge}
                          </span>
                        )}
                        {active && <ChevronRight className="w-3 h-3 text-white/60" />}
                      </>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-3 py-4 border-t border-violet-500/20">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-violet-300 hover:text-white hover:bg-white/10 transition-all text-xs font-semibold ${collapsed ? 'justify-center' : ''}`}
        >
          {collapsed ? <Menu className="w-4 h-4" /> : (
            <>
              <X className="w-4 h-4" />
              <span>Collapse</span>
            </>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex">

      {/* Desktop Sidebar */}
      <aside className={`hidden lg:flex flex-col transition-all duration-300 ease-in-out flex-shrink-0
        bg-gradient-to-b from-violet-900 via-purple-900 to-indigo-900
        ${sidebarOpen ? 'w-64' : 'w-20'}`}
        style={{ boxShadow: '4px 0 24px rgba(139,92,246,0.15)' }}
      >
        <SidebarContent collapsed={!sidebarOpen} />
      </aside>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {mobileSidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="lg:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
              onClick={() => setMobileSidebarOpen(false)}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', stiffness: 400, damping: 40 }}
              className="lg:hidden fixed left-0 top-0 bottom-0 z-50 w-72
                bg-gradient-to-b from-violet-900 via-purple-900 to-indigo-900"
              style={{ boxShadow: '4px 0 24px rgba(139,92,246,0.25)' }}
            >
              <div className="absolute top-4 right-4">
                <button
                  onClick={() => setMobileSidebarOpen(false)}
                  className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-violet-200 hover:bg-white/20 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <SidebarContent collapsed={false} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-screen overflow-hidden">

        {/* Header */}
        <header className="h-16 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between px-4 lg:px-6 flex-shrink-0 z-30 sticky top-0"
          style={{ boxShadow: '0 1px 12px rgba(0,0,0,0.06)' }}
        >
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden w-9 h-9 flex items-center justify-center rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              onClick={() => setMobileSidebarOpen(true)}
            >
              <Menu className="w-5 h-5 text-gray-600 dark:text-gray-300" />
            </button>

            {/* Breadcrumb */}
            <div className="hidden md:flex items-center gap-2 text-sm">
              <span className="text-gray-400 dark:text-gray-500 flex items-center gap-1">
                <Shield className="w-3.5 h-3.5" /> Admin
              </span>
              <ChevronRight className="w-3.5 h-3.5 text-gray-300 dark:text-gray-600" />
              <span className="font-semibold text-gray-800 dark:text-gray-100">{currentPageName}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Search */}
            <div className="hidden md:flex items-center">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search..."
                  className="pl-10 pr-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm w-56 focus:outline-none focus:ring-2 focus:ring-violet-300 dark:focus:ring-violet-700 transition-all"
                />
              </div>
            </div>

            {/* Theme Toggle */}
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              {theme === 'dark'
                ? <Sun className="w-4.5 h-4.5 text-amber-400" />
                : <Moon className="w-4.5 h-4.5 text-gray-500" />
              }
            </button>

            {/* Notifications */}
            <button className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors relative">
              <Bell className="w-4.5 h-4.5 text-gray-600 dark:text-gray-300" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-gray-900" />
            </button>

            {/* User Dropdown */}
            <div className="relative">
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center gap-2.5 pl-1 pr-3 py-1 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm shadow-md">
                  {user?.name?.charAt(0)?.toUpperCase() || 'A'}
                </div>
                <div className="hidden md:block text-left">
                  <p className="text-sm font-bold text-gray-800 dark:text-gray-100 leading-tight">{user?.name}</p>
                  <p className="text-[10px] text-violet-600 dark:text-violet-400 font-semibold">Administrator</p>
                </div>
                <ChevronDown className={`w-4 h-4 text-gray-400 hidden md:block transition-transform ${userDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              <AnimatePresence>
                {userDropdownOpen && (
                  <>
                    <div className="fixed inset-0 z-20" onClick={() => setUserDropdownOpen(false)} />
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4, scale: 0.96 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-full mt-2 w-56 bg-white dark:bg-gray-900 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-800 z-30 overflow-hidden"
                    >
                      <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800 bg-gradient-to-r from-violet-50 to-purple-50 dark:from-violet-900/20 dark:to-purple-900/20">
                        <p className="font-bold text-gray-900 dark:text-white text-sm">{user?.name}</p>
                        <p className="text-xs text-violet-600 dark:text-violet-400">{user?.email}</p>
                      </div>
                      <div className="p-2">
                        <Link
                          to="/admin/settings"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors font-medium"
                        >
                          <Settings className="w-4 h-4 text-gray-400" /> Settings
                        </Link>
                        <Link
                          to="/"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors font-medium"
                        >
                          <TrendingUp className="w-4 h-4 text-gray-400" /> View Store
                        </Link>
                        <div className="h-px bg-gray-100 dark:bg-gray-800 my-1.5" />
                        <button
                          onClick={() => { setUserDropdownOpen(false); setLogoutDialogOpen(true); }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors font-semibold"
                        >
                          <LogOut className="w-4 h-4" /> Sign Out
                        </button>
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto p-4 lg:p-6 bg-gray-50 dark:bg-gray-950">
          <Outlet />
        </main>
      </div>

      {/* Logout Confirmation Dialog */}
      <AnimatePresence>
        {logoutDialogOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
              onClick={() => !isLoggingOut && setLogoutDialogOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
            >
              <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl w-full max-w-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
                <div className="bg-gradient-to-r from-red-50 to-rose-50 dark:from-red-900/20 dark:to-rose-900/20 p-6 text-center border-b border-red-100 dark:border-red-900/30">
                  <div className="w-16 h-16 bg-gradient-to-br from-red-400 to-rose-600 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-lg shadow-red-500/30">
                    <LogOut className="w-8 h-8 text-white" />
                  </div>
                  <h2 className="text-xl font-black text-gray-900 dark:text-white">Confirm Sign Out</h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    You'll need to log in again to access the admin panel.
                  </p>
                </div>
                <div className="p-5 flex gap-3">
                  <button
                    onClick={() => setLogoutDialogOpen(false)}
                    disabled={isLoggingOut}
                    className="flex-1 py-2.5 rounded-xl border-2 border-gray-200 dark:border-gray-700 text-sm font-bold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                    className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-red-500 to-rose-600 text-white text-sm font-bold hover:from-red-600 hover:to-rose-700 transition-all shadow-md disabled:opacity-60"
                  >
                    {isLoggingOut ? 'Signing out…' : 'Sign Out'}
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminLayout;
