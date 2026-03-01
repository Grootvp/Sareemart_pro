import type {
  User,
  Shop,
  Product,
  Category,
  Order,
  Notification,
  DashboardStats,
  Offer,
  LiveStream,
  Chat,
  AIRecommendation,
  Wallet,
  Cart
} from '@/types';

// Mock Users
export const mockUsers: User[] = [
  {
    id: '1',
    name: 'Admin User',
    email: 'admin@sareemarket.com',
    phone: '+91 98765 43210',
    role: 'admin',
    status: 'active',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin',
    createdAt: '2024-01-01T00:00:00Z',
    lastLogin: '2024-01-15T10:30:00Z',
    preferences: {
      theme: 'system',
      language: 'en',
      notifications: true,
      currency: 'INR'
    }
  },
  {
    id: '2',
    name: 'Rahul Saree House',
    email: 'rahul@sareehouse.com',
    phone: '+91 98765 43211',
    role: 'seller',
    status: 'active',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=rahul',
    createdAt: '2024-01-05T00:00:00Z',
    lastLogin: '2024-01-15T09:00:00Z',
    preferences: {
      theme: 'light',
      language: 'en',
      notifications: true,
      currency: 'INR'
    }
  },
  {
    id: '3',
    name: 'Priya Fashion',
    email: 'priya@fashion.com',
    phone: '+91 98765 43212',
    role: 'seller',
    status: 'active',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=priya',
    createdAt: '2024-01-10T00:00:00Z',
    lastLogin: '2024-01-14T18:00:00Z',
    preferences: {
      theme: 'light',
      language: 'en',
      notifications: true,
      currency: 'INR'
    }
  },
  {
    id: '4',
    name: 'Anita Sharma',
    email: 'anita@gmail.com',
    phone: '+91 98765 43213',
    role: 'customer',
    status: 'active',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=anita',
    createdAt: '2024-01-12T00:00:00Z',
    lastLogin: '2024-01-15T11:00:00Z',
    preferences: {
      theme: 'system',
      language: 'en',
      notifications: true,
      currency: 'INR'
    }
  },
  {
    id: '5',
    name: 'Meera Patel',
    email: 'meera@gmail.com',
    phone: '+91 98765 43214',
    role: 'customer',
    status: 'active',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=meera',
    createdAt: '2024-01-14T00:00:00Z',
    lastLogin: '2024-01-15T08:30:00Z',
    preferences: {
      theme: 'dark',
      language: 'en',
      notifications: true,
      currency: 'INR'
    }
  }
];

// Mock Categories
export const mockCategories: Category[] = [
  {
    id: '1',
    name: 'Banarasi Sarees',
    slug: 'banarasi-sarees',
    description: 'Traditional Banarasi silk sarees from Varanasi',
    image: '/images/categories/banarasi.jpg',
    icon: 'Crown',
    order: 1,
    isActive: true,
    productCount: 245,
    attributes: [
      { name: 'Material', type: 'select', options: ['Pure Silk', 'Katan', 'Organza'], required: true, filterable: true },
      { name: 'Color', type: 'color', required: true, filterable: true },
      { name: 'Work Type', type: 'select', options: ['Zari', 'Resham', 'Meenakari'], required: false, filterable: true }
    ]
  },
  {
    id: '2',
    name: 'Kanjeevaram Sarees',
    slug: 'kanjeevaram-sarees',
    description: 'Authentic Kanjeevaram silk sarees from Tamil Nadu',
    image: '/images/categories/kanjeevaram.jpg',
    icon: 'Gem',
    order: 2,
    isActive: true,
    productCount: 189,
    attributes: [
      { name: 'Material', type: 'select', options: ['Pure Silk', 'Soft Silk', 'Cotton Silk'], required: true, filterable: true },
      { name: 'Border Type', type: 'select', options: ['Temple', 'Contrast', 'Zari'], required: false, filterable: true }
    ]
  },
  {
    id: '3',
    name: 'Designer Sarees',
    slug: 'designer-sarees',
    description: 'Contemporary designer sarees for modern women',
    image: '/images/categories/designer.jpg',
    icon: 'Sparkles',
    order: 3,
    isActive: true,
    productCount: 456,
    attributes: [
      { name: 'Style', type: 'select', options: ['Contemporary', 'Fusion', 'Indo-Western'], required: true, filterable: true },
      { name: 'Occasion', type: 'select', options: ['Party', 'Wedding', 'Casual'], required: false, filterable: true }
    ]
  },
  {
    id: '4',
    name: 'Cotton Sarees',
    slug: 'cotton-sarees',
    description: 'Comfortable and elegant cotton sarees',
    image: '/images/categories/cotton.jpg',
    icon: 'Leaf',
    order: 4,
    isActive: true,
    productCount: 312,
    attributes: [
      { name: 'Type', type: 'select', options: ['Handloom', 'Powerloom', 'Khadi'], required: true, filterable: true },
      { name: 'Print', type: 'select', options: ['Block Print', 'Ikat', 'Plain'], required: false, filterable: true }
    ]
  },
  {
    id: '5',
    name: 'Bridal Sarees',
    slug: 'bridal-sarees',
    description: 'Exquisite bridal collection for your special day',
    image: '/images/categories/bridal.jpg',
    icon: 'Heart',
    order: 5,
    isActive: true,
    productCount: 128,
    attributes: [
      { name: 'Occasion', type: 'select', options: ['Wedding', 'Reception', 'Engagement'], required: true, filterable: true },
      { name: 'Color Theme', type: 'select', options: ['Red', 'Pink', 'Gold', 'Maroon'], required: false, filterable: true }
    ]
  },
  {
    id: '6',
    name: 'Bandhani Sarees',
    slug: 'bandhani-sarees',
    description: 'Traditional tie-dye Bandhani sarees from Gujarat and Rajasthan',
    image: '/images/categories/bandhani.jpg',
    icon: 'Palette',
    order: 6,
    isActive: true,
    productCount: 167,
    attributes: [
      { name: 'Base Material', type: 'select', options: ['Silk', 'Cotton', 'Georgette'], required: true, filterable: true },
      { name: 'Pattern', type: 'select', options: ['Dots', 'Squares', 'Leheriya'], required: false, filterable: true }
    ]
  }
];

