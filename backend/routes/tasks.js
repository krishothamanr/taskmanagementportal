import { Router } from 'express';
import pool from '../db.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import {UNIQUE_VIOLATION} from '../userRules.js';


const router = Router();

const FOREIGN_KEY_VIOLATION = '23503';
const USER_STATUSES = ['pending', 'in_progress', 'completed'];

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

router.get('/mine', requireAuth, async (req, res) => {
  const result = await pool.query(
    `SELECT tasks.id, tasks.title, tasks.description, tasks.status, tasks.created_at,
            submissions.review_status, submissions.feedback
     FROM tasks
     LEFT JOIN submissions ON submissions.id = (
       SELECT MAX(latest.id) FROM submissions AS latest WHERE latest.task_id = tasks.id
     )
     WHERE tasks.assigned_to = $1
     ORDER BY tasks.id`,
    [req.user.id]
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

router.patch('/:id/status', requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: 'Invalid task id' });
  }

  const { status } = req.body ?? {};
  if (!USER_STATUSES.includes(status)) {
    return res.status(400).json({ error: 'Status must be pending, in_progress or completed' });
  }

  const result = await pool.query(
    `UPDATE tasks SET status = $1
     WHERE id = $2 AND assigned_to = $3 AND status <> 'closed'
       AND NOT EXISTS (
         SELECT 1 FROM submissions WHERE task_id = tasks.id AND review_status = 'pending'
       )
     RETURNING id, title, description, status, created_at`,
    [status, id, req.user.id]
  );
  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'This task was not found, is closed, or is waiting for review' });
  }
  res.json({ task: result.rows[0] });
});


router.post('/:id/submissions', requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: 'Invalid task id' });
  }

  const {description , github_link = ''} = req.body ?? {};
  if (typeof description !== 'string' || !description.trim()) {
    return res.status(400).json({ error: 'Description is required' });
  }
  if (typeof github_link !== 'string' || github_link.trim().length > 255) {
    return res.status(400).json({ error: 'A valid GitHub link is required' });
  }
  const taskResult = await pool.query(
    'SELECT status FROM tasks WHERE id = $1 AND assigned_to = $2',
    [id, req.user.id]
  );
  const task = taskResult.rows[0];
  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }
  if (task.status !== 'completed') {
    return res.status(409).json({ error: 'Mark the task as completed first' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO submissions (task_id, description, github_link)
       VALUES ($1, $2, $3)
       RETURNING id, task_id, description, github_link, review_status, submitted_at`,
      [id, description.trim(), github_link?.trim() || null]
    );
    res.status(201).json({ submission: result.rows[0] });
  } catch (error) {
    if (error.code === UNIQUE_VIOLATION) {
      return res.status(409).json({ error: 'This task is already waiting for review' });
    }
    throw error;
  }
});

export default router;
