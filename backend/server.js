import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import transactionRoutes from './routes/transactionRoutes.js';
import budgetRoutes from './routes/budgetRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import goalRoutes from './routes/goalRoutes.js';
import recurringRoutes from './routes/recurringRoutes.js';
import { errorHandler } from './middleware/errorHandler.js';
import { authLimiter, aiLimiter } from './middleware/rateLimiter.js';
import { recurringCheck } from './middleware/recurringCheck.js';

// Load env variables
dotenv.config();

// Connect Database
connectDB();

const app = express();

// Middlewares
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());

// Routes
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/transactions', recurringCheck, transactionRoutes);
app.use('/api/budgets', recurringCheck, budgetRoutes);
app.use('/api/ai', aiLimiter, aiRoutes);
app.use('/api/goals', goalRoutes);
app.use('/api/recurring', recurringCheck, recurringRoutes);

// Root Endpoint
app.get('/', (req, res) => {
  res.send('Smart Expense Tracker API is running...');
});

// Error handling middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