// Mock Shops
export const mockShops: Shop[] = [
  {
    id: '1',
    name: 'Rahul Saree House',
    slug: 'rahul-saree-house',
    description: 'Premium Banarasi and designer sarees since 1985. We offer authentic handwoven sarees directly from weavers.',
    logo: 'https://api.dicebear.com/7.x/initials/svg?seed=RS&backgroundColor=c7d2fe',
    banner: 'https://images.unsplash.com/photo-1610189012906-4f5e7b3d5b8a?w=1200',
    ownerId: '2',
    owner: mockUsers[1],
    status: 'active',
    verificationStatus: 'verified',
    rating: { average: 4.8, count: 1245 },
    reviewCount: 1245,
    totalSales: 5678,
    totalProducts: 156,
    followers: 3420,
    categories: ['1', '3', '5'],
    address: {
      id: '1',
      type: 'work',
      name: 'Rahul Saree House',
      phone: '+91 98765 43211',
      addressLine1: '123 Silk Market',
      addressLine2: 'Near Dashashwamedh Ghat',
      city: 'Varanasi',
      state: 'Uttar Pradesh',
      pincode: '221001',
      country: 'India',
      isDefault: true
    },
    city: 'Varanasi',
    state: 'Uttar Pradesh',
    contactInfo: {
      email: 'rahul@sareehouse.com',
      phone: '+91 98765 43211',
      whatsapp: '+91 98765 43211',
      website: 'www.rahulsareehouse.com'
    },
    businessHours: {
      monday: { open: '09:00', close: '20:00', closed: false },
      tuesday: { open: '09:00', close: '20:00', closed: false },
      wednesday: { open: '09:00', close: '20:00', closed: false },
      thursday: { open: '09:00', close: '20:00', closed: false },
      friday: { open: '09:00', close: '20:00', closed: false },
      saturday: { open: '09:00', close: '21:00', closed: false },
      sunday: { open: '10:00', close: '18:00', closed: false }
    },
    policies: {
      returnPolicy: 'Easy 7-day return policy for all products',
      shippingPolicy: 'Free shipping on orders above ₹999',
      cancellationPolicy: 'Order can be cancelled within 24 hours'
    },
    createdAt: '2024-01-05T00:00:00Z',
    isWholesale: true,
    minOrderAmount: 5000,
    gstNumber: '09ABCDE1234F1Z5'
  },
  {
    id: '2',
    name: 'Priya Fashion Studio',
    slug: 'priya-fashion-studio',
    description: 'Contemporary designer sarees blending tradition with modern aesthetics. Perfect for the modern Indian woman.',
    logo: 'https://api.dicebear.com/7.x/initials/svg?seed=PF&backgroundColor=fec7c7',
    banner: '/images/shops/shop2.jpg',
    ownerId: '3',
    owner: mockUsers[2],
    status: 'active',
    verificationStatus: 'verified',
    rating: { average: 4.6, count: 892 },
    reviewCount: 892,
    totalSales: 3456,
    totalProducts: 234,
    followers: 2180,
    categories: ['2', '3', '4'],
    address: {
      id: '2',
      type: 'work',
      name: 'Priya Fashion Studio',
      phone: '+91 98765 43212',
      addressLine1: '456 Fashion Street',
      addressLine2: 'T Nagar',
      city: 'Chennai',
      state: 'Tamil Nadu',
      pincode: '600017',
      country: 'India',
      isDefault: true
    },
    city: 'Chennai',
    state: 'Tamil Nadu',
    contactInfo: {
      email: 'priya@fashion.com',
      phone: '+91 98765 43212',
      whatsapp: '+91 98765 43212'
    },
    businessHours: {
      monday: { open: '10:00', close: '19:00', closed: false },
      tuesday: { open: '10:00', close: '19:00', closed: false },
      wednesday: { open: '10:00', close: '19:00', closed: false },
      thursday: { open: '10:00', close: '19:00', closed: false },
      friday: { open: '10:00', close: '19:00', closed: false },
      saturday: { open: '10:00', close: '20:00', closed: false },
      sunday: { open: 'closed', close: 'closed', closed: true }
    },
    policies: {
      returnPolicy: '10-day hassle-free returns',
      shippingPolicy: 'Same day dispatch for orders before 3 PM',
      cancellationPolicy: 'Cancel anytime before dispatch'
    },
    createdAt: '2024-01-10T00:00:00Z',
    isWholesale: false,
    gstNumber: '33ABCDE5678G1Z2'
  },
  {
    id: '3',
    name: 'Royal Banarasi Weaves',
    slug: 'royal-banarasi-weaves',
    description: 'Authentic Banarasi sarees crafted by master weavers. Each piece is a work of art.',
    logo: 'https://api.dicebear.com/7.x/initials/svg?seed=RB&backgroundColor=c7e9c0',
    banner: '/images/shops/shop3.jpg',
    ownerId: '2',
    owner: mockUsers[1],
    status: 'active',
    verificationStatus: 'verified',
    rating: { average: 4.9, count: 2156 },
    reviewCount: 2156,
    totalSales: 8923,
    totalProducts: 89,
    followers: 5670,
    categories: ['1', '5'],
    address: {
      id: '3',
      type: 'work',
      name: 'Royal Banarasi Weaves',
      phone: '+91 98765 43215',
      addressLine1: '78 Weaver Colony',
      addressLine2: 'Bhelupur',
      city: 'Varanasi',
      state: 'Uttar Pradesh',
      pincode: '221010',
      country: 'India',
      isDefault: true
    },
    city: 'Varanasi',
    state: 'Uttar Pradesh',
    contactInfo: {
      email: 'royal@banarasi.com',
      phone: '+91 98765 43215',
      whatsapp: '+91 98765 43215'
    },
    businessHours: {
      monday: { open: '09:30', close: '19:30', closed: false },
      tuesday: { open: '09:30', close: '19:30', closed: false },
      wednesday: { open: '09:30', close: '19:30', closed: false },
      thursday: { open: '09:30', close: '19:30', closed: false },
      friday: { open: '09:30', close: '19:30', closed: false },
      saturday: { open: '09:30', close: '20:00', closed: false },
      sunday: { open: '11:00', close: '17:00', closed: false }
    },
    policies: {
      returnPolicy: '15-day return for authentic products',
      shippingPolicy: 'Insured shipping with tracking',
      cancellationPolicy: '24-hour cancellation window'
    },
    createdAt: '2024-01-08T00:00:00Z',
    isWholesale: true,
    minOrderAmount: 10000,
    gstNumber: '09FGHIJ9012K3L4'
  }
];

