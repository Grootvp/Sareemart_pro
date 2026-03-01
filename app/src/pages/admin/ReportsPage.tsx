
import { useState, useEffect } from 'react';
import {
  Flag,
  CheckCircle,
  XCircle,
  Clock,
  MoreHorizontal,
  Search,
  Filter,
  AlertTriangle,
  Eye,
  ArrowUpDown,
  Shield,
  List as ListIcon,
  LayoutGrid,
  Trash2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { getAdminFlags, updateAdminFlagStatus, deleteAdminFlag } from '@/lib/services/adminService';
import { ReportDetailsDialog } from '@/components/admin/ReportDetailsDialog';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import { DataPagination } from '@/components/common/DataPagination';

const AdminReportsPage = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [stats, setStats] = useState({ pending: 0, investigating: 0, resolved: 0 });
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>(() => {
    return (localStorage.getItem('reportsViewMode') as 'list' | 'grid') || 'list';
  });

  useEffect(() => {
    localStorage.setItem('reportsViewMode', viewMode);
  }, [viewMode]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchReports();
    }, 300);
    return () => clearTimeout(timer);
  }, [page, limit, search, statusFilter, priorityFilter]);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const params: any = { page, limit };
      if (search) params.search = search;
      if (statusFilter !== 'all') params.status = statusFilter;
      if (priorityFilter !== 'all') params.priority = priorityFilter;

      const res = await getAdminFlags(params);
      if (res.success) {
        setReports(res.data.reports);
        setStats(res.data.stats);
        setTotalPages(res.data.pagination.pages);
        setTotalItems(res.data.pagination.total || 0);
      }
    } catch (error) {
      console.error('Failed to fetch reports:', error);
      toast.error('Failed to fetch reports');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (id: string, status: string) => {
    try {
      await updateAdminFlagStatus(id, { status });
      toast.success(`Report status updated to ${status}`);
      fetchReports();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this report?')) return;
    try {
      await deleteAdminFlag(id);
      toast.success('Report deleted');
      fetchReports();
    } catch (error) {
      toast.error('Failed to delete report');
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-700 border-yellow-200 hover:bg-yellow-200',
      investigating: 'bg-blue-100 text-blue-700 border-blue-200 hover:bg-blue-200',
      resolved: 'bg-emerald-100 text-emerald-700 border-emerald-200 hover:bg-emerald-200',
      rejected: 'bg-gray-100 text-gray-700 border-gray-200 hover:bg-gray-200',
    };
    return (
      <Badge variant="outline" className={`${variants[status] || 'bg-gray-100'} transition-colors`}>
        {status.toUpperCase()}
      </Badge>
    );
  };

  const getPriorityBadge = (priority: string) => {
    const variants: Record<string, string> = {
      high: 'text-red-600 bg-red-50 border-red-200',
      medium: 'text-orange-600 bg-orange-50 border-orange-200',
      low: 'text-green-600 bg-green-50 border-green-200',
    };
    return (
      <Badge variant="outline" className={`${variants[priority] || 'bg-gray-100'} px-2 py-0.5 text-xs`}>
        {priority.toUpperCase()}
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black tracking-tight bg-gradient-to-r from-violet-700 via-purple-600 to-indigo-600 bg-clip-text text-transparent dark:from-violet-400 dark:via-purple-400 dark:to-indigo-400">Reports & Content Moderation</h1>
          <p className="text-muted-foreground mt-1">Monitor and manage user reports and flags efficiently.</p>
        </div>
        <div className="flex gap-2">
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
          <Button variant="outline" onClick={fetchReports}>Refresh</Button>
          <Button>Export Logs</Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div whileHover={{ y: -5 }} className="cursor-pointer" onClick={() => setStatusFilter('pending')}>
          <Card className={`border-none shadow-md bg-gradient-to-br from-red-50 to-pink-50 ${statusFilter === 'pending' ? 'ring-2 ring-red-500' : ''}`}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-red-600">Pending Review</CardTitle>
              <AlertTriangle className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">{stats.pending}</div>
              <p className="text-xs text-red-600/80 mt-1">Requires immediate attention</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div whileHover={{ y: -5 }} className="cursor-pointer" onClick={() => setStatusFilter('investigating')}>
          <Card className={`border-none shadow-md bg-gradient-to-br from-blue-50 to-indigo-50 ${statusFilter === 'investigating' ? 'ring-2 ring-blue-500' : ''}`}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-blue-600">Under Investigation</CardTitle>
              <Eye className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">{stats.investigating}</div>
              <p className="text-xs text-blue-600/80 mt-1">Currently being reviewed</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div whileHover={{ y: -5 }} className="cursor-pointer" onClick={() => setStatusFilter('resolved')}>
          <Card className={`border-none shadow-md bg-gradient-to-br from-emerald-50 to-teal-50 ${statusFilter === 'resolved' ? 'ring-2 ring-emerald-500' : ''}`}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-emerald-600">Resolved</CardTitle>
              <CheckCircle className="h-4 w-4 text-emerald-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">{stats.resolved}</div>
              <p className="text-xs text-emerald-600/80 mt-1">Action taken successfully</p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Filters & Actions */}
      <Card className="border-none shadow-sm">
        <CardHeader className="pb-4">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="relative w-full md:w-96">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by ID, User, or Item..."
                className="pl-9 bg-muted/50 border-none focus-visible:ring-1"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="flex gap-3 w-full md:w-auto">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[160px] bg-muted/50 border-none">
                  <div className="flex items-center gap-2">
                    <Filter className="w-4 h-4 text-muted-foreground" />
                    <SelectValue placeholder="All Status" />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="investigating">Investigating</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>

              <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                <SelectTrigger className="w-[160px] bg-muted/50 border-none">
                  <div className="flex items-center gap-2">
                    <Flag className="w-4 h-4 text-muted-foreground" />
                    <SelectValue placeholder="All Priorities" />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Priorities</SelectItem>
                  <SelectItem value="high">High Priority</SelectItem>
                  <SelectItem value="medium">Medium Priority</SelectItem>
                  <SelectItem value="low">Low Priority</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
              <p className="mt-4 text-muted-foreground animate-pulse">Loading reports...</p>
            </div>
          ) : reports.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Shield className="h-12 w-12 text-muted-foreground/20 mb-4" />
              <p className="text-lg font-semibold">No reports found</p>
              <p className="text-sm text-muted-foreground">Everything looks good! No reports match your criteria.</p>
              <Button variant="link" onClick={() => { setStatusFilter('all'); setPriorityFilter('all'); setSearch(''); }}>
                Clear Filters
              </Button>
            </div>
          ) : viewMode === 'list' ? (
            <div className="rounded-xl border bg-white overflow-hidden shadow-sm">
              <Table>
                <TableHeader className="bg-muted/30">
                  <TableRow>
                    <TableHead className="w-[100px]">ID</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>From</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Assigned To</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reports.map((report: any) => (
                    <TableRow
                      key={report._id}
                      className="hover:bg-muted/30 cursor-pointer transition-colors"
                      onClick={() => { setSelectedReportId(report._id); setIsDialogOpen(true); }}
                    >
                      <TableCell className="font-mono text-xs">{report._id.substring(0, 6)}...</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="font-normal">
                          {report.itemType}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-medium text-sm">{report.reason.replace(/_/g, " ")}</span>
                          <span className="text-xs text-muted-foreground truncate max-w-[200px]">{report.description || 'No details'}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                            {report.reporter?.name?.charAt(0) || 'U'}
                          </div>
                          <span className="text-sm truncate max-w-[100px]">{report.reporter?.name || 'Unknown'}</span>
                        </div>
                      </TableCell>
                      <TableCell>{getPriorityBadge(report.priority)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {report.assignedTo ? (
                            <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
                              {report.assignedTo.name}
                            </Badge>
                          ) : (
                            <span className="text-xs text-muted-foreground italic">Unassigned</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(report.status)}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {format(new Date(report.createdAt), 'MMM d, yyyy')}
                      </TableCell>
                      <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <span className="sr-only">Open menu</span>
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuItem onClick={() => { setSelectedReportId(report._id); setIsDialogOpen(true); }}>
                              <Eye className="mr-2 h-4 w-4" /> View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleStatusUpdate(report._id, 'investigating')}>
                              <Clock className="mr-2 h-4 w-4" /> Investigating
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-red-600" onClick={() => handleDelete(report._id)}>
                              <XCircle className="mr-2 h-4 w-4" /> Delete Report
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            /* Grid View */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <AnimatePresence>
                {reports.map((report: any, index: number) => {
                  const statusLabel = report.status;
                  return (
                    <motion.div
                      key={report._id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <Card
                        className="hover:shadow-lg transition-all duration-300 cursor-pointer group hover:-translate-y-1"
                        onClick={() => { setSelectedReportId(report._id); setIsDialogOpen(true); }}
                      >
                        <CardContent className="p-5">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center gap-2">
                              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                                {report.reporter?.name?.charAt(0) || 'U'}
                              </div>
                              <div>
                                <p className="text-sm font-semibold">{report.reporter?.name || 'Unknown'}</p>
                                <p className="text-xs text-muted-foreground">{format(new Date(report.createdAt), 'MMM d, yyyy')}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              {getPriorityBadge(report.priority)}
                            </div>
                          </div>

                          <div className="mb-3">
                            <p className="font-medium text-sm line-clamp-1">{report.reason.replace(/_/g, " ")}</p>
                            <p className="text-xs text-muted-foreground line-clamp-2 mt-1">{report.description || 'No details provided'}</p>
                          </div>

                          <div className="flex items-center justify-between pt-3 border-t">
                            <div className="flex items-center gap-2">
                              <Badge variant="secondary" className="text-xs">{report.itemType}</Badge>
                              {getStatusBadge(statusLabel)}
                            </div>
                            <div onClick={(e) => e.stopPropagation()}>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="icon" className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <MoreHorizontal className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem onClick={() => handleStatusUpdate(report._id, 'investigating')}>
                                    <Clock className="mr-2 h-4 w-4" /> Investigate
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleStatusUpdate(report._id, 'resolved')}>
                                    <CheckCircle className="mr-2 h-4 w-4" /> Resolve
                                  </DropdownMenuItem>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem className="text-red-600" onClick={() => handleDelete(report._id)}>
                                    <Trash2 className="mr-2 h-4 w-4" /> Delete
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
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
            label="reports"
          />
        </CardContent>
      </Card>

      <ReportDetailsDialog
        reportId={selectedReportId}
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        onUpdate={fetchReports}
      />
    </div>
  );
};

export default AdminReportsPage;
