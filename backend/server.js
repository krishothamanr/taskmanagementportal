import express from 'express';
import cookieParser from 'cookie-parser';
import pool from './db.js';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import taskRoutes from './routes/tasks.js';
import submissionRoutes from './routes/submissions.js';
import { notFound, handleError } from './middleware/errors.js';


const app = express();
const PORT = process.env.PORT || 5000;


app.use(express.json());
app.use(cookieParser());

app.get('/api/health', async (req, res) => {
  const result = await pool.query('SELECT NOW() AS time');
  res.json({ status: 'ok', databaseTime: result.rows[0].time });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/submissions', submissionRoutes);

app.use(notFound);
app.use(handleError);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
