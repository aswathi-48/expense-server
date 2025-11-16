import mongoose from 'mongoose';
const { Schema } = mongoose;

const CategorySchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  color: { type: String },
}, { timestamps: true });

CategorySchema.index({ user: 1, name: 1 }, { unique: true });

export default mongoose.models.Category || mongoose.model('Category', CategorySchema);
