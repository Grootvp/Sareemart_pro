import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Search,
  MapPin,
  Star,
  Store,
  Filter,
  TrendingUp,
  Users,
  Package,
  ChevronDown
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { mockShops } from '@/data/mockData';
import { getShops } from '@/lib/services/shopService';
import type { Shop } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';

const ShopExplorerPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    const fetchShops = async () => {
      try {
        setLoading(true);
        const params: any = {};
        if (searchQuery) params.search = searchQuery;
        if (activeTab !== 'all') params.category = activeTab;

        const response = await getShops(params);
        setShops(response.data?.shops || []);
      } catch (error) {
        console.error('Error fetching shops:', error);
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(() => {
      fetchShops();
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery, activeTab]);

  const categories = [
    { name: 'All', value: 'all' },
    { name: 'Banarasi', value: 'banarasi' },
    { name: 'Kanjeevaram', value: 'kanjeevaram' },
    { name: 'Designer', value: 'designer' },
    { name: 'Cotton', value: 'cotton' },
    { name: 'Bridal', value: 'bridal' },
  ];

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Hero */}
      <div className="bg-gradient-to-r from-violet-600 to-purple-600 text-white py-12">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">Discover Amazing Shops</h1>
          <p className="text-white/80 mb-6 max-w-xl">
            Explore verified sellers from across India. Find authentic sarees directly from weavers and designers.
          </p>
          <div className="flex gap-2 max-w-md">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Search shops by name or location..."
                className="pl-10 bg-white text-foreground"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Button variant="secondary">
              <Filter className="w-4 h-4 mr-2" />
              Filter
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-violet-100 dark:bg-violet-900 flex items-center justify-center">
                <Store className="w-5 h-5 text-violet-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">500+</p>
                <p className="text-sm text-muted-foreground">Verified Shops</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-900 flex items-center justify-center">
                <MapPin className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">25+</p>
                <p className="text-sm text-muted-foreground">Cities</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-orange-100 dark:bg-orange-900 flex items-center justify-center">
                <Package className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">50k+</p>
                <p className="text-sm text-muted-foreground">Products</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-rose-100 dark:bg-rose-900 flex items-center justify-center">
                <Users className="w-5 h-5 text-rose-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">100k+</p>
                <p className="text-sm text-muted-foreground">Happy Customers</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Categories */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-8">
          <TabsList className="flex flex-wrap">
            {categories.map((cat) => (
              <TabsTrigger key={cat.value} value={cat.value}>
                {cat.name}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        {/* Shops Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="h-80 rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(shops.length > 0 ? shops : mockShops).map((shop, index) => (
              <motion.div
                key={shop.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="overflow-hidden group hover:shadow-lg transition-shadow">
                  <div className="relative h-40">
                    <img
                      src={shop.banner}
                      alt={shop.name}
                      className="w-full h-full object-cover transition-transform group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute top-3 right-3">
                      {shop.isWholesale && (
                        <Badge className="bg-blue-500">Wholesale</Badge>
                      )}
                    </div>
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
                        <h3 className="font-semibold text-lg">{shop.name}</h3>
                        <p className="text-sm text-muted-foreground flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {shop.city}, {shop.state}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 bg-yellow-100 dark:bg-yellow-900 px-2 py-1 rounded">
                        <Star className="w-4 h-4 fill-yellow-500 text-yellow-500" />
                        <span className="font-medium text-sm">
                          {typeof shop.rating === 'object' ? shop.rating.average : shop.rating}
                        </span>
                      </div>
                    </div>

                    <p className="text-sm text-muted-foreground mt-3 line-clamp-2">
                      {shop.description}
                    </p>

                    <div className="flex items-center gap-4 mt-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Package className="w-4 h-4" />
                        {shop.totalProducts} products
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        {shop.followers.toLocaleString()} followers
                      </span>
                    </div>

                    <div className="flex gap-2 mt-4">
                      <Link to={`/shop/${shop.slug}`} className="flex-1">
                        <Button className="w-full">Visit Shop</Button>
                      </Link>
                      <Button variant="outline">Follow</Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ShopExplorerPage;
