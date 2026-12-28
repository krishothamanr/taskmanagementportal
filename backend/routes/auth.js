import { Router } from 'express';
import bcrypt from 'bcrypt';
import pool from '../db.js';
import { createToken } from '../token.js';
import { requireAuth } from '../middleware/auth.js';
import { SALT_ROUNDS, UNIQUE_VIOLATION, validateRegistration } from '../userRules.js';

const router = Router();

const ONE_DAY_MS = 24 * 60 * 60 * 1000;
const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
};



router.post('/register', async (req, res) => {
  const body = req.body ?? {};
  const validationError = validateRegistration(body);
  if (validationError) {
    return res.status(400).json({ error: validationError });
  }

  const name = body.name.trim();
  const email = body.email.trim().toLowerCase();
  const passwordHash = await bcrypt.hash(body.password, SALT_ROUNDS);

  try {
    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, name, email, role`,
      [name, email, passwordHash]
    );
    res.status(201).json({ user: result.rows[0] });
  } catch (error) {
    if (error.code === UNIQUE_VIOLATION) {
      return res.status(409).json({ error: 'Email is already registered' });
    }
    throw error;
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const result = await pool.query(
    'SELECT id, name, email, role, password_hash FROM users WHERE email = $1',
    [email.trim().toLowerCase()]
  );
  const user = result.rows[0];

  const passwordMatches = user && (await bcrypt.compare(password, user.password_hash));
  if (!passwordMatches) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  res.cookie('token', createToken(user.id), { ...COOKIE_OPTIONS, maxAge: ONE_DAY_MS });
  res.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

router.post('/logout', (req, res) => {
  res.clearCookie('token', COOKIE_OPTIONS);
  res.json({ message: 'Logged out' });
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

export default router;
