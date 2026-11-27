import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  referrer: { type: String, default: '' },
  userAgent: { type: String, default: '' },
  ipHash: { type: String, default: '' }
}, { timestamps: true });
schema.index({ product:  1, createdAt: -1 });
export default mongoose.model('Click', schema);
