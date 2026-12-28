import pool from '../db.js';
import { readToken } from '../token.js';

export async function requireAuth(req, res, next) {
  const userId = readToken(req.cookies.token);
  if (!userId) {
    return res.status(401).json({ error: 'Please log in' });
  }

  const result = await pool.query(
    'SELECT id, name, email, role FROM users WHERE id = $1',
    [userId]
  );
  if (result.rows.length === 0) {
    return res.status(401).json({ error: 'Please log in' });
  }

  req.user = result.rows[0];
  next();
}

export function requireAdmin(req, res, next) {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
}
