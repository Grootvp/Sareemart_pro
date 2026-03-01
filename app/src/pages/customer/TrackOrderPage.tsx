import { useState, type FormEvent } from 'react';
import { trackOrder } from '@/lib/services/orderService';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Package, Truck, MapPin, Clock, AlertCircle, Check, X } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

const TrackOrderPage = () => {
    const [orderId, setOrderId] = useState('');
    const [emailOrPhone, setEmailOrPhone] = useState('');
    const [trackingData, setTrackingData] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleTrackOrder = async (e: FormEvent) => {
        e.preventDefault();
        setError('');
        setTrackingData(null);

        if (!orderId.trim()) {
            setError('Please enter a valid Order ID');
            return;
        }

        setLoading(true);
        try {
            const response = await trackOrder(orderId);
            if (response.success) {
                setTrackingData(response.data);
            } else {
                setError(response.message || 'Order not found');
            }
        } catch (err: any) {
            console.error(err);
            setError(err.response?.data?.message || 'Failed to track order. Please check the Order ID and try again.');
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status.toLowerCase()) {
            case 'delivered': return 'bg-green-500';
            case 'shipped': return 'bg-orange-500';
            case 'cancelled': return 'bg-red-500';
            default: return 'bg-blue-500';
        }
    };

    const getStatusStep = (status: string) => {
        const steps = ['pending', 'confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered'];
        return steps.indexOf(status.toLowerCase());
    };

    const timelineSteps = [
        { label: 'Order Placed', status: 'pending', icon: Package },
        { label: 'Confirmed', status: 'confirmed', icon: Check },
        { label: 'Processing', status: 'processing', icon: Clock },
        { label: 'Shipped', status: 'shipped', icon: Truck },
        { label: 'Out for Delivery', status: 'out_for_delivery', icon: MapPin },
        { label: 'Delivered', status: 'delivered', icon: Check }
    ];

    const currentStepIndex = trackingData ? getStatusStep(trackingData.status) : -1;

    return (
        <div className="min-h-screen bg-muted/30 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto space-y-8">
                <div className="text-center space-y-2">
                    <h1 className="text-3xl font-bold tracking-tight">Track Your Order</h1>
                    <p className="text-muted-foreground">Enter your Order ID to see the current status of your shipment.</p>
                </div>

                <Card className="border-2 border-primary/10 shadow-lg">
                    <CardHeader>
                        <CardTitle>Track Order</CardTitle>
                        <CardDescription>Enter the Order ID sent to your email/phone.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleTrackOrder} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label htmlFor="orderId" className="text-sm font-medium">Order ID <span className="text-red-500">*</span></label>
                                    <Input
                                        id="orderId"
                                        placeholder="e.g. ORD-20240212-1234"
                                        value={orderId}
                                        onChange={(e) => setOrderId(e.target.value)}
                                        className="h-11"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label htmlFor="contact" className="text-sm font-medium">Email / Phone (Optional)</label>
                                    <Input
                                        id="contact"
                                        placeholder="Verify with Email or Phone"
                                        value={emailOrPhone}
                                        onChange={(e) => setEmailOrPhone(e.target.value)}
                                        className="h-11"
                                    />
                                </div>
                            </div>
                            <Button type="submit" className="w-full h-11 text-lg" disabled={loading}>
                                {loading ? 'Tracking...' : 'Track Order'}
                            </Button>
                        </form>

                        {error && (
                            <motion.div
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="mt-4 p-4 bg-red-50 text-red-600 rounded-lg flex items-center gap-2 border border-red-100"
                            >
                                <AlertCircle className="w-5 h-5 shrink-0" />
                                <p>{error}</p>
                            </motion.div>
                        )}
                    </CardContent>
                </Card>

                {trackingData && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-6"
                    >
                        {/* Order Summary Card */}
                        <Card>
                            <CardHeader className="bg-primary/5 pb-4">
                                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                                    <div>
                                        <CardTitle className="text-xl">Order #{trackingData.orderNumber}</CardTitle>
                                        <CardDescription className="mt-1">
                                            Placed on {new Date(trackingData.createdAt).toLocaleDateString()}
                                        </CardDescription>
                                    </div>
                                    <Badge className={`${getStatusColor(trackingData.status)} text-white px-3 py-1 text-sm capitalize`}>
                                        {trackingData.status}
                                    </Badge>
                                </div>
                            </CardHeader>
                            <CardContent className="pt-6">
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div>
                                        <h4 className="font-semibold mb-1 text-sm text-muted-foreground">Total Amount</h4>
                                        <p className="text-lg font-medium">₹{trackingData.total.toLocaleString()}</p>
                                        <Badge variant="outline" className="mt-1 capitalize">{trackingData.paymentStatus}</Badge>
                                    </div>
                                    <div>
                                        <h4 className="font-semibold mb-1 text-sm text-muted-foreground">Estimated Delivery</h4>
                                        <p className="text-lg font-medium">
                                            {new Date(new Date(trackingData.createdAt).getTime() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString()}
                                        </p>
                                        <p className="text-xs text-muted-foreground">Standard Shipping</p>
                                    </div>
                                    <div>
                                        <h4 className="font-semibold mb-1 text-sm text-muted-foreground">Delivery To</h4>
                                        <p className="text-sm">{trackingData.shippingAddress?.name}</p>
                                        <p className="text-sm text-muted-foreground line-clamp-2">
                                            {trackingData.shippingAddress?.addressLine1}, {trackingData.shippingAddress?.city}
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Timeline */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Tracking History</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="relative pl-6 sm:pl-10 space-y-8 before:absolute before:left-[27px] sm:before:left-[43px] before:top-4 before:bottom-4 before:w-0.5 before:bg-muted">
                                    {timelineSteps.map((step, index) => {
                                        const isCompleted = index <= currentStepIndex;
                                        const isCurrent = index === currentStepIndex;
                                        const Icon = step.icon;

                                        return (
                                            <div key={index} className="relative flex items-start gap-4 sm:gap-6">
                                                <div className={`relative z-10 w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center border-4 transition-colors ${isCompleted ? 'bg-primary border-primary text-primary-foreground' : 'bg-background border-muted text-muted-foreground'
                                                    }`}>
                                                    <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
                                                </div>
                                                <div className={`flex-1 pt-1 ${isCompleted ? 'opacity-100' : 'opacity-50'}`}>
                                                    <h4 className="font-semibold text-lg">{step.label}</h4>
                                                    {isCurrent && (
                                                        <p className="text-sm text-primary font-medium mt-1">Current Status</p>
                                                    )}
                                                    {isCompleted && (
                                                        <p className="text-xs text-muted-foreground mt-1">
                                                            {/* Placeholder date logic for demo */}
                                                            {new Date().toLocaleDateString()} · {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Items Preview */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Items in this shipment</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {trackingData.items?.map((item: any) => (
                                        <div key={item._id} className="flex items-center gap-4 py-2">
                                            <div className="h-16 w-16 rounded-md bg-muted overflow-hidden flex-shrink-0">
                                                {/* Fallback image logic */}
                                                <img
                                                    src={item.product?.images?.[0]?.url || 'https://placehold.co/100'}
                                                    alt={item.product?.name}
                                                    className="h-full w-full object-cover"
                                                />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="font-medium truncate">{item.product?.name}</p>
                                                <p className="text-sm text-muted-foreground">Qty: {item.quantity} × ₹{item.price.toLocaleString()}</p>
                                            </div>
                                            <p className="font-medium">₹{item.total.toLocaleString()}</p>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                )}
            </div>
        </div>
    );
};

export default TrackOrderPage;