// Mock Products
export const mockProducts: Product[] = [
  {
    id: '1',
    name: 'Pure Banarasi Silk Saree with Gold Zari Work',
    slug: 'pure-banarasi-silk-saree-gold-zari',
    description: 'Exquisite pure Banarasi silk saree featuring intricate gold zari work. Handwoven by master artisans in Varanasi, this saree showcases the timeless beauty of traditional Indian craftsmanship. Perfect for weddings and special occasions.',
    shortDescription: 'Handwoven pure silk saree with intricate gold zari work',
    shopId: '1',
    shop: mockShops[0],
    category: mockCategories[0],
    basePrice: 25999,
    compareAtPrice: 32999,
    costPrice: 18000,
    status: 'active',
    sku: 'BS-GZ-001',
    barcode: '8901234567890',
    hsn: '5007',
    gstRate: 5,
    weight: 800,
    dimensions: { length: 6.5, width: 1.2, height: 0.1, unit: 'm' },
    images: [
      { id: '1', url: '/images/products/product1.jpg', alt: 'Banarasi Silk Saree Front', isPrimary: true, order: 1 },
      { id: '2', url: '/images/products/product4.jpg', alt: 'Banarasi Silk Saree Detail', isPrimary: false, order: 2 },
      { id: '3', url: '/images/products/product6.jpg', alt: 'Banarasi Silk Saree Drape', isPrimary: false, order: 3 }
    ],
    videos: [
      { id: '1', url: 'https://example.com/video1.mp4', thumbnail: '/images/products/product1.jpg', title: 'Product Showcase', duration: 45 }
    ],
    variants: [
      { id: '1', sku: 'BS-GZ-001-RD', name: 'Red', options: [{ name: 'Color', value: 'Red' }], price: 25999, inventory: 15, lowStockThreshold: 5, isDefault: true },
      { id: '2', sku: 'BS-GZ-001-MR', name: 'Maroon', options: [{ name: 'Color', value: 'Maroon' }], price: 26999, inventory: 8, lowStockThreshold: 5, isDefault: false },
      { id: '3', sku: 'BS-GZ-001-GR', name: 'Green', options: [{ name: 'Color', value: 'Green' }], price: 25999, inventory: 12, lowStockThreshold: 5, isDefault: false }
    ],
    attributes: [
      { name: 'Material', value: 'Pure Silk', displayType: 'text' },
      { name: 'Work Type', value: 'Gold Zari', displayType: 'text' },
      { name: 'Occasion', value: 'Wedding', displayType: 'text' },
      { name: 'Blouse Piece', value: 'Included', displayType: 'text' }
    ],
    inventory: { quantity: 35, reserved: 3, available: 32, lowStockThreshold: 10, trackInventory: true, allowBackorders: false },
    ratings: { average: 4.8, count: 156, breakdown: { 5: 120, 4: 28, 3: 5, 2: 2, 1: 1 } },
    reviews: [],
    tags: ['banarasi', 'silk', 'wedding', 'gold-zari', 'handwoven'],
    seo: { title: 'Pure Banarasi Silk Saree with Gold Zari Work', description: 'Exquisite handwoven Banarasi silk saree with intricate gold zari work', keywords: ['banarasi', 'silk', 'saree', 'gold zari', 'wedding'] },
    isFeatured: true,
    isTrending: true,
    viewCount: 4523,
    createdAt: '2024-01-10T00:00:00Z',
    updatedAt: '2024-01-15T00:00:00Z'
  },
  {
    id: '2',
    name: 'Kanjeevaram Bridal Silk Saree - Red',
    slug: 'kanjeevaram-bridal-silk-saree-red',
    description: 'Authentic Kanjeevaram bridal silk saree in traditional red color. Features intricate temple border and heavy zari work. A perfect choice for the bride who values tradition.',
    shortDescription: 'Authentic Kanjeevaram bridal saree with temple border',
    shopId: '2',
    shop: mockShops[1],
    category: mockCategories[1],
    basePrice: 45999,
    compareAtPrice: 55999,
    costPrice: 35000,
    status: 'active',
    sku: 'KV-BR-001',
    hsn: '5007',
    gstRate: 5,
    weight: 1200,
    images: [
      { id: '4', url: '/images/categories/kanjeevaram.jpg', alt: 'Kanjeevaram Bridal Saree', isPrimary: true, order: 1 },
      { id: '5', url: '/images/products/product4.jpg', alt: 'Kanjeevaram Detail', isPrimary: false, order: 2 }
    ],
    variants: [
      { id: '4', sku: 'KV-BR-001-RD', name: 'Red', options: [{ name: 'Color', value: 'Red' }], price: 45999, inventory: 6, lowStockThreshold: 3, isDefault: true },
      { id: '5', sku: 'KV-BR-001-GR', name: 'Green', options: [{ name: 'Color', value: 'Green' }], price: 44999, inventory: 4, lowStockThreshold: 3, isDefault: false }
    ],
    attributes: [
      { name: 'Material', value: 'Pure Silk', displayType: 'text' },
      { name: 'Border Type', value: 'Temple', displayType: 'text' },
      { name: 'Occasion', value: 'Wedding', displayType: 'text' }
    ],
    inventory: { quantity: 10, reserved: 2, available: 8, lowStockThreshold: 5, trackInventory: true, allowBackorders: false },
    ratings: { average: 4.9, count: 89, breakdown: { 5: 75, 4: 12, 3: 2, 2: 0, 1: 0 } },
    reviews: [],
    tags: ['kanjeevaram', 'bridal', 'silk', 'temple-border', 'wedding'],
    seo: { title: 'Kanjeevaram Bridal Silk Saree - Red', description: 'Authentic Kanjeevaram bridal silk saree with temple border', keywords: ['kanjeevaram', 'bridal', 'silk', 'saree'] },
    isFeatured: true,
    isTrending: false,
    viewCount: 3210,
    createdAt: '2024-01-12T00:00:00Z',
    updatedAt: '2024-01-15T00:00:00Z'
  },
  {
    id: '3',
    name: 'Designer Georgette Saree with Sequin Work',
    slug: 'designer-georgette-saree-sequin',
    description: 'Stunning designer georgette saree featuring all-over sequin work. Perfect for parties and evening events. Lightweight and easy to drape.',
    shortDescription: 'Designer georgette saree with sequin work',
    shopId: '2',
    shop: mockShops[1],
    category: mockCategories[2],
    basePrice: 8999,
    compareAtPrice: 11999,
    costPrice: 5500,
    status: 'active',
    sku: 'DG-SQ-001',
    hsn: '5408',
    gstRate: 12,
    weight: 400,
    images: [
      { id: '6', url: '/images/products/product2.jpg', alt: 'Designer Georgette Saree', isPrimary: true, order: 1 },
      { id: '7', url: '/images/categories/designer.jpg', alt: 'Sequin Detail', isPrimary: false, order: 2 }
    ],
    variants: [
      { id: '6', sku: 'DG-SQ-001-BK', name: 'Black', options: [{ name: 'Color', value: 'Black' }], price: 8999, inventory: 25, lowStockThreshold: 10, isDefault: true },
      { id: '7', sku: 'DG-SQ-001-GD', name: 'Gold', options: [{ name: 'Color', value: 'Gold' }], price: 9499, inventory: 18, lowStockThreshold: 10, isDefault: false },
      { id: '8', sku: 'DG-SQ-001-SR', name: 'Silver', options: [{ name: 'Color', value: 'Silver' }], price: 8999, inventory: 22, lowStockThreshold: 10, isDefault: false }
    ],
    attributes: [
      { name: 'Material', value: 'Georgette', displayType: 'text' },
      { name: 'Work Type', value: 'Sequin', displayType: 'text' },
      { name: 'Occasion', value: 'Party', displayType: 'text' }
    ],
    inventory: { quantity: 65, reserved: 8, available: 57, lowStockThreshold: 20, trackInventory: true, allowBackorders: true },
    ratings: { average: 4.5, count: 234, breakdown: { 5: 145, 4: 65, 3: 18, 2: 4, 1: 2 } },
    reviews: [],
    tags: ['designer', 'georgette', 'sequin', 'party', 'evening'],
    seo: { title: 'Designer Georgette Saree with Sequin Work', description: 'Stunning designer georgette saree with all-over sequin work', keywords: ['designer', 'georgette', 'sequin', 'saree', 'party'] },
    isFeatured: false,
    isTrending: true,
    viewCount: 6789,
    createdAt: '2024-01-14T00:00:00Z',
    updatedAt: '2024-01-15T00:00:00Z'
  },
  {
    id: '4',
    name: 'Handloom Cotton Saree - Block Print',
    slug: 'handloom-cotton-saree-block-print',
    description: 'Beautiful handloom cotton saree with traditional block print. Comfortable for daily wear and perfect for summer. Eco-friendly and sustainable fashion choice.',
    shortDescription: 'Handloom cotton saree with traditional block print',
    shopId: '2',
    shop: mockShops[1],
    category: mockCategories[3],
    basePrice: 2499,
    compareAtPrice: 3499,
    costPrice: 1500,
    status: 'active',
    sku: 'HC-BP-001',
    hsn: '5208',
    gstRate: 5,
    weight: 300,
    images: [
      { id: '8', url: '/images/categories/cotton.jpg', alt: 'Cotton Saree', isPrimary: true, order: 1 },
      { id: '9', url: '/images/products/product5.jpg', alt: 'Block Print Detail', isPrimary: false, order: 2 }
    ],
    variants: [
      { id: '9', sku: 'HC-BP-001-BL', name: 'Blue', options: [{ name: 'Color', value: 'Blue' }], price: 2499, inventory: 50, lowStockThreshold: 15, isDefault: true },
      { id: '10', sku: 'HC-BP-001-GR', name: 'Green', options: [{ name: 'Color', value: 'Green' }], price: 2499, inventory: 45, lowStockThreshold: 15, isDefault: false },
      { id: '11', sku: 'HC-BP-001-YL', name: 'Yellow', options: [{ name: 'Color', value: 'Yellow' }], price: 2499, inventory: 38, lowStockThreshold: 15, isDefault: false }
    ],
    attributes: [
      { name: 'Material', value: 'Cotton', displayType: 'text' },
      { name: 'Print Type', value: 'Block Print', displayType: 'text' },
      { name: 'Weave Type', value: 'Handloom', displayType: 'text' }
    ],
    inventory: { quantity: 133, reserved: 12, available: 121, lowStockThreshold: 40, trackInventory: true, allowBackorders: true },
    ratings: { average: 4.6, count: 312, breakdown: { 5: 200, 4: 85, 3: 20, 2: 5, 1: 2 } },
    reviews: [],
    tags: ['cotton', 'handloom', 'block-print', 'daily-wear', 'sustainable'],
    seo: { title: 'Handloom Cotton Saree - Block Print', description: 'Beautiful handloom cotton saree with traditional block print', keywords: ['cotton', 'handloom', 'block print', 'saree'] },
    isFeatured: false,
    isTrending: false,
    viewCount: 4567,
    createdAt: '2024-01-11T00:00:00Z',
    updatedAt: '2024-01-15T00:00:00Z'
  },
  {
    id: '5',
    name: 'Royal Bridal Banarasi - Red Gold',
    slug: 'royal-bridal-banarasi-red-gold',
    description: 'The epitome of luxury - our Royal Bridal Banarasi saree in red and gold. This masterpiece features intricate meenakari work and heavy gold zari. A heirloom piece for generations.',
    shortDescription: 'Luxury bridal Banarasi with meenakari work',
    shopId: '3',
    shop: mockShops[2],
    category: mockCategories[4],
    basePrice: 125000,
    compareAtPrice: 150000,
    costPrice: 95000,
    status: 'active',
    sku: 'RB-BR-001',
    hsn: '5007',
    gstRate: 5,
    weight: 1500,
    images: [
      { id: '10', url: '/images/products/product3.jpg', alt: 'Royal Bridal Banarasi', isPrimary: true, order: 1 },
      { id: '11', url: '/images/categories/bridal.jpg', alt: 'Meenakari Detail', isPrimary: false, order: 2 },
      { id: '12', url: '/images/categories/banarasi.jpg', alt: 'Zari Work', isPrimary: false, order: 3 }
    ],
    variants: [
      { id: '12', sku: 'RB-BR-001-RG', name: 'Red Gold', options: [{ name: 'Color', value: 'Red Gold' }], price: 125000, inventory: 3, lowStockThreshold: 2, isDefault: true }
    ],
    attributes: [
      { name: 'Material', value: 'Pure Katan Silk', displayType: 'text' },
      { name: 'Work Type', value: 'Meenakari + Gold Zari', displayType: 'text' },
      { name: 'Occasion', value: 'Wedding', displayType: 'text' },
      { name: 'Craft Time', value: '6 Months', displayType: 'text' }
    ],
    inventory: { quantity: 3, reserved: 0, available: 3, lowStockThreshold: 2, trackInventory: true, allowBackorders: false },
    ratings: { average: 5.0, count: 12, breakdown: { 5: 12, 4: 0, 3: 0, 2: 0, 1: 0 } },
    reviews: [],
    tags: ['banarasi', 'bridal', 'luxury', 'meenakari', 'heirloom'],
    seo: { title: 'Royal Bridal Banarasi - Red Gold', description: 'Luxury bridal Banarasi saree with meenakari work', keywords: ['banarasi', 'bridal', 'luxury', 'meenakari', 'saree'] },
    isFeatured: true,
    isTrending: true,
    viewCount: 8901,
    createdAt: '2024-01-08T00:00:00Z',
    updatedAt: '2024-01-15T00:00:00Z'
  }
];

