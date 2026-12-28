


const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const SALT_ROUNDS = 12;
export const UNIQUE_VIOLATION = '23505';

export function validateRegistration({ name, email, password }) {
  if (typeof name !== 'string' || !name.trim() || name.trim().length > 100) {
    return 'Name is required and must be at most 100 characters';
  }
  if (typeof email !== 'string' || !EMAIL_PATTERN.test(email.trim()) || email.trim().length > 255) {
    return 'A valid email is required';
  }
  if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password) > 72) {
    return 'Password must be 8 to 72 characters';
  }
  return null;
}