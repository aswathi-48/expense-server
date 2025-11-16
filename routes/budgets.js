// routes/budgets.js
import express from 'express';
import auth from '../middleware/auth.js';
import { createOrUpdateBudget, getBudgetsForMonth, deleteBudget } from '../controllers/budgetController.js';

const router = express.Router();
router.use(auth);

router.post('/', createOrUpdateBudget);
router.get('/', getBudgetsForMonth);
router.delete('/:id', deleteBudget);

export default router;