// Mock Orders
export const mockOrders: Order[] = [
  {
    id: '1',
    orderNumber: 'SM-2024-0001',
    userId: '4',
    user: mockUsers[3],
    items: [
      {
        id: '1',
        productId: '1',
        product: mockProducts[0],
        variantId: '1',
        variant: mockProducts[0].variants[0],
        quantity: 1,
        price: 25999,
        total: 25999,
        tax: 1300,
        discount: 0,
        status: 'delivered'
      }
    ],
    status: 'delivered',
    paymentStatus: 'completed',
    fulfillmentStatus: 'fulfilled',
    shippingAddress: mockUsers[3].addresses?.[0] || {
      id: '4',
      type: 'home',
      name: 'Anita Sharma',
      phone: '+91 98765 43213',
      addressLine1: '45 Green Park',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400001',
      country: 'India',
      isDefault: true
    },
    billingAddress: mockUsers[3].addresses?.[0] || {
      id: '4',
      type: 'home',
      name: 'Anita Sharma',
      phone: '+91 98765 43213',
      addressLine1: '45 Green Park',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400001',
      country: 'India',
      isDefault: true
    },
    subtotal: 25999,
    discount: 0,
    tax: 1300,
    shipping: 0,
    total: 27299,
    currency: 'INR',
    timeline: [
      { id: '1', status: 'order_placed', description: 'Order placed successfully', timestamp: '2024-01-10T10:00:00Z' },
      { id: '2', status: 'payment_confirmed', description: 'Payment confirmed', timestamp: '2024-01-10T10:05:00Z' },
      { id: '3', status: 'order_confirmed', description: 'Order confirmed by seller', timestamp: '2024-01-10T12:00:00Z' },
      { id: '4', status: 'shipped', description: 'Order shipped via Blue Dart', timestamp: '2024-01-11T09:00:00Z' },
      { id: '5', status: 'delivered', description: 'Order delivered', timestamp: '2024-01-13T14:00:00Z' }
    ],
    payments: [
      { id: '1', orderId: '1', amount: 27299, currency: 'INR', method: 'upi', status: 'completed', gateway: 'Razorpay', transactionId: 'pay_123456', createdAt: '2024-01-10T10:05:00Z' }
    ],
    shipments: [
      { id: '1', carrier: 'Blue Dart', trackingNumber: 'BD1234567890', trackingUrl: 'https://bluedart.com/track', status: 'delivered', items: ['1'], shippedAt: '2024-01-11T09:00:00Z', deliveredAt: '2024-01-13T14:00:00Z', weight: 800, dimensions: { length: 30, width: 20, height: 5, unit: 'cm' } }
    ],
    refunds: [],
    offersApplied: [],
    createdAt: '2024-01-10T10:00:00Z',
    updatedAt: '2024-01-13T14:00:00Z'
  },
  {
    id: '2',
    orderNumber: 'SM-2024-0002',
    userId: '5',
    user: mockUsers[4],
    items: [
      {
        id: '2',
        productId: '3',
        product: mockProducts[2],
        variantId: '6',
        variant: mockProducts[2].variants[0],
        quantity: 2,
        price: 8999,
        total: 17998,
        tax: 2160,
        discount: 1800,
        status: 'shipped'
      }
    ],
    status: 'shipped',
    paymentStatus: 'completed',
    fulfillmentStatus: 'fulfilled',
    shippingAddress: {
      id: '5',
      type: 'home',
      name: 'Meera Patel',
      phone: '+91 98765 43214',
      addressLine1: '78 Lake View',
      city: 'Ahmedabad',
      state: 'Gujarat',
      pincode: '380001',
      country: 'India',
      isDefault: true
    },
    billingAddress: {
      id: '5',
      type: 'home',
      name: 'Meera Patel',
      phone: '+91 98765 43214',
      addressLine1: '78 Lake View',
      city: 'Ahmedabad',
      state: 'Gujarat',
      pincode: '380001',
      country: 'India',
      isDefault: true
    },
    subtotal: 17998,
    discount: 1800,
    tax: 2160,
    shipping: 99,
    total: 18457,
    currency: 'INR',
    timeline: [
      { id: '6', status: 'order_placed', description: 'Order placed successfully', timestamp: '2024-01-14T15:00:00Z' },
      { id: '7', status: 'payment_confirmed', description: 'Payment confirmed', timestamp: '2024-01-14T15:05:00Z' },
      { id: '8', status: 'order_confirmed', description: 'Order confirmed by seller', timestamp: '2024-01-14T16:00:00Z' },
      { id: '9', status: 'shipped', description: 'Order shipped via Delhivery', timestamp: '2024-01-15T10:00:00Z' }
    ],
    payments: [
      { id: '2', orderId: '2', amount: 18457, currency: 'INR', method: 'credit_card', status: 'completed', gateway: 'Razorpay', transactionId: 'pay_789012', createdAt: '2024-01-14T15:05:00Z' }
    ],
    shipments: [
      { id: '2', carrier: 'Delhivery', trackingNumber: 'DL0987654321', trackingUrl: 'https://delhivery.com/track', status: 'in_transit', items: ['2'], shippedAt: '2024-01-15T10:00:00Z', estimatedDelivery: '2024-01-18', weight: 800, dimensions: { length: 35, width: 25, height: 8, unit: 'cm' } }
    ],
    refunds: [],
    offersApplied: [
      { offerId: '1', name: 'Buy 2 Get 10% Off', code: 'BUY2GET10', discount: 1800, type: 'percentage' }
    ],
    createdAt: '2024-01-14T15:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z'
  }
];

