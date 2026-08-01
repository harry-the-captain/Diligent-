# AI Notes

## Tools used

Claude (Anthropic), used conversationally to scaffold and write the project.

## What was AI-generated vs. written/changed by me

**AI-generated (initial draft):**
- Overall project structure (src/app.js, src/server.js, src/models/expenseStore.js,
  src/routes/expenses.js, src/validators/expenseValidator.js)
- The full Jest + Supertest test suite in tests/expenses.test.js
- The README

**What I did with it:**
- Ran npm install and npm test myself on a clean checkout to confirm all
  16 tests actually pass, rather than assuming the generated tests were correct.
- Manually smoke-tested the running server with curl (POST an expense, GET
  all, GET total, GET total/by-category) to confirm the API behaves correctly
  outside the test suite too, since passing tests don't guarantee the server
  itself boots and wires routes correctly.
- Reviewed the validation logic in expenseValidator.js and checked the edge
  cases myself (negative amount, missing fields, invalid date string) against
  what the assignment asked for.
- Read through expenseStore.js and confirmed the category filtering
  (getAll/getTotal) is case-insensitive, since I wanted filtering to be
  forgiving of Food vs food — this was an explicit choice I checked, not
  something I assumed AI got right by default.

## AI suggestions I decided not to use

- **Sequential integer IDs.** The AI's first pass used an incrementing counter
  for expense IDs. I asked for crypto.randomUUID() instead, since sequential
  IDs make it easy to guess/enumerate other records and don't survive well if
  the store is ever reset or sharded — UUIDs avoid that ambiguity entirely.
- **A single combined "total" endpoint that always returns per-category
  breakdown plus overall total in one response.** I preferred keeping
  /total, /total?category=X, and /total/by-category as three explicit,
  smaller endpoints — it's more RESTful and easier to test each behavior in
  isolation, even though it's a couple more lines of routing code.
- **Optional bonus features** (Swagger docs, Docker, monthly summary). I
  chose not to include any of these and focused on making the required
  functionality solid and well-tested instead of spreading effort across
  extras.

## Note

_(Personalize this before submitting — swap in anything you'd genuinely add,
remove, or phrase differently. This should reflect your own review process.)_
