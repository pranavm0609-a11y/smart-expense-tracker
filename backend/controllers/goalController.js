import Goal from '../models/Goal.js';

// @desc    Get all goals for user
// @route   GET /api/goals
// @access  Private
export const getGoals = async (req, res, next) => {
  try {
    const goals = await Goal.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(goals);
  } catch (error) {
    next(error);
  }
};

// @desc    Create new savings goal
// @route   POST /api/goals
// @access  Private
export const createGoal = async (req, res, next) => {
  const { title, targetAmount, deadline } = req.body;

  try {
    if (!title || !targetAmount || !deadline) {
      res.status(400);
      throw new Error('Please fill in all required fields');
    }

    const goal = await Goal.create({
      userId: req.user._id,
      title,
      targetAmount,
      deadline,
    });

    res.status(201).json(goal);
  } catch (error) {
    next(error);
  }
};

// @desc    Update savings goal details
// @route   PUT /api/goals/:id
// @access  Private
export const updateGoal = async (req, res, next) => {
  const { title, targetAmount, currentAmount, deadline } = req.body;

  try {
    let goal = await Goal.findOne({ _id: req.params.id, userId: req.user._id });

    if (!goal) {
      res.status(404);
      throw new Error('Goal not found');
    }

    goal.title = title || goal.title;
    goal.targetAmount = targetAmount !== undefined ? targetAmount : goal.targetAmount;
    goal.currentAmount = currentAmount !== undefined ? currentAmount : goal.currentAmount;
    goal.deadline = deadline || goal.deadline;

    const updatedGoal = await goal.save();
    res.json(updatedGoal);
  } catch (error) {
    next(error);
  }
};

// @desc    Allocate funds towards a savings goal
// @route   POST /api/goals/:id/allocate
// @access  Private
export const allocateFunds = async (req, res, next) => {
  const { amount } = req.body;

  try {
    if (amount === undefined || amount <= 0) {
      res.status(400);
      throw new Error('Please enter a positive allocation amount');
    }

    let goal = await Goal.findOne({ _id: req.params.id, userId: req.user._id });

    if (!goal) {
      res.status(404);
      throw new Error('Goal not found');
    }

    goal.currentAmount += amount;
    const updatedGoal = await goal.save();
    res.json(updatedGoal);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete savings goal
// @route   DELETE /api/goals/:id
// @access  Private
export const deleteGoal = async (req, res, next) => {
  try {
    const goal = await Goal.findOneAndDelete({ _id: req.params.id, userId: req.user._id });

    if (!goal) {
      res.status(404);
      throw new Error('Goal not found');
    }

    res.json({ message: 'Goal removed', id: req.params.id });
  } catch (error) {
    next(error);
  }
};
