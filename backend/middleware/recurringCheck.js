import { processRecurringTransactions } from '../utils/recurringProcessor.js';

export const recurringCheck = async (req, res, next) => {
  if (req.user && req.user._id) {
    await processRecurringTransactions(req.user._id);
  }
  next();
};
