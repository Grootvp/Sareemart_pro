import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { useAuthStore, useThemeStore } from '@/store';
import { Toaster } from '@/components/ui/sonner';

// Layouts
import MainLayout from '@/components/layouts/MainLayout';
import AdminLayout from '@/components/layouts/AdminLayout';
import SellerLayout from '@/components/layouts/SellerLayout';
import AuthLayout from '@/components/layouts/AuthLayout';

// Public Pages
import HomePage from '@/pages/customer/HomePage';
import ShopExplorerPage from '@/pages/customer/ShopExplorerPage';
import ProductDetailPage from '@/pages/customer/ProductDetailPage';
import ShopDetailPage from '@/pages/customer/ShopDetailPage';
import CategoryPage from '@/pages/customer/CategoryPage';
import SearchPage from '@/pages/customer/SearchPage';
import CartPage from '@/pages/customer/CartPage';
import WishlistPage from '@/pages/customer/WishlistPage';
import LiveShoppingPage from '@/pages/customer/LiveShoppingPage';
import OffersPage from '@/pages/customer/OffersPage';
import CheckoutPage from '@/pages/customer/CheckoutPage';
import TrackOrderPage from '@/pages/customer/TrackOrderPage';

// Auth Pages
import LoginPage from '@/pages/auth/LoginPage';
import RegisterPage from '@/pages/auth/RegisterPage';
import ForgotPasswordPage from '@/pages/auth/ForgotPasswordPage';

// Customer Account Pages
import AccountLayout from '@/components/layouts/AccountLayout';
import OrdersPage from '@/pages/customer/account/OrdersPage';
import OrderDetailPage from '@/pages/customer/account/OrderDetailPage';
import AddressesPage from '@/pages/customer/account/AddressesPage';
import ProfilePage from '@/pages/customer/account/ProfilePage';
import WalletPage from '@/pages/customer/account/WalletPage';
import NotificationsPage from '@/pages/customer/account/NotificationsPage';

// Admin Pages
import AdminDashboard from '@/pages/admin/DashboardPage';
import AdminUsersPage from '@/pages/admin/UsersPage';
import AdminShopsPage from '@/pages/admin/ShopsPage';
import AdminProductsPage from '@/pages/admin/ProductsPage';
import AdminOrdersPage from '@/pages/admin/OrdersPage';
import AdminCategoriesPage from '@/pages/admin/CategoriesPage';
import AdminOffersPage from '@/pages/admin/OffersPage';
import AdminReportsPage from '@/pages/admin/ReportsPage';
import AdminAnalyticsPage from '@/pages/admin/AnalyticsPage';
import AdminSettingsPage from '@/pages/admin/SettingsPage';
import AdminLiveStreamsPage from '@/pages/admin/LiveStreamsPage';

// Seller Pages
import SellerDashboard from '@/pages/seller/DashboardPage';
import SellerProductsPage from '@/pages/seller/ProductsPage';
import SellerAddProductPage from '@/pages/seller/AddProductPage';
import SellerOrdersPage from '@/pages/seller/OrdersPage';
import SellerInventoryPage from '@/pages/seller/InventoryPage';
import SellerOffersPage from '@/pages/seller/OffersPage';
import SellerAnalyticsPage from '@/pages/seller/AnalyticsPage';
import SellerShopPage from '@/pages/seller/ShopPage';
import SellerReviewsPage from '@/pages/seller/ReviewsPage';
import SellerCustomersPage from '@/pages/seller/CustomersPage';
import SellerLiveStreamPage from '@/pages/seller/LiveStreamPage';
import SellerFinancePage from '@/pages/seller/FinancePage';
import SellerSupportPage from '@/pages/seller/SupportPage';
import SellerSettingsPage from '@/pages/seller/SettingsPage';

// Common Pages
import NotFoundPage from '@/pages/NotFoundPage';

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles }: { children?: React.ReactNode; allowedRoles?: string[] }) => {
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/auth/login" replace />;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children ? <>{children}</> : <Outlet />;
};

