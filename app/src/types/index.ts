// User Types
export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar?: string;
  role: 'admin' | 'seller' | 'customer';
  status: 'active' | 'inactive' | 'suspended';
  createdAt: string;
  lastLogin?: string;
  addresses?: Address[];
  preferences?: UserPreferences;
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  language: string;
  notifications: boolean;
  currency: string;
}

export interface Address {
  id: string;
  type: 'home' | 'work' | 'other';
  name: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  isDefault: boolean;
  latitude?: number;
  longitude?: number;
}

// Shop Types
export interface Shop {
  id: string;
  name: string;
  slug: string;
  description: string;
  logo?: string;
  banner?: string;
  ownerId: string;
  owner: User;
  status: 'pending' | 'active' | 'suspended' | 'closed';
  verificationStatus: 'unverified' | 'pending' | 'verified' | 'rejected';
  rating: {
    average: number;
    count: number;
  };
  reviewCount: number;
  totalSales: number;
  totalProducts: number;
  followers: number;
  categories: string[];
  address: Address;
  city: string;
  state: string;
  contactInfo: ContactInfo;
  businessHours: BusinessHours;
  policies: ShopPolicies;
  createdAt: string;
  isWholesale: boolean;
  minOrderAmount?: number;
  gstNumber?: string;
}

export interface ContactInfo {
  email: string;
  phone: string;
  whatsapp?: string;
  website?: string;
}

export interface BusinessHours {
  monday: { open: string; close: string; closed: boolean };
  tuesday: { open: string; close: string; closed: boolean };
  wednesday: { open: string; close: string; closed: boolean };
  thursday: { open: string; close: string; closed: boolean };
  friday: { open: string; close: string; closed: boolean };
  saturday: { open: string; close: string; closed: boolean };
  sunday: { open: string; close: string; closed: boolean };
}

export interface ShopPolicies {
  returnPolicy: string;
  shippingPolicy: string;
  cancellationPolicy: string;
}

// Product Types
export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  shortDescription: string;
  shopId: string;
  shop: Shop;
  category: Category;
  subcategory?: Category;
  basePrice: number;
  compareAtPrice?: number;
  costPrice?: number;
  status: 'draft' | 'active' | 'inactive' | 'out_of_stock';
  sku: string;
  barcode?: string;
  hsn?: string;
  gstRate: number;
  weight?: number;
  dimensions?: Dimensions;
  images: ProductImage[];
  videos?: ProductVideo[];
  variants: ProductVariant[];
  attributes: ProductAttribute[];
  inventory: Inventory;
  ratings: ProductRating;
  reviews: Review[];
  tags: string[];
  seo: SEO;
  isFeatured: boolean;
  isTrending: boolean;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Dimensions {
  length: number;
  width: number;
  height: number;
  unit: string;
}

export interface ProductImage {
  id: string;
  url: string;
  alt: string;
  isPrimary: boolean;
  order: number;
}

export interface ProductVideo {
  id: string;
  url: string;
  thumbnail: string;
  title: string;
  duration: number;
}

export interface ProductVariant {
  id: string;
  sku: string;
  name: string;
  options: VariantOption[];
  price: number;
  compareAtPrice?: number;
  inventory: number;
  lowStockThreshold: number;
  barcode?: string;
  weight?: number;
  images?: string[];
  isDefault: boolean;
}

export interface VariantOption {
  name: string;
  value: string;
}

export interface ProductAttribute {
  name: string;
  value: string;
  displayType: 'text' | 'color' | 'image';
}

export interface Inventory {
  quantity: number;
  reserved: number;
  available: number;
  lowStockThreshold: number;
  trackInventory: boolean;
  allowBackorders: boolean;
}

export interface ProductRating {
  average: number;
  count: number;
  breakdown: {
    5: number;
    4: number;
    3: number;
    2: number;
    1: number;
  };
}

export interface Review {
  id: string;
  userId: string;
  user: User;
  productId: string;
  rating: number;
  title: string;
  comment: string;
  images?: string[];
  helpful: number;
  verified: boolean;
  createdAt: string;
  reply?: ReviewReply;
}

