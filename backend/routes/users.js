import pool from '../db.js';
import {Router} from 'express';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import bcrypt from 'bcrypt';
import { SALT_ROUNDS, UNIQUE_VIOLATION, validateRegistration } from '../userRules.js';


const router = Router();
router.get('/', requireAuth, requireAdmin, async (req,res) => {
    const result = await pool.query('SELECT id , name,email,role,created_at FROM users ORDER BY created_at');
    res.json( { users : result.rows})
});

router.post('/', requireAuth, requireAdmin, async (req, res) => {
  const body = req.body ?? {};
  const validationError = validateRegistration(body);
  if (validationError) {
    return res.status(400).json({ error: validationError });
  }
  if (!['admin', 'user'].includes(body.role)) {
    return res.status(400).json({ error: 'Role must be admin or user' });
  }

  const name = body.name.trim();
  const email = body.email.trim().toLowerCase();
  const passwordHash = await bcrypt.hash(body.password, SALT_ROUNDS);

  try {
    const result = await pool.query(
        'INSERT INTO USERS (name, email, password_hash, role) VALUES ($1, $2, $3, $4) RETURNING id, name, email, role, created_at',[name,email,passwordHash,body.role]
    );
    res.status(201).json({ user: result.rows[0] });
  } catch (error) {
    if (error.code === UNIQUE_VIOLATION) {
      return res.status(409).json({ error: 'Email is already registered' });
    }
    throw error;
  }
});
export default router;