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

router.patch('/:id', requireAuth, requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: 'Invalid submission id' });
  }

  const {decision, feedback} = req.body ?? {};
  if (!['approved', 'rejected'].includes(decision)) {
    return res.status(400).json({ error: 'Decision must be approved or rejected' });
  }
  if (decision === 'rejected' && (typeof feedback != 'string' || feedback.trim() === '')) {
    return res.status(400).json({error : "Feedback is required when rejecting"});
  }
  const client = await pool.connect();
  try{
    await client.query('BEGIN');
    const result = await client.query ("UPDATE submissions SET review_status = $1,feedback = $2 WHERE id = $3 AND review_status = 'pending' RETURNING id, task_id, review_status,feedback", [decision,feedback?.trim() || null,id]);
    const submission = result.rows[0];
    if(!submission) {
      await client.query("ROLLBACK");

      return res.status(409).json({ error: 'Submission not found or already reviewed' });
    }
    const taskStatus = decision === 'approved' ? 'closed' : 'in_progress';
    await client.query ("UPDATE tasks SET status = $1 WHERE id = $2",[taskStatus,submission.task_id]);
    await client.query("COMMIT");
    return res.json({submission});
    
  }
  catch (error){
    await client.query("ROLLBACK");
    throw error;
  }
  finally {
    client.release();
  }
});

export default router;
