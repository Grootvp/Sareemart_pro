import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, Legend, LineChart, Line,
} from 'recharts';
import {
  TrendingUp, TrendingDown, DollarSign, ShoppingCart, Users, Package,
  ArrowUpRight, ArrowDownRight, RefreshCw, Download, Calendar,
  BarChart2, Activity,
} from 'lucide-react';
import { getAdminDashboardStats } from '@/lib/services/adminService';
import { formatCurrency } from '@/lib/utils';
import { motion } from 'framer-motion';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const PLACEHOLDER_MONTHLY = MONTHS.map((m, i) => ({
  month: m,
  revenue: Math.round(40000 + Math.sin(i / 2) * 20000 + i * 3000 + Math.random() * 8000),
  orders: Math.round(80 + Math.cos(i / 2) * 30 + i * 8 + Math.random() * 20),
  users: Math.round(120 + i * 25 + Math.random() * 40),
  products: Math.round(300 + i * 20 + Math.random() * 30),
}));

const CATEGORY_COLORS = ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#ec4899'];
const PLACEHOLDER_CATEGORIES = [
  { name: 'Silk Sarees', value: 34, revenue: 284000 },
  { name: 'Cotton Sarees', value: 22, revenue: 142000 },
  { name: 'Designer', value: 18, revenue: 218000 },
  { name: 'Casual', value: 12, revenue: 84000 },
  { name: 'Wedding', value: 9, revenue: 196000 },
  { name: 'Others', value: 5, revenue: 52000 },
];

const CustomTooltip = ({ active, payload, label, isCurrency = false }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-800 p-4 min-w-[160px]">
      <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2">{label}</p>
      {payload.map((p: any, i: number) => (
        <div key={i} className="flex items-center gap-2 mb-1">
          <div className="w-2.5 h-2.5 rounded-full" style={{ background: p.color }} />
          <span className="text-xs text-gray-600 dark:text-gray-300 capitalize">{p.name}:</span>
          <span className="text-xs font-bold text-gray-900 dark:text-white ml-auto pl-2">
            {isCurrency ? `₹${p.value.toLocaleString()}` : p.value.toLocaleString()}
          </span>
        </div>
      ))}
    </div>
  );
};

