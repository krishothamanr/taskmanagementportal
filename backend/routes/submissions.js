import { Router } from 'express';
import pool from '../db.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();

router.get('/', requireAuth, requireAdmin, async (req, res) => {
  const result = await pool.query(
    `SELECT submissions.id, submissions.task_id, tasks.title AS task_title,
            users.name AS submitted_by_name, submissions.description,
            submissions.github_link, submissions.review_status,
            submissions.feedback, submissions.submitted_at
     FROM submissions
     JOIN tasks ON tasks.id = submissions.task_id
     JOIN users ON users.id = tasks.assigned_to
     ORDER BY submissions.id DESC`
  );
  res.json({ submissions: result.rows });
});

export default router;
