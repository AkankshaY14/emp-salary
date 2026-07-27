import express from 'express';
import cors from 'cors';
import { connectDB } from './db.mjs';
import { Employee } from './models/Employee.mjs';
import { seedMongoDatabase } from './scripts/seed-mongo.mjs';

import employeesRouter from './routes/employees.mjs';
import statsRouter from './routes/stats.mjs';
import qaRouter from './routes/qa.mjs';
import simulateRouter from './routes/simulate.mjs';

const app = express();
const PORT = process.env.PORT || 5050;

app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/employees', employeesRouter);
app.use('/api/stats', statsRouter);
app.use('/api/qa', qaRouter);
app.use('/api/simulate', simulateRouter);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'ACME Salary MongoDB Express API is running' });
});

async function startServer() {
  try {
    await connectDB();
    const count = await Employee.countDocuments();
    if (count === 0) {
      console.log('🌱 MongoDB collection empty. Running automatic seed for 10,000 employees...');
      await seedMongoDatabase();
    } else {
      console.log(`📊 Found ${count.toLocaleString()} employee documents in MongoDB.`);
    }

    app.listen(PORT, () => {
      console.log(`🚀 ACME Backend API server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

if (process.env.NODE_ENV !== 'test') {
  startServer();
}

export default app;
