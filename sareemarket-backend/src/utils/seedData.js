const mongoose = require('mongoose');
const { User } = require('../models');
require('dotenv').config();

const users = [
    {
        name: 'Admin User',
        email: 'admin@sareemarket.com',
        phone: '9876543210',
        password: 'password123',
        role: 'admin',
        status: 'active',
        isEmailVerified: true,
        isPhoneVerified: true
    },
    {
        name: 'Seller User',
        email: 'seller@sareemarket.com',
        phone: '9876543211',
        password: 'password123',
        role: 'seller',
        status: 'active',
        isEmailVerified: true,
        isPhoneVerified: true
    },
    {
        name: 'Customer User',
        email: 'customer@sareemarket.com',
        phone: '9876543212',
        password: 'password123',
        role: 'customer',
        status: 'active',
        isEmailVerified: true,
        isPhoneVerified: true
    }
];

const seedData = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/sareemarket');
        console.log('MongoDB Connected for seeding...');

        // Clear existing users
        await User.deleteMany({});
        console.log('Existing users cleared.');

        // Create users
        for (const user of users) {
            await User.create(user);
        }
        console.log('Demo users created successfully.');

        process.exit(0);
    } catch (error) {
        console.error('Seeding error:', error);
        process.exit(1);
    }
};

seedData();
