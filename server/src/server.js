import dotenv from 'dotenv';
dotenv.config();

import app from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import Product from './models/Product.js';
import AdminUser from './models/AdminUser.js';
import { seedProducts } from './data/seedProducts.js';

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    // Auto-seed demo products if database has no catalogue data
    const productCount = await Product.countDocuments();
    if (productCount === 0) {
      console.log('No products found in database. Auto-seeding initial demo catalogue...');
      await Product.insertMany(seedProducts);
      console.log(`Auto-seeded ${seedProducts.length} demo products.`);
    }

    // Auto-seed default admin if no admin exists
    const adminCount = await AdminUser.countDocuments();
    if (adminCount === 0) {
      const defaultPassword = process.env.ADMIN_DEFAULT_PASSWORD || 'admin123';
      await AdminUser.create({
        username: 'admin',
        password: defaultPassword,
        role: 'admin',
      });
      console.log(`Created initial admin user (username: admin, password: ${defaultPassword})`);
    }

    const server = app.listen(PORT, () => {
      console.log(`QuickCart Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
      console.log(`Health check: http://localhost:${PORT}/api/health`);
      console.log(`API base URL: http://localhost:${PORT}/api`);
    });

    const shutdown = async () => {
      console.log('Shutting down server gracefully...');
      server.close(async () => {
        await disconnectDB();
        console.log('Server and database connections closed.');
        process.exit(0);
      });
    };

    process.on('SIGTERM', shutdown);
    process.on('SIGINT', shutdown);
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();