// Mock Dashboard Stats
export const mockDashboardStats: DashboardStats = {
  totalRevenue: 2584567,
  totalOrders: 1234,
  totalCustomers: 5678,
  totalProducts: 1245,
  totalShops: 89,
  revenueGrowth: 23.5,
  orderGrowth: 18.2,
  customerGrowth: 31.4,
  avgOrderValue: 2095,
  conversionRate: 3.2,
  topProducts: mockProducts.slice(0, 3),
  topShops: mockShops,
  recentOrders: mockOrders,
  salesChart: [
    { label: 'Jan 1', value: 45000, date: '2024-01-01' },
    { label: 'Jan 2', value: 52000, date: '2024-01-02' },
    { label: 'Jan 3', value: 48000, date: '2024-01-03' },
    { label: 'Jan 4', value: 61000, date: '2024-01-04' },
    { label: 'Jan 5', value: 55000, date: '2024-01-05' },
    { label: 'Jan 6', value: 67000, date: '2024-01-06' },
    { label: 'Jan 7', value: 72000, date: '2024-01-07' },
    { label: 'Jan 8', value: 58000, date: '2024-01-08' },
    { label: 'Jan 9', value: 63000, date: '2024-01-09' },
    { label: 'Jan 10', value: 69000, date: '2024-01-10' },
    { label: 'Jan 11', value: 75000, date: '2024-01-11' },
    { label: 'Jan 12', value: 82000, date: '2024-01-12' },
    { label: 'Jan 13', value: 78000, date: '2024-01-13' },
    { label: 'Jan 14', value: 85000, date: '2024-01-14' },
    { label: 'Jan 15', value: 91000, date: '2024-01-15' }
  ],
  ordersChart: [
    { label: 'Jan 1', value: 23, date: '2024-01-01' },
    { label: 'Jan 2', value: 28, date: '2024-01-02' },
    { label: 'Jan 3', value: 25, date: '2024-01-03' },
    { label: 'Jan 4', value: 32, date: '2024-01-04' },
    { label: 'Jan 5', value: 29, date: '2024-01-05' },
    { label: 'Jan 6', value: 35, date: '2024-01-06' },
    { label: 'Jan 7', value: 38, date: '2024-01-07' },
    { label: 'Jan 8', value: 31, date: '2024-01-08' },
    { label: 'Jan 9', value: 34, date: '2024-01-09' },
    { label: 'Jan 10', value: 37, date: '2024-01-10' },
    { label: 'Jan 11', value: 41, date: '2024-01-11' },
    { label: 'Jan 12', value: 45, date: '2024-01-12' },
    { label: 'Jan 13', value: 42, date: '2024-01-13' },
    { label: 'Jan 14', value: 48, date: '2024-01-14' },
    { label: 'Jan 15', value: 52, date: '2024-01-15' }
  ],
  categoryDistribution: [
    { name: 'Banarasi', value: 245, color: '#8b5cf6' },
    { name: 'Kanjeevaram', value: 189, color: '#ec4899' },
    { name: 'Designer', value: 456, color: '#3b82f6' },
    { name: 'Cotton', value: 312, color: '#10b981' },
    { name: 'Bridal', value: 128, color: '#f59e0b' },
    { name: 'Bandhani', value: 167, color: '#ef4444' }
  ]
};