export interface ReviewReply {
  id: string;
  comment: string;
  createdAt: string;
  repliedBy: string;
}

export interface SEO {
  title: string;
  description: string;
  keywords: string[];
}

// Category Types
export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  icon?: string;
  parentId?: string;
  parent?: Category;
  children?: Category[];
  order: number;
  isActive: boolean;
  productCount: number;
  attributes: CategoryAttribute[];
}

export interface CategoryAttribute {
  name: string;
  type: 'text' | 'number' | 'select' | 'multiselect' | 'color' | 'boolean';
  options?: string[];
  required: boolean;
  filterable: boolean;
}

// Order Types
export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  user: User;
  items: OrderItem[];
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  fulfillmentStatus: FulfillmentStatus;
  shippingAddress: Address;
  billingAddress: Address;
  subtotal: number;
  discount: number;
  tax: number;
  shipping: number;
  total: number;
  currency: string;
  notes?: string;
  internalNotes?: string;
  timeline: OrderTimeline[];
  payments: Payment[];
  shipments: Shipment[];
  refunds: Refund[];
  offersApplied: AppliedOffer[];
  createdAt: string;
  updatedAt: string;
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'returned'
  | 'refunded';

export type PaymentStatus =
  | 'pending'
  | 'processing'
  | 'completed'
  | 'failed'
  | 'refunded'
  | 'partially_refunded';

export type FulfillmentStatus =
  | 'unfulfilled'
  | 'partial'
  | 'fulfilled'
  | 'returned';

export interface OrderItem {
  id: string;
  productId: string;
  product: Product;
  variantId?: string;
  variant?: ProductVariant;
  quantity: number;
  price: number;
  compareAtPrice?: number;
  total: number;
  tax: number;
  discount: number;
  status: OrderItemStatus;
  shop?: Shop;
}

export type OrderItemStatus =
  | 'pending'
  | 'picked'
  | 'packed'
  | 'shipped'
  | 'delivered'
  | 'returned'
  | 'cancelled';

export interface OrderTimeline {
  id: string;
  status: string;
  description: string;
  timestamp: string;
  metadata?: Record<string, any>;
}

export interface Shipment {
  id: string;
  carrier: string;
  trackingNumber: string;
  trackingUrl?: string;
  status: string;
  items: string[];
  shippedAt?: string;
  deliveredAt?: string;
  estimatedDelivery?: string;
  weight: number;
  dimensions: Dimensions;
  shippingLabel?: string;
  invoice?: string;
}

export interface Refund {
  id: string;
  amount: number;
  reason: string;
  status: 'pending' | 'processing' | 'completed' | 'rejected';
  items: string[];
  createdAt: string;
  processedAt?: string;
}

// Payment Types
export interface Payment {
  id: string;
  orderId: string;
  amount: number;
  currency: string;
  method: PaymentMethod;
  status: PaymentStatus;
  gateway: string;
  transactionId?: string;
  metadata?: Record<string, any>;
  createdAt: string;
}

export type PaymentMethod =
  | 'credit_card'
  | 'debit_card'
  | 'upi'
  | 'net_banking'
  | 'wallet'
  | 'cod'
  | 'emi'
  | 'paylater';

// Wallet Types
export interface Wallet {
  id: string;
  userId: string;
  balance: number;
  currency: string;
  status: 'active' | 'suspended';
  transactions: WalletTransaction[];
}

export interface WalletTransaction {
  id: string;
  walletId: string;
  type: 'credit' | 'debit';
  amount: number;
  balance: number;
  description: string;
  referenceType?: 'order' | 'refund' | 'cashback' | 'referral' | 'manual' | 'withdrawal';
  referenceId?: string;
  metadata?: Record<string, any>;
  createdAt: string;
}

