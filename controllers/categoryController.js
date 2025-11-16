// controllers/categoryController.js
import Category from '../models/Category.js';

export const createCategory = async (req, res) => {
  try {
    const { name, color } = req.body;
    if (!name) return res.status(400).json({ error: 'Name required' });

    const category = new Category({ user: req.user.id, name, color });
    await category.save();
    res.status(201).json(category);
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ error: 'Category already exists' });
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

export const getCategories = async (req, res) => {
  try {
    const categories = await Category.find({ user: req.user.id }).sort('name');
    res.json(categories);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

export const updateCategory = async (req, res) => {
  try {
    const { name, color } = req.body;
    const cat = await Category.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { name, color },
      { new: true, runValidators: true }
    );
    if (!cat) return res.status(404).json({ error: 'Category not found' });
    res.json(cat);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

export const deleteCategory = async (req, res) => {
  try {
    const cat = await Category.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!cat) return res.status(404).json({ error: 'Category not found' });
    res.json({ message: 'Category deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};