// Mock Notifications
export const mockNotifications: Notification[] = [
  {
    id: '1',
    userId: '1',
    type: 'order',
    title: 'New Order Received',
    message: 'Order #SM-2024-0003 has been placed for ₹45,999',
    data: { orderId: '3', amount: 45999 },
    isRead: false,
    createdAt: '2024-01-15T09:30:00Z'
  },
  {
    id: '2',
    userId: '1',
    type: 'shop',
    title: 'New Shop Registration',
    message: 'Silk Paradise has registered and is pending verification',
    data: { shopId: '4', shopName: 'Silk Paradise' },
    isRead: false,
    createdAt: '2024-01-15T08:00:00Z'
  },
  {
    id: '3',
    userId: '1',
    type: 'review',
    title: 'New Review',
    message: 'Your product received a 5-star review',
    data: { productId: '1', rating: 5 },
    isRead: true,
    createdAt: '2024-01-14T16:00:00Z'
  },
  {
    id: '4',
    userId: '2',
    type: 'order',
    title: 'Order Shipped',
    message: 'Order #SM-2024-0002 has been shipped',
    data: { orderId: '2', trackingNumber: 'DL0987654321' },
    isRead: false,
    createdAt: '2024-01-15T10:00:00Z'
  },
  {
    id: '5',
    userId: '2',
    type: 'payment',
    title: 'Payment Received',
    message: '₹18,457 has been credited to your wallet',
    data: { amount: 18457, orderId: '2' },
    isRead: true,
    createdAt: '2024-01-14T15:05:00Z'
  }
];

