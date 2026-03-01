import { Outlet } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

const AuthLayout = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-purple-50 to-indigo-50 dark:from-gray-900 dark:via-purple-950 dark:to-indigo-950 flex">
      {/* Left Side - Branding */}
      <div className="hidden lg:flex flex-1 flex-col justify-center items-center p-12 relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-64 h-64 bg-rose-400 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-20 w-64 h-64 bg-purple-400 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-400 rounded-full blur-3xl" />
        </div>
        
        <div className="relative z-10 text-center max-w-md">
          <div className="w-20 h-20 bg-gradient-to-br from-rose-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-8 shadow-2xl">
            <Sparkles className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-rose-500 to-purple-600 bg-clip-text text-transparent">
            SareeMarket Pro
          </h1>
          <p className="text-lg text-muted-foreground mb-8">
            India's premier multi-vendor saree marketplace. Connect with authentic sellers and discover exquisite sarees.
          </p>
          
          {/* Features */}
          <div className="grid grid-cols-2 gap-4 text-left">
            <div className="bg-white/50 dark:bg-white/5 backdrop-blur-sm rounded-xl p-4">
              <div className="w-10 h-10 bg-rose-100 dark:bg-rose-900 rounded-lg flex items-center justify-center mb-2">
                <span className="text-rose-600 dark:text-rose-400 text-xl">🏪</span>
              </div>
              <p className="font-medium">500+ Verified Shops</p>
              <p className="text-sm text-muted-foreground">Trusted sellers across India</p>
            </div>
            <div className="bg-white/50 dark:bg-white/5 backdrop-blur-sm rounded-xl p-4">
              <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center mb-2">
                <span className="text-purple-600 dark:text-purple-400 text-xl">🎥</span>
              </div>
              <p className="font-medium">Live Shopping</p>
              <p className="text-sm text-muted-foreground">Shop in real-time</p>
            </div>
            <div className="bg-white/50 dark:bg-white/5 backdrop-blur-sm rounded-xl p-4">
              <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900 rounded-lg flex items-center justify-center mb-2">
                <span className="text-indigo-600 dark:text-indigo-400 text-xl">🚚</span>
              </div>
              <p className="font-medium">Fast Delivery</p>
              <p className="text-sm text-muted-foreground">Pan India shipping</p>
            </div>
            <div className="bg-white/50 dark:bg-white/5 backdrop-blur-sm rounded-xl p-4">
              <div className="w-10 h-10 bg-emerald-100 dark:bg-emerald-900 rounded-lg flex items-center justify-center mb-2">
                <span className="text-emerald-600 dark:text-emerald-400 text-xl">🔒</span>
              </div>
              <p className="font-medium">Secure Payments</p>
              <p className="text-sm text-muted-foreground">100% secure checkout</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Auth Form */}
      <div className="flex-1 flex flex-col justify-center items-center p-6 lg:p-12">
        <div className="w-full max-w-md">
          {/* Back Button */}
          <Link to="/">
            <Button variant="ghost" size="sm" className="mb-6 -ml-2">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </Link>

          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-rose-500 to-purple-600 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Sparkles className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-rose-500 to-purple-600 bg-clip-text text-transparent">
              SareeMarket Pro
            </h1>
          </div>

          {/* Auth Form */}
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
