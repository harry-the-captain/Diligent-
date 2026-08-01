const express = require('express');
const ExpenseStore = require('./models/expenseStore');
const createExpensesRouter = require('./routes/expenses');


function createApp(store = new ExpenseStore()) {
  const app = express();
  app.use(express.json());

  app.get('/health', (req, res) => res.status(200).json({ status: 'ok' }));

  app.use('/api/expenses', createExpensesRouter(store));

  // 404 handler
  app.use((req, res) => {
    res.status(404).json({ error: 'Not found.' });
  });

  
  app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') {
      return res.status(400).json({ errors: ['Request body must be valid JSON.'] });
    }
    console.error(err);
    return res.status(500).json({ error: 'Internal server error.' });
  });

  return app;
}

module.exports = createApp;