// Mock Offers
export const mockOffers: Offer[] = [
  {
    id: '1',
    name: 'Buy 2 Get 10% Off',
    code: 'BUY2GET10',
    description: 'Get 10% off when you buy 2 or more items',
    type: 'percentage',
    value: 10,
    minOrderAmount: 5000,
    maxDiscount: 2000,
    usageLimit: 1000,
    usageCount: 456,
    perUserLimit: 3,
    startDate: '2024-01-01T00:00:00Z',
    endDate: '2024-01-31T23:59:59Z',
    applicableTo: 'all',
    isActive: true,
    showOnStore: true,
    autoApply: false,
    stackable: false,
    priority: 1,
    createdAt: '2024-01-01T00:00:00Z'
  },
  {
    id: '2',
    name: 'First Order Special',
    code: 'FIRST50',
    description: 'Get ₹500 off on your first order',
    type: 'fixed_amount',
    value: 500,
    minOrderAmount: 2000,
    usageLimit: 500,
    usageCount: 234,
    startDate: '2024-01-01T00:00:00Z',
    endDate: '2024-12-31T23:59:59Z',
    applicableTo: 'all',
    isActive: true,
    showOnStore: true,
    autoApply: false,
    stackable: false,
    priority: 2,
    createdAt: '2024-01-01T00:00:00Z'
  },
  {
    id: '3',
    name: 'Wedding Season Sale',
    code: 'WEDDING20',
    description: '20% off on all bridal sarees',
    type: 'percentage',
    value: 20,
    minOrderAmount: 10000,
    maxDiscount: 10000,
    usageLimit: 200,
    usageCount: 89,
    startDate: '2024-01-15T00:00:00Z',
    endDate: '2024-02-15T23:59:59Z',
    applicableTo: 'specific_categories',
    categories: ['5'],
    isActive: true,
    showOnStore: true,
    autoApply: false,
    stackable: true,
    priority: 3,
    createdAt: '2024-01-15T00:00:00Z'
  }
];

// Mock Live Streams
export const mockLiveStreams: LiveStream[] = [
  {
    id: '1',
    shopId: '1',
    shop: mockShops[0],
    title: 'New Banarasi Collection Launch',
    description: 'Join us for the exclusive launch of our new Banarasi collection. Special discounts for live viewers!',
    thumbnail: '/images/hero/hero1.jpg',
    status: 'live',
    startedAt: '2024-01-15T10:00:00Z',
    viewers: 1234,
    maxViewers: 1500,
    products: [mockProducts[0], mockProducts[4]],
    chatEnabled: true,
    chatMessages: [
      { id: '1', streamId: '1', userId: '4', user: mockUsers[3], message: 'Beautiful collection!', type: 'text', createdAt: '2024-01-15T10:05:00Z' },
      { id: '2', streamId: '1', userId: '5', user: mockUsers[4], message: 'What is the price of the red one?', type: 'product_inquiry', createdAt: '2024-01-15T10:06:00Z' }
    ]
  },
  {
    id: '2',
    shopId: '2',
    shop: mockShops[1],
    title: 'Designer Saree Showcase',
    description: 'Explore our latest designer saree collection with live styling tips.',
    thumbnail: '/images/hero/hero2.jpg',
    status: 'scheduled',
    scheduledAt: '2024-01-16T14:00:00Z',
    viewers: 0,
    maxViewers: 0,
    products: [mockProducts[2]],
    chatEnabled: true
  }
];

