// controllers/expenseController.js
import Expense from '../models/Expense.js';
import Budget from '../models/Budget.js';
import Category from '../models/Category.js';
import mongoose from 'mongoose';

// export const addExpense = async (req, res) => {
//   try {
//     const { categoryId, amount, note, date } = req.body;
//     if (!categoryId || amount == null) return res.status(400).json({ error: 'Missing fields' });

//     const expenseDate = date ? new Date(date) : new Date();
//     const exp = new Expense({
//       user: req.user.id,
//       category: categoryId,
//       amount,
//       note,
//       date: expenseDate,
//     });
//     await exp.save();

//     // compute month/year for budget check
//     const month = expenseDate.getMonth() + 1;
//     const year = expenseDate.getFullYear();

//     const start = new Date(year, month - 1, 1);
//     const end = new Date(year, month, 1);

//     const spentAgg = await Expense.aggregate([
//       { $match: { user: mongoose.Types.ObjectId(req.user.id), category: mongoose.Types.ObjectId(categoryId), date: { $gte: start, $lt: end } } },
//       { $group: { _id: null, total: { $sum: '$amount' } } }
//     ]);

//     const spent = (spentAgg[0] && spentAgg[0].total) || 0;

//     const budgetDoc = await Budget.findOne({ user: req.user.id, category: categoryId, month, year });

//     const budgetAmount = budgetDoc ? budgetDoc.amount : 0;
//     const status = budgetAmount === 0 ? 'no-budget' : (spent > budgetAmount ? 'over' : 'within');

//     res.status(201).json({ expense: exp, month, year, spent, budgetAmount, status });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: 'Server error' });
//   }
// };


export const addExpense = async (req, res) => {
  try {
    const { categoryId, amount, note, date } = req.body;

    if (!categoryId || amount == null)
      return res.status(400).json({ error: "Missing fields" });

    // Validate ObjectIds
    if (!mongoose.Types.ObjectId.isValid(categoryId))
      return res.status(400).json({ error: "Invalid categoryId" });

    if (!mongoose.Types.ObjectId.isValid(req.user.id))
      return res.status(400).json({ error: "Invalid user id" });

    const expenseDate = date ? new Date(date) : new Date();

    const exp = new Expense({
      user: req.user.id,
      category: categoryId,
      amount,
      note,
      date: expenseDate,
    });

    await exp.save();

    const month = expenseDate.getMonth() + 1;
    const year = expenseDate.getFullYear();

    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 1);

    // FIXED: use `new ObjectId()` instead of direct call
    const spentAgg = await Expense.aggregate([
      {
        $match: {
          user: new mongoose.Types.ObjectId(req.user.id),
          category: new mongoose.Types.ObjectId(categoryId),
          date: { $gte: start, $lt: end },
        },
      },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);

    const spent = spentAgg[0]?.total || 0;

    const budgetDoc = await Budget.findOne({
      user: req.user.id,
      category: categoryId,
      month,
      year,
    });

    const budgetAmount = budgetDoc?.amount || 0;

    const status =
      budgetAmount === 0
        ? "no-budget"
        : spent > budgetAmount
        ? "over"
        : "within";

    res
      .status(201)
      .json({ expense: exp, month, year, spent, budgetAmount, status });
  } catch (err) {
    console.error("addExpense error:", err);
    res.status(500).json({ error: "Server error: " + err.message });
  }
};



