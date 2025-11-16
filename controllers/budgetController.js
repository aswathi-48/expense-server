// controllers/budgetController.js
import Budget from '../models/Budget.js';

export const createOrUpdateBudget = async (req, res) => {
  try {
    const { categoryId, amount, month, year } = req.body;
    if (!categoryId || amount == null || !month || !year) return res.status(400).json({ error: 'Missing fields' });

    const filter = { user: req.user.id, category: categoryId, month, year };
    const update = { amount };
    const options = { upsert: true, new: true, setDefaultsOnInsert: true };

    const budget = await Budget.findOneAndUpdate(filter, update, options);
    res.json(budget);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};


export const getBudgetsForMonth = async (req, res) => {
  try {
    const month = parseInt(req.query.month, 10);
    const year = parseInt(req.query.year, 10);
    if (!month || !year) return res.status(400).json({ error: 'month and year required' });

    const budgets = await Budget.find({ user: req.user.id, month, year }).populate('category');
    res.json(budgets);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

export const deleteBudget = async (req, res) => {
  try {
    const b = await Budget.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!b) return res.status(404).json({ error: 'Budget not found' });
    res.json({ message: 'Budget deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};
