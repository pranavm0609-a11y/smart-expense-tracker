import Budget from '../models/Budget.js';

// @desc    Get user budget for a specific month (YYYY-MM)
// @route   GET /api/budgets/:month
// @access  Private
export const getBudget = async (req, res, next) => {
  try {
    const { month } = req.params;
    const userId = req.user._id;

    // Find budget for user and month
    let budget = await Budget.findOne({ userId, month });

    if (!budget) {
      // Return 0 limit if not set yet, so client handles it gracefully
      return res.json({ month, limit: 0, exists: false });
    }

    res.json({ ...budget.toObject(), exists: true });
  } catch (error) {
    next(error);
  }
};

// @desc    Upsert budget for a month
// @route   POST /api/budgets
// @access  Private
export const updateBudget = async (req, res, next) => {
  try {
    const { month, limit } = req.body;
    const userId = req.user._id;

    if (!month || limit === undefined) {
      res.status(400);
      throw new Error('Please specify month (YYYY-MM) and limit value');
    }

    // Upsert logic
    const budget = await Budget.findOneAndUpdate(
      { userId, month },
      { limit },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    res.json(budget);
  } catch (error) {
    next(error);
  }
};
