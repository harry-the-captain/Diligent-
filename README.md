# Smart Expense Tracker API

A small REST API for tracking personal expenses. Built with Node.js and Express,
storing data in memory (no database required).

## What it does

- Add an expense (title, amount, category, date)
- View all expenses
- Filter expenses by category
- Calculate total expenses (overall, or scoped to one category, or broken down per category)
- Delete an expense

## Requirements

- Node.js 18+ (uses crypto.randomUUID, built into Node)
- npm

## Install

```bash
npm install
```

## Run the server

```bash
npm start
```

The server listens on http://localhost:3000 by default. Set a PORT environment
variable to use a different port.

## Run the tests

```bash
npm test
```

This runs the Jest + Supertest suite (16 tests) against the Express app directly
(no server process needs to be running — tests import the app and drive it
in-memory via Supertest).

## API Reference

All endpoints are under `/api/expenses`. All responses are JSON.

| Method | Path                          | Description                                   |
|--------|-------------------------------|------------------------------------------------|
| POST   | `/api/expenses`                | Create a new expense                          |
| GET    | `/api/expenses`                | List all expenses                             |
| GET    | `/api/expenses?category=Food`  | List expenses filtered by category            |
| GET    | `/api/expenses/:id`            | Get a single expense by id                    |
| GET    | `/api/expenses/total`          | Overall total across all expenses             |
| GET    | `/api/expenses/total?category=Food` | Total scoped to one category             |
| GET    | `/api/expenses/total/by-category` | Totals broken down for every category      |
| DELETE | `/api/expenses/:id`            | Delete an expense by id                       |
| GET    | `/health`                      | Health check                                  |

### Create an expense

```bash
curl -X POST http://localhost:3000/api/expenses \
  -H "Content-Type: application/json" \
  -d '{"title":"Groceries","amount":45.5,"category":"Food","date":"2026-07-01"}'
```

Response (`201 Created`):

```json
{
  "id": "b8623ab1-2605-4b6b-9db0-160b19fc461a",
  "title": "Groceries",
  "amount": 45.5,
  "category": "Food",
  "date": "2026-07-01"
}
```

Required fields: `title` (non-empty string), `amount` (positive number),
`category` (non-empty string), `date` (a valid date string, e.g. `"2026-07-01"`).
Invalid or missing fields return `400` with an `errors` array describing what's wrong.

### List / filter expenses

```bash
curl http://localhost:3000/api/expenses
curl http://localhost:3000/api/expenses?category=Food
```

Category filtering is case-insensitive.

### Totals

```bash
curl http://localhost:3000/api/expenses/total                 # overall
curl http://localhost:3000/api/expenses/total?category=Food    # one category
curl http://localhost:3000/api/expenses/total/by-category      # every category
```

### Delete an expense

```bash
curl -X DELETE http://localhost:3000/api/expenses/<id>
```

Returns the deleted expense with `200`, or `404` if the id doesn't exist.

## Project structure

```
src/
  app.js                       # Express app setup (exported, no listen() call — used by tests)
  server.js                    # Entry point; creates the app and starts listening
  models/expenseStore.js       # In-memory data store (add/list/filter/delete/totals)
  routes/expenses.js           # Route handlers for /api/expenses
  validators/expenseValidator.js # Input validation for creating an expense
tests/
  expenses.test.js             # Jest + Supertest suite covering all endpoints
```

## Design notes

- **In-memory storage, no persistence.** Data resets on server restart. This
  matches the assignment scope ("in memory or a local JSON file; no database
  required"); a JSON-file-backed store could be swapped in behind the same
  `ExpenseStore` interface without touching the routes.
- **Dependency injection for the store.** `createApp(store)` accepts a store
  instance instead of importing a singleton, so tests can spin up a fresh,
  isolated store per test file with zero shared state.
- **IDs** are generated with `crypto.randomUUID()` rather than sequential
  integers, to avoid any ambiguity about ID reuse after deletes.
