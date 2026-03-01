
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
import { Separator } from "@/components/ui/separator";
import { getAdminOrder, updateAdminOrder } from "@/lib/services/adminService";
import { formatCurrency } from "@/lib/utils";
import {
    Package,
    Truck,
    CheckCircle,
    Clock,
    User,
    MapPin,
    Phone,
    Mail,
    Download,
    AlertOctagon,
    XCircle,
    FileText
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"

interface OrderDetailsDialogProps {
    orderId: string | null;
    isOpen: boolean;
    onClose: () => void;
    onUpdate?: () => void;
}

export function OrderDetailsDialog({
    orderId,
    isOpen,
    onClose,
    onUpdate
}: OrderDetailsDialogProps) {
    const [order, setOrder] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [updating, setUpdating] = useState(false);

    useEffect(() => {
        if (isOpen && orderId) {
            loadOrder();
        } else {
            setOrder(null);
        }
    }, [isOpen, orderId]);

    const loadOrder = async () => {
        if (!orderId) return;
        setLoading(true);
        try {
            const res = await getAdminOrder(orderId);
            if (res.success) {
                setOrder(res.data.order);
            }
        } catch (error) {
            console.error("Failed to load order details:", error);
            toast.error("Failed to load order details");
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (status: string) => {
        if (!orderId) return;
        setUpdating(true);
        try {
            await updateAdminOrder(orderId, { status });
            toast.success(`Order status updated to ${status}`);
            loadOrder();
            if (onUpdate) onUpdate();
        } catch (error) {
            console.error("Failed to update status:", error);
            toast.error("Failed to update status");
        } finally {
            setUpdating(false);
        }
    };

    if (!isOpen) return null;

    const steps = [
        { id: 'pending', label: 'Order Placed', icon: Clock },
        { id: 'confirmed', label: 'Confirmed', icon: CheckCircle },
        { id: 'processing', label: 'Packed', icon: Package },
        { id: 'shipped', label: 'Shipped', icon: Truck },
        { id: 'delivered', label: 'Delivered', icon: CheckCircle },
    ];

    const currentStepIndex = steps.findIndex(s => s.id === order?.status) || 0;

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader className="flex flex-row justify-between items-center pr-8">
                    <DialogTitle className="text-xl">
                        Order #{order?._id?.substring(0, 8).toUpperCase() || '...'}
                    </DialogTitle>
                    <div className="flex gap-2">
                        <Button variant="outline" size="sm">
                            <Download className="w-4 h-4 mr-2" /> Invoice
                        </Button>
                    </div>
                </DialogHeader>

                {loading ? (
                    <div className="flex justify-center py-20">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                    </div>
                ) : order ? (
                    <div className="flex flex-col gap-6">

                        {/* Status Timeline */}
                        <div className="w-full py-4 px-2 bg-muted/30 rounded-lg overflow-x-auto">
                            <div className="flex items-center justify-between min-w-[500px]">
                                {steps.map((step, index) => {
                                    const Icon = step.icon;
                                    const isCompleted = index <= currentStepIndex;
                                    const isCurrent = index === currentStepIndex;

                                    return (
                                        <div key={step.id} className="flex flex-col items-center relative z-10 w-full group">
                                            <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${isCompleted ? 'bg-primary border-primary text-primary-foreground shadow-lg scale-110' : 'bg-background border-muted text-muted-foreground'}`}>
                                                <Icon className="w-5 h-5" />
                                            </div>
                                            <span className={`text-xs mt-2 font-medium ${isCurrent ? 'text-primary' : 'text-muted-foreground'}`}>{step.label}</span>
                                            {index < steps.length - 1 && (
                                                <div className={`absolute top-5 left-1/2 w-full h-[2px] -z-10 ${index < currentStepIndex ? 'bg-primary' : 'bg-muted'}`} />
                                            )}
                                        </div>
                                    )
                                })}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {/* Left: Customer & Address */}
                            <div className="space-y-6">
                                <Card>
                                    <CardHeader className="pb-2">
                                        <CardTitle className="text-sm text-muted-foreground uppercase flex items-center gap-2">
                                            <User className="w-4 h-4" /> Customer Details
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="text-sm space-y-2 pt-2">
                                        <div className="font-semibold text-lg">{order.user?.name || 'Guest'}</div>
                                        <div className="flex items-center gap-2 text-muted-foreground">
                                            <Mail className="w-3 h-3" /> {order.user?.email}
                                        </div>
                                        <div className="flex items-center gap-2 text-muted-foreground">
                                            <Phone className="w-3 h-3" /> {order.user?.phone || 'N/A'}
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardHeader className="pb-2">
                                        <CardTitle className="text-sm text-muted-foreground uppercase flex items-center gap-2">
                                            <MapPin className="w-4 h-4" /> Shipping Address
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="text-sm space-y-1 pt-2">
                                        {order.shippingAddress ? (
                                            <>
                                                <p>{order.shippingAddress.fullName || order.user?.name}</p>
                                                <p>{order.shippingAddress.street || order.shippingAddress.addressLine1}</p>
                                                <p>
                                                    {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode || order.shippingAddress.pincode}
                                                </p>
                                                <p>{order.shippingAddress.country}</p>
                                            </>
                                        ) : (
                                            <p className="text-muted-foreground">No address provided</p>
                                        )}
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardHeader className="pb-2">
                                        <CardTitle className="text-sm text-muted-foreground uppercase flex items-center gap-2">
                                            <AlertOctagon className="w-4 h-4" /> Management
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="pt-2">
                                        <div className="space-y-3">
                                            <div className="space-y-1">
                                                <label className="text-xs font-medium">Order Status</label>
                                                <Select
                                                    disabled={updating}
                                                    value={order.status}
                                                    onValueChange={handleStatusUpdate}
                                                >
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Update Status" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="pending">Pending</SelectItem>
                                                        <SelectItem value="confirmed">Confirmed</SelectItem>
                                                        <SelectItem value="processing">Processing</SelectItem>
                                                        <SelectItem value="shipped">Shipped</SelectItem>
                                                        <SelectItem value="delivered">Delivered</SelectItem>
                                                        <SelectItem value="cancelled">Cancelled</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                            {order.status !== 'cancelled' && (
                                                <Button
                                                    variant="destructive"
                                                    className="w-full"
                                                    size="sm"
                                                    onClick={() => handleStatusUpdate('cancelled')}
                                                >
                                                    <XCircle className="w-4 h-4 mr-2" /> Cancel Order
                                                </Button>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>

                            {/* Right: Order Items & Summary */}
                            <div className="md:col-span-2 space-y-6">
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Order Items ({order.items?.length || 0})</CardTitle>
                                    </CardHeader>
                                    <CardContent className="p-0">
                                        <div className="divide-y">
                                            {order.items?.map((item: any, i: number) => (
                                                <div key={i} className="flex items-center gap-4 p-4 hover:bg-muted/50">
                                                    <div className="h-16 w-16 bg-muted rounded overflow-hidden flex-shrink-0 border">
                                                        <img
                                                            src={item.product?.images?.[0]?.url || '/placeholder.jpg'}
                                                            className="w-full h-full object-cover"
                                                        />
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <h4 className="font-medium truncate">{item.product?.name || 'Product Name'}</h4>
                                                        <p className="text-sm text-muted-foreground">
                                                            {item.product?.shop?.name && `Sold by: ${item.product.shop.name}`}
                                                        </p>
                                                        <div className="flex items-center gap-2 mt-1">
                                                            <Badge variant="outline" className="text-xs">
                                                                Qty: {item.quantity}
                                                            </Badge>
                                                            {item.variant && (
                                                                <Badge variant="secondary" className="text-xs">
                                                                    {item.variant}
                                                                </Badge>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div className="text-right font-medium">
                                                        {formatCurrency(item.price || item.total / item.quantity)}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardHeader className="pb-2">
                                        <CardTitle>Payment Summary</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-2 text-sm">
                                            <div className="flex justify-between">
                                                <span className="text-muted-foreground">Subtotal</span>
                                                <span>{formatCurrency(order.subtotal || order.total)}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-muted-foreground">Shipping</span>
                                                <span>{formatCurrency(order.shippingCost || 0)}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-muted-foreground">Tax</span>
                                                <span>{formatCurrency(order.tax || 0)}</span>
                                            </div>
                                            {order.discount > 0 && (
                                                <div className="flex justify-between text-emerald-600">
                                                    <span>Discount</span>
                                                    <span>-{formatCurrency(order.discount)}</span>
                                                </div>
                                            )}
                                            <Separator className="my-2" />
                                            <div className="flex justify-between font-bold text-lg">
                                                <span>Total</span>
                                                <span>{formatCurrency(order.total)}</span>
                                            </div>
                                            <div className="flex justify-between items-center mt-2 bg-muted/50 p-2 rounded">
                                                <span className="font-medium text-xs uppercase tracking-wide">Payment Status</span>
                                                <Badge variant={order.paymentStatus === 'paid' ? 'default' : 'destructive'}>
                                                    {order.paymentStatus?.toUpperCase() || 'PENDING'}
                                                </Badge>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        </div>

                    </div>
                ) : (
                    <div className="text-center py-10">Order not found</div>
                )}
            </DialogContent>
        </Dialog>
    );
}