// Mock Chats
export const mockChats: Chat[] = [
  {
    id: '1',
    type: 'customer_support',
    participants: [
      { userId: '4', user: mockUsers[3], role: 'customer', joinedAt: '2024-01-10T10:00:00Z' },
      { userId: '1', user: mockUsers[0], role: 'support', joinedAt: '2024-01-10T10:01:00Z' }
    ],
    messages: [
      { id: '1', chatId: '1', senderId: '4', sender: mockUsers[3], type: 'text', content: 'Hi, I need help with my order', isRead: true, createdAt: '2024-01-10T10:00:00Z' },
      { id: '2', chatId: '1', senderId: '1', sender: mockUsers[0], type: 'text', content: 'Hello! I\'d be happy to help. Could you please share your order number?', isRead: true, createdAt: '2024-01-10T10:01:00Z' }
    ],
    lastMessage: { id: '2', chatId: '1', senderId: '1', sender: mockUsers[0], type: 'text', content: 'Hello! I\'d be happy to help. Could you please share your order number?', isRead: true, createdAt: '2024-01-10T10:01:00Z' },
    unreadCount: 0,
    status: 'active',
    createdAt: '2024-01-10T10:00:00Z',
    updatedAt: '2024-01-10T10:01:00Z'
  },
  {
    id: '2',
    type: 'shop_chat',
    participants: [
      { userId: '4', user: mockUsers[3], role: 'customer', joinedAt: '2024-01-14T15:00:00Z' },
      { userId: '2', user: mockUsers[1], role: 'seller', joinedAt: '2024-01-14T15:01:00Z' }
    ],
    messages: [
      { id: '3', chatId: '2', senderId: '4', sender: mockUsers[3], type: 'text', content: 'Do you have this in blue color?', isRead: false, createdAt: '2024-01-15T09:00:00Z' }
    ],
    lastMessage: { id: '3', chatId: '2', senderId: '4', sender: mockUsers[3], type: 'text', content: 'Do you have this in blue color?', isRead: false, createdAt: '2024-01-15T09:00:00Z' },
    unreadCount: 1,
    status: 'active',
    createdAt: '2024-01-14T15:00:00Z',
    updatedAt: '2024-01-15T09:00:00Z'
  }
];

// Mock AI Recommendations
export const mockAIRecommendations: AIRecommendation[] = [
  {
    id: '1',
    userId: '4',
    type: 'product',
    items: [
      { product: mockProducts[1], score: 0.95, reason: 'Based on your recent views' },
      { product: mockProducts[3], score: 0.87, reason: 'Similar to items in your cart' }
    ],
    reason: 'Recommended based on your browsing history and preferences',
    confidence: 0.92,
    generatedAt: '2024-01-15T00:00:00Z'
  },
  {
    id: '2',
    userId: '4',
    type: 'style',
    items: [
      { product: mockProducts[4], score: 0.89, reason: 'Trending in Bridal' }
    ],
    reason: 'Trending style recommendations for wedding season',
    confidence: 0.85,
    generatedAt: '2024-01-15T00:00:00Z'
  }
];

// Mock Wallet
export const mockWallet: Wallet = {
  id: '1',
  userId: '2',
  balance: 125678,
  currency: 'INR',
  status: 'active',
  transactions: [
    { id: '1', walletId: '1', type: 'credit', amount: 18457, balance: 125678, description: 'Order payment - SM-2024-0002', referenceType: 'order', referenceId: '2', createdAt: '2024-01-14T15:05:00Z' },
    { id: '2', walletId: '1', type: 'debit', amount: 5000, balance: 107221, description: 'Withdrawal to bank account', referenceType: 'withdrawal', createdAt: '2024-01-13T10:00:00Z' },
    { id: '3', walletId: '1', type: 'credit', amount: 27299, balance: 112221, description: 'Order payment - SM-2024-0001', referenceType: 'order', referenceId: '1', createdAt: '2024-01-10T10:05:00Z' },
    { id: '4', walletId: '1', type: 'credit', amount: 500, balance: 84922, description: 'Cashback offer', referenceType: 'cashback', createdAt: '2024-01-08T00:00:00Z' }
  ]
};

// Mock Cart
export const mockCart: Cart = {
  id: '1',
  userId: '4',
  items: [
    {
      id: '1',
      productId: '3',
      product: mockProducts[2],
      variantId: '6',
      variant: mockProducts[2].variants[0],
      quantity: 1,
      price: 8999,
      total: 8999,
      addedAt: '2024-01-15T08:00:00Z'
    },
    {
      id: '2',
      productId: '4',
      product: mockProducts[3],
      variantId: '9',
      variant: mockProducts[3].variants[0],
      quantity: 2,
      price: 2499,
      total: 4998,
      addedAt: '2024-01-15T08:30:00Z'
    }
  ],
  subtotal: 13997,
  discount: 0,
  tax: 1680,
  shipping: 99,
  total: 15776,
  offerCode: undefined,
  offerDiscount: 0,
  itemCount: 3,
  updatedAt: '2024-01-15T08:30:00Z'
};

// Export all mock data
export const mockData = {
  users: mockUsers,
  shops: mockShops,
  products: mockProducts,
  categories: mockCategories,
  orders: mockOrders,
  notifications: mockNotifications,
  dashboardStats: mockDashboardStats,
  offers: mockOffers,
  liveStreams: mockLiveStreams,
  chats: mockChats,
  aiRecommendations: mockAIRecommendations,
  wallet: mockWallet,
  cart: mockCart
};

export default mockData;
