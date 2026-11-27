import mongoose from 'mongoose';
const productSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 160 },
  description: { type: String, default: '', maxlength: 3000 },
  imageUrl: { type: String, default: '' },
  affiliateUrl: { type: String, required: true },
  price: { type: Number, min: 0, default: null },
  originalPrice: { type: Number, min: 0, default: null },
  currency: { type: String, default: 'INR', uppercase: true, maxlength: 5 },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  brand: { type: String, default: '' },
  tags: [{ type: String, trim: true }],
  featured: { type: Boolean, default: false },
  active: { type: Boolean, default: true },
  clicks: { type: Number, default: 0 },
  seoTitle: { type: String, maxlength: 65, default: '' },
  seoDescription: { type: String, maxlength: 160, default: '' }
}, { timestamps: true });
productSchema.index({ title: 'text', description: 'text', brand: 'text', tags: 'text' });
productSchema.index({ category: 1, featured: 1, active: 1 });
export default mongoose.model('Product', productSchema);
