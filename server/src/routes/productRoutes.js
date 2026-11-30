import express from 'express';
import {
  getProducts,
  getProductById,
  getCategories,
  createProduct,
  updateProduct,
  deleteProduct,
  addProductReview,
} from '../controllers/productController.js';
import { validateProductInput, validateObjectId } from '../middleware/validate.js';
import { protectAdmin } from '../middleware/auth.js';

const router = express.Router();

router.get('/products', getProducts);
router.get('/products/:id', validateObjectId('id'), getProductById);
router.post('/products/:id/reviews', validateObjectId('id'), addProductReview);
router.post('/products', protectAdmin, validateProductInput, createProduct);
router.put('/products/:id', protectAdmin, validateObjectId('id'), updateProduct);
router.delete('/products/:id', protectAdmin, validateObjectId('id'), deleteProduct);

router.get('/categories', getCategories);

export default router;
