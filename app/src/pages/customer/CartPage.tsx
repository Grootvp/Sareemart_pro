import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingBag,
  Trash2,
  Minus,
  Plus,
  ArrowRight,
  Tag,
  Truck,
  Shield,
  MapPin,
  Check,
  CreditCard,
  Wallet,
  Smartphone,
  X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { useCartStore, useAuthStore } from '@/store';
import { toast } from 'sonner';

// Pincode to city mapping for demo
const pincodeCityMap: Record<string, { city: string; state: string; deliveryDays: number }> = {
  '110001': { city: 'New Delhi', state: 'Delhi', deliveryDays: 3 },
  '110002': { city: 'New Delhi', state: 'Delhi', deliveryDays: 3 },
  '110003': { city: 'New Delhi', state: 'Delhi', deliveryDays: 3 },
  '110020': { city: 'New Delhi', state: 'Delhi', deliveryDays: 3 },
  '400001': { city: 'Mumbai', state: 'Maharashtra', deliveryDays: 2 },
  '400002': { city: 'Mumbai', state: 'Maharashtra', deliveryDays: 2 },
  '400050': { city: 'Mumbai', state: 'Maharashtra', deliveryDays: 2 },
  '400070': { city: 'Mumbai', state: 'Maharashtra', deliveryDays: 2 },
  '560001': { city: 'Bangalore', state: 'Karnataka', deliveryDays: 3 },
  '560002': { city: 'Bangalore', state: 'Karnataka', deliveryDays: 3 },
  '560034': { city: 'Bangalore', state: 'Karnataka', deliveryDays: 3 },
  '600001': { city: 'Chennai', state: 'Tamil Nadu', deliveryDays: 3 },
  '600017': { city: 'Chennai', state: 'Tamil Nadu', deliveryDays: 3 },
  '600020': { city: 'Chennai', state: 'Tamil Nadu', deliveryDays: 3 },
  '700001': { city: 'Kolkata', state: 'West Bengal', deliveryDays: 4 },
  '700020': { city: 'Kolkata', state: 'West Bengal', deliveryDays: 4 },
  '500001': { city: 'Hyderabad', state: 'Telangana', deliveryDays: 3 },
  '500034': { city: 'Hyderabad', state: 'Telangana', deliveryDays: 3 },
  '380001': { city: 'Ahmedabad', state: 'Gujarat', deliveryDays: 3 },
  '380015': { city: 'Ahmedabad', state: 'Gujarat', deliveryDays: 3 },
  '411001': { city: 'Pune', state: 'Maharashtra', deliveryDays: 3 },
  '411014': { city: 'Pune', state: 'Maharashtra', deliveryDays: 3 },
  '302001': { city: 'Jaipur', state: 'Rajasthan', deliveryDays: 4 },
  '302020': { city: 'Jaipur', state: 'Rajasthan', deliveryDays: 4 },
  '221001': { city: 'Varanasi', state: 'Uttar Pradesh', deliveryDays: 4 },
  '221010': { city: 'Varanasi', state: 'Uttar Pradesh', deliveryDays: 4 },
  '226001': { city: 'Lucknow', state: 'Uttar Pradesh', deliveryDays: 4 },
  '248001': { city: 'Dehradun', state: 'Uttarakhand', deliveryDays: 5 },
  '160001': { city: 'Chandigarh', state: 'Chandigarh', deliveryDays: 4 },
  '452001': { city: 'Indore', state: 'Madhya Pradesh', deliveryDays: 4 },
};

