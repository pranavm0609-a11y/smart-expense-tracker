import RecurringTransaction from '../models/RecurringTransaction.js';

// @desc    Get all recurring transaction templates
// @route   GET /api/recurring
// @access  Private
export const getRecurringTransactions = async (req, res, next) => {
  try {
    const templates = await RecurringTransaction.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(templates);
  } catch (error) {
    next(error);
  }
};

// @desc    Create recurring transaction template
// @route   POST /api/recurring
// @access  Private
export const createRecurringTransaction = async (req, res, next) => {
  const { type, category, amount, frequency, notes, startDate } = req.body;

  try {
    if (!type || !category || !amount || !frequency) {
      res.status(400);
      throw new Error('Please fill in all required fields');
    }

    // Set first occurrence to the start date or now
    const nextOccurrence = startDate ? new Date(startDate) : new Date();

    const template = await RecurringTransaction.create({
      userId: req.user._id,
      type,
      category,
      amount,
      frequency,
      notes,
      nextOccurrence,
    });

    res.status(201).json(template);
  } catch (error) {
    next(error);
  }
};

// @desc    Update recurring template
// @route   PUT /api/recurring/:id
// @access  Private
export const updateRecurringTransaction = async (req, res, next) => {
  const { category, amount, frequency, notes, isActive, nextOccurrence } = req.body;

  try {
    let template = await RecurringTransaction.findOne({ _id: req.params.id, userId: req.user._id });

    if (!template) {
      res.status(404);
      throw new Error('Recurring transaction not found');
    }

    template.category = category || template.category;
    template.amount = amount !== undefined ? amount : template.amount;
    template.frequency = frequency || template.frequency;
    template.notes = notes !== undefined ? notes : template.notes;
    template.isActive = isActive !== undefined ? isActive : template.isActive;
    template.nextOccurrence = nextOccurrence || template.nextOccurrence;

    const updatedTemplate = await template.save();
    res.json(updatedTemplate);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete recurring template
// @route   DELETE /api/recurring/:id
// @access  Private
export const deleteRecurringTransaction = async (req, res, next) => {
  try {
    const template = await RecurringTransaction.findOneAndDelete({ _id: req.params.id, userId: req.user._id });

    if (!template) {
      res.status(404);
      throw new Error('Recurring transaction not found');
    }

    res.json({ message: 'Recurring transaction template removed', id: req.params.id });
  } catch (error) {
    next(error);
  }
};
