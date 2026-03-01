import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Filter,
  MoreHorizontal,
  Store,
  Plus,
  Star,
  MapPin,
  CheckCircle,
  XCircle,
  Clock,
  Eye,
  Grid,
  List as ListIcon,
  Upload,
  Phone,
  Mail,
  Edit,
  Trash
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

import { getPendingShops, verifyShop, getAdminDashboardStats, createShop } from '@/lib/services/adminService';
import { getShops } from '@/lib/services/shopService';
import { DataPagination } from '@/components/common/DataPagination';

const AdminShopsPage = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>(() => {
    return (localStorage.getItem('shopsViewMode') as 'list' | 'grid') || 'grid';
  });
  const [shops, setShops] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>({});

  // Pagination State
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalShops, setTotalShops] = useState(0);

  // Dialog State
  const [isAddShopOpen, setIsAddShopOpen] = useState(false);
  const [isCreatingShop, setIsCreatingShop] = useState(false);

  // New Shop Form State
  const [newShop, setNewShop] = useState({
    name: '',
    ownerName: '',
    email: '',
    phone: '',
    description: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    pincode: '',
    country: 'India',
    gstNumber: '',
    registrationNumber: '',
    commissionPercentage: 10,
    category: 'Clothing',
    status: 'active',
    isFeatured: false,
    isVerified: true
  });

  const fetchStats = async () => {
    try {
      const res = await getAdminDashboardStats();
      setStats(res.data?.stats || res.stats || {});
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const fetchShops = async () => {
    setLoading(true);
    try {
      let res;
      if (activeTab === 'pending') {
        res = await getPendingShops({ page, limit });
      } else {
        const params: any = { page, limit };
        if (activeTab !== 'all') params.status = activeTab;
        if (searchQuery) params.search = searchQuery;
        res = await getShops(params);
      }

      setShops(res.data?.shops || res.shops || []);
      if (res.data?.pagination) {
        setTotalPages(res.data.pagination.pages);
        setTotalShops(res.data.pagination.total);
      }
    } catch (error) {
      console.error('Failed to fetch shops:', error);
      toast.error('Failed to load shops');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    localStorage.setItem('shopsViewMode', viewMode);
  }, [viewMode]);

  useEffect(() => {
    fetchStats();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchShops();
    }, 300);
    return () => clearTimeout(timer);
  }, [activeTab, page, limit, searchQuery]);

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  const handleItemsPerPageChange = (newLimit: number) => {
    setLimit(newLimit);
    setPage(1);
  };

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    setPage(1);
  };

  const handleCreateShop = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreatingShop(true);
    try {
      await createShop(newShop);
      toast.success('Shop created successfully');
      setIsAddShopOpen(false);
      // Reset form
      setNewShop({
        name: '', ownerName: '', email: '', phone: '', description: '',
        addressLine1: '', addressLine2: '', city: '', state: '', pincode: '', country: 'India',
        gstNumber: '', registrationNumber: '', commissionPercentage: 10, category: 'Clothing',
        status: 'active', isFeatured: false, isVerified: true
      });
      fetchShops();
      fetchStats(); // Update pending counts etc
    } catch (error: any) {
      console.error('Failed to create shop:', error);
      toast.error(error.response?.data?.error || 'Failed to create shop');
    } finally {
      setIsCreatingShop(false);
    }
  };

  const handleVerify = async (id: string, status: 'verified' | 'rejected') => {
    try {
      await verifyShop(id, { status });
      toast.success(`Shop ${status} successfully`);
      fetchShops();
      fetchStats();
    } catch (error) {
      console.error('Failed to update shop:', error);
      toast.error('Action failed');
    }
  };

  const filteredShops = shops;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'verified': return <Badge className="bg-emerald-500 hover:bg-emerald-600"><CheckCircle className="w-3 h-3 mr-1" />Verified</Badge>;
      case 'active': return <Badge className="bg-emerald-500 hover:bg-emerald-600"><CheckCircle className="w-3 h-3 mr-1" />Active</Badge>;
      case 'pending': return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 hover:bg-yellow-200"><Clock className="w-3 h-3 mr-1" />Pending</Badge>;
      case 'rejected': return <Badge variant="destructive"><XCircle className="w-3 h-3 mr-1" />Rejected</Badge>;
      case 'inactive': return <Badge variant="secondary"><Clock className="w-3 h-3 mr-1" />Inactive</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight bg-gradient-to-r from-violet-700 via-purple-600 to-indigo-600 bg-clip-text text-transparent dark:from-violet-400 dark:via-purple-400 dark:to-indigo-400">
            Shops Management
          </h1>
          <p className="text-muted-foreground mt-1">Manage vendor shops, approvals, and performance.</p>
        </div>
        <Button onClick={() => setIsAddShopOpen(true)} className="shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5">
          <Plus className="w-4 h-4 mr-2" />
          Add Shop
        </Button>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Shops</p>
                <div className="flex items-baseline gap-2">
                  <p className="text-3xl font-bold mt-2">{stats.totalShops || 0}</p>
                  <span className="text-xs text-emerald-600 font-medium">+5%</span>
                </div>
              </div>
              <div className="p-3 bg-violet-100 dark:bg-violet-900/30 rounded-xl">
                <Store className="w-6 h-6 text-violet-600 dark:text-violet-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Pending Approval</p>
                <div className="flex items-baseline gap-2">
                  <p className="text-3xl font-bold mt-2">{stats.pendingShops || 0}</p>
                </div>
              </div>
              <div className="p-3 bg-yellow-100 dark:bg-yellow-900/30 rounded-xl">
                <Clock className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        {/* Placeholder stats for layout consistency */}
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Shops</p>
                <p className="text-3xl font-bold mt-2">{stats.totalShops - (stats.pendingShops || 0)}</p>
              </div>
              <div className="p-3 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl">
                <CheckCircle className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Revenue</p>
                <p className="text-3xl font-bold mt-2">₹{(stats.totalRevenue || 0).toLocaleString()}</p>
              </div>
              <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-xl">
                <Star className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Area */}
      <Card className="border shadow-sm overflow-hidden bg-transparent border-0 shadow-none">

        {/* Toolbar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 bg-white dark:bg-gray-900 p-4 rounded-xl border shadow-sm">
          <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full md:w-auto">
            <TabsList className="bg-gray-100 dark:bg-gray-800">
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="verified">Verified</TabsTrigger>
              <TabsTrigger value="pending">Pending</TabsTrigger>
              <TabsTrigger value="rejected">Rejected</TabsTrigger>
            </TabsList>
          </Tabs>
          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search shops..."
                className="pl-10 bg-white dark:bg-gray-950"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex items-center border rounded-md bg-white dark:bg-gray-950 p-1">
              <Button
                variant="ghost"
                size="sm"
                className={`h-8 px-2 ${viewMode === 'list' ? 'bg-gray-100 dark:bg-gray-800 text-foreground' : 'text-muted-foreground'}`}
                onClick={() => setViewMode('list')}
              >
                <ListIcon className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className={`h-8 px-2 ${viewMode === 'grid' ? 'bg-gray-100 dark:bg-gray-800 text-foreground' : 'text-muted-foreground'}`}
                onClick={() => setViewMode('grid')}
              >
                <Grid className="w-4 h-4" />
              </Button>
            </div>
            <Button variant="outline" size="icon">
              <Filter className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-12">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
            <p className="mt-4 text-muted-foreground animate-pulse">Loading shops...</p>
          </div>
        ) : filteredShops.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center bg-white dark:bg-gray-900 rounded-xl border border-dashed">
            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-full mb-4">
              <Store className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">No shops found</h3>
            <p className="text-muted-foreground max-w-sm mt-1 mb-4">
              Try adjusting your search or add a new shop to get started.
            </p>
            <Button onClick={() => setIsAddShopOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Shop
            </Button>
          </div>
        ) : (
          <AnimatePresence mode='wait'>
            {viewMode === 'grid' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredShops.map((shop, index) => (
                  <motion.div
                    key={shop.id || shop._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card className="overflow-hidden hover:shadow-xl transition-all duration-300 group hover:-translate-y-1 bg-white dark:bg-gray-900 border-border/50">
                      <div className="relative h-32 overflow-hidden">
                        <img
                          src={shop.banner || '/placeholder-banner.jpg'}
                          alt={shop.name}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&q=80';
                          }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                        <div className="absolute top-3 right-3">
                          {getStatusBadge(shop.verificationStatus || 'pending')}
                        </div>
                        <div className="absolute -bottom-8 left-6">
                          <Avatar className="w-16 h-16 border-4 border-white dark:border-gray-900 shadow-md">
                            <AvatarImage src={shop.logo} />
                            <AvatarFallback className="text-xl bg-orange-100 text-orange-600 font-bold">{shop.name?.charAt(0)}</AvatarFallback>
                          </Avatar>
                        </div>
                      </div>
                      <CardContent className="pt-10 pb-6 px-6">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h3 className="font-bold text-lg leading-tight group-hover:text-primary transition-colors">{shop.name}</h3>
                            <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                              <MapPin className="w-3 h-3" />
                              {shop.city || 'Location N/A'}, {shop.state}
                            </p>
                          </div>
                          <div className="flex items-center gap-1 bg-yellow-50 dark:bg-yellow-900/20 px-2 py-1 rounded-md">
                            <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                            <span className="font-bold text-sm text-yellow-700 dark:text-yellow-400">
                              {typeof shop.rating === 'object' ? shop.rating?.average || 0 : shop.rating || 0}
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-2 mt-6 py-4 border-t border-b border-dashed">
                          <div className="text-center">
                            <p className="font-bold text-gray-900 dark:text-gray-100">{shop.totalProducts || 0}</p>
                            <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Products</p>
                          </div>
                          <div className="text-center border-l border-r border-dashed">
                            <p className="font-bold text-gray-900 dark:text-gray-100">{shop.totalSales || 0}</p>
                            <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Sales</p>
                          </div>
                          <div className="text-center">
                            <p className="font-bold text-gray-900 dark:text-gray-100">{shop.followers || 0}</p>
                            <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">Followers</p>
                          </div>
                        </div>

                        <div className="flex gap-3 mt-6">
                          <Button
                            variant="outline"
                            size="sm"
                            className="flex-1 font-medium"
                            onClick={() => navigate(`/shop/${shop.slug || shop._id}`)} // Navigate to public shop page
                          >
                            <Eye className="w-4 h-4 mr-2" />
                            Details
                          </Button>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="bg-gray-50 dark:bg-gray-800">
                                <MoreHorizontal className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => toast.info('Edit Shop feature coming soon')}>
                                <Edit className="w-4 h-4 mr-2" /> Edit Shop
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => navigate(`/admin/products?shopId=${shop._id}`)}>
                                View Products
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => navigate(`/admin/orders?shopId=${shop._id}`)}>
                                View Orders
                              </DropdownMenuItem>
                              {shop.verificationStatus === 'pending' && (
                                <>
                                  <DropdownMenuItem
                                    className="text-emerald-600 cursor-pointer focus:text-emerald-600"
                                    onClick={() => handleVerify(shop.id || shop._id, 'verified')}
                                  >
                                    <CheckCircle className="w-4 h-4 mr-2" /> Approve
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    className="text-red-600 cursor-pointer focus:text-red-600"
                                    onClick={() => handleVerify(shop.id || shop._id, 'rejected')}
                                  >
                                    <XCircle className="w-4 h-4 mr-2" /> Reject
                                  </DropdownMenuItem>
                                </>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="bg-white dark:bg-gray-900 rounded-xl border shadow-sm overflow-hidden">
                {filteredShops.map((shop, index) => (
                  <motion.div
                    key={shop.id || shop._id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.03 }}
                    className="flex items-center gap-4 p-4 border-b last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                  >
                    <div className="h-12 w-12 rounded-lg bg-gray-100 overflow-hidden shrink-0 border">
                      <img src={shop.logo} className="w-full h-full object-cover" alt="" />
                    </div>
                    <div className="flex-1 min-w-0 grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-gray-100 truncate">{shop.name}</p>
                        <p className="text-sm text-muted-foreground truncate">{shop.owner?.name || shop.owner?.email}</p>
                      </div>
                      <div className="hidden md:block">
                        <div className="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-400">
                          <MapPin className="w-3 h-3" />
                          {shop.city || 'N/A'}
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">Joined {new Date(shop.createdAt || Date.now()).toLocaleDateString()}</p>
                      </div>
                      <div className="hidden md:flex items-center gap-6">
                        <div>
                          <p className="font-medium">{shop.totalProducts || 0}</p>
                          <p className="text-xs text-muted-foreground">Prods</p>
                        </div>
                        <div>
                          <p className="font-medium text-emerald-600">₹{(shop.totalRevenue || 0).toLocaleString()}</p>
                          <p className="text-xs text-muted-foreground">Rev</p>
                        </div>
                      </div>
                      <div className="flex items-center justify-end gap-3">
                        {getStatusBadge(shop.verificationStatus || shop.status)}
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => toast.info('Edit Shop feature coming soon')}>Edit Details</DropdownMenuItem>
                            <DropdownMenuItem className="text-red-600"><Trash className="w-4 h-4 mr-2" /> Delete</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </AnimatePresence>
        )}

        {/* Pagination Footer */}
        <DataPagination
          currentPage={page}
          totalPages={totalPages}
          onPageChange={handlePageChange}
          totalItems={totalShops}
          itemsPerPage={limit}
          onItemsPerPageChange={handleItemsPerPageChange}
          label="shops"
        />


      </Card>

      {/* Add Shop Dialog */}
      <Dialog open={isAddShopOpen} onOpenChange={setIsAddShopOpen}>
        <DialogContent className="sm:max-w-[800px] max-h-[90vh] p-0 flex flex-col gap-0 overflow-hidden">
          <DialogHeader className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white p-6 shrink-0">
            <DialogTitle className="text-2xl font-bold flex items-center gap-2">
              <Store className="w-6 h-6" /> Register New Shop
            </DialogTitle>
            <DialogDescription className="text-violet-100">
              Enter shop details to create a new vendor account.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateShop} className="flex flex-col flex-1 overflow-hidden">
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Left Column: Shop Info */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-gray-900 border-b pb-2">Shop Information</h3>
                  <div className="space-y-2">
                    <Label>Shop Name <span className="text-red-500">*</span></Label>
                    <Input
                      value={newShop.name}
                      onChange={(e) => setNewShop({ ...newShop, name: e.target.value })}
                      placeholder="Ex: Royal Silk House"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Category</Label>
                    <Select value={newShop.category} onValueChange={(val) => setNewShop({ ...newShop, category: val })}>
                      <SelectTrigger><SelectValue placeholder="Select Category" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Clothing">Clothing</SelectItem>
                        <SelectItem value="Accessories">Accessories</SelectItem>
                        <SelectItem value="Fabric">Fabric</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Description</Label>
                    <Textarea
                      value={newShop.description}
                      onChange={(e) => setNewShop({ ...newShop, description: e.target.value })}
                      placeholder="Brief about the shop..."
                      rows={3}
                    />
                  </div>
                </div>

                {/* Right Column: Owner Info */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-gray-900 border-b pb-2">Owner Details</h3>
                  <div className="space-y-2">
                    <Label>Owner Name <span className="text-red-500">*</span></Label>
                    <Input
                      value={newShop.ownerName}
                      onChange={(e) => setNewShop({ ...newShop, ownerName: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Owner Email <span className="text-red-500">*</span></Label>
                    <Input
                      type="email"
                      value={newShop.email}
                      onChange={(e) => setNewShop({ ...newShop, email: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Phone Number</Label>
                    <Input
                      value={newShop.phone}
                      onChange={(e) => setNewShop({ ...newShop, phone: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-semibold text-gray-900 border-b pb-2">Business & Address</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>GST Number</Label>
                    <Input
                      value={newShop.gstNumber}
                      onChange={(e) => setNewShop({ ...newShop, gstNumber: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Commission (%)</Label>
                    <Input
                      type="number"
                      value={newShop.commissionPercentage}
                      onChange={(e) => setNewShop({ ...newShop, commissionPercentage: Number(e.target.value) })}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Address Line 1</Label>
                  <Input
                    value={newShop.addressLine1}
                    onChange={(e) => setNewShop({ ...newShop, addressLine1: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div><Label>City</Label><Input value={newShop.city} onChange={e => setNewShop({ ...newShop, city: e.target.value })} /></div>
                  <div><Label>State</Label><Input value={newShop.state} onChange={e => setNewShop({ ...newShop, state: e.target.value })} /></div>
                  <div><Label>Pincode</Label><Input value={newShop.pincode} onChange={e => setNewShop({ ...newShop, pincode: e.target.value })} /></div>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border">
                <div>
                  <Label className="text-base">Shop Status</Label>
                  <p className="text-xs text-muted-foreground">Immediately activate this shop upon creation.</p>
                </div>
                <Switch
                  checked={newShop.status === 'active'}
                  onCheckedChange={(checked) => setNewShop({ ...newShop, status: checked ? 'active' : 'inactive' })}
                />
              </div>
            </div>

            <DialogFooter className="p-4 border-t bg-gray-50 shrink-0 gap-2 m-0">
              <Button type="button" variant="outline" onClick={() => setIsAddShopOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={isCreatingShop} className="bg-violet-600 hover:bg-violet-700 text-white">
                {isCreatingShop ? 'Creating...' : 'Create Shop'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div >
  );
};

export default AdminShopsPage;