const CartPage = () => {
  const { cart, isLoading, removeItem, updateQuantity, applyOffer, removeOffer } = useCartStore();
  const { isAuthenticated } = useAuthStore();
  const navigate = useNavigate();
  const [couponCode, setCouponCode] = useState('');
  const [pincode, setPincode] = useState('');
  const [pincodeResult, setPincodeResult] = useState<{ city: string; state: string; deliveryDays: number } | null>(null);
  const [pincodeError, setPincodeError] = useState('');


  const handlePincodeCheck = () => {
    if (pincode.length !== 6) {
      setPincodeError('Please enter a valid 6-digit pincode');
      setPincodeResult(null);
      return;
    }
    const result = pincodeCityMap[pincode];
    if (result) {
      setPincodeResult(result);
      setPincodeError('');
    } else {
      // For unknown pincodes, still show a generic result based on first 2 digits
      const prefix = pincode.substring(0, 2);
      const regionMap: Record<string, { city: string; state: string }> = {
        '11': { city: 'Delhi NCR', state: 'Delhi' },
        '12': { city: 'Haryana', state: 'Haryana' },
        '13': { city: 'Punjab', state: 'Punjab' },
        '14': { city: 'Punjab', state: 'Punjab' },
        '20': { city: 'UP West', state: 'Uttar Pradesh' },
        '21': { city: 'UP Central', state: 'Uttar Pradesh' },
        '22': { city: 'UP East', state: 'Uttar Pradesh' },
        '30': { city: 'Rajasthan', state: 'Rajasthan' },
        '36': { city: 'Gujarat', state: 'Gujarat' },
        '38': { city: 'Gujarat', state: 'Gujarat' },
        '40': { city: 'Maharashtra', state: 'Maharashtra' },
        '41': { city: 'Maharashtra', state: 'Maharashtra' },
        '42': { city: 'Maharashtra', state: 'Maharashtra' },
        '43': { city: 'Maharashtra', state: 'Maharashtra' },
        '44': { city: 'Maharashtra', state: 'Maharashtra' },
        '45': { city: 'Madhya Pradesh', state: 'Madhya Pradesh' },
        '46': { city: 'Madhya Pradesh', state: 'Madhya Pradesh' },
        '50': { city: 'Telangana', state: 'Telangana' },
        '51': { city: 'Andhra Pradesh', state: 'Andhra Pradesh' },
        '52': { city: 'Andhra Pradesh', state: 'Andhra Pradesh' },
        '56': { city: 'Karnataka', state: 'Karnataka' },
        '57': { city: 'Karnataka', state: 'Karnataka' },
        '60': { city: 'Tamil Nadu', state: 'Tamil Nadu' },
        '62': { city: 'Tamil Nadu', state: 'Tamil Nadu' },
        '63': { city: 'Tamil Nadu', state: 'Tamil Nadu' },
        '67': { city: 'Kerala', state: 'Kerala' },
        '68': { city: 'Kerala', state: 'Kerala' },
        '70': { city: 'West Bengal', state: 'West Bengal' },
        '80': { city: 'Bihar', state: 'Bihar' },
        '81': { city: 'Bihar', state: 'Bihar' },
      };
      const region = regionMap[prefix];
      if (region) {
        setPincodeResult({ ...region, deliveryDays: 5 });
        setPincodeError('');
      } else {
        setPincodeResult({ city: 'India', state: '', deliveryDays: 7 });
        setPincodeError('');
      }
    }
  };

  const handleApplyCoupon = () => {
    if (couponCode.trim()) {
      applyOffer(couponCode.trim());
    }
  };

  const handleCheckout = () => {
    if (!isAuthenticated) {
      toast.error('Please login to proceed to checkout');
      navigate('/auth/login');
      return;
    }
    navigate('/checkout');
  };

  if (!cart || cart.items.length === 0) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center mx-auto mb-6">
            <ShoppingBag className="w-12 h-12 text-muted-foreground" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Your cart is empty</h2>
          <p className="text-muted-foreground mb-6">Looks like you haven't added anything yet</p>
          <Link to="/">
            <Button>
              Start Shopping
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl md:text-3xl font-bold mb-8">Shopping Cart ({cart.itemCount} items)</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          <AnimatePresence>
            {cart.items.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -300 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card>
                  <CardContent className="p-4">
                    <div className="flex gap-4">
                      <img
                        src={item.product?.images?.[0]?.url}
                        alt={item.product?.name}
                        className="w-24 h-24 rounded-lg object-cover"
                      />
                      <div className="flex-1">
                        <div className="flex justify-between">
                          <div>
                            <Link to={`/product/${item.product?.slug}`}>
                              <h3 className="font-medium hover:text-primary transition-colors">
                                {item.product?.name}
                              </h3>
                            </Link>
                            <p className="text-sm text-muted-foreground">{item.product?.shop?.name}</p>
                            {item.variant && (
                              <p className="text-sm text-muted-foreground">Variant: {item.variant.name}</p>
                            )}
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-red-500 hover:text-red-700 hover:bg-red-50"
                            onClick={() => removeItem(item.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>

                        <div className="flex items-center justify-between mt-4">
                          <div className="flex items-center gap-2">
                            <button
                              className="w-8 h-8 rounded border flex items-center justify-center hover:bg-muted transition-colors"
                              onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                            >
                              <Minus className="w-4 h-4" />
                            </button>
                            <span className="w-8 text-center font-medium">{item.quantity}</span>
                            <button
                              className="w-8 h-8 rounded border flex items-center justify-center hover:bg-muted transition-colors"
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>
                          <p className="font-bold text-lg">₹{(item.total || 0).toLocaleString()}</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>

          <Link to="/">
            <Button variant="outline">Continue Shopping</Button>
          </Link>
        </div>

        {/* Order Summary */}
        <div>
          <Card className="sticky top-24">
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Coupon */}
              <div className="flex gap-2">
                <Input
                  placeholder="Enter coupon code"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                />
                <Button variant="outline" onClick={handleApplyCoupon}>Apply</Button>
              </div>

              <Separator />

              {/* Delivery Check */}
              <div>
                <p className="text-sm font-medium mb-2 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4" />
                  Check Delivery
                </p>
                <div className="flex gap-2">
                  <Input
                    placeholder="Enter pincode"
                    value={pincode}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, '').slice(0, 6);
                      setPincode(val);
                      if (val.length < 6) {
                        setPincodeResult(null);
                        setPincodeError('');
                      }
                    }}
                    maxLength={6}
                  />
                  <Button variant="outline" onClick={handlePincodeCheck} size="sm">
                    Check
                  </Button>
                </div>
                {pincodeError && (
                  <p className="text-xs text-red-500 mt-1">{pincodeError}</p>
                )}
                {pincodeResult && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-2 p-3 bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800 rounded-lg"
                  >
                    <div className="flex items-center gap-2 text-green-700 dark:text-green-400">
                      <Check className="w-4 h-4" />
                      <span className="text-sm font-medium">
                        Delivery available to {pincodeResult.city}{pincodeResult.state ? `, ${pincodeResult.state}` : ''}
                      </span>
                    </div>
                    <p className="text-xs text-green-600 dark:text-green-500 mt-1 ml-6">
                      Estimated delivery in {pincodeResult.deliveryDays} - {pincodeResult.deliveryDays + 2} days
                    </p>
                  </motion.div>
                )}
              </div>

              <Separator />

              {/* Price Breakdown */}
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>₹{(cart.subtotal || 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Discount</span>
                  <span className="text-green-600">-₹{(cart.discount || 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tax (GST 5%)</span>
                  <span>₹{(cart.tax || 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Shipping</span>
                  <span>{cart.shipping === 0 ? <span className="text-green-600">FREE</span> : `₹${(cart.shipping || 0).toLocaleString()}`}</span>
                </div>
              </div>

              <Separator />

              <div className="flex justify-between text-lg font-bold">
                <span>Total</span>
                <span>₹{(cart.total || 0).toLocaleString()}</span>
              </div>

              <Button className="w-full" size="lg" onClick={handleCheckout}>
                Proceed to Checkout
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>

              {/* Trust Badges */}
              <div className="flex justify-center gap-4 pt-4">
                <div className="text-center">
                  <Truck className="w-5 h-5 mx-auto text-muted-foreground" />
                  <p className="text-xs text-muted-foreground">Free Shipping</p>
                </div>
                <div className="text-center">
                  <Shield className="w-5 h-5 mx-auto text-muted-foreground" />
                  <p className="text-xs text-muted-foreground">Secure</p>
                </div>
                <div className="text-center">
                  <Tag className="w-5 h-5 mx-auto text-muted-foreground" />
                  <p className="text-xs text-muted-foreground">Best Price</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>


    </div>
  );
};

export default CartPage;
