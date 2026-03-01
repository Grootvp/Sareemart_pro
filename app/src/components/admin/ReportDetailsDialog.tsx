
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Separator } from '@/components/ui/separator';
import {
    Flag,
    User,
    Store,
    ShoppingBag,
    MessageSquare,
    Calendar,
    CheckCircle,
    XCircle,
    AlertTriangle,
    Eye,
    Shield
} from "lucide-react";
import { useEffect, useState } from "react";
import { getAdminFlag, updateAdminFlagStatus } from "@/lib/services/adminService";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { format } from "date-fns";

interface ReportDetailsDialogProps {
    reportId: string | null;
    isOpen: boolean;
    onClose: () => void;
    onUpdate?: () => void;
}

export function ReportDetailsDialog({
    reportId,
    isOpen,
    onClose,
    onUpdate
}: ReportDetailsDialogProps) {
    const [report, setReport] = useState<any>(null);
    const [itemDetails, setItemDetails] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);

    useEffect(() => {
        if (isOpen && reportId) {
            loadReport();
        } else {
            setReport(null);
            setItemDetails(null);
        }
    }, [isOpen, reportId]);

    const loadReport = async () => {
        if (!reportId) return;
        setLoading(true);
        try {
            const res = await getAdminFlag(reportId);
            if (res.success) {
                setReport(res.data.report);
                setItemDetails(res.data.itemDetails);
            }
        } catch (error) {
            console.error("Failed to load report details:", error);
            toast.error("Failed to load report details");
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async (status: string, priority?: string) => {
        if (!reportId) return;
        setActionLoading(true);
        try {
            const payload: any = { status };
            if (priority) payload.priority = priority;

            await updateAdminFlagStatus(reportId, payload);
            toast.success(`Report updated to ${status}`);
            loadReport();
            if (onUpdate) onUpdate();
        } catch (error) {
            console.error("Failed to update report:", error);
            toast.error("Failed to update report");
        } finally {
            setActionLoading(false);
        }
    };

    if (!isOpen) return null;

    const getStatusColor = (status: string) => {
        switch (status) {
            case "pending": return "bg-red-100 text-red-700 border-red-200";
            case "investigating": return "bg-blue-100 text-blue-700 border-blue-200";
            case "resolved": return "bg-emerald-100 text-emerald-700 border-emerald-200";
            case "rejected": return "bg-gray-100 text-gray-700 border-gray-200";
            default: return "bg-gray-100";
        }
    };

    const getItemIcon = (type: string) => {
        switch (type) {
            case "Product": return <ShoppingBag className="w-5 h-5" />;
            case "Shop": return <Store className="w-5 h-5" />;
            case "User": return <User className="w-5 h-5" />;
            case "Review": return <MessageSquare className="w-5 h-5" />;
            default: return <Flag className="w-5 h-5" />;
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="flex items-center justify-between">
                        <span className="flex items-center gap-2">
                            <Shield className="w-5 h-5 text-primary" />
                            Report Details
                        </span>
                        {report && (
                            <div className="flex items-center gap-2">
                                <Badge variant="outline" className={getStatusColor(report.status)}>
                                    {report.status.toUpperCase()}
                                </Badge>
                                <Badge variant="outline" className={
                                    report.priority === 'high' ? 'border-red-500 text-red-500' :
                                        report.priority === 'medium' ? 'border-orange-500 text-orange-500' :
                                            'border-green-500 text-green-500'
                                }>
                                    {report.priority.toUpperCase()} PRIORITY
                                </Badge>
                            </div>
                        )}
                    </DialogTitle>
                </DialogHeader>

                {loading ? (
                    <div className="flex justify-center py-20">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                    </div>
                ) : report ? (
                    <div className="space-y-6">
                        {/* Summary Card */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <Card>
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-sm font-medium text-muted-foreground">Report Information</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            {getItemIcon(report.itemType)}
                                            <span className="font-semibold">{report.itemType}</span>
                                        </div>
                                        <span className="text-sm text-muted-foreground">ID: {report._id.substring(0, 8)}</span>
                                    </div>
                                    <Separator />
                                    <div>
                                        <p className="text-sm font-medium mb-1">Reason</p>
                                        <div className="bg-muted p-2 rounded text-sm font-medium flex items-center gap-2">
                                            <AlertTriangle className="w-4 h-4 text-orange-500" />
                                            {report.reason.replace(/_/g, " ").toUpperCase()}
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium mb-1">Description</p>
                                        <p className="text-sm text-muted-foreground bg-muted p-3 rounded-md min-h-[60px]">
                                            {report.description || "No description provided."}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                        <Calendar className="w-4 h-4" />
                                        Reported on {format(new Date(report.createdAt), "PPP p")}
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader className="pb-2">
                                    <CardTitle className="text-sm font-medium text-muted-foreground">Reporters & Targeted Item</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    {/* Reporter */}
                                    <div className="flex items-center gap-3">
                                        <Avatar className="h-10 w-10">
                                            <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${report.reporter?.name}`} />
                                            <AvatarFallback>U</AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <p className="text-sm font-medium">Reported By</p>
                                            <p className="font-semibold">{report.reporter?.name || "Unknown User"}</p>
                                            <p className="text-xs text-muted-foreground">{report.reporter?.email}</p>
                                        </div>
                                    </div>

                                    <Separator />

                                    {/* Reported Item */}
                                    {itemDetails ? (
                                        <div className="bg-muted/50 p-3 rounded-lg border">
                                            <div className="flex items-start gap-3">
                                                {report.itemType === 'Product' && itemDetails.images?.[0] && (
                                                    <img src={itemDetails.images[0].url} alt="Product" className="w-16 h-16 object-cover rounded" />
                                                )}
                                                {report.itemType === 'Shop' && itemDetails.logo && (
                                                    <img src={itemDetails.logo} alt="Shop" className="w-16 h-16 object-cover rounded-full" />
                                                )}
                                                <div>
                                                    <p className="text-xs font-medium text-muted-foreground uppercase">{report.itemType}</p>
                                                    <p className="font-semibold line-clamp-1">{itemDetails.name}</p>
                                                    {report.itemType === 'Product' && itemDetails.shop && (
                                                        <p className="text-xs text-muted-foreground">by {itemDetails.shop.name}</p>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="mt-3 flex gap-2">
                                                <Button size="sm" variant="outline" className="w-full h-8 text-xs">
                                                    <Eye className="w-3 h-3 mr-1" /> View Content
                                                </Button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="text-sm text-yellow-600 bg-yellow-50 p-3 rounded">
                                            Reported item details not available (may be deleted).
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </div>

                        {/* Evidence Section (if exists) */}
                        {report.evidence && report.evidence.length > 0 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-sm font-medium">Evidence</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="grid grid-cols-4 gap-4">
                                        {report.evidence.map((ev: any, i: number) => (
                                            <a key={i} href={ev.url} target="_blank" rel="noopener noreferrer" className="block relative aspect-video bg-black rounded overflow-hidden hover:opacity-90">
                                                {/* Placeholder for evidence rendering */}
                                                <div className="absolute inset-0 flex items-center justify-center text-white text-xs">Evidence {i + 1}</div>
                                            </a>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        )}


                        {/* Action Bar */}
                        <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg border">
                            <div className="flex items-center gap-2">
                                <span className="text-sm font-medium mr-2">Quick Actions:</span>
                                {report.priority !== 'high' && (
                                    <Button variant="outline" size="sm" onClick={() => handleAction(report.status, 'high')} disabled={actionLoading}>
                                        Mark High Priority
                                    </Button>
                                )}
                            </div>
                            <div className="flex items-center gap-3">
                                {report.status === 'pending' && (
                                    <Button onClick={() => handleAction('investigating')} disabled={actionLoading}>
                                        <Eye className="w-4 h-4 mr-2" /> Start Investigating
                                    </Button>
                                )}
                                {report.status !== 'resolved' && (
                                    <Button onClick={() => handleAction('resolved')} className="bg-emerald-600 hover:bg-emerald-700 text-white" disabled={actionLoading}>
                                        <CheckCircle className="w-4 h-4 mr-2" /> Mark Resolved
                                    </Button>
                                )}
                                {report.status !== 'rejected' && (
                                    <Button variant="destructive" onClick={() => handleAction('rejected')} disabled={actionLoading}>
                                        <XCircle className="w-4 h-4 mr-2" /> Reject Report
                                    </Button>
                                )}
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="text-center py-20">Report not found</div>
                )}
            </DialogContent>
        </Dialog>
    );
}

