import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    brand: { type: String, trim: true, default: 'Generic', index: true },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
      index: true,
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price must be non-negative'],
    },
    mrp: {
      type: Number,
      min: [0, 'MRP must be non-negative'],
      validate: {
        validator: function (value) {
          if (value === undefined || value === null) return true;
          return value >= this.price;
        },
        message: 'MRP must be greater than or equal to price',
      },
    },
    unit: {
      type: String,
      required: [true, 'Unit / quantity label is required'],
      trim: true,
    },
    imageUrl: {
      type: String,
      trim: true,
      default: '',
    },
    stock: {
      type: Number,
      required: true,
      min: [0, 'Stock cannot be negative'],
      default: 0,
      validate: {
        validator: Number.isInteger,
        message: 'Stock must be an integer',
      },
    },
    shelfLife: {
      type: String,
      default: '3-7 days from packaging',
    },
    storageInstructions: {
      type: String,
      default: 'Store in a cool, dry and hygienic place',
    },
    reviews: [{
      reviewerName: { type: String, trim: true, default: 'Customer' },
      rating: { type: Number, min: 1, max: 5, required: true },
      comment: { type: String, trim: true, maxlength: 1000, default: '' },
      createdAt: { type: Date, default: Date.now },
    }],
    rating: {
      type: Number,
      default: 4.8,
      min: 1,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 128,
    },
    nutrition: {
      calories: { type: String, default: '120 kcal' },
      protein: { type: String, default: '3.2 g' },
      carbs: { type: String, default: '18 g' },
      fat: { type: String, default: '1.5 g' },
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for search by name and category
productSchema.index({ name: 'text', description: 'text', brand: 'text' });

const Product = mongoose.model('Product', productSchema);

export default Product;
