import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Package, Truck, MapPin, CheckCircle,
  Clock, CreditCard, Download, Phone, AlertCircle,
  HelpCircle, RefreshCw, XCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from 'sonner';
import { getOrderById, cancelOrder } from '@/lib/services/orderService';
import { addToCart } from '@/lib/services/cartService';
import type { Order } from '@/types';

// --- Components ---

const GlassCard = ({ children, className = '', ...props }: any) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    whileHover={{ y: -5, boxShadow: "0 20px 40px -15px rgba(0,0,0,0.1)" }}
    transition={{ duration: 0.4 }}
    className={`backdrop-blur-md bg-white/80 dark:bg-gray-900/80 border border-white/20 shadow-xl rounded-2xl overflow-hidden ${className}`}
    {...props}
  >
    {children}
  </motion.div>
);

const StatusBadge = ({ status }: { status: string }) => {
  const styles: Record<string, string> = {
    delivered: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    shipped: 'bg-blue-100 text-blue-700 border-blue-200',
    processing: 'bg-purple-100 text-purple-700 border-purple-200',
    confirmed: 'bg-indigo-100 text-indigo-700 border-indigo-200',
    pending: 'bg-amber-100 text-amber-700 border-amber-200',
    cancelled: 'bg-red-100 text-red-700 border-red-200',
    returned: 'bg-slate-100 text-slate-700 border-slate-200',
  };

  const icons: Record<string, any> = {
    delivered: CheckCircle,
    shipped: Truck,
    processing: RefreshCw,
    confirmed: CheckCircle,
    pending: Clock,
    cancelled: XCircle,
  };

  const Icon = icons[status] || Package;

  return (
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${styles[status] || 'bg-gray-100 text-gray-700 border-gray-200'}`}
    >
      <Icon className="w-3.5 h-3.5" />
      <span className="capitalize">{status}</span>
    </motion.div>
  );
};

const Timeline = ({ currentStatus }: { currentStatus: string }) => {
  const steps = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];
  const currentStepIndex = steps.indexOf(currentStatus);
  const progress = Math.max(0, (currentStepIndex / (steps.length - 1)) * 100);

  return (
    <div className="relative py-8">
      {/* Progress Bar Background */}
      <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-200 -translate-y-1/2 z-0" />

      {/* Animated Progress Line */}
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${progress}%` }}
        transition={{ duration: 1, delay: 0.5, ease: "easeOut" }}
        className="absolute top-1/2 left-0 h-1 bg-gradient-to-r from-indigo-500 to-emerald-500 -translate-y-1/2 z-0"
      />

      <div className="relative z-10 flex justify-between w-full">
        {steps.map((step, index) => {
          const isCompleted = index <= currentStepIndex;
          const isCurrent = index === currentStepIndex;

          return (
            <div key={step} className="flex flex-col items-center gap-2">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: isCompleted ? 1 : 0.8 }}
                transition={{ type: "spring", stiffness: 300, delay: index * 0.1 }}
                className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-colors duration-300 ${isCompleted
                  ? 'bg-gradient-to-br from-indigo-500 to-emerald-500 border-transparent text-white shadow-lg'
                  : 'bg-white border-gray-300 text-gray-400'
                  }`}
              >
                {isCompleted ? <CheckCircle className="w-5 h-5" /> : <div className="w-2 h-2 rounded-full bg-current" />}
              </motion.div>
              <motion.p
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + (index * 0.1) }}
                className={`text-xs font-medium capitalize ${isCurrent ? 'text-indigo-600 font-bold' : 'text-gray-500'}`}
              >
                {step}
              </motion.p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// --- Page Component ---

const OrderDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    const fetchOrder = async () => {
      if (!id) return;
      try {
        setLoading(true);
        const response = await getOrderById(id);
        setOrder(response.data?.order);
      } catch (error) {
        console.error('Error fetching order details:', error);
        toast.error('Failed to load order details');
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [id]);

  const handleBuyAgain = async (item: any) => {
    if (!item.product?.id) {
      toast.error('Product details unavailable');
      return;
    }
    try {
      setActionLoading(true);
      await addToCart(item.product.id, 1);
      toast.success('Product added to cart');
    } catch (error) {
      console.error('Error adding to cart:', error);
      toast.error('Failed to add product to cart');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancelOrder = async () => {
    if (!order?.id) return;
    try {
      setActionLoading(true);
      await cancelOrder(order.id, 'Cancelled by user');
      toast.success('Order cancelled successfully');

      // Refresh order details
      const response = await getOrderById(order.id);
      setOrder(response.data?.order);
      setCancelDialogOpen(false);
    } catch (error) {
      console.error('Error cancelling order:', error);
      toast.error('Failed to cancel order');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDownloadInvoice = () => {
    toast.success('Invoice download started');
    // Implement actual invoice download logic here
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50/50 p-6 space-y-8">
        <Skeleton className="h-12 w-48 rounded-lg" />
        <Skeleton className="h-48 w-full rounded-2xl" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="h-96 w-full rounded-2xl" />
          </div>
          <Skeleton className="h-96 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900">Order Not Found</h2>
          <Link to="/account/orders">
            <Button variant="link" className="mt-4 text-indigo-600">Back to My Orders</Button>
          </Link>
        </div>
      </div>
    );
  }

  const isDelivered = order.status === 'delivered';
  const deliveryDate = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000); // Mock delivery date

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50/50 via-purple-50/50 to-pink-50/50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 p-4 md:p-8 space-y-8">

      {/* Header & Success Banner */}
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-4"
        >
          <Link to="/account/orders">
            <Button variant="ghost" size="icon" className="hover:bg-white/50 rounded-full">
              <ArrowLeft className="w-5 h-5 text-gray-700" />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300">
                Order #{order.orderNumber}
              </h1>
              <StatusBadge status={order.status} />
            </div>
            <p className="text-sm text-gray-500">
              Placed on {new Date(order.createdAt).toLocaleDateString()}
            </p>
          </div>
        </motion.div>

        {!isDelivered && order.status !== 'cancelled' && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="relative overflow-hidden bg-gradient-to-r from-amber-200 to-yellow-400 p-6 rounded-2xl shadow-lg border border-yellow-300"
          >
            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-white/90 rounded-full shadow-sm animate-bounce">
                  <Truck className="w-6 h-6 text-amber-600" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">🎉 Your Order is On The Way!</h3>
                  <p className="text-gray-800 font-medium">Expected Delivery: {deliveryDate.toLocaleDateString()}</p>
                </div>
              </div>
              <Button className="bg-white/90 text-amber-700 hover:bg-white shadow-sm border-0">
                Track Shipment
              </Button>
            </div>
            {/* Ambient Background decoration */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          </motion.div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Main Details */}
        <div className="lg:col-span-2 space-y-6">

          {/* Timeline Card */}
          <GlassCard className="p-6">
            <h3 className="font-semibold text-lg mb-4">Order Status</h3>
            <Timeline currentStatus={order.status} />
          </GlassCard>

          {/* Tracking Section */}
          {order.status !== 'delivered' && order.status !== 'cancelled' && (
            <GlassCard className="p-6 bg-gradient-to-r from-blue-50/50 to-indigo-50/50 border-blue-100">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-lg flex items-center gap-2">
                  <Truck className="w-5 h-5 text-indigo-600" />
                  Tracking Update
                </h3>
                <Badge variant="outline" className="bg-white/50 text-indigo-600 border-indigo-200">
                  Live Updates
                </Badge>
              </div>

              <div className="bg-white/60 p-4 rounded-xl space-y-4">
                <div className="flex justify-between text-sm font-medium">
                  <span>Package in transit</span>
                  <span className="text-indigo-600">75%</span>
                </div>
                <div className="relative">
                  <Progress value={75} className="h-2 bg-indigo-100" />
                  <motion.div
                    initial={{ left: 0 }}
                    animate={{ left: '75%' }}
                    transition={{ duration: 1.5, delay: 0.5 }}
                    className="absolute top-1/2 -translate-y-1/2 -ml-3"
                  >
                    <div className="bg-indigo-600 p-1.5 rounded-full shadow-lg border-2 border-white">
                      <Truck className="w-3 h-3 text-white" />
                    </div>
                  </motion.div>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Last updated: Just now • Reached local hub
                </p>
              </div>
            </GlassCard>
          )}

          {/* Order Items */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg px-2">Items in Order ({order.items.length})</h3>
            {order.items.map((item, index) => (
              <GlassCard key={item.id} className="p-4" whileHover={{ scale: 1.01, transition: { duration: 0.2 } }}>
                <div className="flex gap-4">
                  <div className="relative group overflow-hidden rounded-lg">
                    <img
                      src={item.product?.images?.[0]?.url || '/placeholder-product.png'}
                      alt={item.product?.name || 'Product'}
                      className="w-24 h-24 object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>

                  <div className="flex-1 flex flex-col justify-between py-1">
                    <div>
                      <div className="flex justify-between items-start">
                        <h4 className="font-medium text-gray-900 line-clamp-1">{item.product?.name || 'Product Unavailable'}</h4>
                        <p className="font-bold text-gray-900">₹{(item.total || 0).toLocaleString()}</p>
                      </div>
                      <p className="text-sm text-gray-500 mb-1">{item.shop?.name || 'Shop details unavailable'}</p>
                      <Badge variant="secondary" className="text-xs bg-gray-100">
                        Qty: {item.quantity}
                      </Badge>
                    </div>

                    <div className="flex gap-3 mt-3">
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8 text-xs"
                        onClick={() => handleBuyAgain(item)}
                        disabled={actionLoading}
                      >
                        Buy Again
                      </Button>
                      <Link to={`/products/${item.product?.slug}`}>
                        <Button size="sm" variant="ghost" className="h-8 text-xs text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50">
                          View Product
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>

          {/* Shipping Address */}
          <GlassCard className="p-6">
            <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-gray-400" />
              Delivery Address
            </h3>
            <div className="pl-7">
              <p className="font-medium text-gray-900">{order.shippingAddress.name}</p>
              <p className="text-gray-500 mt-1">{order.shippingAddress.addressLine1}</p>
              <p className="text-gray-500">
                {order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}
              </p>
              <div className="flex items-center gap-2 mt-3 text-sm text-gray-500">
                <Phone className="w-4 h-4" />
                <span>{order.shippingAddress.phone}</span>
              </div>
            </div>
          </GlassCard>
        </div>

        {/* Right Column - Summary & Actions */}
        <div className="space-y-6 sticky top-24 h-fit">
          <GlassCard className="p-6">
            <h3 className="font-semibold text-lg mb-6 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-gray-400" />
              Order Summary
            </h3>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>₹{order.subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Discount</span>
                <span className="text-emerald-600">-₹{order.discount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Shipping</span>
                <span>{order.shipping === 0 ? <span className="text-emerald-600">Free</span> : `₹${order.shipping}`}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Tax</span>
                <span>₹{order.tax.toLocaleString()}</span>
              </div>

              <Separator className="my-4" />

              <div className="flex justify-between text-lg font-bold text-gray-900">
                <span>Total Amount</span>
                <span>₹{(order.total || 0).toLocaleString()}</span>
              </div>

              <div className="pt-4 space-y-3">
                <Button
                  className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-md transition-all"
                  onClick={handleDownloadInvoice}
                  disabled={actionLoading}
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download Invoice
                </Button>

                {order.status === 'pending' && (
                  <Button
                    variant="outline"
                    className="w-full border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
                    onClick={() => setCancelDialogOpen(true)}
                    disabled={actionLoading}
                  >
                    Cancel Order
                  </Button>
                )}
              </div>
            </div>
          </GlassCard>

          {/* Customer Actions */}
          <GlassCard className="p-6 bg-gradient-to-br from-indigo-50 to-white">
            <h3 className="font-semibold mb-4 text-sm uppercase tracking-wider text-gray-500">Need Help?</h3>
            <div className="grid grid-cols-2 gap-3">
              <Button variant="outline" className="w-full justify-start hover:bg-indigo-50 hover:text-indigo-600 border-indigo-100">
                <AlertCircle className="w-4 h-4 mr-2" />
                Report Issue
              </Button>
              <Button variant="outline" className="w-full justify-start hover:bg-indigo-50 hover:text-indigo-600 border-indigo-100">
                <RefreshCw className="w-4 h-4 mr-2" />
                Return
              </Button>
              <Button variant="outline" className="w-full col-span-2 justify-center hover:bg-indigo-50 hover:text-indigo-600 border-indigo-100">
                <HelpCircle className="w-4 h-4 mr-2" />
                Chat with Support
              </Button>
            </div>
          </GlassCard>
        </div>
      </div>

      {/* Mobile Sticky Action Bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 p-4 bg-white/90 backdrop-blur-md border-t border-gray-200 shadow-lg z-50 flex gap-3">
        <Link to={`/account/orders/${order.id}/track`} className="flex-1">
          <Button className="w-full" variant="outline">Track</Button>
        </Link>
        <Button className="flex-1 bg-indigo-600 text-white" onClick={handleDownloadInvoice}>Download Invoice</Button>
      </div>

      <AlertDialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel Order</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to cancel this order? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={actionLoading}>No, Keep Order</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                handleCancelOrder();
              }}
              className="bg-red-600 hover:bg-red-700 text-white"
              disabled={actionLoading}
            >
              {actionLoading ? 'Cancelling...' : 'Yes, Cancel Order'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default OrderDetailPage;
