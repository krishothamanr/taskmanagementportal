import pool from '../db.js';
import {Router} from 'express';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();
router.get('/', requireAuth, requireAdmin, async (req,res) => {
    const result = await pool.query('SELECT id , name,email,role,created_at FROM users ORDER BY created_at');
    res.json( { users : result.rows})
});

export default router;