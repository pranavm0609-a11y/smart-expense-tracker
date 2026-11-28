import express from 'express';
import { getGoals, createGoal, updateGoal, allocateFunds, deleteGoal } from '../controllers/goalController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .get(protect, getGoals)
  .post(protect, createGoal);

router.route('/:id')
  .put(protect, updateGoal)
  .delete(protect, deleteGoal);

router.route('/:id/allocate')
  .post(protect, allocateFunds);

export default router;
