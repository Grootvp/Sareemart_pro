import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  ShoppingBag,
  MapPin,
  User,
  Wallet,
  Bell,
  Heart,
  Settings,
  ChevronRight,
  LogOut,
  Package
} from 'lucide-react';

const AccountLayout = () => {
  const location = useLocation();
  const { user, logout } = useAuthStore();

  const navigation = [
    { name: 'My Orders', href: '/account/orders', icon: ShoppingBag, description: 'Track and manage orders' },
    { name: 'Addresses', href: '/account/addresses', icon: MapPin, description: 'Manage delivery addresses' },
    { name: 'Profile', href: '/account/profile', icon: User, description: 'Edit personal details' },
    { name: 'Wallet', href: '/account/wallet', icon: Wallet, description: 'View balance and transactions' },
    { name: 'Notifications', href: '/account/notifications', icon: Bell, description: 'Notification preferences' },
    { name: 'Wishlist', href: '/wishlist', icon: Heart, description: 'Saved items' },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-gradient-to-r from-rose-500 to-purple-600 text-white">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center gap-4">
            <Avatar className="w-16 h-16 border-4 border-white/20">
              <AvatarImage src={user?.avatar} />
              <AvatarFallback className="text-lg">{user?.name?.charAt(0)}</AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-2xl font-bold">{user?.name}</h1>
              <p className="text-white/80">{user?.email}</p>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="secondary" className="bg-white/20 text-white">
                  Premium Member
                </Badge>
                <span className="text-sm text-white/80">Since 2024</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-card rounded-xl border shadow-sm sticky top-24">
              {/* Quick Stats */}
              <div className="p-4 border-b">
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-2xl font-bold">12</p>
                    <p className="text-xs text-muted-foreground">Orders</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold">₹2.5k</p>
                    <p className="text-xs text-muted-foreground">Wallet</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold">8</p>
                    <p className="text-xs text-muted-foreground">Wishlist</p>
                  </div>
                </div>
              </div>

              {/* Navigation */}
              <ScrollArea className="h-auto max-h-[calc(100vh-300px)]">
                <nav className="p-2 space-y-1">
                  {navigation.map((item) => (
                    <Link key={item.name} to={item.href}>
                      <Button
                        variant={isActive(item.href) ? 'secondary' : 'ghost'}
                        className="w-full justify-start gap-3 h-auto py-3"
                      >
                        <item.icon className="w-5 h-5 flex-shrink-0" />
                        <div className="flex-1 text-left">
                          <p className="font-medium">{item.name}</p>
                          <p className="text-xs text-muted-foreground">{item.description}</p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-muted-foreground" />
                      </Button>
                    </Link>
                  ))}
                </nav>
              </ScrollArea>

              <Separator />

              {/* Logout */}
              <div className="p-2">
                <Button 
                  variant="ghost" 
                  className="w-full justify-start gap-3 text-red-600 hover:text-red-700 hover:bg-red-50"
                  onClick={logout}
                >
                  <LogOut className="w-5 h-5" />
                  Logout
                </Button>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountLayout;