const StatCard = ({
  title, value, sub, icon: Icon, color, trend, trendValue, delay = 0,
}: {
  title: string; value: string; sub: string; icon: any; color: string; trend: 'up' | 'down'; trendValue: string; delay?: number;
}) => (
  <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}>
    <Card className="border-0 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 overflow-hidden relative">
      <div className={`absolute inset-0 opacity-5 bg-gradient-to-br ${color}`} />
      <CardContent className="p-6 relative">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">{title}</p>
            <p className="text-3xl font-black text-gray-900 dark:text-white mt-1.5 tracking-tight">{value}</p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{sub}</p>
          </div>
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center bg-gradient-to-br ${color} shadow-lg`}>
            <Icon className="w-5.5 h-5.5 text-white" />
          </div>
        </div>
        <div className={`mt-4 flex items-center gap-1.5 text-xs font-bold ${trend === 'up' ? 'text-emerald-600' : 'text-red-500'}`}>
          {trend === 'up'
            ? <ArrowUpRight className="w-3.5 h-3.5" />
            : <ArrowDownRight className="w-3.5 h-3.5" />}
          {trendValue} vs last month
        </div>
      </CardContent>
    </Card>
  </motion.div>
);

const AdminAnalyticsPage = () => {
  const [stats, setStats] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState<'3m' | '6m' | '12m'>('6m');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await getAdminDashboardStats();
        setStats(res.data?.stats || res.stats || {});
      } catch {
        // use placeholders
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const slicedData = (() => {
    const n = range === '3m' ? 3 : range === '6m' ? 6 : 12;
    return PLACEHOLDER_MONTHLY.slice(-n);
  })();

  const totalRevenue = slicedData.reduce((a, d) => a + d.revenue, 0);
  const totalOrders = slicedData.reduce((a, d) => a + d.orders, 0);
  const totalUsers = slicedData.reduce((a, d) => a + d.users, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight bg-gradient-to-r from-violet-700 via-purple-600 to-indigo-600 bg-clip-text text-transparent dark:from-violet-400 dark:via-purple-400 dark:to-indigo-400">
            Analytics
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Deep insights into platform performance</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-1 gap-1">
            {(['3m', '6m', '12m'] as const).map(r => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${range === r ? 'bg-violet-600 text-white shadow-sm' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}
              >
                {r.toUpperCase()}
              </button>
            ))}
          </div>
          <Button variant="outline" size="sm" className="rounded-xl gap-1.5 font-semibold">
            <Download className="w-3.5 h-3.5" /> Export
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="Total Revenue" value={`₹${(totalRevenue / 100000).toFixed(1)}L`} sub="Gross sales value" icon={DollarSign} color="from-violet-500 to-purple-600" trend="up" trendValue="+18.2%" delay={0} />
        <StatCard title="Total Orders" value={totalOrders.toLocaleString()} sub="Completed transactions" icon={ShoppingCart} color="from-blue-500 to-indigo-600" trend="up" trendValue="+12.4%" delay={0.05} />
        <StatCard title="New Users" value={totalUsers.toLocaleString()} sub="Registered users" icon={Users} color="from-emerald-500 to-teal-600" trend="up" trendValue="+8.7%" delay={0.1} />
        <StatCard title="Avg Order Value" value={formatCurrency(totalRevenue / (totalOrders || 1))} sub="Per transaction" icon={Package} color="from-amber-500 to-orange-500" trend="down" trendValue="-2.1%" delay={0.15} />
      </div>

      {/* Charts */}
      <Tabs defaultValue="revenue" className="space-y-4">
        <div className="flex items-center justify-between">
          <TabsList className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-1 h-auto gap-1">
            <TabsTrigger value="revenue" className="rounded-lg data-[state=active]:bg-violet-600 data-[state=active]:text-white font-semibold text-xs px-4 py-2">
              Revenue
            </TabsTrigger>
            <TabsTrigger value="orders" className="rounded-lg data-[state=active]:bg-violet-600 data-[state=active]:text-white font-semibold text-xs px-4 py-2">
              Orders
            </TabsTrigger>
            <TabsTrigger value="users" className="rounded-lg data-[state=active]:bg-violet-600 data-[state=active]:text-white font-semibold text-xs px-4 py-2">
              Users
            </TabsTrigger>
            <TabsTrigger value="categories" className="rounded-lg data-[state=active]:bg-violet-600 data-[state=active]:text-white font-semibold text-xs px-4 py-2">
              Categories
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Revenue Tab */}
        <TabsContent value="revenue">
          <Card className="border-0 shadow-md">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg font-black">Revenue Overview</CardTitle>
                  <CardDescription>Monthly revenue trend for selected period</CardDescription>
                </div>
                <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 font-bold">
                  <TrendingUp className="w-3 h-3 mr-1" /> +18.2%
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={slicedData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorRevenue2" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" className="dark:stroke-gray-800" />
                    <XAxis dataKey="month" tick={{ fontSize: 12, fontWeight: 600 }} axisLine={false} tickLine={false} />
                    <YAxis tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip isCurrency />} />
                    <Area
                      type="monotone" dataKey="revenue" stroke="#8b5cf6" strokeWidth={3}
                      fillOpacity={1} fill="url(#colorRevenue2)"
                      dot={{ fill: '#8b5cf6', strokeWidth: 2, r: 4, stroke: 'white' }}
                      activeDot={{ r: 7, stroke: '#8b5cf6', strokeWidth: 2, fill: 'white' }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Orders Tab */}
        <TabsContent value="orders">
          <Card className="border-0 shadow-md">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg font-black">Order Trends</CardTitle>
                  <CardDescription>Monthly order volume for selected period</CardDescription>
                </div>
                <Badge className="bg-blue-100 text-blue-700 border-blue-200 font-bold">
                  <Activity className="w-3 h-3 mr-1" /> +12.4%
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={slicedData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="barOrders" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#3b82f6" />
                        <stop offset="100%" stopColor="#6366f1" />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" className="dark:stroke-gray-800" />
                    <XAxis dataKey="month" tick={{ fontSize: 12, fontWeight: 600 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="orders" fill="url(#barOrders)" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Users Tab */}
        <TabsContent value="users">
          <Card className="border-0 shadow-md">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg font-black">User Growth</CardTitle>
                  <CardDescription>New user registrations per month</CardDescription>
                </div>
                <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 font-bold">
                  <TrendingUp className="w-3 h-3 mr-1" /> +8.7%
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={slicedData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" className="dark:stroke-gray-800" />
                    <XAxis dataKey="month" tick={{ fontSize: 12, fontWeight: 600 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Line
                      type="monotone" dataKey="users" stroke="#10b981" strokeWidth={3}
                      dot={{ fill: '#10b981', strokeWidth: 2, r: 4, stroke: 'white' }}
                      activeDot={{ r: 7, stroke: '#10b981', strokeWidth: 2, fill: 'white' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Categories Tab */}
        <TabsContent value="categories">
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-0 shadow-md">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg font-black">Sales by Category</CardTitle>
                <CardDescription>Revenue distribution across product types</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={PLACEHOLDER_CATEGORIES} cx="50%" cy="50%" innerRadius={70} outerRadius={110} paddingAngle={3} dataKey="value">
                        {PLACEHOLDER_CATEGORIES.map((_, i) => (
                          <Cell key={i} fill={CATEGORY_COLORS[i % CATEGORY_COLORS.length]} stroke="transparent" />
                        ))}
                      </Pie>
                      <Tooltip formatter={(v: any) => [`${v}%`, 'Share']} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-md">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg font-black">Category Breakdown</CardTitle>
                <CardDescription>Sales percentage and revenue by category</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {PLACEHOLDER_CATEGORIES.map((cat, i) => (
                    <div key={i} className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <div className="w-2.5 h-2.5 rounded-full" style={{ background: CATEGORY_COLORS[i] }} />
                          <span className="font-semibold text-gray-700 dark:text-gray-200">{cat.name}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-gray-400">{formatCurrency(cat.revenue)}</span>
                          <span className="font-bold text-gray-900 dark:text-white text-xs w-8 text-right">{cat.value}%</span>
                        </div>
                      </div>
                      <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-700"
                          style={{ width: `${cat.value}%`, background: CATEGORY_COLORS[i] }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminAnalyticsPage;
