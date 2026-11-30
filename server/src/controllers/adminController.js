import jwt from 'jsonwebtoken';
import AdminUser from '../models/AdminUser.js';
import Order from '../models/Order.js';
import Product from '../models/Product.js';

const generateToken = (id) => {
  const secret = process.env.JWT_SECRET || 'super_secret_quickcart_jwt_key_2026_change_in_production';
  return jwt.sign({ id }, secret, {
    expiresIn: '7d',
  });
};

// @desc    Admin login
// @route   POST /api/admin/login
// @access  Public
export const adminLogin = async (req, res, next) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both username and password',
      });
    }

    // Check if any admin exists. If not, auto-seed default admin for demo ease
    let admin = await AdminUser.findOne({ username: username.toLowerCase().trim() });

    if (!admin) {
      const count = await AdminUser.countDocuments();
      if (count === 0 && username.toLowerCase().trim() === 'admin') {
        const defaultPassword = process.env.ADMIN_DEFAULT_PASSWORD || 'admin123';
        if (password === defaultPassword) {
          admin = await AdminUser.create({
            username: 'admin',
            password: defaultPassword,
            role: 'admin',
          });
        }
      }
    }

    if (!admin || !(await admin.matchPassword(password))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid administrator credentials',
      });
    }

    const token = generateToken(admin._id);

    res.status(200).json({
      success: true,
      message: 'Admin authenticated successfully',
      data: {
        id: admin._id,
        username: admin.username,
        role: admin.role,
        token,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get dashboard metrics & statistics
// @route   GET /api/admin/stats
// @access  Admin Private
export const getAdminStats = async (req, res, next) => {
  try {
    const [totalProducts, activeProducts, totalOrders, orders] = await Promise.all([
      Product.countDocuments(),
      Product.countDocuments({ isActive: true }),
      Order.countDocuments(),
      Order.find({ status: { $ne: 'Cancelled' } }).select('total status').lean(),
    ]);

    const totalRevenue = orders.reduce((sum, order) => sum + (order.total || 0), 0);
    const lowStockProducts = await Product.find({ stock: { $lte: 5 } }).select('name stock category price').limit(10);

    res.status(200).json({
      success: true,
      data: {
        totalProducts,
        activeProducts,
        totalOrders,
        totalRevenue: Number(totalRevenue.toFixed(2)),
        lowStockCount: lowStockProducts.length,
        lowStockProducts,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get detailed database state & collection overview
// @route   GET /api/admin/db-overview
// @access  Public (Demo convenience)
export const getDatabaseOverview = async (req, res, next) => {
  try {
    const [products, orders, adminCount] = await Promise.all([
      Product.find().select('name category price stock unit isActive createdAt').lean(),
      Order.find().sort({ createdAt: -1 }).limit(10).lean(),
      AdminUser.countDocuments(),
    ]);

    res.status(200).json({
      success: true,
      database: {
        status: 'Connected',
        host: 'MongoDB (Mongoose ODM)',
      },
      collections: {
        products: {
          count: products.length,
          activeCount: products.filter((p) => p.isActive).length,
          items: products,
        },
        orders: {
          count: orders.length,
          recentOrders: orders,
        },
        admins: {
          count: adminCount,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};
