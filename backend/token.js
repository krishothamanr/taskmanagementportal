import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error('JWT_SECRET is missing. Add it to backend/.env');
}

export function createToken(userId) {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: '1d' });
}

export function readToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET).userId;
  } catch {
    return null;
  }
}
