import RecurringTransaction from '../models/RecurringTransaction.js';
import Transaction from '../models/Transaction.js';

export const processRecurringTransactions = async (userId) => {
  try {
    const now = new Date();
    const activeRecurring = await RecurringTransaction.find({
      userId,
      isActive: true,
      nextOccurrence: { $lte: now },
    });

    if (activeRecurring.length === 0) return;

    for (const rt of activeRecurring) {
      let currentOccurrence = new Date(rt.nextOccurrence);
      const newTransactions = [];

      while (currentOccurrence <= now) {
        newTransactions.push({
          userId: rt.userId,
          type: rt.type,
          category: rt.category,
          amount: rt.amount,
          date: new Date(currentOccurrence),
          notes: rt.notes ? `${rt.notes} (Recurring)` : 'Recurring payment',
        });

        // Increment date based on frequency
        if (rt.frequency === 'daily') {
          currentOccurrence.setDate(currentOccurrence.getDate() + 1);
        } else if (rt.frequency === 'weekly') {
          currentOccurrence.setDate(currentOccurrence.getDate() + 7);
        } else if (rt.frequency === 'monthly') {
          currentOccurrence.setMonth(currentOccurrence.getMonth() + 1);
        }
      }

      // Insert all generated occurrences
      if (newTransactions.length > 0) {
        await Transaction.insertMany(newTransactions);
      }

      // Update template state with new target date
      rt.nextOccurrence = currentOccurrence;
      await rt.save();
    }
  } catch (error) {
    console.error('Error processing recurring transactions:', error);
  }
};
