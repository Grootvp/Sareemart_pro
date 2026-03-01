import { useState, useEffect } from 'react';
import { Copy, Check, Percent, Clock, Tag, Gift, Sparkles, ShoppingBag, Star, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { mockOffers, mockProducts, mockCategories } from '@/data/mockData';
import { motion } from 'framer-motion';

// Extended demo offers
const demoOffers = [
  ...mockOffers,
  {
    id: '4',
    name: 'Silk Saree Special',
    code: 'SILK15',
    description: 'Get 15% off on all silk sarees. Minimum order ₹3,000',
    type: 'percentage' as const,
    value: 15,
    minOrderAmount: 3000,
    maxDiscount: 5000,
    usageLimit: 300,
    usageCount: 120,
    startDate: '2024-01-01T00:00:00Z',
    endDate: '2024-03-31T23:59:59Z',
    applicableTo: 'specific_categories' as const,
    categories: ['1', '2'],
    isActive: true,
    showOnStore: true,
    autoApply: false,
    stackable: false,
    priority: 4,
    createdAt: '2024-01-01T00:00:00Z'
  },
  {
    id: '5',
    name: 'Free Shipping Weekend',
    code: 'FREESHIP',
    description: 'Free shipping on all orders. No minimum purchase required!',
    type: 'free_shipping' as const,
    value: 0,
    usageLimit: 1000,
    usageCount: 567,
    startDate: '2024-01-20T00:00:00Z',
    endDate: '2024-02-28T23:59:59Z',
    applicableTo: 'all' as const,
    isActive: true,
    showOnStore: true,
    autoApply: false,
    stackable: true,
    priority: 5,
    createdAt: '2024-01-20T00:00:00Z'
  },
  {
    id: '6',
    name: 'Bundle Deal - Saree + Blouse',
    code: 'BUNDLE500',
    description: 'Get ₹500 off when you buy a saree with a matching blouse piece',
    type: 'fixed_amount' as const,
    value: 500,
    minOrderAmount: 4000,
    usageLimit: 200,
    usageCount: 78,
    startDate: '2024-01-10T00:00:00Z',
    endDate: '2024-03-10T23:59:59Z',
    applicableTo: 'all' as const,
    isActive: true,
    showOnStore: true,
    autoApply: false,
    stackable: false,
    priority: 6,
    createdAt: '2024-01-10T00:00:00Z'
  }
];

const OffersPage = () => {
  const [offers, setOffers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setOffers(demoOffers);
      setIsLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  const handleCopyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    toast.success(`Coupon code "${code}" copied!`);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getOfferColor = (type: string): string => {
    switch (type) {
      case 'percentage': return 'from-rose-500 to-pink-600';
      case 'fixed_amount': return 'from-emerald-500 to-teal-600';
      case 'free_shipping': return 'from-blue-500 to-indigo-600';
      case 'buy_x_get_y': return 'from-amber-500 to-orange-600';
      case 'bundle': return 'from-purple-500 to-violet-600';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  const getOfferIcon = (type: string) => {
    switch (type) {
      case 'percentage': return Percent;
      case 'fixed_amount': return Tag;
      case 'free_shipping': return ShoppingBag;
      case 'buy_x_get_y': return Gift;
      case 'bundle': return Sparkles;
      default: return Tag;
    }
  };

  const getOfferBadgeText = (type: string) => {
    switch (type) {
      case 'percentage': return 'Percentage Off';
      case 'fixed_amount': return 'Flat Discount';
      case 'free_shipping': return 'Free Shipping';
      case 'buy_x_get_y': return 'Buy & Get';
      case 'bundle': return 'Bundle Deal';
      default: return 'Offer';
    }
  };

  const getDaysRemaining = (endDate: string) => {
    const end = new Date(endDate);
    const now = new Date();
    const diff = Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return Math.max(0, diff);
  };

  const activeOffers = offers.filter(o => o.isActive);
  const percentageOffers = offers.filter(o => o.type === 'percentage' && o.isActive);
  const flatOffers = offers.filter(o => o.type === 'fixed_amount' && o.isActive);
  const otherOffers = offers.filter(o => !['percentage', 'fixed_amount'].includes(o.type) && o.isActive);

  const OfferCard = ({ offer, index }: { offer: any; index: number }) => {
    const Icon = getOfferIcon(offer.type);
    const daysLeft = getDaysRemaining(offer.endDate);

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.1 }}
      >
        <Card className="overflow-hidden hover:shadow-xl transition-all duration-300 group">
          <div className={`bg-gradient-to-r ${getOfferColor(offer.type)} p-6 text-white relative overflow-hidden`}>
            <div className="absolute -right-6 -top-6 w-24 h-24 bg-white/10 rounded-full" />
            <div className="absolute -right-2 -bottom-8 w-32 h-32 bg-white/5 rounded-full" />
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-3">
                <Badge className="bg-white/20 text-white border-0 text-xs">{getOfferBadgeText(offer.type)}</Badge>
                {daysLeft <= 7 && (
                  <Badge variant="outline" className="border-white/50 text-white text-xs flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {daysLeft}d left
                  </Badge>
                )}
              </div>
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                  <Icon className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="text-xl font-bold">{offer.name}</h3>
                  <p className="text-sm text-white/80">
                    {offer.type === 'percentage' ? `${offer.value}% OFF` :
                      offer.type === 'fixed_amount' ? `₹${offer.value} OFF` :
                        offer.type === 'free_shipping' ? 'FREE SHIPPING' :
                          `${offer.value}% OFF`}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground mb-4">{offer.description}</p>

            <div className="flex flex-wrap gap-2 mb-4 text-xs">
              {offer.minOrderAmount && (
                <Badge variant="outline" className="font-normal">
                  Min. Order: ₹{offer.minOrderAmount.toLocaleString()}
                </Badge>
              )}
              {offer.maxDiscount && (
                <Badge variant="outline" className="font-normal">
                  Max Discount: ₹{offer.maxDiscount.toLocaleString()}
                </Badge>
              )}
              {offer.applicableTo === 'specific_categories' && (
                <Badge variant="outline" className="font-normal text-purple-600 border-purple-200">
                  Category Specific
                </Badge>
              )}
            </div>

            {/* Usage progress */}
            {offer.usageLimit && (
              <div className="mb-4">
                <div className="flex justify-between text-xs text-muted-foreground mb-1">
                  <span>{offer.usageCount} used</span>
                  <span>{offer.usageLimit - offer.usageCount} remaining</span>
                </div>
                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                  <div
                    className={`h-full bg-gradient-to-r ${getOfferColor(offer.type)} rounded-full transition-all`}
                    style={{ width: `${Math.min(100, (offer.usageCount / offer.usageLimit) * 100)}%` }}
                  />
                </div>
              </div>
            )}

            {offer.code && (
              <div className="flex items-center gap-2">
                <div className="flex-1 bg-muted rounded-lg px-4 py-2.5 font-mono text-sm font-bold tracking-wider text-center border-2 border-dashed border-muted-foreground/20">
                  {offer.code}
                </div>
                <Button
                  variant={copiedId === offer.id ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleCopyCode(offer.code, offer.id)}
                  className="min-w-[80px]"
                >
                  {copiedId === offer.id ? (
                    <><Check className="w-4 h-4 mr-1" /> Copied</>
                  ) : (
                    <><Copy className="w-4 h-4 mr-1" /> Copy</>
                  )}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    );
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-xl bg-muted animate-pulse h-[350px]" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Hero */}
      <div className="text-center mb-10">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Badge className="mb-3 bg-gradient-to-r from-amber-500 to-orange-600 text-white border-0 text-sm px-4 py-1">
            <Zap className="w-4 h-4 mr-1" />
            Exclusive Deals
          </Badge>
          <h1 className="text-3xl md:text-4xl font-bold mb-3">
            Today's Best Offers
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Discover amazing deals and save big on your favorite sarees. Use coupon codes at checkout to avail discounts.
          </p>
        </motion.div>
      </div>

      {/* Featured Offer Banner */}
      {activeOffers.length > 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mb-10"
        >
          <div className="bg-gradient-to-r from-rose-500 via-purple-500 to-indigo-500 rounded-2xl p-8 text-white relative overflow-hidden">
            <div className="absolute -right-20 -top-20 w-60 h-60 bg-white/10 rounded-full" />
            <div className="absolute -left-10 -bottom-10 w-40 h-40 bg-white/10 rounded-full" />
            <div className="relative z-10 text-center">
              <Sparkles className="w-10 h-10 mx-auto mb-3" />
              <h2 className="text-2xl md:text-3xl font-bold mb-2">
                {activeOffers.length} Active Offers Available!
              </h2>
              <p className="text-white/80 max-w-lg mx-auto mb-4">
                From percentage discounts to free shipping — we've got the best deals for you this season.
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <Badge className="bg-white/20 text-white border-0 text-sm px-3 py-1">
                  <Percent className="w-3 h-3 mr-1" />
                  Up to 20% Off
                </Badge>
                <Badge className="bg-white/20 text-white border-0 text-sm px-3 py-1">
                  <ShoppingBag className="w-3 h-3 mr-1" />
                  Free Shipping
                </Badge>
                <Badge className="bg-white/20 text-white border-0 text-sm px-3 py-1">
                  <Gift className="w-3 h-3 mr-1" />
                  Bundle Deals
                </Badge>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      <Tabs defaultValue="all" className="w-full">
        <TabsList className="grid w-full max-w-lg grid-cols-4 mb-6">
          <TabsTrigger value="all">All ({activeOffers.length})</TabsTrigger>
          <TabsTrigger value="percentage">% Off ({percentageOffers.length})</TabsTrigger>
          <TabsTrigger value="flat">Flat ({flatOffers.length})</TabsTrigger>
          <TabsTrigger value="other">Other ({otherOffers.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="all">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeOffers.map((offer, index) => (
              <OfferCard key={offer.id} offer={offer} index={index} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="percentage">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {percentageOffers.map((offer, index) => (
              <OfferCard key={offer.id} offer={offer} index={index} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="flat">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {flatOffers.map((offer, index) => (
              <OfferCard key={offer.id} offer={offer} index={index} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="other">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {otherOffers.map((offer, index) => (
              <OfferCard key={offer.id} offer={offer} index={index} />
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default OffersPage;
