import cors from 'cors';
import express from 'express';
import activityRoutes from './routes/activityRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import authRoutes from './routes/authRoutes.js';
import healthRoutes from './routes/healthRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import projectRoutes from './routes/projectRoutes.js';
import taskRoutes from './routes/taskRoutes.js';
import { cookieParserMiddleware } from './utils/cookies.js';

const app = express();

// Core middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParserMiddleware);

// API routes
app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/activity', activityRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/ai', aiRoutes);

// Fallback for unmatched routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    status: 'error',
    message: `Route ${req.originalUrl} not found`,
  });
});

// Centralized error handler
app.use((err, req, res, _next) => {
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      status: 'error',
      message: 'Invalid JSON payload.',
    });
  }

  if (err?.name === 'CastError') {
    return res.status(400).json({
      success: false,
      status: 'error',
      message: `Invalid ${err.path || 'resource'} identifier.`,
    });
  }

  if (err?.code === 11000) {
    const duplicateField = Object.keys(err.keyPattern || {})[0] || 'field';
    return res.status(409).json({
      success: false,
      status: 'error',
      message: `Duplicate value for ${duplicateField}.`,
    });
  }

  if (err?.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      status: 'error',
      message: messages[0] || 'Validation error.',
      errors: messages,
    });
  }

  if (err?.isOperational) {
    return res.status(err.statusCode).json({
      success: false,
      status: 'error',
      message: err.message,
      ...(err.errors ? { errors: err.errors } : {}),
    });
  }

  console.error('Unhandled server error:', err);
  return res.status(500).json({
    success: false,
    status: 'error',
    message: 'Internal server error.',
  });
});

export default app;
