
function validateExpenseInput(body) {
  const errors = [];

  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    return ['Request body must be a JSON object.'];
  }

  const { title, amount, category, date } = body;

  if (typeof title !== 'string' || title.trim().length === 0) {
    errors.push('title is required and must be a non-empty string.');
  }

  if (typeof amount !== 'number' || Number.isNaN(amount) || amount <= 0) {
    errors.push('amount is required and must be a positive number.');
  }

  if (typeof category !== 'string' || category.trim().length === 0) {
    errors.push('category is required and must be a non-empty string.');
  }

  if (typeof date !== 'string' || Number.isNaN(Date.parse(date))) {
    errors.push('date is required and must be a valid date string (e.g. "2026-07-31").');
  }

  return errors;
}

module.exports = { validateExpenseInput };
