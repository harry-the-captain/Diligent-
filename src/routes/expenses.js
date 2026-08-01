const express = require('express');
const { validateExpenseInput } = require('../validators/expenseValidator');


function createExpensesRouter(store) {
  const router = express.Router();

  router.post('/', (req, res) => {
    const errors = validateExpenseInput(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ errors });
    }

    const { title, amount, category, date } = req.body;
    const expense = store.add({ title: title.trim(), amount, category: category.trim(), date });
    return res.status(201).json(expense);
  });

  router.get('/', (req, res) => {
    const { category } = req.query;
    const expenses = store.getAll(category);
    return res.status(200).json(expenses);
  });

  
  router.get('/total/by-category', (req, res) => {
    return res.status(200).json(store.getTotalsByCategory());
  });

  router.get('/total', (req, res) => {
    const { category } = req.query;
    const total = store.getTotal(category);
    return res.status(200).json({ category: category || null, total });
  });

  router.get('/:id', (req, res) => {
    const expense = store.getById(req.params.id);
    if (!expense) {
      return res.status(404).json({ error: 'Expense not found.' });
    }
    return res.status(200).json(expense);
  });

  router.delete('/:id', (req, res) => {
    const removed = store.deleteById(req.params.id);
    if (!removed) {
      return res.status(404).json({ error: 'Expense not found.' });
    }
    return res.status(200).json(removed);
  });

  return router;
}

module.exports = createExpensesRouter;
