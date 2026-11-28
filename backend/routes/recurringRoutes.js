import express from 'express';
import {
  getRecurringTransactions,
  createRecurringTransaction,
  updateRecurringTransaction,
  deleteRecurringTransaction,
} from '../controllers/recurringController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .get(protect, getRecurringTransactions)
  .post(protect, createRecurringTransaction);

router.route('/:id')
  .put(protect, updateRecurringTransaction)
  .delete(protect, deleteRecurringTransaction);

export default router;
