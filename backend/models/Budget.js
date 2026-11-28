import mongoose from 'mongoose';

const budgetSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    limit: {
      type: Number,
      required: [true, 'Please add a budget limit'],
      min: [0, 'Limit cannot be negative'],
    },
    month: {
      type: String,
      required: [true, 'Please specify the budget month (YYYY-MM)'],
    },
  },
  {
    timestamps: true,
  }
);

// Compounding unique index to enforce one budget per user per month
budgetSchema.index({ userId: 1, month: 1 }, { unique: true });

const Budget = mongoose.model('Budget', budgetSchema);

export default Budget;
