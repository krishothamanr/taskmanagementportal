import { Router } from 'express';
import pool from '../db.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();

const FOREIGN_KEY_VIOLATION = '23503';

function validateTask({ title, description, assigned_to }) {
  if (typeof title !== 'string' || !title.trim() || title.trim().length > 200) {
    return 'Title is required and must be at most 200 characters';
  }
  if (typeof description !== 'string' || !description.trim()) {
    return 'Description is required';
  }
  if (!Number.isInteger(assigned_to)) {
    return 'Choose a user to assign the task to';
  }
  return null;
}

router.get('/', requireAuth, requireAdmin, async (req, res) => {
  const result = await pool.query(
    `SELECT tasks.id, tasks.title, tasks.description, tasks.status, tasks.assigned_to,
            users.name AS assigned_to_name, tasks.created_at
     FROM tasks
     JOIN users ON users.id = tasks.assigned_to
     ORDER BY tasks.id DESC`
  );
  res.json({ tasks: result.rows });
});

router.post('/', requireAuth, requireAdmin, async (req, res) => {
  const body = req.body ?? {};
  const validationError = validateTask(body);
  if (validationError) {
    return res.status(400).json({ error: validationError });
  }

  try {
    const result = await pool.query(
      `INSERT INTO tasks (title, description, assigned_to)
       VALUES ($1, $2, $3)
       RETURNING id, title, description, status, assigned_to, created_at`,
      [body.title.trim(), body.description.trim(), body.assigned_to]
    );
    res.status(201).json({ task: result.rows[0] });
  } catch (error) {
    if (error.code === FOREIGN_KEY_VIOLATION) {
      return res.status(400).json({ error: 'The assigned user does not exist' });
    }
    throw error;
  }
});

export default router;
