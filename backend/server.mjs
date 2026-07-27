import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { connectDB } from './db.mjs';
import { Employee } from './models/Employee.mjs';
import { seedMongoDatabase } from './scripts/seed-mongo.mjs';

import employeesRouter from './routes/employees.mjs';
import statsRouter from './routes/stats.mjs';
import qaRouter from './routes/qa.mjs';
import simulateRouter from './routes/simulate.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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

// Serve frontend static build in production/deployment if present
const frontendDistPath = path.join(__dirname, '../frontend/dist');
if (fs.existsSync(frontendDistPath)) {
  app.use(express.static(frontendDistPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(frontendDistPath, 'index.html'));
  });
}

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
