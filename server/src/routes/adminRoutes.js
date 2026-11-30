import express from 'express';
import { adminLogin, getAdminStats, getDatabaseOverview } from '../controllers/adminController.js';
import { protectAdmin } from '../middleware/auth.js';

const router = express.Router();

router.post('/admin/login', adminLogin);
router.get('/admin/stats', protectAdmin, getAdminStats);
router.get('/admin/db-overview', getDatabaseOverview);

export default router;