function App() {
  const { theme } = useThemeStore();
  const { isAuthenticated, user } = useAuthStore();

  useEffect(() => {
    // Apply theme
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');

    if (theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      root.classList.add(systemTheme);
    } else {
      root.classList.add(theme);
    }
  }, [theme]);

  // Auto-login for demo
  useEffect(() => {
    if (!isAuthenticated) {
      // Demo: Auto login as customer
      // In production, this would check for valid token
    }
  }, [isAuthenticated]);

  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/shops" element={<ShopExplorerPage />} />
          <Route path="/shop/:slug" element={<ShopDetailPage />} />
          <Route path="/product/:slug" element={<ProductDetailPage />} />
          <Route path="/category/:slug" element={<CategoryPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/live-shopping" element={<LiveShoppingPage />} />
          <Route path="/offers" element={<OffersPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/track-order" element={<TrackOrderPage />} />
        </Route>

        {/* Auth Routes */}
        <Route element={<AuthLayout />}>
          <Route path="/auth/login" element={<LoginPage />} />
          <Route path="/auth/register" element={<RegisterPage />} />
          <Route path="/auth/forgot-password" element={<ForgotPasswordPage />} />
        </Route>

        {/* Customer Account Routes */}
        <Route element={<ProtectedRoute allowedRoles={['customer']} />}>
          <Route element={<AccountLayout />}>
            <Route path="/account" element={<Navigate to="/account/orders" replace />} />
            <Route path="/account/orders" element={<OrdersPage />} />
            <Route path="/account/orders/:id" element={<OrderDetailPage />} />
            <Route path="/account/addresses" element={<AddressesPage />} />
            <Route path="/account/profile" element={<ProfilePage />} />
            <Route path="/account/wallet" element={<WalletPage />} />
            <Route path="/account/notifications" element={<NotificationsPage />} />
          </Route>
        </Route>

        {/* Admin Routes */}
        <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/users" element={<AdminUsersPage />} />
            <Route path="/admin/shops" element={<AdminShopsPage />} />
            <Route path="/admin/products" element={<AdminProductsPage />} />
            <Route path="/admin/orders" element={<AdminOrdersPage />} />
            <Route path="/admin/categories" element={<AdminCategoriesPage />} />
            <Route path="/admin/offers" element={<AdminOffersPage />} />
            <Route path="/admin/reports" element={<AdminReportsPage />} />
            <Route path="/admin/analytics" element={<AdminAnalyticsPage />} />
            <Route path="/admin/live-streams" element={<AdminLiveStreamsPage />} />
            <Route path="/admin/settings" element={<AdminSettingsPage />} />
          </Route>
        </Route>

        {/* Seller Routes */}
        <Route element={<ProtectedRoute allowedRoles={['seller']} />}>
          <Route element={<SellerLayout />}>
            <Route path="/seller" element={<Navigate to="/seller/dashboard" replace />} />
            <Route path="/seller/dashboard" element={<SellerDashboard />} />
            <Route path="/seller/products" element={<SellerProductsPage />} />
            <Route path="/seller/products/add" element={<SellerAddProductPage />} />
            <Route path="/seller/products/edit/:id" element={<SellerAddProductPage />} />
            <Route path="/seller/orders" element={<SellerOrdersPage />} />
            <Route path="/seller/inventory" element={<SellerInventoryPage />} />
            <Route path="/seller/offers" element={<SellerOffersPage />} />
            <Route path="/seller/analytics" element={<SellerAnalyticsPage />} />
            <Route path="/seller/shop" element={<SellerShopPage />} />
            <Route path="/seller/reviews" element={<SellerReviewsPage />} />
            <Route path="/seller/customers" element={<SellerCustomersPage />} />
            <Route path="/seller/live-stream" element={<SellerLiveStreamPage />} />
            <Route path="/seller/finance" element={<SellerFinancePage />} />
            <Route path="/seller/support" element={<SellerSupportPage />} />
            <Route path="/seller/settings" element={<SellerSettingsPage />} />
          </Route>
        </Route>

        {/* 404 */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      <Toaster position="top-right" richColors />
    </BrowserRouter>
  );
}

export default App;