// Offer Types
export interface Offer {
  id: string;
  name: string;
  code?: string;
  description: string;
  type: OfferType;
  value: number;
  minOrderAmount?: number;
  maxDiscount?: number;
  usageLimit?: number;
  usageCount: number;
  perUserLimit?: number;
  startDate: string;
  endDate: string;
  applicableTo: ApplicableTo;
  shopId?: string;
  categories?: string[];
  products?: string[];
  users?: string[];
  excludedProducts?: string[];
  isActive: boolean;
  showOnStore: boolean;
  autoApply: boolean;
  stackable: boolean;
  priority: number;
  createdAt: string;
}

export type OfferType =
  | 'percentage'
  | 'fixed_amount'
  | 'buy_x_get_y'
  | 'free_shipping'
  | 'bundle';

export type ApplicableTo =
  | 'all'
  | 'specific_products'
  | 'specific_categories'
  | 'specific_shops'
  | 'specific_users';

export interface AppliedOffer {
  offerId: string;
  name: string;
  code?: string;
  discount: number;
  type: OfferType;
}

// Notification Types
export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: Record<string, any>;
  image?: string;
  actionUrl?: string;
  isRead: boolean;
  createdAt: string;
}

export type NotificationType =
  | 'order'
  | 'payment'
  | 'shipment'
  | 'offer'
  | 'review'
  | 'system'
  | 'chat'
  | 'shop';

// Analytics Types
export interface DashboardStats {
  totalRevenue: number;
  totalOrders: number;
  totalCustomers: number;
  totalProducts: number;
  totalShops: number;
  revenueGrowth: number;
  orderGrowth: number;
  customerGrowth: number;
  avgOrderValue: number;
  conversionRate: number;
  topProducts: Product[];
  topShops: Shop[];
  recentOrders: Order[];
  salesChart: ChartData[];
  ordersChart: ChartData[];
  categoryDistribution: CategoryDistribution[];
}

export interface ChartData {
  label: string;
  value: number;
  date: string;
}

export interface CategoryDistribution {
  name: string;
  value: number;
  color: string;
}

// Cart Types
export interface Cart {
  id: string;
  userId: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  tax: number;
  shipping: number;
  total: number;
  offerCode?: string;
  offerDiscount: number;
  itemCount: number;
  updatedAt: string;
}

export interface CartItem {
  id: string;
  productId: string;
  product: Product;
  variantId?: string;
  variant?: ProductVariant;
  quantity: number;
  price: number;
  total: number;
  addedAt: string;
}

// Wishlist Types
export interface Wishlist {
  id: string;
  userId: string;
  items: WishlistItem[];
  createdAt: string;
}

export interface WishlistItem {
  id: string;
  productId: string;
  product: Product;
  addedAt: string;
}

