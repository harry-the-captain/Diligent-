const { randomUUID } = require('crypto');


class ExpenseStore {
  constructor() {
    this.expenses = [];
  }

  /**
   * Add a new expense. Generates the id and returns the stored record.
   * @param {{title: string, amount: number, category: string, date: string}} data
   */
  add({ title, amount, category, date }) {
    const expense = {
      id: randomUUID(),
      title,
      amount,
      category,
      date,
    };
    this.expenses.push(expense);
    return expense;
  }

  /**
   * Return all expenses, optionally filtered by category (case-insensitive).
   * @param {string} [category]
   */
  getAll(category) {
    if (!category) return [...this.expenses];
    const target = category.toLowerCase();
    return this.expenses.filter((e) => e.category.toLowerCase() === target);
  }

  /**
   * Find a single expense by id.
   * @param {string} id
   */
  getById(id) {
    return this.expenses.find((e) => e.id === id);
  }

  /**
   * Delete an expense by id. Returns the deleted record, or null if not found.
   * @param {string} id
   */
  deleteById(id) {
    const index = this.expenses.findIndex((e) => e.id === id);
    if (index === -1) return null;
    const [removed] = this.expenses.splice(index, 1);
    return removed;
  }

  /**
   * Total amount, optionally scoped to a category.
   * @param {string} [category]
   */
  getTotal(category) {
    const scoped = this.getAll(category);
    return scoped.reduce((sum, e) => sum + e.amount, 0);
  }

  /**
   * Totals grouped by every category currently present.
   */
  getTotalsByCategory() {
    const totals = {};
    for (const e of this.expenses) {
      totals[e.category] = (totals[e.category] || 0) + e.amount;
    }
    return totals;
  }
}

module.exports = ExpenseStore;
