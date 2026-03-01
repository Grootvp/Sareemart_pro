const mongoose = require('mongoose');
require('dotenv').config();

// Load the model schema
// Adjust path if needed based on list_dir output from earlier steps
const CategoryModule = require('./src/models/Category');
// Assuming the model file exports the mongoose model directly or defines it

const Category = mongoose.model('Category');

const categoriesToEnsure = [
    {
        name: 'Banarasi Sarees',
        slug: 'banarasi-sarees',
        description: 'Exquisite silk sarees from Varanasi known for their gold and silver brocade or zari, fine silk and opulent embroidery.',
        image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8c2FyZWV8ZW58MHx8MHx8fDA%3D'
    },
    {
        name: 'Bridal Sarees',
        slug: 'bridal-sarees',
        description: 'Beautiful and elegant sarees designed specifically for weddings and special occasions.',
        image: 'https://images.unsplash.com/photo-1583391726247-1d54238e5d26?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTJ8fHNhcmVlfGVufDB8fDB8fHww'
    },
    {
        name: 'Kanjivaram Sarees',
        slug: 'kanjivaram-sarees',
        description: 'Traditional heavy silk sarees from Kanchipuram, characterized by wide contrast borders.',
        image: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8c2FyZWV8ZW58MHx8MHx8fDA%3D'
    }
];

const seed = async () => {
    try {
        const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/sareemarket';
        console.log(`Connecting to ${uri}...`);
        await mongoose.connect(uri);
        console.log('Connected to DB');

        for (const catData of categoriesToEnsure) {
            const existing = await Category.findOne({ slug: catData.slug });
            if (!existing) {
                await Category.create(catData);
                console.log(`Created category: ${catData.name}`);
            } else {
                console.log(`Category exists: ${catData.name}`);
                // Update image if missing
                if (!existing.image) {
                    existing.image = catData.image; // Add image if missing
                    await existing.save();
                    console.log(`Updated image for: ${catData.name}`);
                }
            }
        }

        console.log('Done ensuring categories.');
        process.exit(0);
    } catch (err) {
        console.error('Error seeding categories:', err);
        process.exit(1);
    }
};

seed();
