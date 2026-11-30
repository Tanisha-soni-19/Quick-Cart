import Product from '../models/Product.js';

// @desc    Get all products with filtering, search, and sorting
// @route   GET /api/products
// @access  Public
export const getProducts = async (req, res, next) => {
  try {
    const { category, search, q, sort, limit = 50, page = 1, includeInactive, brand, minPrice, maxPrice, minDiscount } = req.query;

    const query = {};

    // By default, only return active products unless explicitly requested
    if (includeInactive !== 'true') {
      query.isActive = true;
    }

    // Category filter
    if (category && category.trim() !== '' && category.toLowerCase() !== 'all') {
      query.category = { $regex: new RegExp(`^${category.trim()}$`, 'i') };
    }

    if (brand && brand.trim()) query.brand = { $regex: brand.trim(), $options: 'i' };
    if (minPrice !== undefined && minPrice !== '') query.price = { ...(query.price || {}), $gte: Number(minPrice) };
    if (maxPrice !== undefined && maxPrice !== '') query.price = { ...(query.price || {}), $lte: Number(maxPrice) };
    if (minDiscount !== undefined && minDiscount !== '') {
      const minOff = Math.max(0, Number(minDiscount));
      query.$expr = { $gte: [{ $multiply: [{ $divide: [{ $subtract: ['$mrp', '$price'] }, '$mrp'] }, 100] }, minOff] };
      query.mrp = { $gt: 0 };
    }

    // Search query by name, description, brand or category
    const searchTerm = search || q;
    if (searchTerm && searchTerm.trim() !== '') {
      query.$or = [
        { name: { $regex: searchTerm.trim(), $options: 'i' } },
        { description: { $regex: searchTerm.trim(), $options: 'i' } },
        { category: { $regex: searchTerm.trim(), $options: 'i' } },
        { brand: { $regex: searchTerm.trim(), $options: 'i' } },
      ];
    }

    // Sorting
    let sortOptions = { createdAt: -1 }; // default newest
    if (sort === 'price_asc' || sort === 'price-low-to-high') {
      sortOptions = { price: 1 };
    } else if (sort === 'price_desc' || sort === 'price-high-to-low') {
      sortOptions = { price: -1 };
    } else if (sort === 'name_asc') {
      sortOptions = { name: 1 };
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10) || 50));
    const skip = (pageNum - 1) * limitNum;

    const [products, total] = await Promise.all([
      Product.find(query).sort(sortOptions).skip(skip).limit(limitNum).lean(),
      Product.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      data: products,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum) || 1,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single product by ID
// @route   GET /api/products/:id
// @access  Public
export const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all distinct product categories
// @route   GET /api/categories
// @access  Public
export const getCategories = async (req, res, next) => {
  try {
    const categories = await Product.distinct('category', { isActive: true });
    // Sort alphabetically
    categories.sort((a, b) => a.localeCompare(b));

    res.status(200).json({
      success: true,
      data: categories,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new product
// @route   POST /api/products
// @access  Admin Private
export const createProduct = async (req, res, next) => {
  try {
    const { name, description, category, brand, price, mrp, unit, imageUrl, stock, isActive } = req.body;

    const product = await Product.create({
      name: name.trim(),
      description: description ? description.trim() : '',
      category: category.trim(),
      brand: brand ? brand.trim() : 'Generic',
      price: Number(price),
      mrp: mrp !== undefined && mrp !== null && mrp !== '' ? Number(mrp) : undefined,
      unit: unit ? unit.trim() : '1 unit',
      imageUrl: imageUrl ? imageUrl.trim() : '',
      stock: stock !== undefined ? Number(stock) : 10,
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    });

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Admin Private
export const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    const { name, description, category, brand, price, mrp, unit, imageUrl, stock, isActive } = req.body;

    if (name !== undefined) product.name = name.trim();
    if (description !== undefined) product.description = description.trim();
    if (category !== undefined) product.category = category.trim();
    if (brand !== undefined) product.brand = brand.trim();
    if (price !== undefined) product.price = Number(price);
    if (mrp !== undefined) product.mrp = mrp !== null && mrp !== '' ? Number(mrp) : undefined;
    if (unit !== undefined) product.unit = unit.trim();
    if (imageUrl !== undefined) product.imageUrl = imageUrl.trim();
    if (stock !== undefined) product.stock = Number(stock);
    if (isActive !== undefined) product.isActive = Boolean(isActive);

    const updatedProduct = await product.save();

    res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      data: updatedProduct,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete or deactivate a product
// @route   DELETE /api/products/:id
// @access  Admin Private
export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    // Hard delete or toggle active status if query `permanent=false`
    if (req.query.permanent === 'false') {
      product.isActive = false;
      await product.save();
      return res.status(200).json({
        success: true,
        message: 'Product deactivated successfully',
        data: product,
      });
    }

    await Product.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Product deleted permanently',
    });
  } catch (error) {
    next(error);
  }
};

// Public product review submission (demo; production should require customer auth and verified purchase).
export const addProductReview = async (req, res, next) => {
  try {
    const { reviewerName, rating, comment } = req.body;
    const stars = Number(rating);
    if (!Number.isInteger(stars) || stars < 1 || stars > 5) return res.status(400).json({ success: false, message: 'Rating must be 1 to 5 stars.' });
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found.' });
    product.reviews.push({ reviewerName: (reviewerName || 'Customer').trim().slice(0, 80), rating: stars, comment: (comment || '').trim().slice(0, 1000) });
    product.reviewCount = product.reviews.length;
    product.rating = Number((product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length).toFixed(1));
    await product.save();
    res.status(201).json({ success: true, message: 'Review submitted.', data: product });
  } catch (error) { next(error); }
};
