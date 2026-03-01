const mongoose = require('mongoose');
const { User, Category, Shop, Product } = require('./src/models');
require('dotenv').config();

const categories = [
    { name: 'Banarasi Sarees', description: 'Traditional Banarasi silk sarees from Varanasi', isFeatured: true, order: 1 },
    { name: 'Kanjeevaram Sarees', description: 'Authentic Kanjeevaram silk sarees from Tamil Nadu', isFeatured: true, order: 2 },
    { name: 'Designer Sarees', description: 'Contemporary designer sarees for modern women', isFeatured: true, order: 3 },
    { name: 'Cotton Sarees', description: 'Comfortable and elegant cotton sarees', isFeatured: true, order: 4 },
    { name: 'Bridal Sarees', description: 'Exquisite bridal collection for your special day', isFeatured: true, order: 5 },
    { name: 'Bandhani Sarees', description: 'Traditional tie-dye Bandhani sarees', isFeatured: true, order: 6 }
];

const shops = [
    {
        name: 'Rahul Saree House',
        description: 'Exquisite silk sarees for every occasion.',
        email: 'rahul@sareehouse.com',
        phone: '9876543211',
        city: 'Varanasi',
        state: 'Uttar Pradesh'
    },
    {
        name: 'Priya Fashion',
        description: 'Modern designs meet traditional values.',
        email: 'priya@fashion.com',
        phone: '9876543212',
        city: 'Kanchipuram',
        state: 'Tamil Nadu'
    }
];

const seedFullData = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/sareemarket');
        console.log('MongoDB Connected for full seeding...');

        // Clear existing data
        await Product.deleteMany({});
        await Shop.deleteMany({});
        await Category.deleteMany({});
        await User.deleteMany({});

        // Create Admin
        const admin = await User.create({
            name: 'Admin User',
            email: 'admin@sareemarket.com',
            phone: '9876543210',
            password: 'password123',
            role: 'admin',
            status: 'active'
        });

        // Create Categories
        const createdCategories = [];
        for (const cat of categories) {
            const createdCat = await Category.create(cat);
            createdCategories.push(createdCat);
        }
        console.log('Categories seeded.');

        // Create Sellers and Shops
        const createdShops = [];
        for (const shopData of shops) {
            const seller = await User.create({
                name: shopData.name + ' Owner',
                email: shopData.email,
                phone: shopData.phone,
                password: 'password123',
                role: 'seller',
                status: 'active'
            });

            const shop = await Shop.create({
                name: shopData.name,
                description: shopData.description,
                owner: seller._id,
                status: 'active',
                verificationStatus: 'verified',
                address: {
                    addressLine1: 'Main Market Road',
                    city: shopData.city,
                    state: shopData.state,
                    pincode: '123456'
                },
                contactInfo: {
                    email: shopData.email,
                    phone: shopData.phone
                },
                categories: [createdCategories[0]._id, createdCategories[1]._id]
            });
            createdShops.push(shop);
        }
        console.log('Shops seeded.');

        // Create Products
        const productNames = [
            'Pure Katan Silk Banarasi',
            'Authentic Kanjeevaram Pattu',
            'Modern Designer Party Saree',
            'Soft Cotton Handloom',
            'Royal Bridal Red Saree',
            'Jaipur Bandhani Tie-Dye'
        ];

        for (let i = 0; i < productNames.length; i++) {
            await Product.create({
                name: productNames[i],
                description: `Beautiful ${productNames[i]} for elegant look. High quality material and authentic weave.`,
                shop: createdShops[i % 2]._id,
                category: createdCategories[i % createdCategories.length]._id,
                basePrice: 5000 + (i * 1000),
                status: 'active',
                images: [{ url: `https://picsum.photos/seed/${i}/800/1200`, isPrimary: true }],
                variants: [{
                    sku: `SKU-${i}-${Date.now()}`,
                    name: 'Standard',
                    price: 5000 + (i * 1000),
                    inventory: { quantity: 100, available: 100 }
                }],
                isFeatured: i % 2 === 0,
                isTrending: i % 3 === 0,
                rating: { average: 4.5, count: 10 + i },
                salesCount: 50 + i,
                inventory: { quantity: 100, available: 100 }
            });
        }
        console.log('Products seeded.');

        console.log('Full demo data seeded successfully.');
        process.exit(0);
    } catch (error) {
        console.error('Seeding error:', error);
        process.exit(1);
    }
};

seedFullData();
