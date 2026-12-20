
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const authRouter = require('./routes/authRouter');
const taskRoutes = require('./routes/taskRoutes');
const auth = require('./middleware/auth');

const app = express();

// Middleware
app.use(cors({
  origin: process.env.UI_URL || 'http://localhost:5173',
  credentials: true
}));

app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Routes
app.use('/api/auth', authRouter);
app.use('/api/tasks', auth, taskRoutes);

// 404 for unknown routes
app.use((req, res) => {
  res.status(404).json({
    error: `Route ${req.method} ${req.originalUrl} not found`
  });
});

// Global error handler
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      error: 'Malformed JSON in request body'
    });
  }

  if (err.name === 'ValidationError' || err.name === 'CastError') {
    return res.status(400).json({
      error: 'Validation failed',
      details: err.errors
        ? Object.values(err.errors).map((e) => ({
            field: e.path,
            message: e.message
          }))
        : [{ field: err.path, message: err.message }]
    });
  }

  console.error(
    `[${new Date().toISOString()}] ${req.method} ${req.originalUrl}:`,
    err
  );

  res.status(500).json({
    error: 'Internal Server Error'
  });
});

// Start server
const PORT = process.env.PORT || 3000;

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Unable to start server:', err.message);
    process.exit(1);
  });
