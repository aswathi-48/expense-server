// routes/expenses.js
import express from 'express';
import auth from '../middleware/auth.js';
import { addExpense, getExpenses, deleteExpense, monthlySummary } from '../controllers/expenseController.js';

const router = express.Router();
router.use(auth);

router.post('/', addExpense);
router.get('/', getExpenses);
router.delete('/:id', deleteExpense);

router.get('/summary', monthlySummary);

export default router;