export const getExpenses = async (req, res) => {
  try {
    const { from, to, category } = req.query;
    const filter = { user: req.user.id };

    if (category) filter.category = category;
    if (from || to) filter.date = {};
    if (from) filter.date.$gte = new Date(from);
    if (to) filter.date.$lte = new Date(to);

    const expenses = await Expense.find(filter).populate('category').sort({ date: -1 });
    res.json(expenses);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

export const deleteExpense = async (req, res) => {
  try {
    const e = await Expense.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!e) return res.status(404).json({ error: 'Expense not found' });
    res.json({ message: 'Deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

// export const monthlySummary = async (req, res) => {
//   try {
//     const month = parseInt(req.query.month, 10);
//     const year = parseInt(req.query.year, 10);
//     if (!month || !year) return res.status(400).json({ error: 'month and year required' });

//     const start = new Date(year, month - 1, 1);
//     const end = new Date(year, month, 1);

//     const spentPerCategory = await Expense.aggregate([
//       { $match: { user: mongoose.Types.ObjectId(req.user.id), date: { $gte: start, $lt: end } } },
//       { $group: { _id: '$category', totalSpent: { $sum: '$amount' } } }
//     ]);

//     const budgets = await Budget.find({ user: req.user.id, month, year }).populate('category');

//     const spentMap = {};
//     spentPerCategory.forEach(s => { spentMap[s._id.toString()] = s.totalSpent; });

//     const results = [];

//     budgets.forEach(b => {
//       const catId = b.category._id.toString();
//       const spent = spentMap[catId] || 0;
//       const status = b.amount === 0 ? 'no-budget' : (spent > b.amount ? 'over' : 'within');
//       results.push({
//         category: { id: catId, name: b.category.name, color: b.category.color },
//         budget: b.amount,
//         spent,
//         status
//       });
//       delete spentMap[catId];
//     });

//     const remainingCategoryIds = Object.keys(spentMap);
//     if (remainingCategoryIds.length) {
//       const cats = await Category.find({ _id: { $in: remainingCategoryIds } });
//       const catById = {};
//       cats.forEach(c => catById[c._id.toString()] = c);
//       remainingCategoryIds.forEach(cid => {
//         const cat = catById[cid] || { name: 'Unknown', color: null };
//         results.push({
//           category: { id: cid, name: cat.name, color: cat.color },
//           budget: 0,
//           spent: spentMap[cid],
//           status: 'no-budget'
//         });
//       });
//     }

//     res.json({ month, year, results });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: 'Server error' });
//   }
// };


export const monthlySummary = async (req, res) => {
  try {
    const month = parseInt(req.query.month, 10);
    const year = parseInt(req.query.year, 10);
    if (!Number.isInteger(month) || !Number.isInteger(year)) {
      return res.status(400).json({ error: 'month and year required and must be integers' });
    }
    if (month < 1 || month > 12) {
      return res.status(400).json({ error: 'month must be between 1 and 12' });
    }

    // start inclusive, end exclusive
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 1);

    // Use `new mongoose.Types.ObjectId(...)` (don't invoke as a function)
    const userId = new mongoose.Types.ObjectId(req.user.id);

    const spentPerCategory = await Expense.aggregate([
      { $match: { user: userId, date: { $gte: start, $lt: end } } },
      {
        $group: {
          _id: '$category', // category ObjectId
          totalSpent: { $sum: '$amount' }
        }
      }
    ]);

    // find budgets for month/year and populate category
    const budgets = await Budget.find({ user: req.user.id, month, year }).populate('category');

    // map spent by category id (string)
    const spentMap = {};
    spentPerCategory.forEach(s => {
      // _id could be ObjectId or null
      if (s._id) spentMap[s._id.toString()] = s.totalSpent;
    });

    const results = [];

    // iterate budgets first
    budgets.forEach(b => {
      const cat = b.category || { _id: null, name: 'Unknown', color: null };
      const catId = cat._id ? cat._id.toString() : 'unknown-' + (cat.name || 'unknown');
      const spent = spentMap[catId] || 0;
      const budgetAmount = Number(b.amount || 0);
      const status = budgetAmount === 0 ? 'no-budget' : (spent > budgetAmount ? 'over' : 'within');

      results.push({
        category: { id: catId, name: cat.name, color: cat.color },
        budget: budgetAmount,
        spent,
        status
      });

      // remove from spentMap so remaining ones are only categories without budgets
      if (spentMap[catId]) delete spentMap[catId];
    });

    // remaining spent categories (have expenses but no budget)
    const remainingCategoryIds = Object.keys(spentMap);
    if (remainingCategoryIds.length > 0) {
      const cats = await Category.find({ _id: { $in: remainingCategoryIds } });
      const catById = {};
      cats.forEach(c => catById[c._id.toString()] = c);

      remainingCategoryIds.forEach(cid => {
        const cat = catById[cid] || { name: 'Unknown', color: null };
        results.push({
          category: { id: cid, name: cat.name, color: cat.color },
          budget: 0,
          spent: spentMap[cid],
          status: 'no-budget'
        });
      });
    }

    // optionally sort results by category name
    results.sort((a, b) => (a.category.name || '').localeCompare(b.category.name || ''));

    return res.json({ month, year, results });
  } catch (err) {
    console.error('monthlySummary error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
};