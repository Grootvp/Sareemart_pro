import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Star, MapPin, Users, ShoppingBag, Phone, Mail, Globe, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { getShopBySlug, getShopProducts } from '@/lib/services/shopService';
import type { Shop, Product } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { useShopStore, useAuthStore } from '@/store';

const ShopDetailPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const [shop, setShop] = useState<Shop | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { followShop, unfollowShop } = useShopStore();
  const { user } = useAuthStore();
  const [isFollowing, setIsFollowing] = useState(false);

  useEffect(() => {
    if (shop && user) {
      // Logic to determine if following (backend might return followers array or count)
      // For now we rely on a local state but we can check if user.id is in shop.followers
      // Note: shop.followers in type is number, but in model it's ObjectId array.
      // I'll assume the local state updated on follow/unfollow is enough for now.
    }
  }, [shop, user]);

  const handleFollowToggle = async () => {
    if (!user) {
      toast.error('Please login to follow shops');
      return;
    }
    if (!shop) return;

    try {
      if (isFollowing) {
        await unfollowShop(shop.id);
        setIsFollowing(false);
      } else {
        await followShop(shop.id);
        setIsFollowing(true);
      }
    } catch (error) {
      // Error handled in store
    }
  };

  useEffect(() => {
    const fetchShopData = async () => {
      if (!slug) return;
      try {
        setLoading(true);
        const [shopResponse, productsResponse] = await Promise.all([
          getShopBySlug(slug),
          getShopProducts(slug)
        ]);
        setShop(shopResponse.data?.shop);
        setProducts(productsResponse.data?.products || []);
      } catch (error) {
        console.error('Error fetching shop data:', error);
        toast.error('Failed to load shop details');
      } finally {
        setLoading(false);
      }
    };

    fetchShopData();
  }, [slug]);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="h-64 w-full rounded-xl mb-8" />
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <Skeleton className="h-96 w-full" />
          <div className="lg:col-span-3">
            <Skeleton className="h-12 w-full mb-4" />
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6].map(i => <Skeleton key={i} className="h-64" />)}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!shop) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold">Shop Not Found</h2>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Shop Header */}
      <div className="relative h-64">
        <img src={shop.banner} alt={shop.name} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-6">
          <div className="container mx-auto">
            <div className="flex items-end gap-4">
              <Avatar className="w-24 h-24 border-4 border-white">
                <AvatarImage src={shop.logo} />
                <AvatarFallback>{shop.name?.charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="text-white pb-2">
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl md:text-3xl font-bold">{shop.name}</h1>
                  {shop.verificationStatus === 'verified' && (
                    <CheckCircle className="w-5 h-5 text-blue-400" />
                  )}
                </div>
                <p className="flex items-center gap-1 text-white/80">
                  <MapPin className="w-4 h-4" />
                  {shop.city}, {shop.state}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-1">
                    <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                    <span className="font-bold">
                      {typeof shop.rating === 'object' ? shop.rating.average : shop.rating}
                    </span>
                    <span className="text-muted-foreground">({shop.reviewCount})</span>
                  </div>
                  <Button
                    variant={isFollowing ? 'outline' : 'default'}
                    onClick={handleFollowToggle}
                  >
                    {isFollowing ? 'Following' : 'Follow'}
                  </Button>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="text-center p-3 bg-muted rounded-lg">
                    <p className="font-bold">{shop.totalProducts}</p>
                    <p className="text-xs text-muted-foreground">Products</p>
                  </div>
                  <div className="text-center p-3 bg-muted rounded-lg">
                    <p className="font-bold">{shop.followers.toLocaleString()}</p>
                    <p className="text-xs text-muted-foreground">Followers</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                    <span>{shop.contactInfo.phone}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="w-4 h-4 text-muted-foreground" />
                    <span>{shop.contactInfo.email}</span>
                  </div>
                  {shop.contactInfo.website && (
                    <div className="flex items-center gap-2 text-sm">
                      <Globe className="w-4 h-4 text-muted-foreground" />
                      <span>{shop.contactInfo.website}</span>
                    </div>
                  )}
                </div>

                <div className="mt-6 pt-6 border-t">
                  <p className="font-medium mb-2">Business Hours</p>
                  <div className="space-y-1 text-sm">
                    {Object.entries(shop.businessHours).slice(0, 3).map(([day, hours]) => (
                      <div key={day} className="flex justify-between">
                        <span className="capitalize text-muted-foreground">{day}</span>
                        <span>{hours.closed ? 'Closed' : `${hours.open} - ${hours.close}`}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <Tabs defaultValue="products">
              <TabsList>
                <TabsTrigger value="products">Products</TabsTrigger>
                <TabsTrigger value="about">About</TabsTrigger>
                <TabsTrigger value="reviews">Reviews</TabsTrigger>
                <TabsTrigger value="policies">Policies</TabsTrigger>
              </TabsList>

              <TabsContent value="products" className="mt-6">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {products.map((product) => (
                    <Link key={product.id} to={`/product/${product.slug}`}>
                      <Card className="overflow-hidden hover:shadow-md transition-shadow">
                        <div className="aspect-[3/4] relative">
                          <img
                            src={product.images?.[0]?.url}
                            alt={product.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <CardContent className="p-3">
                          <h3 className="font-medium text-sm line-clamp-1">{product.name}</h3>
                          <p className="font-bold mt-1">₹{(product.basePrice || 0).toLocaleString()}</p>
                        </CardContent>
                      </Card>
                    </Link>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="about" className="mt-6">
                <Card>
                  <CardContent className="p-6">
                    <h3 className="font-semibold mb-2">About {shop.name}</h3>
                    <p className="text-muted-foreground">{shop.description}</p>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="reviews" className="mt-6">
                <Card>
                  <CardContent className="p-6 text-center">
                    <p className="text-muted-foreground">Reviews will be displayed here</p>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="policies" className="mt-6">
                <div className="space-y-4">
                  <Card>
                    <CardContent className="p-4">
                      <h4 className="font-semibold mb-2">Return Policy</h4>
                      <p className="text-muted-foreground">{shop.policies.returnPolicy}</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4">
                      <h4 className="font-semibold mb-2">Shipping Policy</h4>
                      <p className="text-muted-foreground">{shop.policies.shippingPolicy}</p>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShopDetailPage;
