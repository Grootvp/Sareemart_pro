import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Video, Play, Users, Clock, Calendar, Bell, Eye, ShoppingBag, Star, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { mockLiveStreams, mockProducts, mockShops } from '@/data/mockData';
import { toast } from 'sonner';

// Extended demo data for live shopping
const demoLiveStreams = [
  ...mockLiveStreams,
  {
    id: '3',
    shopId: '3',
    shop: mockShops[2],
    title: 'Bridal Collection Special - Live Try-On',
    description: 'Watch our models showcase the latest bridal collection. Live Q&A with the designer!',
    thumbnail: '/images/categories/bridal.jpg',
    status: 'live' as const,
    startedAt: new Date().toISOString(),
    viewers: 856,
    maxViewers: 1200,
    products: [mockProducts[4], mockProducts[0]],
    chatEnabled: true,
    chatMessages: [
      { id: '3', streamId: '3', userId: '4', user: { id: '4', name: 'Anita S.', email: '', phone: '', role: 'customer' as const, status: 'active' as const, createdAt: '' }, message: 'Stunning collection!', type: 'text' as const, createdAt: new Date().toISOString() },
    ]
  },
  {
    id: '4',
    shopId: '1',
    shop: mockShops[0],
    title: 'Cotton Saree Summer Collection 2024',
    description: 'Beat the heat with our new cotton saree range. Special prices only during live!',
    thumbnail: '/images/categories/cotton.jpg',
    status: 'scheduled' as const,
    scheduledAt: new Date(Date.now() + 86400000).toISOString(),
    viewers: 0,
    maxViewers: 0,
    products: [mockProducts[3]],
    chatEnabled: true,
  },
  {
    id: '5',
    shopId: '2',
    shop: mockShops[1],
    title: 'Exclusive Bandhani Workshop & Sale',
    description: 'Learn about the art of Bandhani while shopping exclusive designs at special prices.',
    thumbnail: '/images/categories/bandhani.jpg',
    status: 'scheduled' as const,
    scheduledAt: new Date(Date.now() + 172800000).toISOString(),
    viewers: 0,
    maxViewers: 0,
    products: [mockProducts[2]],
    chatEnabled: true,
  },
  {
    id: '6',
    shopId: '3',
    shop: mockShops[2],
    title: 'Traditional Weaving Techniques - Behind the Scenes',
    description: 'Go behind the scenes with our master weavers. See how your favorite sarees are made!',
    thumbnail: '/images/hero/hero1.jpg',
    status: 'ended' as const,
    startedAt: new Date(Date.now() - 86400000).toISOString(),
    endedAt: new Date(Date.now() - 82800000).toISOString(),
    viewers: 2340,
    maxViewers: 3100,
    products: [mockProducts[0], mockProducts[4]],
    chatEnabled: true,
    recordingUrl: '#',
  },
];

