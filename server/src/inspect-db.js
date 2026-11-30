import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import { connectDB, disconnectDB } from './config/db.js';
import Product from './models/Product.js';
import Order from './models/Order.js';
import AdminUser from './models/AdminUser.js';

async function inspectDatabase() {
  console.log('====================================================');
  console.log('🔍 QuickCart MongoDB Inspection Utility');
  console.log('====================================================\n');

  try {
    const conn = await connectDB();
    const db = mongoose.connection.db;

    console.log(`📡 Database Name   : ${mongoose.connection.name}`);
    console.log(`🌐 Connected Host  : ${mongoose.connection.host}:${mongoose.connection.port || ''}`);
    console.log(`🔌 Connection State: ${mongoose.connection.readyState === 1 ? 'Connected (Active)' : 'Disconnected'}\n`);

    // List all collections
    const collections = await db.listCollections().toArray();
    console.log('📂 Collections in Database:');
    collections.forEach((col) => {
      console.log(`   - ${col.name}`);
    });
    console.log('');

    // Products Count & Sample
    const productCount = await Product.countDocuments();
    const activeProducts = await Product.countDocuments({ isActive: true });
    console.log(`📦 Products Collection:`);
    console.log(`   Total: ${productCount} items (${activeProducts} active)`);
    const sampleProducts = await Product.find().limit(3).select('name category price stock unit');
    console.log('   Sample items:');
    sampleProducts.forEach((p, idx) => {
      console.log(`     ${idx + 1}. ${p.name} [${p.category}] - ₹${p.price} / ${p.unit} (Stock: ${p.stock})`);
    });
    console.log('');

    // Orders Count & Recent Orders
    const orderCount = await Order.countDocuments();
    console.log(`🧾 Orders Collection:`);
    console.log(`   Total Orders Placed: ${orderCount}`);
    if (orderCount > 0) {
      const recentOrders = await Order.find().sort({ createdAt: -1 }).limit(3);
      console.log('   Recent orders:');
      recentOrders.forEach((o, idx) => {
        console.log(`     ${idx + 1}. ID: ${o._id}`);
        console.log(`        Customer : ${o.customer.name} (${o.customer.phone})`);
        console.log(`        Status   : ${o.status}`);
        console.log(`        Total    : ₹${o.total}`);
        console.log(`        Items    : ${o.items.map((i) => `${i.name} (x${i.quantity})`).join(', ')}`);
        console.log(`        Date     : ${o.createdAt}`);
      });
    } else {
      console.log('   No orders placed yet.');
    }
    console.log('');

    // Admin Users
    const adminCount = await AdminUser.countDocuments();
    console.log(`🛡️ Admin Users:`);
    console.log(`   Total Admins: ${adminCount}`);
    const admins = await AdminUser.find().select('username role createdAt');
    admins.forEach((a) => {
      console.log(`   - Username: "${a.username}", Role: "${a.role}" (Password is securely hashed with bcrypt)`);
    });

    console.log('\n====================================================');
    console.log('✅ MongoDB check finished successfully.');
    console.log('====================================================');
    await disconnectDB();
    process.exit(0);
  } catch (error) {
    console.error('❌ Database inspection failed:', error.message);
    process.exit(1);
  }
}

inspectDatabase();
