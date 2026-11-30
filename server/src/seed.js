import dotenv from 'dotenv';
dotenv.config();

import { connectDB, disconnectDB } from './config/db.js';
import Product from './models/Product.js';
import AdminUser from './models/AdminUser.js';
import { seedProducts } from './data/seedProducts.js';

const seedData = async () => {
  try {
    await connectDB();

    console.log(`Upserting ${seedProducts.length} demo products without deleting existing orders/products...`);
    for (const product of seedProducts) {
      await Product.findOneAndUpdate({ name: product.name }, { $set: product }, { upsert: true, new: true, runValidators: true });
    }
    console.log('Catalog upsert completed.');

    const defaultAdminPassword = process.env.ADMIN_DEFAULT_PASSWORD || 'admin123';
    let admin = await AdminUser.findOne({ username: 'admin' });
    if (!admin) {
      console.log('Creating default admin user...');
      await AdminUser.create({ username: 'admin', password: defaultAdminPassword, role: 'admin' });
      console.log('Default admin created. Change the demo password before deployment.');
    } else { console.log('Existing admin account retained.'); }

    console.log('Seeding completed successfully!');
    await disconnectDB();
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
};

seedData();
