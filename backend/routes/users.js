import pool from '../db.js';
import {Router} from 'express';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import bcrypt from 'bcrypt';
import { RESTRICT_VIOLATION, SALT_ROUNDS, UNIQUE_VIOLATION, validateProfile, validateRegistration } from '../userRules.js';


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

router.put('/:id', requireAuth, requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: 'Invalid user id' });
  }

  const body = req.body ?? {};
  const validationError = validateProfile(body);
  if (validationError) {
    return res.status(400).json({ error: validationError });
  }
  if (!['admin', 'user'].includes(body.role)) {
    return res.status(400).json({ error: 'Role must be admin or user' });
  }
  if (id === req.user.id && body.role !== 'admin') {
    return res.status(400).json({ error: 'You cannot remove your own admin role' });
  }

  const name = body.name.trim();
  const email = body.email.trim().toLowerCase();

  try {
    const result = await pool.query(
        'UPDATE users SET name = $1, email = $2, role = $3 WHERE id = $4 RETURNING id,name,email,role,created_at',[name,email,body.role,id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ user: result.rows[0] });
  } catch (error) {
    if (error.code === UNIQUE_VIOLATION) {
      return res.status(409).json({ error: 'Email is already registered' });
    }
    throw error;
  }
});

router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if(!Number.isInteger(id)) {
    return res.status(400).json({ error: 'Invalid user id' });
  }

  

  if(id === req.user.id) {
    return res.status(400).json({error: 'Cant delete account you are logged in with'});
  }
  try {
    const result = await pool.query(
      'DELETE FROM users WHERE id = $1 RETURNING id', [id]
  );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    if (error.code === RESTRICT_VIOLATION) {
      return res.status(409).json({ error: 'This user still has tasks and cannot be deleted' });
    }
      throw error;
  }
});



export default router;