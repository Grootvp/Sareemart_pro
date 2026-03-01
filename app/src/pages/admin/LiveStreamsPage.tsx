import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import {
  Video, Plus, Users, Play, Calendar, Upload, X, Clock,
  MapPin, Globe, Lock, MessageSquare, ShoppingBag, Trash,
  MoreHorizontal, CheckCircle, AlertCircle,
  List as ListIcon, LayoutGrid, Eye
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { getAdminStreams, createAdminStream, deleteAdminStream } from '@/lib/services/adminService';
import { getShops, getShopProducts } from '@/lib/services/shopService';
import { format } from 'date-fns';
import { DataPagination } from '@/components/common/DataPagination';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const AdminLiveStreamsPage = () => {
  const [streams, setStreams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [shops, setShops] = useState<any[]>([]);
  const [selectedShop, setSelectedShop] = useState<string>('');
  const [shopProducts, setShopProducts] = useState<any[]>([]);
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>(() => {
    return (localStorage.getItem('streamsViewMode') as 'list' | 'grid') || 'grid';
  });
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    localStorage.setItem('streamsViewMode', viewMode);
  }, [viewMode]);

  // Create Stream Form
  const [newStream, setNewStream] = useState({
    title: '',
    description: '',
    scheduledAt: '',
    startTime: '',
    duration: '60',
    visibility: 'public',
    thumbnail: '',
    chatEnabled: true
  });

  const fetchStreams = async () => {
    setLoading(true);
    try {
      const res = await getAdminStreams({ page, limit });
      const allStreams = res.data?.streams || [];
      setStreams(allStreams);
      setTotalItems(res.data?.pagination?.total || allStreams.length);
      setTotalPages(res.data?.pagination?.pages || Math.ceil(allStreams.length / limit));
    } catch (error) {
      console.error(error);
      toast.error('Failed to load live streams');
    } finally {
      setLoading(false);
    }
  };

  const fetchShops = async () => {
    try {
      const res = await getShops({ limit: 100, status: 'active' });
      setShops(res.data?.shops || []);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchStreams();
  }, [page, limit]);

  useEffect(() => {
    fetchShops();
  }, []);

  useEffect(() => {
    if (selectedShop) {
      const fetchProducts = async () => {
        try {
          // getShopProducts expects slug, but admin might work with IDs. 
          // The service uses /shops/:slug/products. 
          // We need the shop slug.
          const shop = shops.find(s => s.id === selectedShop || s._id === selectedShop);
          if (shop && shop.slug) {
            const res = await getShopProducts(shop.slug, { limit: 50 });
            setShopProducts(res.data?.products || []);
          }
        } catch (error) {
          console.error(error);
        }
      };
      fetchProducts();
    } else {
      setShopProducts([]);
    }
  }, [selectedShop, shops]);

  const handleCreateStream = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedShop) {
      toast.error('Please select a host shop');
      return;
    }
    if (!newStream.scheduledAt || !newStream.startTime) {
      toast.error('Please select date and time');
      return;
    }

    try {
      // Combine date and time
      const scheduleDate = new Date(`${newStream.scheduledAt}T${newStream.startTime}`);

      // Construct payload
      const payload = {
        shopId: selectedShop,
        title: newStream.title,
        description: newStream.description,
        scheduledAt: scheduleDate,
        thumbnail: newStream.thumbnail || 'https://images.unsplash.com/photo-1600607686527-6fb886090705?w=800&q=80', // Default or uploaded
        products: selectedProducts.map(id => ({ product: id, featured: false })),
        settings: {
          allowAnonymous: true,
          maxDuration: parseInt(newStream.duration) * 60
        },
        chatEnabled: newStream.chatEnabled,
        status: 'scheduled'
      };

      await createAdminStream(payload);
      toast.success('Live stream scheduled successfully!');
      setIsCreateModalOpen(false);
      fetchStreams();

      // Reset form
      setNewStream({
        title: '', description: '', scheduledAt: '', startTime: '', duration: '60', visibility: 'public', thumbnail: '', chatEnabled: true
      });
      setSelectedShop('');
      setSelectedProducts([]);

    } catch (error: any) {
      console.error(error);
      toast.error(error.response?.data?.error || 'Failed to schedule stream');
    }
  };

  const handleDeleteStream = async (id: string) => {
    if (!confirm('Are you sure you want to delete this stream?')) return;
    try {
      await deleteAdminStream(id);
      toast.success('Stream deleted');
      fetchStreams();
    } catch (error) {
      console.error(error);
      toast.error('Failed to delete stream');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'live': return <Badge className="bg-red-500 hover:bg-red-600 animate-pulse">LIVE NOW</Badge>;
      case 'scheduled': return <Badge className="bg-blue-500 hover:bg-blue-600">Scheduled</Badge>;
      case 'ended': return <Badge variant="secondary">Ended</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight bg-gradient-to-r from-violet-700 via-purple-600 to-indigo-600 bg-clip-text text-transparent dark:from-violet-400 dark:via-purple-400 dark:to-indigo-400">
            Live Commerce
          </h1>
          <p className="text-muted-foreground mt-1">Manage, schedule, and monitor live shopping events.</p>
        </div>
        <Button
          onClick={() => setIsCreateModalOpen(true)}
          className="bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5"
        >
          <Plus className="w-4 h-4 mr-2" />
          Schedule Stream
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-red-50 to-white border-red-100">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-red-600/80">Live Now</p>
                <h3 className="text-3xl font-bold text-red-600 mt-2">{streams.filter(s => s.status === 'live').length}</h3>
              </div>
              <div className="p-2 bg-red-100 rounded-lg">
                <Video className="w-5 h-5 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-blue-50 to-white border-blue-100">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-blue-600/80">Scheduled</p>
                <h3 className="text-3xl font-bold text-blue-600 mt-2">{streams.filter(s => s.status === 'scheduled').length}</h3>
              </div>
              <div className="p-2 bg-blue-100 rounded-lg">
                <Calendar className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-gray-50 to-white border-gray-100">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-gray-600/80">Ended</p>
                <h3 className="text-3xl font-bold text-gray-600 mt-2">{streams.filter(s => s.status === 'ended').length}</h3>
              </div>
              <div className="p-2 bg-gray-100 rounded-lg">
                <Clock className="w-5 h-5 text-gray-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-purple-50 to-white border-purple-100">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-purple-600/80">Total</p>
                <h3 className="text-3xl font-bold text-purple-600 mt-2">{totalItems}</h3>
              </div>
              <div className="p-2 bg-purple-100 rounded-lg">
                <Users className="w-5 h-5 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* View Toggle */}
      <div className="flex items-center justify-end">
        <div className="flex items-center border rounded-md bg-white p-1">
          <Button
            variant="ghost"
            size="sm"
            className={`h-8 px-2 ${viewMode === 'list' ? 'bg-gray-100 text-gray-900' : 'text-gray-500'}`}
            onClick={() => setViewMode('list')}
          >
            <ListIcon className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className={`h-8 px-2 ${viewMode === 'grid' ? 'bg-gray-100 text-gray-900' : 'text-gray-500'}`}
            onClick={() => setViewMode('grid')}
          >
            <LayoutGrid className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Streams Content */}
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
        </div>
      ) : streams.length === 0 ? (
        <div className="text-center py-20 bg-gray-50 rounded-xl border border-dashed">
          <Video className="w-12 h-12 mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-medium text-gray-900">No streams found</h3>
          <p className="text-muted-foreground">Schedule your first live shopping event!</p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {streams.map((stream, idx) => (
              <motion.div
                key={stream._id || stream.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.05 }}
              >
                <Card className="overflow-hidden group hover:shadow-xl transition-all duration-300 border-0 shadow-md bg-white">
                  <div className="relative aspect-video overflow-hidden">
                    <img
                      src={stream.thumbnail || 'https://images.unsplash.com/photo-1600607686527-6fb886090705?w=800&q=80'}
                      alt={stream.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute top-3 left-3">
                      {getStatusBadge(stream.status)}
                    </div>
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <Button size="sm" variant="secondary" className="backdrop-blur-md bg-white/20 text-white hover:bg-white/40 border-0">
                        <Play className="w-4 h-4 mr-2" /> Preview
                      </Button>
                      <Button size="sm" variant="destructive" onClick={() => handleDeleteStream(stream._id || stream.id)}>
                        <Trash className="w-4 h-4" />
                      </Button>
                    </div>
                    {stream.status === 'scheduled' && stream.scheduledAt && (
                      <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/80 to-transparent text-white">
                        <div className="flex items-center gap-2 text-xs font-medium">
                          <Clock className="w-3.5 h-3.5 text-blue-400" />
                          Starts {format(new Date(stream.scheduledAt), 'MMM d, h:mm a')}
                        </div>
                      </div>
                    )}
                  </div>
                  <CardContent className="p-5">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="font-bold text-gray-900 line-clamp-1 group-hover:text-primary transition-colors">{stream.title}</h3>
                        <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                          by <span className="font-medium text-gray-700">{stream.shop?.name || 'Unknown Shop'}</span>
                        </p>
                      </div>
                      <div className="h-8 w-8 rounded-full overflow-hidden border border-gray-200 shrink-0">
                        <img src={stream.shop?.logo || stream.host?.avatar} alt="host" className="h-full w-full object-cover" />
                      </div>
                    </div>

                    <div className="flex items-center gap-4 mt-4 pt-4 border-t text-sm text-gray-500">
                      <div className="flex items-center gap-1.5">
                        <ShoppingBag className="w-4 h-4" />
                        {stream.products?.length || 0} Products
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Users className="w-4 h-4" />
                        {stream.viewers?.current || 0} Viewers
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      ) : (
        /* List View */
        <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
          <Table>
            <TableHeader className="bg-muted/30">
              <TableRow>
                <TableHead className="w-[80px]">Thumb</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Host Shop</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Scheduled</TableHead>
                <TableHead>Products</TableHead>
                <TableHead>Viewers</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {streams.map((stream, idx) => (
                <TableRow key={stream._id || stream.id} className="group hover:bg-muted/30 transition-colors">
                  <TableCell>
                    <div className="h-12 w-16 rounded-md overflow-hidden bg-muted">
                      <img
                        src={stream.thumbnail || 'https://images.unsplash.com/photo-1600607686527-6fb886090705?w=200&q=60'}
                        alt={stream.title}
                        className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                    </div>
                  </TableCell>
                  <TableCell>
                    <p className="font-semibold text-sm line-clamp-1">{stream.title}</p>
                    <p className="text-xs text-muted-foreground line-clamp-1">{stream.description}</p>
                  </TableCell>
                  <TableCell className="text-sm">{stream.shop?.name || 'Unknown'}</TableCell>
                  <TableCell>{getStatusBadge(stream.status)}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {stream.scheduledAt ? format(new Date(stream.scheduledAt), 'MMM d, h:mm a') : '-'}
                  </TableCell>
                  <TableCell className="text-sm">{stream.products?.length || 0}</TableCell>
                  <TableCell className="text-sm">{stream.viewers?.current || 0}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>
                          <Eye className="w-4 h-4 mr-2" /> Preview
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-red-600" onClick={() => handleDeleteStream(stream._id || stream.id)}>
                          <Trash className="w-4 h-4 mr-2" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Pagination */}
      <DataPagination
        currentPage={page}
        totalPages={totalPages}
        onPageChange={(newPage) => setPage(newPage)}
        totalItems={totalItems}
        itemsPerPage={limit}
        onItemsPerPageChange={(newLimit) => { setLimit(newLimit); setPage(1); }}
        label="streams"
      />

      {/* Schedule Stream Modal */}
      <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
        <DialogContent className="sm:max-w-[700px] p-0 overflow-hidden gap-0">
          <DialogHeader className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white p-6">
            <DialogTitle className="text-2xl font-bold flex items-center gap-2">
              <Calendar className="w-6 h-6" /> Schedule Live Stream
            </DialogTitle>
            <DialogDescription className="text-violet-100">
              Set up a new live shopping event.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateStream} className="flex flex-col max-h-[80vh]">
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Basic Info */}
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Select Shop (Host)</Label>
                    <Select value={selectedShop} onValueChange={setSelectedShop}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a shop" />
                      </SelectTrigger>
                      <SelectContent>
                        {shops.map(shop => (
                          <SelectItem key={shop.id || shop._id} value={shop.id || shop._id}>
                            {shop.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Stream Title</Label>
                    <Input
                      placeholder="Ex: Summer Collection Launch"
                      value={newStream.title}
                      onChange={e => setNewStream({ ...newStream, title: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea
                    placeholder="Describe what this stream is about..."
                    rows={3}
                    value={newStream.description}
                    onChange={e => setNewStream({ ...newStream, description: e.target.value })}
                  />
                </div>
              </div>

              {/* Schedule */}
              <div className="grid grid-cols-3 gap-4 p-4 bg-gray-50 rounded-lg border">
                <div className="space-y-2">
                  <Label>Date</Label>
                  <Input
                    type="date"
                    value={newStream.scheduledAt}
                    onChange={e => setNewStream({ ...newStream, scheduledAt: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Time</Label>
                  <Input
                    type="time"
                    value={newStream.startTime}
                    onChange={e => setNewStream({ ...newStream, startTime: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Duration (min)</Label>
                  <Select value={newStream.duration} onValueChange={val => setNewStream({ ...newStream, duration: val })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="30">30 Minutes</SelectItem>
                      <SelectItem value="45">45 Minutes</SelectItem>
                      <SelectItem value="60">60 Minutes</SelectItem>
                      <SelectItem value="90">90 Minutes</SelectItem>
                      <SelectItem value="120">2 Hours</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Products Selection */}
              {selectedShop && (
                <div className="space-y-3">
                  <Label>Feature Products ({selectedProducts.length} selected)</Label>
                  <div className="border rounded-lg h-48 overflow-y-auto p-2 grid grid-cols-2 md:grid-cols-3 gap-2 bg-gray-50/50">
                    {shopProducts.length === 0 ? (
                      <div className="col-span-full text-center py-8 text-muted-foreground text-sm">
                        No request products found for this shop.
                      </div>
                    ) : (
                      shopProducts.map(product => (
                        <div
                          key={product._id}
                          onClick={() => {
                            setSelectedProducts(prev =>
                              prev.includes(product._id)
                                ? prev.filter(id => id !== product._id)
                                : [...prev, product._id]
                            );
                          }}
                          className={`
                                                relative cursor-pointer group rounded-md border overflow-hidden transition-all
                                                ${selectedProducts.includes(product._id) ? 'ring-2 ring-violet-500 border-violet-500 bg-violet-50' : 'bg-white hover:border-violet-300'}
                                            `}
                        >
                          <div className="flex items-center gap-2 p-2">
                            <img src={product.images?.[0]?.url} alt="" className="w-10 h-10 rounded-md object-cover bg-gray-200" />
                            <div className="min-w-0">
                              <p className="text-xs font-medium truncate leading-tight">{product.name}</p>
                              <p className="text-xs text-muted-foreground">₹{product.basePrice}</p>
                            </div>
                          </div>
                          {selectedProducts.includes(product._id) && (
                            <div className="absolute top-1 right-1">
                              <CheckCircle className="w-4 h-4 text-violet-600 fill-white" />
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between p-4 border-t bg-gray-50">
              <div className="flex items-center gap-2">
                <Switch
                  id="chat-toggle"
                  checked={newStream.chatEnabled}
                  onCheckedChange={(c) => setNewStream({ ...newStream, chatEnabled: c })}
                />
                <Label htmlFor="chat-toggle" className="text-sm font-medium">Enable Chat</Label>
              </div>

              <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={() => setIsCreateModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="bg-violet-600 hover:bg-violet-700 text-white min-w-[140px]">
                  {uploading ? 'Scheduling...' : 'Schedule Stream'}
                </Button>
              </div>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminLiveStreamsPage;
