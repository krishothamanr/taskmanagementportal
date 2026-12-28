import pool from '../db.js';

const email = process.argv[2]?.trim().toLowerCase();

if (!email) {
  console.error('Usage: npm run make-admin user@example.com');
  process.exit(1);
}

const result = await pool.query(
  "UPDATE users SET role = 'admin' WHERE email = $1 RETURNING name, email",
  [email]
);

if (result.rows.length === 0) {
  console.error(`No user found with email ${email}. Register first.`);
  process.exitCode = 1;
} else {
  console.log(`${result.rows[0].name} (${email}) is now an admin`);
}

await pool.end();
