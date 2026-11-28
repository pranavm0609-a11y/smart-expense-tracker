import Transaction from '../models/Transaction.js';
import mongoose from 'mongoose';

// @desc    Get all transactions for logged in user with search, filter, and sort
// @route   GET /api/transactions
// @access  Private
export const getTransactions = async (req, res, next) => {
  try {
    const { type, category, startDate, endDate, search, sortBy, order } = req.query;
    
    // Build query object
    const query = { userId: req.user._id };

    if (type && ['income', 'expense'].includes(type)) {
      query.type = type;
    }

    if (category) {
      query.category = category;
    }

    if (startDate || endDate) {
      query.date = {};
      if (startDate) {
        query.date.$gte = new Date(startDate);
      }
      if (endDate) {
        query.date.$lte = new Date(endDate);
      }
    }

    if (search) {
      query.notes = { $regex: search, $options: 'i' };
    }

    // Build sort options
    let sortOptions = { date: -1 }; // default: newest first
    if (sortBy) {
      const sortOrder = order === 'asc' ? 1 : -1;
      sortOptions = { [sortBy]: sortOrder };
    }

    const transactions = await Transaction.find(query).sort(sortOptions);
    res.json(transactions);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single transaction
// @route   GET /api/transactions/:id
// @access  Private
export const getTransactionById = async (req, res, next) => {
  try {
    const transaction = await Transaction.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!transaction) {
      res.status(404);
      throw new Error('Transaction not found');
    }

    res.json(transaction);
  } catch (error) {
    next(error);
  }
};

// @desc    Create new transaction
// @route   POST /api/transactions
// @access  Private
export const createTransaction = async (req, res, next) => {
  const { type, category, amount, date, notes } = req.body;

  try {
    if (!type || !category || !amount || !date) {
      res.status(400);
      throw new Error('Please fill in all required fields');
    }

    const transaction = await Transaction.create({
      userId: req.user._id,
      type,
      category,
      amount,
      date,
      notes,
    });

    res.status(201).json(transaction);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a transaction
// @route   PUT /api/transactions/:id
// @access  Private
export const updateTransaction = async (req, res, next) => {
  const { type, category, amount, date, notes } = req.body;

  try {
    let transaction = await Transaction.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!transaction) {
      res.status(404);
      throw new Error('Transaction not found');
    }

    transaction.type = type || transaction.type;
    transaction.category = category || transaction.category;
    transaction.amount = amount !== undefined ? amount : transaction.amount;
    transaction.date = date || transaction.date;
    transaction.notes = notes !== undefined ? notes : transaction.notes;

    const updatedTransaction = await transaction.save();
    res.json(updatedTransaction);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a transaction
// @route   DELETE /api/transactions/:id
// @access  Private
export const deleteTransaction = async (req, res, next) => {
  try {
    const transaction = await Transaction.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!transaction) {
      res.status(404);
      throw new Error('Transaction not found');
    }

    res.json({ message: 'Transaction removed', id: req.params.id });
  } catch (error) {
    next(error);
  }
};

// @desc    Get dashboard metrics & chart aggregates
// @route   GET /api/transactions/stats
// @access  Private
export const getTransactionStats = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // Aggregate overall Income and Expenses
    const overallStats = await Transaction.aggregate([
      { $match: { userId } },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' },
        },
      },
    ]);

    let totalIncome = 0;
    let totalExpenses = 0;

    overallStats.forEach((stat) => {
      if (stat._id === 'income') totalIncome = stat.total;
      if (stat._id === 'expense') totalExpenses = stat.total;
    });

    // Category-wise Expense distribution
    const categoryStats = await Transaction.aggregate([
      { $match: { userId, type: 'expense' } },
      {
        $group: {
          _id: '$category',
          value: { $sum: '$amount' },
        },
      },
      { $sort: { value: -1 } },
    ]);

    const formattedCategoryStats = categoryStats.map((item) => ({
      name: item._id,
      value: Number(item.value.toFixed(2)),
    }));

    // Monthly Trends (last 6 months) for income & expense
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);
    sixMonthsAgo.setHours(0, 0, 0, 0);

    const trendStats = await Transaction.aggregate([
      {
        $match: {
          userId,
          date: { $gte: sixMonthsAgo },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' },
            type: '$type',
          },
          total: { $sum: '$amount' },
        },
      },
    ]);

    // Format trend data into chronological months
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const trendMap = {};

    // Initialize 6 months history
    for (let i = 0; i < 6; i++) {
      const d = new Date();
      d.setMonth(d.getMonth() - (5 - i));
      const year = d.getFullYear();
      const monthIndex = d.getMonth();
      const label = `${monthNames[monthIndex]} ${year}`;
      const key = `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
      trendMap[key] = { month: label, income: 0, expense: 0 };
    }

    trendStats.forEach((stat) => {
      const key = `${stat._id.year}-${String(stat._id.month).padStart(2, '0')}`;
      if (trendMap[key]) {
        if (stat._id.type === 'income') {
          trendMap[key].income = Number(stat.total.toFixed(2));
        } else {
          trendMap[key].expense = Number(stat.total.toFixed(2));
        }
      }
    });

    const monthlyTrends = Object.values(trendMap);

    res.json({
      summary: {
        totalIncome: Number(totalIncome.toFixed(2)),
        totalExpenses: Number(totalExpenses.toFixed(2)),
        balance: Number((totalIncome - totalExpenses).toFixed(2)),
      },
      categoryStats: formattedCategoryStats,
      monthlyTrends,
    });
  } catch (error) {
    next(error);
  }
};
