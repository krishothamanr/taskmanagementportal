# Challenges faced and how they were solved

## 1. An update that could be left half finished
**Problem:** When an admin reviews work, two tables change: the submission and the task. If the second change failed, the data would not match.
**Cause:** One of the queries used `pool.query`, which can run on a different database connection, so it was outside the transaction.
**Solution:** Both queries now use the same `client`, between `BEGIN` and `COMMIT`. If anything fails, `ROLLBACK` undoes both.
**Learned:** A transaction only works on one connection.

## 2. "Completed" is not the same as "finished"
**Problem:** A user could mark a task completed, but nobody had checked the work.
**Solution:** Added a separate `closed` status that is set only when an admin approves. Rejected work goes back to `in_progress` with feedback.
**Learned:** Decide the rules before writing the code.

## 3. Two open reviews for the same task
**Problem:** A user could submit the same task twice, which would confuse the admin.
**Solution:** A partial unique index in PostgreSQL allows only one pending review per task. The API returns a clear 409 error.
**Learned:** The database can protect a rule even if two requests arrive together.

## 4. Admin routes returned 403
**Problem:** Admin routes refused me even though I was logged in.
**Cause:** The account was still a normal user. Being logged in and being allowed are different things.
**Solution:** Wrote a `make-admin` script. Registration can never create an admin.
**Learned:** Authentication is who you are. Authorization is what you can do.

## 5. A route returned 404
**Problem:** The route code was written, but the API could not find it.
**Cause:** The router was not connected in `server.js`.
**Solution:** Added the missing `app.use(...)`.

## 6. Conditions that were always wrong
**Problem:** Checks like `!a == b` did not work.
**Cause:** `!` runs first, so it compares true/false with `b`.
**Solution:** Used `a !== b`.

## 7. Small mistakes in queries and code
- 4 placeholders but only 3 values in an `INSERT`.
- `&&` in SQL instead of `AND`.
- `Number.isInterger` instead of `Number.isInteger`, which caused a 500 error.

**Learned:** Read the error message and the line number first.

## 8. Setup problems
- `npm` could not find `package.json` because I was in the wrong folder.
- `psql` was not recognised because PostgreSQL was not on the Windows Path.
