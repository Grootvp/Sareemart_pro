const mongoose = require('mongoose');
const {
    User, Shop, Product, Category, Order, Review,
    Wallet, Offer, Cart, Notification,
    LiveStream, Chat, Report
} = require('./src/models');
require('dotenv').config();

const categories = [
    { name: 'Banarasi Silk', description: 'Traditional silk from Varanasi', isFeatured: true, order: 1 },
    { name: 'Kanjeevaram', description: 'South Indian silk sarees', isFeatured: true, order: 2 },
    { name: 'Chanderi', description: 'Lightweight ethnic wear', isFeatured: true, order: 3 },
    { name: 'Bandhani', description: 'Tie and dye traditional sarees', isFeatured: true, order: 4 },
    { name: 'Designer wear', description: 'Modern and cocktail sarees', isFeatured: true, order: 5 },
    { name: 'Daily Wear Cotton', description: 'Comfortable everyday sarees', isFeatured: true, order: 6 }
];

const seedMegaData = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/sareemarket');
        console.log('MongoDB Connected for MEGA seeding...');

        // Clear ALL collections
        const models = [User, Shop, Product, Category, Order, Review, Wallet, Offer, Cart, Notification, LiveStream, Chat, Report];
        for (const model of models) {
            await model.deleteMany({});
            console.log(`Cleared ${model.modelName} collection.`);
        }

        // Helper to get random date in last X days
        const getRandomDate = (days) => {
            const date = new Date();
            date.setDate(date.getDate() - Math.floor(Math.random() * days));
            return date;
        };

        // 1. Create Admin
        const admin = await User.create({
            name: 'System Admin',
            email: 'admin@sareemarket.com',
            phone: '9999999999',
            password: 'password123',
            role: 'admin',
            status: 'active',
            isEmailVerified: true
        });
        console.log('Admin created: admin@sareemarket.com / password123');

        // 2. Create Categories
        const createdCategories = [];
        for (const cat of categories) {
            const createdCat = await Category.create(cat);
            createdCategories.push(createdCat);
        }
        console.log('Categories created.');

        // 3. Create Sellers and Shops
        const shopNames = [
            'Pure Silks Varanasi', 'Chennai Silks Hub', 'Jaipur Bandhani House', 'Designer Saree Boutique', 'Handloom Cotton Emporium',
            'Surat Textile Market', 'Bengal Weaves', 'Kanchipuram Classics', 'Mysore Silk Palace', 'Bollywood Styles'
        ];
        const cities = ['Varanasi', 'Chennai', 'Jaipur', 'Mumbai', 'Kolkata', 'Surat', 'Kolkata', 'Kanchipuram', 'Mysore', 'Mumbai'];

        const createdShops = [];
        const sellers = [];

        for (let i = 0; i < shopNames.length; i++) {
            const seller = await User.create({
                name: shopNames[i] + ' Manager',
                email: `seller${i + 1}@example.com`,
                phone: `90000000${i < 9 ? '0' + (i + 1) : (i + 1)}`,
                password: 'password123',
                role: 'seller',
                status: 'active',
                isEmailVerified: true
            });
            sellers.push(seller);

            // 2 shops pending verification
            const isPending = i >= 8;

            const shop = await Shop.create({
                name: shopNames[i],
                description: `Best quality sarees from ${cities[i]}. We specialized in traditional and modern designs.`,
                owner: seller._id,
                status: isPending ? 'pending' : 'active',
                verificationStatus: isPending ? 'pending' : 'verified',
                address: {
                    addressLine1: 'Market Road ' + (i + 1),
                    city: cities[i],
                    state: 'State Name',
                    pincode: '40000' + i
                },
                contactInfo: {
                    email: `contact@${shopNames[i].toLowerCase().replace(/ /g, '').replace(/'/g, '')}.com`,
                    phone: `90000000${i < 9 ? '0' + (i + 1) : (i + 1)}`
                },
                categories: [createdCategories[i % createdCategories.length]._id, createdCategories[(i + 1) % createdCategories.length]._id],
                logo: `https://picsum.photos/seed/shop${i}/200/200`,
                banner: `https://picsum.photos/seed/banner${i}/1200/400`,
                rating: { average: 4 + (i * 0.1), count: 50 + (i * 10) },
                totalSales: 0, // Will update later
                totalRevenue: 0 // Will update later
            });
            createdShops.push(shop);
        }
        console.log('Sellers and Shops created. seller1@example.com ... seller10@example.com / password123');

        // 4. Create Customers
        const customers = [];
        for (let i = 0; i < 50; i++) {
            const customer = await User.create({
                name: `Customer ${i + 1}`,
                email: `customer${i + 1}@example.com`,
                phone: `80000000${i < 9 ? '0' + (i + 1) : (i + 1)}`,
                password: 'password123',
                role: 'customer',
                status: 'active',
                isEmailVerified: true
            });
            customers.push(customer);
        }
        console.log('50 Customers created. customer1@example.com ... / password123');

        // 5. Create Products
        const materialTypes = ['Silk', 'Cotton', 'Georgette', 'Chiffon', 'Art Silk', 'Linen', 'Organza', 'Velvet'];
        const colors = ['Red', 'Blue', 'Green', 'Yellow', 'Pink', 'Purple', 'Gold', 'Silver', 'Black', 'White', 'Maroon', 'Teal'];

        // Curated Saree Images from Unsplash
        const sareeImages = {
            'Silk': [
                'https://images.unsplash.com/photo-1610030469983-98e55041d04f?q=80&w=1000&auto=format&fit=crop', // Red silk
                'https://images.unsplash.com/photo-1583391733956-6c78276477e2?q=80&w=1000&auto=format&fit=crop', // Pink silk
                'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?q=80&w=1000&auto=format&fit=crop'  // Blue silk
            ],
            'Cotton': [
                'https://images.unsplash.com/photo-1627850604058-52e40de1b8c3?q=80&w=1000&auto=format&fit=crop',
                'https://images.unsplash.com/photo-1632649984920-569c7929d242?q=80&w=1000&auto=format&fit=crop'
            ],
            'Georgette': [
                'https://images.unsplash.com/photo-1610030470293-8f6b158739b8?q=80&w=1000&auto=format&fit=crop',
                'https://images.unsplash.com/photo-1595085422891-b380f30d0728?q=80&w=1000&auto=format&fit=crop'
            ],
            'Chiffon': [
                'https://images.unsplash.com/photo-1585863152667-28d8b2d1847c?q=80&w=1000&auto=format&fit=crop', // Generic saree texture
                'https://images.unsplash.com/photo-1596728033878-3866635d796a?q=80&w=1000&auto=format&fit=crop'
            ],
            'Art Silk': [
                'https://images.unsplash.com/photo-1605557766299-b13224ec0853?q=80&w=1000&auto=format&fit=crop',
                'https://images.unsplash.com/photo-1623868676231-6e386926943e?q=80&w=1000&auto=format&fit=crop'
            ],
            'Linen': [
                'https://images.unsplash.com/photo-1630132174306-056340248439?q=80&w=1000&auto=format&fit=crop'
            ],
            'Organza': [
                'https://images.unsplash.com/photo-1634546419808-72c295777bd1?q=80&w=1000&auto=format&fit=crop', // Pinkish model
                'https://images.unsplash.com/photo-1622687593685-6baac6b01b63?q=80&w=1000&auto=format&fit=crop'
            ],
            'Velvet': [
                'https://images.unsplash.com/photo-1563170799-a1fc16186414?q=80&w=1000&auto=format&fit=crop'
            ]
        };

        // Fallback for missing categories
        const defaultImages = [
            'https://images.unsplash.com/photo-1610030469668-96530596b669?q=80&w=1000&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1610030469843-1e96752d5040?q=80&w=1000&auto=format&fit=crop'
        ];

        const createdProducts = [];
        for (const shop of createdShops) {
            // Skip creating products for pending shops if you want, or keep them to show up in "Pending Products" if status is draft
            const numProducts = 15 + Math.floor(Math.random() * 10);

            for (let i = 0; i < numProducts; i++) {
                const material = materialTypes[Math.floor(Math.random() * materialTypes.length)];
                const color = colors[Math.floor(Math.random() * colors.length)];
                const name = `${color} ${material} Saree ${i + 1} - ${shop.name.split(' ')[0]}`;

                // Select images based on material
                const specificImages = sareeImages[material] || defaultImages;
                // Pick 3 random images from the specific list (or cycle through if not enough)
                const productImages = [];
                for (let k = 0; k < 4; k++) {
                    productImages.push({
                        url: specificImages[k % specificImages.length],
                        isPrimary: k === 0
                    });
                }

                // For 'Pink' sarees, try to ensure we pick a pinkish image if possible (simplistic matching)
                if (color === 'Pink' && material === 'Organza') {
                    productImages[0].url = 'https://images.unsplash.com/photo-1634546419808-72c295777bd1?q=80&w=1000&auto=format&fit=crop';
                }

                // Some products as drafts (for Admin approval)
                const isDraft = Math.random() > 0.9;

                // Some products low stock
                const isLowStock = Math.random() > 0.9;
                const quantity = isLowStock ? Math.floor(Math.random() * 5) : 50 + Math.floor(Math.random() * 100);

                const product = await Product.create({
                    name,
                    description: `This beautiful ${color} ${material} saree is perfect for weddings and festivals. Handcrafted with precision by ${shop.name}. Featuring intricate border work and premium fabric quality.`,
                    shop: shop._id,
                    category: shop.categories[i % shop.categories.length],
                    basePrice: 1500 + (Math.floor(Math.random() * 85) * 100),
                    status: isDraft ? 'draft' : 'active',
                    images: productImages,
                    variants: [
                        {
                            sku: `SKU-${shop._id.toString().slice(-4)}-${i}-1`,
                            name: 'Standard',
                            price: 1500 + (Math.floor(Math.random() * 85) * 100),
                            inventory: { quantity: quantity, available: quantity }
                        }
                    ],
                    isFeatured: Math.random() > 0.8,
                    isTrending: Math.random() > 0.8,
                    rating: { average: 3.5 + (Math.random() * 1.5), count: Math.floor(Math.random() * 50) },
                    salesCount: 0, // Will update
                    viewCount: 100 + Math.floor(Math.random() * 500),
                    inventory: { quantity: quantity, available: quantity },
                    createdAt: getRandomDate(60) // Created in last 60 days
                });
                createdProducts.push(product);
            }
        }
        console.log(`${createdProducts.length} Products created.`);

        // 6. Create Orders (Historical Data)
        const orderStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

        let totalOrdersCreated = 0;

        for (let i = 0; i < 200; i++) {
            const customer = customers[Math.floor(Math.random() * customers.length)];
            const status = orderStatuses[Math.floor(Math.random() * orderStatuses.length)];

            // Random date in last 30 days
            const orderDate = getRandomDate(30);

            // Create order with 1-3 items
            const numItems = 1 + Math.floor(Math.random() * 3);
            const items = [];
            let orderTotal = 0;
            const shopIds = new Set();

            for (let j = 0; j < numItems; j++) {
                // Pick a random active product
                const activeProducts = createdProducts.filter(p => p.status === 'active');
                const product = activeProducts[Math.floor(Math.random() * activeProducts.length)];
                const shop = createdShops.find(s => s._id.toString() === product.shop.toString());

                // Skip if we can't find shop (shouldn't happen)
                if (!shop) continue;

                shopIds.add(shop._id.toString());

                const quantity = 1 + Math.floor(Math.random() * 2);
                const price = product.basePrice;
                const itemTotal = price * quantity;

                items.push({
                    product: product._id,
                    shop: shop._id,
                    quantity,
                    price,
                    total: itemTotal, // This is item total
                    status: status
                });

                orderTotal += itemTotal;

                // Update product stats
                if (status === 'delivered') {
                    await Product.findByIdAndUpdate(product._id, {
                        $inc: { salesCount: quantity }
                    });
                    await Shop.findByIdAndUpdate(shop._id, {
                        $inc: { totalSales: quantity, totalRevenue: itemTotal }
                    });
                }
            }

            if (items.length === 0) continue;

            const shipping = 100;
            const grandTotal = orderTotal + shipping;

            await Order.create({
                orderNumber: `ORD-${orderDate.getFullYear()}${orderDate.getMonth() + 1}${orderDate.getDate()}-${1000 + i}`,
                user: customer._id,
                items,
                subtotal: orderTotal,
                total: grandTotal,
                shipping,
                status: status,
                paymentStatus: status === 'cancelled' ? 'refunded' : 'completed',
                shippingAddress: {
                    name: customer.name,
                    phone: customer.phone,
                    addressLine1: `Customer Address Line 1`,
                    city: 'Mumbai',
                    state: 'Maharashtra',
                    pincode: '400001'
                },
                createdAt: orderDate,
                updatedAt: orderDate
            });

            totalOrdersCreated++;
        }
        console.log(`${totalOrdersCreated} Orders created over the last 30 days.`);

        // 7. Create Reviews
        const comments = [
            'Great quality!', 'Loved the fabric.', 'Color is slightly different.',
            'Fast delivery.', 'Value for money.', 'Will buy again.', 'Not satisfied with stitching.',
            'Excellent packaging.', 'Beautiful design.', 'Highly recommended.'
        ];

        for (let i = 0; i < 50; i++) {
            const customer = customers[Math.floor(Math.random() * customers.length)];
            const product = createdProducts[Math.floor(Math.random() * createdProducts.length)];

            await Review.create({
                product: product._id,
                user: customer._id,
                shop: product.shop,
                rating: 3 + Math.floor(Math.random() * 3), // 3 to 5
                comment: comments[Math.floor(Math.random() * comments.length)],
                status: 'approved',
                createdAt: getRandomDate(30)
            });
        }
        console.log('Reviews created.');

        // 8. Create Reports
        const reportReasons = ['inappropriate_content', 'fake_product', 'spam', 'wrong_category', 'other'];
        const reportStatuses = ['pending', 'investigating', 'resolved', 'rejected'];
        const priorities = ['low', 'medium', 'high'];

        for (let i = 0; i < 20; i++) {
            const reporter = customers[Math.floor(Math.random() * customers.length)];
            const reportedProduct = createdProducts[Math.floor(Math.random() * createdProducts.length)];
            const status = reportStatuses[Math.floor(Math.random() * reportStatuses.length)];
            const priority = priorities[Math.floor(Math.random() * priorities.length)];

            await Report.create({
                reporter: reporter._id,
                reportedItem: reportedProduct._id,
                itemType: 'Product',
                reason: reportReasons[Math.floor(Math.random() * reportReasons.length)],
                description: 'This product seems suspicious or violates terms.',
                status: status,
                priority: priority,
                createdAt: getRandomDate(14)
            });
        }
        console.log('Reports created.');

        // 9. Create Offers
        const mockOffers = [
            {
                name: 'Festive Welcome Discount',
                code: 'WELCOME20',
                description: 'Get 20% off on your first purchase above ₹1000',
                type: 'percentage',
                value: 20,
                minOrderAmount: 1000,
                startDate: new Date(),
                endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
                usageLimit: 500,
                isActive: true
            },
            {
                name: 'Flat Discount',
                code: 'SAVE500',
                description: 'Flat ₹500 off on all orders above ₹5000',
                type: 'fixed_amount',
                value: 500,
                minOrderAmount: 5000,
                startDate: new Date(),
                endDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
                isActive: true
            },
            {
                name: 'Vasant Panchami Special',
                code: 'VASANT',
                description: 'Special spring collection discount',
                type: 'percentage',
                value: 15,
                startDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
                endDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
                isActive: true
            },
            {
                name: 'Expired Sale',
                code: 'OLD30',
                description: 'Last month clearance',
                type: 'percentage',
                value: 30,
                startDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
                endDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
                isActive: true
            }
        ];

        for (const offerData of mockOffers) {
            await Offer.create({
                ...offerData,
                createdBy: admin._id
            });
        }
        console.log(`${mockOffers.length} Offers created.`);

        console.log('MEGA Seeding completed successfully!');
        process.exit(0);
    } catch (error) {
        console.error('MEGA Seeding error:', error);
        process.exit(1);
    }
};

seedMegaData();
