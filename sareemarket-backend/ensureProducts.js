const mongoose = require('mongoose');
require('dotenv').config();

// Load models
const Category = require('./src/models/Category');
const Product = require('./src/models/Product');
const Shop = require('./src/models/Shop');

const sampleImages = [
    'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=500&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1583391726247-1d54238e5d26?w=500&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=500&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1518049362265-d5b2a6467637?w=500&auto=format&fit=crop&q=60'
];

const seedProducts = async () => {
    try {
        const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/sareemarket';
        console.log(`Connecting to ${uri}...`);
        await mongoose.connect(uri);
        console.log('Connected to DB');


        const productCount = await Product.countDocuments();
        if (productCount >= 20) {
            console.log(`DB already has ${productCount} products. Skipping seed.`);
            process.exit(0);
        }


        console.log('Seeding products...');

        // Find categories
        const categories = await Category.find();
        if (categories.length === 0) {
            console.warn('No categories found! Run ensureCategories.js first.');
            process.exit(1);
        }

        // Find or create a shop
        let shop = await Shop.findOne();
        if (!shop) {
            // Need a user to own the shop
            const User = require('./src/models/User');
            let user = await User.findOne({ role: 'seller' }) || await User.findOne({ role: 'admin' });

            // Create dummy shop if needed
            shop = await Shop.create({
                name: 'Kanjeevaram Silk House',
                description: 'Authentic silk directly from weavers.',
                owner: user ? user._id : new mongoose.Types.ObjectId(), // If no user, might fail validation depending on schema
                email: 'shop@example.com',
                phone: '9876543210',
                address: { street: '123 Silk St', city: 'Kanchipuram', state: 'Tamil Nadu', zip: '631501', country: 'India' },
                status: 'active',
                verificationStatus: 'verified'
            });
            console.log('Created sample shop');
        }

        const productsToCreate = [];
        for (let i = 1; i <= 20; i++) {
            const category = categories[Math.floor(Math.random() * categories.length)];
            const image = sampleImages[Math.floor(Math.random() * sampleImages.length)];

            productsToCreate.push({
                name: `${category.name} - Special Edition ${i}`,
                slug: `${category.slug}-special-${i}-${Date.now()}`,
                description: `Handwoven strictly for royalty. This ${category.name} features intricate designs and pure silk fabric.`,
                shortDescription: `Beautiful ${category.name} from our collection.`,
                price: 5000 + Math.floor(Math.random() * 10000),
                basePrice: 4500 + Math.floor(Math.random() * 9000), // Original price
                compareAtPrice: 6000 + Math.floor(Math.random() * 12000), // Discounted from x
                category: category._id,
                shop: shop._id,
                stock: 10 + Math.floor(Math.random() * 50),
                images: [{ url: image, alt: 'Saree Image' }],
                status: 'active', // Important for displaying on homepage
                isFeatured: Math.random() > 0.7,
                isTrending: Math.random() > 0.6,
                inventory: {
                    sku: `SKU-${i}`,
                    trackQuantity: true,
                    quantity: 50,
                    lowStockThreshold: 5
                },
                variants: [],
                tags: ['saree', 'silk', 'wedding'],
                salesCount: Math.floor(Math.random() * 100),
                viewCount: Math.floor(Math.random() * 1000)
            });
        }

        await Product.insertMany(productsToCreate);
        console.log(`Successfully seeded ${productsToCreate.length} products.`);
        process.exit(0);

    } catch (err) {
        console.error('Error seeding products:', err);
        process.exit(1);
    }
};

seedProducts();