const LiveShoppingPage = () => {
  const [streams, setStreams] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate loading then use demo data
    const timer = setTimeout(() => {
      setStreams(demoLiveStreams);
      setIsLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  const liveStreams = streams.filter(s => s.status === 'live');
  const upcomingStreams = streams.filter(s => s.status === 'scheduled');
  const pastStreams = streams.filter(s => s.status === 'ended');

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-IN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const StreamCard = ({ stream, featured = false }: { stream: any; featured?: boolean }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.3 }}
    >
      <Card className={`overflow-hidden group cursor-pointer hover:shadow-xl transition-all duration-300 ${featured ? 'border-2 border-rose-200 dark:border-rose-800' : ''}`}>
        <div className="relative aspect-video overflow-hidden">
          <img
            src={stream.thumbnail}
            alt={stream.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

          {stream.status === 'live' && (
            <>
              <div className="absolute top-3 left-3 flex items-center gap-2">
                <Badge variant="destructive" className="animate-pulse flex items-center gap-1">
                  <span className="w-2 h-2 bg-white rounded-full animate-ping" />
                  LIVE
                </Badge>
                <Badge variant="secondary" className="bg-black/50 text-white border-0">
                  <Eye className="w-3 h-3 mr-1" />
                  {stream.viewers?.toLocaleString()} watching
                </Badge>
              </div>
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center">
                  <Play className="w-8 h-8 text-white fill-white" />
                </div>
              </div>
            </>
          )}

          {stream.status === 'scheduled' && (
            <div className="absolute top-3 left-3">
              <Badge className="bg-blue-500 text-white border-0">
                <Calendar className="w-3 h-3 mr-1" />
                {formatDate(stream.scheduledAt)}
              </Badge>
            </div>
          )}

          {stream.status === 'ended' && (
            <div className="absolute top-3 left-3">
              <Badge variant="secondary">
                <Video className="w-3 h-3 mr-1" />
                Replay Available
              </Badge>
            </div>
          )}

          <div className="absolute bottom-3 left-3 right-3">
            <h3 className="text-white font-bold text-lg line-clamp-1">{stream.title}</h3>
          </div>
        </div>

        <CardContent className="p-4">
          <div className="flex items-center gap-3 mb-3">
            <Avatar className="w-10 h-10 border-2 border-primary/20">
              <AvatarImage src={stream.shop?.logo} />
              <AvatarFallback>{stream.shop?.name?.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm line-clamp-1">{stream.shop?.name}</p>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                <span>{stream.shop?.rating?.average}</span>
                <span>•</span>
                <span>{stream.shop?.followers?.toLocaleString()} followers</span>
              </div>
            </div>
            {stream.status === 'scheduled' && (
              <Button
                size="sm"
                variant="outline"
                onClick={(e) => {
                  e.stopPropagation();
                  toast.success('Reminder set! We\'ll notify you when the stream starts.');
                }}
              >
                <Bell className="w-3 h-3 mr-1" />
                Remind
              </Button>
            )}
          </div>

          <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{stream.description}</p>

          {/* Products in stream */}
          {stream.products && stream.products.length > 0 && (
            <div>
              <p className="text-xs font-medium text-muted-foreground mb-2">Featured Products</p>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {stream.products.map((product: any) => (
                  <div
                    key={product.id}
                    className="flex items-center gap-2 bg-muted/50 rounded-lg p-2 min-w-[180px] flex-shrink-0"
                  >
                    <img
                      src={product.images?.[0]?.url}
                      alt={product.name}
                      className="w-10 h-10 rounded object-cover"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-medium line-clamp-1">{product.name}</p>
                      <p className="text-xs font-bold text-primary">₹{product.basePrice?.toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {stream.status === 'live' && (
            <Button className="w-full mt-3 bg-gradient-to-r from-rose-500 to-purple-600 hover:from-rose-600 hover:to-purple-700">
              <Play className="w-4 h-4 mr-2" />
              Join Live Stream
            </Button>
          )}

          {stream.status === 'ended' && stream.recordingUrl && (
            <Button variant="outline" className="w-full mt-3">
              <Video className="w-4 h-4 mr-2" />
              Watch Replay
            </Button>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-xl bg-muted animate-pulse h-[400px]" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Hero */}
      <div className="text-center mb-10">
        <Badge className="mb-3 bg-gradient-to-r from-rose-500 to-purple-600 text-white border-0 text-sm px-4 py-1">
          <Video className="w-4 h-4 mr-1" />
          Live Shopping
        </Badge>
        <h1 className="text-3xl md:text-4xl font-bold mb-3">
          Shop Live with Your Favorite Sellers
        </h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Watch live demonstrations, ask questions in real-time, and get exclusive deals only available during live streams.
        </p>
      </div>

      {/* Live Now Section */}
      {liveStreams.length > 0 && (
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
            <h2 className="text-2xl font-bold">Live Now</h2>
            <Badge variant="destructive" className="animate-pulse">{liveStreams.length} LIVE</Badge>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {liveStreams.map((stream) => (
              <StreamCard key={stream.id} stream={stream} featured />
            ))}
          </div>
        </div>
      )}

      <Tabs defaultValue="upcoming" className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-2 mb-6">
          <TabsTrigger value="upcoming" className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            Upcoming ({upcomingStreams.length})
          </TabsTrigger>
          <TabsTrigger value="past" className="flex items-center gap-2">
            <Clock className="w-4 h-4" />
            Past Streams ({pastStreams.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="upcoming">
          {upcomingStreams.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {upcomingStreams.map((stream) => (
                <StreamCard key={stream.id} stream={stream} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <Calendar className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-xl font-bold mb-2">No Upcoming Streams</h3>
              <p className="text-muted-foreground">Check back later for new live shopping events</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="past">
          {pastStreams.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {pastStreams.map((stream) => (
                <StreamCard key={stream.id} stream={stream} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <Video className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-xl font-bold mb-2">No Past Streams</h3>
              <p className="text-muted-foreground">Stay tuned for replays of live events</p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default LiveShoppingPage;
