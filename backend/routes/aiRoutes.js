import express from 'express';
import {
  categorizeExpense,
  getSpendingSummary,
  getSavingTips,
  chatWithFinances,
} from '../controllers/aiController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/categorize', protect, categorizeExpense);
router.get('/summary/:month', protect, getSpendingSummary);
router.get('/saving-tips', protect, getSavingTips);
router.post('/chat', protect, chatWithFinances);

export default router;
