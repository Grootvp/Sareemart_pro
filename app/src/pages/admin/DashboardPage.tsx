import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  TrendingUp,
  Users,
  Store,
  Package,
  ShoppingCart,
  ArrowUpRight,
  ArrowDownRight,
  MoreHorizontal,
  DollarSign,
  Download,
  Calendar as CalendarIcon,
  FileText,
  BarChart3,
  PieChart,
  Activity
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart as RePieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { toast } from 'sonner';

import {
  getAdminDashboardStats,
  getAdminSalesChart,
  getRecentOrders,
  getCategoryStats,
  getPaymentMethodStats
} from '@/lib/services/adminService';
import { getProducts } from '@/lib/services/productService';

const AdminDashboardPage = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<any>({});
  const [salesData, setSalesData] = useState<any[]>([]);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [topProducts, setTopProducts] = useState<any[]>([]);
  const [categoryStats, setCategoryStats] = useState<any[]>([]);
  const [paymentStats, setPaymentStats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Report Generation State
  const [reportType, setReportType] = useState('sales');
  const [reportFormat, setReportFormat] = useState('csv');
  const [reportDateFrom, setReportDateFrom] = useState('');
  const [reportDateTo, setReportDateTo] = useState('');
  const [reportLoading, setReportLoading] = useState(false);
  const [reportDialogOpen, setReportDialogOpen] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsRes, salesRes, ordersRes, productsRes, catRes, payRes] = await Promise.all([
        getAdminDashboardStats(),
        getAdminSalesChart(30),
        getRecentOrders(),
        getProducts({ limit: 5, sort: '-salesCount' }),
        getCategoryStats(),
        getPaymentMethodStats()
      ]);

      setStats(statsRes.data?.stats || statsRes.stats || {});
      setSalesData(salesRes.data?.salesData || salesRes.salesData || []);
      setRecentOrders(ordersRes.data?.orders || ordersRes.orders || []);
      setTopProducts(productsRes.data?.products || productsRes.products || []);
      setCategoryStats(catRes.data?.categoryStats || []);
      setPaymentStats(payRes.data?.paymentStats || []);

    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDownloadReport = async () => {
    setReportLoading(true);
    try {
      // Simulate API call for report generation
      // In a real app, this would hit /api/admin/reports/download
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Client-side CSV generation for demo
      const headers = ['Date', 'Type', 'Value'];
      const rows = [
        ['2024-02-01', reportType, '1000'],
        ['2024-02-02', reportType, '1200'],
        ['2024-02-03', reportType, '1100'],
      ];

      const csvContent = "data:text/csv;charset=utf-8,"
        + headers.join(",") + "\n"
        + rows.map(e => e.join(",")).join("\n");

      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `${reportType}_report_${new Date().toISOString().split('T')[0]}.${reportFormat}`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success(`${reportType} report downloaded successfully`);
      setReportDialogOpen(false);
    } catch (error) {
      console.error('Report generation failed:', error);
      toast.error('Failed to generate report');
    } finally {
      setReportLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'delivered': return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
      case 'processing': return 'text-blue-500 bg-blue-500/10 border-blue-500/20';
      case 'shipped': return 'text-indigo-500 bg-indigo-500/10 border-indigo-500/20';
      case 'cancelled': return 'text-rose-500 bg-rose-500/10 border-rose-500/20';
      default: return 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20';
    }
  };

  const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff8042', '#00C49F'];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight bg-gradient-to-r from-violet-700 via-purple-600 to-indigo-600 bg-clip-text text-transparent dark:from-violet-400 dark:via-purple-400 dark:to-indigo-400">
            Dashboard
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Platform overview and performance metrics.</p>
        </div>
        <div className="flex items-center gap-2">
          <Dialog open={reportDialogOpen} onOpenChange={setReportDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="rounded-xl gap-2 font-semibold hover:border-violet-300">
                <Download className="h-4 w-4" />
                Download Report
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Generate Report</DialogTitle>
                <DialogDescription>
                  Select report type and date range to download.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="type">Report Type</Label>
                  <Select value={reportType} onValueChange={setReportType}>
                    <SelectTrigger id="type">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sales">Sales Report</SelectItem>
                      <SelectItem value="orders">Orders Report</SelectItem>
                      <SelectItem value="customers">Customers Report</SelectItem>
                      <SelectItem value="vendors">Vendor Performance</SelectItem>
                      <SelectItem value="products">Product Performance</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="from">From</Label>
                    <Input
                      id="from"
                      type="date"
                      value={reportDateFrom}
                      onChange={(e) => setReportDateFrom(e.target.value)}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="to">To</Label>
                    <Input
                      id="to"
                      type="date"
                      value={reportDateTo}
                      onChange={(e) => setReportDateTo(e.target.value)}
                    />
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="format">Format</Label>
                  <Select value={reportFormat} onValueChange={setReportFormat}>
                    <SelectTrigger id="format">
                      <SelectValue placeholder="Select format" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="csv">CSV</SelectItem>
                      <SelectItem value="xlsx">Excel</SelectItem>
                      <SelectItem value="pdf">PDF</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setReportDialogOpen(false)}>Cancel</Button>
                <Button onClick={handleDownloadReport} disabled={reportLoading}>
                  {reportLoading ? (
                    <span className="flex items-center gap-2"> Generating...</span>
                  ) : (
                    <span className="flex items-center gap-2"> <Download className="h-4 w-4" /> Download</span>
                  )}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Button
            onClick={() => navigate('/admin/analytics')}
            className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white font-bold rounded-xl shadow-md shadow-violet-500/30 gap-2"
          >
            <BarChart3 className="h-4 w-4" />
            View Analytics
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            title: "Total Revenue",
            value: `₹${(stats.totalRevenue || 0).toLocaleString()}`,
            trend: "+12.5%",
            trendUp: true,
            icon: DollarSign,
            color: "text-white",
            bg: "from-violet-500 to-purple-600"
          },
          {
            title: "Total Orders",
            value: (stats.totalOrders || 0).toLocaleString(),
            trend: "+8.2%",
            trendUp: true,
            icon: ShoppingCart,
            color: "text-white",
            bg: "from-blue-500 to-indigo-600"
          },
          {
            title: "Total Products",
            value: (stats.totalProducts || 0).toLocaleString(),
            trend: "+2.4%",
            trendUp: true,
            icon: Package,
            color: "text-white",
            bg: "from-amber-500 to-orange-500"
          },
          {
            title: "Active Users",
            value: (stats.totalUsers || 0).toLocaleString(),
            trend: "+4.5%",
            trendUp: true,
            icon: Users,
            color: "text-white",
            bg: "from-emerald-500 to-teal-600"
          }
        ].map((stat, i) => (
          <Card key={i} className="border-0 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden relative">
            <div className={`absolute inset-0 opacity-[0.04] bg-gradient-to-br ${stat.bg}`} />
            <CardContent className="p-6 relative">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">{stat.title}</p>
                  <h3 className="text-3xl font-black text-gray-900 dark:text-white mt-1.5 tracking-tight">{stat.value}</h3>
                </div>
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center bg-gradient-to-br ${stat.bg} shadow-lg`}>
                  <stat.icon className={`w-5 h-5 ${stat.color}`} />
                </div>
              </div>
              <div className="flex items-center mt-4 text-xs">
                <span className={`flex items-center font-bold ${stat.trendUp ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {stat.trendUp ? <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" /> : <ArrowDownRight className="w-3.5 h-3.5 mr-0.5" />}
                  {stat.trend}
                </span>
                <span className="text-gray-400 dark:text-gray-500 ml-1.5">vs last month</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-7 gap-6">
        {/* Sales Chart */}
        <Card className="lg:col-span-4 border-0 shadow-md">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="font-black">Sales Overview</CardTitle>
                <CardDescription>Monthly revenue performance</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={salesData}>
                  <defs>
                    <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis
                    dataKey="_id"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: 'hsl(var(--muted-foreground))' }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: 'hsl(var(--muted-foreground))' }}
                    tickFormatter={(value) => `₹${value}`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      borderColor: 'hsl(var(--border))',
                      borderRadius: '8px'
                    }}
                    formatter={(value: number) => [`₹${value.toLocaleString()}`, 'Revenue']}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#8b5cf6"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorSales)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Sales by Category Pie Chart */}
        <Card className="lg:col-span-3 border-0 shadow-md">
          <CardHeader>
            <CardTitle className="font-black">Sales by Category</CardTitle>
            <CardDescription>Revenue distribution</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <RePieChart>
                  <Pie
                    data={categoryStats}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {categoryStats.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => [`₹${value.toLocaleString()}`, 'Revenue']} />
                  <Legend />
                </RePieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Products */}
        <Card className="border-0 shadow-md">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Top Products</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => navigate('/admin/products')}>View All</Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topProducts.length === 0 ? (
                <div className="text-center py-4 text-muted-foreground">No trending products.</div>
              ) : (
                topProducts.map((product) => (
                  <div key={product.id || product._id} className="flex items-center justify-between group p-2 hover:bg-muted/50 rounded-lg transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="relative w-12 h-12 rounded-lg overflow-hidden border">
                        <img
                          src={product.images?.[0]?.url || '/placeholder-product.jpg'}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <p className="font-medium line-clamp-1">{product.name}</p>
                        <p className="text-xs text-muted-foreground">{product.shop?.name || product.category?.name}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold">₹{product.basePrice?.toLocaleString()}</p>
                      <Badge variant="outline" className="mt-1 text-xs">{(product.inventory?.quantity || 0) > 0 ? 'In Stock' : 'Out of Stock'}</Badge>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Payment Methods */}
        <Card className="border-0 shadow-md">
          <CardHeader>
            <CardTitle className="font-black">Payment Methods</CardTitle>
            <CardDescription>Transaction volume by method</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={paymentStats}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="_id" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Transactions" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Orders */}
      <Card className="border-0 shadow-md">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="font-black">Recent Orders</CardTitle>
              <CardDescription>Latest transactions across the platform</CardDescription>
            </div>
            <Button variant="outline" onClick={() => navigate('/admin/orders')} className="rounded-xl font-semibold">View All Orders</Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="relative overflow-x-auto">
            {loading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : recentOrders.length === 0 ? (
              <div className="text-center py-4 text-muted-foreground">No recent orders.</div>
            ) : (
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-muted-foreground uppercase bg-muted/50">
                  <tr>
                    <th className="px-4 py-3 rounded-l-lg">Order ID</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Items</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 rounded-r-lg text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.id || order._id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3 font-medium">#{order.orderNumber || order._id?.substring(0, 8)}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Avatar className="w-6 h-6">
                            <AvatarImage src={order.user?.avatar} />
                            <AvatarFallback>{order.user?.name?.charAt(0)}</AvatarFallback>
                          </Avatar>
                          {order.user?.name || 'Guest'}
                        </div>
                      </td>
                      <td className="px-4 py-3">{order.items?.length || 0} items</td>
                      <td className="px-4 py-3 font-medium">₹{(order.total || 0).toLocaleString()}</td>
                      <td className="px-4 py-3">
                        <Badge variant="outline" className={`${getStatusColor(order.status)} border`}>
                          {order.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button variant="ghost" size="icon" onClick={() => navigate(`/account/orders/${order.id || order._id}`)}>
                          <ArrowUpRight className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminDashboardPage;
