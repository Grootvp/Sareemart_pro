import { useState, useEffect } from 'react';
import {
  Plus, Search, Calendar, Percent, Edit, Trash2,
  Tag, Download, Filter, ArrowRight, MoreVertical,
  CheckCircle, Clock, AlertCircle, XCircle, BarChart3,
  Rocket
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { toast } from 'sonner';
import { getOffers, createOffer, updateOffer, deleteOffer } from '@/lib/services/offerService';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import { DataPagination } from '@/components/common/DataPagination';

const AdminOffersPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [offers, setOffers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 9,
    total: 0,
    pages: 1
  });

  // Dialog States
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingOffer, setEditingOffer] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    code: '',
    type: 'percentage', // percentage or fixed_amount
    value: '',
    minOrderAmount: '',
    startDate: '',
    endDate: '',
    usageLimit: '',
    isActive: true
  });

  const fetchOffers = async (page = 1) => {
    setLoading(true);
    try {
      const res = await getOffers();
      const allOffers = res.data?.offers || res.offers || [];
      setOffers(allOffers);
      setPagination(prev => ({
        ...prev,
        page,
        total: allOffers.length,
        pages: Math.ceil(allOffers.length / prev.limit)
      }));
    } catch (error) {
      console.error('Failed to fetch offers:', error);
      toast.error('Failed to load offers');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOffers(1);
  }, []);

  const handlePageChange = (newPage: number) => {
    setPagination(prev => ({ ...prev, page: newPage }));
  };

  const handleItemsPerPageChange = (newLimit: number) => {
    setPagination(prev => ({
      ...prev,
      limit: newLimit,
      page: 1,
      pages: Math.ceil(prev.total / newLimit)
    }));
  };

  const handleOpenDialog = (offer?: any) => {
    if (offer) {
      setEditingOffer(offer);
      setFormData({
        name: offer.name,
        description: offer.description || '',
        code: offer.code,
        type: offer.type,
        value: offer.value,
        minOrderAmount: offer.minOrderAmount || '',
        startDate: offer.startDate ? new Date(offer.startDate).toISOString().split('T')[0] : '',
        endDate: offer.endDate ? new Date(offer.endDate).toISOString().split('T')[0] : '',
        usageLimit: offer.usageLimit || '',
        isActive: offer.isActive ?? true
      });
    } else {
      setEditingOffer(null);
      setFormData({
        name: '',
        description: '',
        code: '',
        type: 'percentage',
        value: '',
        minOrderAmount: '',
        startDate: new Date().toISOString().split('T')[0],
        endDate: '',
        usageLimit: '',
        isActive: true
      });
    }
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.code || !formData.value) {
      toast.error('Please fill required fields');
      return;
    }

    try {
      if (editingOffer) {
        await updateOffer(editingOffer.id || editingOffer._id, formData);
        toast.success('Offer updated successfully');
      } else {
        await createOffer(formData);
        toast.success('Offer created successfully');
      }
      setIsDialogOpen(false);
      fetchOffers();
    } catch (error: any) {
      console.error('Offer submit error:', error);
      toast.error(error.response?.data?.error || 'Failed to save offer');
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this offer?')) {
      try {
        await deleteOffer(id);
        toast.success('Offer deleted successfully');
        fetchOffers();
      } catch (error: any) {
        toast.error('Failed to delete offer');
      }
    }
  };

  const getOfferStatus = (offer: any) => {
    const now = new Date();
    const start = new Date(offer.startDate);
    const end = new Date(offer.endDate);

    if (!offer.isActive) return 'disabled';
    if (now < start) return 'scheduled';
    if (now > end) return 'expired';
    if (offer.usageLimit && offer.usageCount >= offer.usageLimit) return 'max_used';
    return 'active';
  };

  const statusConfig: any = {
    active: { label: 'Active', color: 'bg-green-100 text-green-700 border-green-200', icon: CheckCircle },
    scheduled: { label: 'Scheduled', color: 'bg-blue-100 text-blue-700 border-blue-200', icon: Clock },
    expired: { label: 'Expired', color: 'bg-red-100 text-red-700 border-red-200', icon: AlertCircle },
    disabled: { label: 'Disabled', color: 'bg-gray-100 text-gray-700 border-gray-200', icon: XCircle },
    max_used: { label: 'Limit Reached', color: 'bg-orange-100 text-orange-700 border-orange-200', icon: AlertCircle },
  };

  const filteredOffers = offers.filter(o => {
    const matchesSearch = o.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.code.toLowerCase().includes(searchQuery.toLowerCase());
    const status = getOfferStatus(o);
    const matchesStatus = statusFilter === 'all' || status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const paginatedOffers = filteredOffers.slice(
    (pagination.page - 1) * pagination.limit,
    pagination.page * pagination.limit
  );

  const stats = [
    { label: 'Total Offers', value: offers.length, icon: Tag, color: 'text-indigo-600', bg: 'bg-indigo-50' },
    { label: 'Active', value: offers.filter(o => getOfferStatus(o) === 'active').length, icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'Scheduled', value: offers.filter(o => getOfferStatus(o) === 'scheduled').length, icon: Clock, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Expired', value: offers.filter(o => getOfferStatus(o) === 'expired').length, icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-50' },
  ];

  return (
    <div className="space-y-8 p-6 lg:p-10 bg-gray-50/30 min-h-screen">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black tracking-tight bg-gradient-to-r from-violet-700 via-purple-600 to-indigo-600 bg-clip-text text-transparent dark:from-violet-400 dark:via-purple-400 dark:to-indigo-400 flex items-center gap-3">
            <Rocket className="w-8 h-8 text-indigo-600" />
            Offers & Promotions
          </h1>
          <p className="text-gray-500 mt-2 text-lg">Create and manage high-converting promotional campaigns.</p>
        </div>
        <Button
          onClick={() => handleOpenDialog()}
          className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg hover:shadow-indigo-200 transition-all h-12 px-6 rounded-xl"
        >
          <Plus className="w-5 h-5 mr-2" />
          Create New Offer
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
          >
            <Card className="border-0 shadow-sm hover:shadow-md transition-shadow ring-1 ring-gray-100 overflow-hidden group">
              <CardContent className="p-6">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">{stat.label}</p>
                    <h3 className="text-3xl font-bold text-gray-900 mt-2 flex items-baseline gap-2">
                      {stat.value}
                      <span className="text-xs font-normal text-gray-400">Total</span>
                    </h3>
                  </div>
                  <div className={`p-3 rounded-2xl ${stat.bg} ${stat.color} group-hover:scale-110 transition-transform`}>
                    <stat.icon className="w-6 h-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search by code or name..."
            className="pl-10 h-11 bg-gray-50/50 border-gray-200 focus:bg-white transition-all rounded-xl"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex gap-3 w-full md:w-auto">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="h-11 w-full md:w-[180px] rounded-xl">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-gray-500" />
                <SelectValue placeholder="Status" />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="scheduled">Scheduled</SelectItem>
              <SelectItem value="expired">Expired</SelectItem>
              <SelectItem value="disabled">Disabled</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" className="h-11 rounded-xl gap-2">
            <Download className="w-4 h-4" /> Export
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 gap-4">
          <div className="relative w-12 h-12">
            <div className="absolute inset-0 rounded-full border-4 border-indigo-100"></div>
            <div className="absolute inset-0 rounded-full border-4 border-indigo-600 border-t-transparent animate-spin"></div>
          </div>
          <p className="text-gray-500 font-medium font-animate-pulse">Loading amazing deals...</p>
        </div>
      ) : filteredOffers.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-24 bg-white rounded-3xl border border-dashed border-gray-200 shadow-sm"
        >
          <div className="bg-indigo-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
            <Tag className="w-10 h-10 text-indigo-400" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900">No offers matching your search</h3>
          <p className="text-gray-500 mt-2 max-w-sm mx-auto">
            Try adjusting your filters or create a new promotional campaign to boost your sales.
          </p>
          <Button
            variant="outline"
            onClick={() => { setSearchQuery(''); setStatusFilter('all'); }}
            className="mt-8 rounded-xl"
          >
            Clear All Filters
          </Button>
        </motion.div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <AnimatePresence>
              {paginatedOffers.map((offer, idx) => {
                const status = getOfferStatus(offer);
                const config = statusConfig[status];
                const StatusIcon = config.icon;

                return (
                  <motion.div
                    key={offer.id || offer._id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ delay: idx * 0.05 }}
                    layout
                  >
                    <Card className="overflow-hidden group hover:shadow-2xl transition-all duration-300 border-0 shadow-lg bg-white ring-1 ring-gray-100 flex flex-col h-full">
                      <div className="p-6 flex-1">
                        <div className="flex items-start justify-between mb-6">
                          <div className="space-y-3">
                            <Badge variant="outline" className={`py-1 px-3 border-transparent ${config.color} flex items-center gap-1.5 rounded-full font-bold uppercase tracking-wider text-[10px]`}>
                              <StatusIcon className="w-3 h-3" />
                              {config.label}
                            </Badge>
                            <h3 className="text-xl font-bold text-gray-900 group-hover:text-indigo-600 transition-colors line-clamp-1">{offer.name}</h3>
                            <p className="text-sm text-gray-500 line-clamp-2 min-h-[40px] leading-relaxed">{offer.description}</p>
                          </div>
                          <div className="flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button variant="ghost" size="icon" className="h-9 w-9 rounded-full bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white" onClick={() => handleOpenDialog(offer)}>
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-9 w-9 rounded-full bg-red-50 text-red-600 hover:bg-red-600 hover:text-white" onClick={() => handleDelete(offer.id || offer._id)}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>

                        <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 mb-6 group-hover:bg-indigo-50 group-hover:border-indigo-100 transition-colors">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center text-indigo-600 border border-gray-100">
                              {offer.type === 'percentage' ? <Percent className="w-6 h-6" /> : <span className="font-bold">₹</span>}
                            </div>
                            <div>
                              <p className="text-2xl font-black text-gray-900">
                                {offer.type === 'percentage' ? `${offer.value}%` : `₹${offer.value}`}
                                <span className="text-sm font-medium text-gray-400 ml-1">OFF</span>
                              </p>
                              <code className="text-xs text-indigo-600 font-mono font-bold tracking-widest">{offer.code}</code>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-4">
                          <div className="space-y-2">
                            <div className="flex justify-between text-xs font-bold uppercase tracking-widest text-gray-400">
                              <span>Redemptions</span>
                              <span>{Math.round(((offer.usageCount || 0) / (offer.usageLimit || 100)) * 100)}%</span>
                            </div>
                            <Progress value={((offer.usageCount || 0) / (offer.usageLimit || 100)) * 100} className="h-2 rounded-full overflow-hidden bg-gray-100">
                              <div className="h-full bg-indigo-500 rounded-full" />
                            </Progress>
                            <div className="flex justify-between text-sm text-gray-600">
                              <span>{offer.usageCount || 0} used</span>
                              <span>{offer.usageLimit || '∞'} limit</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="p-4 bg-gray-50/50 border-t border-gray-100 flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2 text-gray-500 font-medium">
                          <Calendar className="w-4 h-4 text-indigo-500" />
                          <span>Expires {offer.endDate ? format(new Date(offer.endDate), 'MMM d, yyyy') : 'Never'}</span>
                        </div>
                        <Button variant="ghost" size="sm" className="text-indigo-600 hover:text-indigo-700 hover:bg-transparent p-0 flex items-center gap-1 group/btn font-bold">
                          View details <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                        </Button>
                      </div>
                    </Card>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          <DataPagination
            currentPage={pagination.page}
            totalPages={Math.ceil(filteredOffers.length / pagination.limit)}
            onPageChange={handlePageChange}
            totalItems={filteredOffers.length}
            itemsPerPage={pagination.limit}
            onItemsPerPageChange={handleItemsPerPageChange}
            label="offers"
          />
        </div>
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[650px] p-0 overflow-hidden rounded-3xl border-0 shadow-2xl">
          <DialogHeader className="bg-indigo-600 p-8 text-white">
            <DialogTitle className="text-3xl font-bold">{editingOffer ? 'Edit Campaign' : 'New Promotional Campaign'}</DialogTitle>
            <DialogDescription className="text-indigo-100 mt-2 text-lg">
              Define the parameters for your next breakthrough sale.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="flex flex-col">
            <div className="p-8 space-y-6 max-h-[60vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-gray-700 font-bold">Campaign Name</Label>
                  <Input
                    id="name"
                    placeholder="Ex: Diwali Mega Sale"
                    className="h-12 rounded-xl focus:ring-2 focus:ring-indigo-500"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="code" className="text-gray-700 font-bold">Coupon Code</Label>
                  <Input
                    id="code"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                    required
                    placeholder="SURPRISE50"
                    className="h-12 rounded-xl focus:ring-2 focus:ring-indigo-500 font-mono font-bold uppercase tracking-wider"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description" className="text-gray-700 font-bold">Headline / Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Tell your customers about the deal..."
                  className="rounded-xl focus:ring-2 focus:ring-indigo-500 min-h-[100px]"
                />
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-gray-700 font-bold">Discount Engine</Label>
                  <Select value={formData.type} onValueChange={(val) => setFormData({ ...formData, type: val })}>
                    <SelectTrigger className="h-12 rounded-xl">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="percentage">Percentage (%)</SelectItem>
                      <SelectItem value="fixed_amount">Fixed Amount (₹)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="value" className="text-gray-700 font-bold">Reward Value</Label>
                  <Input
                    id="value"
                    type="number"
                    value={formData.value}
                    onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                    required
                    min="0"
                    className="h-12 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6 p-6 bg-gray-50 rounded-2xl border border-gray-100">
                <div className="space-y-2">
                  <Label htmlFor="usageLimit" className="text-gray-700 font-bold">Total Redemption Limit</Label>
                  <Input id="usageLimit" type="number" placeholder="Leave empty for unlimited" value={formData.usageLimit} onChange={(e) => setFormData({ ...formData, usageLimit: e.target.value })} min="0" className="h-11 rounded-lg bg-white" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="minOrderAmount" className="text-gray-700 font-bold">Threshold (Min Order)</Label>
                  <Input id="minOrderAmount" type="number" placeholder="e.g. 999" value={formData.minOrderAmount} onChange={(e) => setFormData({ ...formData, minOrderAmount: e.target.value })} min="0" className="h-11 rounded-lg bg-white" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="startDate" className="text-gray-700 font-bold">Activation Date</Label>
                  <Input id="startDate" type="date" value={formData.startDate} onChange={(e) => setFormData({ ...formData, startDate: e.target.value })} required className="h-11 rounded-lg" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="endDate" className="text-gray-700 font-bold">Expiration Date</Label>
                  <Input id="endDate" type="date" value={formData.endDate} onChange={(e) => setFormData({ ...formData, endDate: e.target.value })} required className="h-11 rounded-lg" />
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-indigo-50 rounded-2xl">
                <div className="space-y-0.5">
                  <p className="font-bold text-indigo-900">Campaign Status</p>
                  <p className="text-xs text-indigo-600">Immediate activation upon saving</p>
                </div>
                <Switch
                  checked={formData.isActive}
                  onCheckedChange={(val: boolean) => setFormData({ ...formData, isActive: val })}
                />
              </div>
            </div>

            <DialogFooter className="p-8 border-t bg-gray-50 rounded-b-3xl">
              <Button type="button" variant="ghost" className="font-bold text-gray-500" onClick={() => setIsDialogOpen(false)}>Discard</Button>
              <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700 h-12 px-8 rounded-xl font-bold shadow-lg shadow-indigo-100 min-w-[180px]">
                {editingOffer ? 'Save Changes' : 'Launch Campaign'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminOffersPage;
