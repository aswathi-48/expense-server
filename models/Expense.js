// models/Expense.js
import mongoose from 'mongoose';
const { Schema } = mongoose;

const ExpenseSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  category: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
  amount: { type: Number, required: true },
  note: { type: String },
  date: { type: Date, required: true, default: Date.now },
}, { timestamps: true });

export default mongoose.models.Expense || mongoose.model('Expense', ExpenseSchema);