// Chat Types
export interface Chat {
  id: string;
  type: 'customer_support' | 'shop_chat';
  participants: ChatParticipant[];
  messages: Message[];
  lastMessage?: Message;
  unreadCount: number;
  status: 'active' | 'closed';
  metadata?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface ChatParticipant {
  userId: string;
  user: User;
  role: 'customer' | 'seller' | 'admin' | 'support';
  joinedAt: string;
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  sender: User;
  type: 'text' | 'image' | 'video' | 'file' | 'product' | 'order';
  content: string;
  attachments?: Attachment[];
  metadata?: Record<string, any>;
  isRead: boolean;
  readAt?: string;
  createdAt: string;
}

export interface Attachment {
  id: string;
  type: 'image' | 'video' | 'file';
  url: string;
  name: string;
  size: number;
  mimeType: string;
}

// Report Types
export interface Report {
  id: string;
  type: ReportType;
  title: string;
  description: string;
  status: 'pending' | 'investigating' | 'resolved' | 'rejected';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  reportedBy: User;
  reportedItem: {
    type: 'product' | 'shop' | 'review' | 'user';
    id: string;
    details: any;
  };
  assignedTo?: User;
  resolution?: string;
  createdAt: string;
  resolvedAt?: string;
}

export type ReportType =
  | 'inappropriate_content'
  | 'fake_product'
  | 'counterfeit'
  | 'scam'
  | 'harassment'
  | 'spam'
  | 'other';

// AI Recommendation Types
export interface AIRecommendation {
  id: string;
  userId: string;
  type: 'product' | 'shop' | 'category' | 'style' | 'combo';
  items: RecommendedItem[];
  reason: string;
  confidence: number;
  generatedAt: string;
  expiresAt?: string;
}

export interface RecommendedItem {
  product?: Product;
  shop?: Shop;
  category?: Category;
  score: number;
  reason: string;
}

// Video Shopping Types
export interface LiveStream {
  id: string;
  shopId: string;
  shop: Shop;
  title: string;
  description: string;
  thumbnail: string;
  status: 'scheduled' | 'live' | 'ended';
  scheduledAt?: string;
  startedAt?: string;
  endedAt?: string;
  viewers: number;
  maxViewers: number;
  products: Product[];
  chatEnabled: boolean;
  chatMessages?: LiveChatMessage[];
  recordingUrl?: string;
}

export interface LiveChatMessage {
  id: string;
  streamId: string;
  userId: string;
  user: User;
  message: string;
  type: 'text' | 'question' | 'product_inquiry';
  createdAt: string;
}

// Subscription Types
export interface Subscription {
  id: string;
  shopId: string;
  plan: SubscriptionPlan;
  status: 'active' | 'cancelled' | 'expired' | 'suspended';
  startDate: string;
  endDate: string;
  autoRenew: boolean;
  features: string[];
  limits: SubscriptionLimits;
  billing: BillingInfo;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  price: number;
  billingCycle: 'monthly' | 'yearly';
  features: string[];
  limits: SubscriptionLimits;
  isPopular?: boolean;
}

export interface SubscriptionLimits {
  products: number;
  storage: number;
  staff: number;
  monthlyOrders: number;
  commissionRate: number;
}

export interface BillingInfo {
  lastBillingDate: string;
  nextBillingDate: string;
  paymentMethod: PaymentMethod;
}

// Bulk Order Types
export interface BulkOrder {
  id: string;
  userId: string;
  shopId: string;
  items: BulkOrderItem[];
  status: 'inquiry' | 'quoted' | 'negotiating' | 'confirmed' | 'processing' | 'completed' | 'cancelled';
  quantity: number;
  targetPrice?: number;
  quotedPrice?: number;
  finalPrice?: number;
  deliveryDate?: string;
  requirements: string;
  attachments?: string[];
  timeline: BulkOrderTimeline[];
  createdAt: string;
  updatedAt: string;
}

export interface BulkOrderItem {
  productId: string;
  product: Product;
  quantity: number;
  notes?: string;
}

export interface BulkOrderTimeline {
  status: string;
  description: string;
  timestamp: string;
  by: string;
}

// Inventory Management Types
export interface InventoryMovement {
  id: string;
  productId: string;
  variantId?: string;
  type: 'in' | 'out' | 'adjustment' | 'transfer' | 'return';
  quantity: number;
  beforeQuantity: number;
  afterQuantity: number;
  reason: string;
  referenceType?: 'order' | 'purchase' | 'return' | 'damage' | 'manual';
  referenceId?: string;
  notes?: string;
  createdBy: string;
  createdAt: string;
}

export interface PurchaseOrder {
  id: string;
  shopId: string;
  supplierId: string;
  supplier: Supplier;
  items: PurchaseOrderItem[];
  status: 'draft' | 'sent' | 'confirmed' | 'partial' | 'received' | 'cancelled';
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  expectedDelivery?: string;
  actualDelivery?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PurchaseOrderItem {
  id: string;
  productId?: string;
  description: string;
  quantity: number;
  receivedQuantity: number;
  unitPrice: number;
  total: number;
}

export interface Supplier {
  id: string;
  shopId: string;
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: Address;
  products: string[];
  rating: {
    average: number;
    count: number;
  };
  paymentTerms: string;
  leadTime: number;
  status: 'active' | 'inactive';
}

// Export types for reuse
export type { };
