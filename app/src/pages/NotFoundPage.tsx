import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, ArrowLeft, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';

const NotFoundPage = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-rose-50 via-purple-50 to-indigo-50 dark:from-gray-900 dark:via-purple-950 dark:to-indigo-950">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center px-4"
      >
        {/* 404 Illustration */}
        <div className="relative mb-8">
          <div className="text-[150px] md:text-[200px] font-bold leading-none bg-gradient-to-r from-rose-500 via-purple-500 to-indigo-500 bg-clip-text text-transparent">
            404
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-32 h-32 bg-white/30 dark:bg-white/10 rounded-full blur-2xl" />
          </div>
        </div>

        <h1 className="text-3xl md:text-4xl font-bold mb-4">Page Not Found</h1>
        <p className="text-lg text-muted-foreground mb-8 max-w-md mx-auto">
          Oops! The page you're looking for seems to have wandered off. Let's get you back on track.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link to="/">
            <Button size="lg" className="w-full sm:w-auto">
              <Home className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </Link>
          <Button 
            variant="outline" 
            size="lg"
            className="w-full sm:w-auto"
            onClick={() => window.history.back()}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Go Back
          </Button>
        </div>

        {/* Suggested Links */}
        <div className="mt-12">
          <p className="text-sm text-muted-foreground mb-4">Popular pages you might be looking for:</p>
          <div className="flex flex-wrap justify-center gap-2">
            <Link to="/shops">
              <Button variant="ghost" size="sm">Shops</Button>
            </Link>
            <Link to="/live-shopping">
              <Button variant="ghost" size="sm">Live Shopping</Button>
            </Link>
            <Link to="/offers">
              <Button variant="ghost" size="sm">Offers</Button>
            </Link>
            <Link to="/cart">
              <Button variant="ghost" size="sm">Cart</Button>
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default NotFoundPage;
