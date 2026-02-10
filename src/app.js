const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');

const app = express();

// 1. Trust proxy for Railway/Render
app.set('trust proxy', 1);

// 2. Request logger
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`${timestamp} ${req.method} ${req.path}`);
  next();
});

// 3. Helmet - security headers
app.use(helmet());

// 4. CORS
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type']
}));

// 5. Body parsers
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: false }));

// 6. Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: {
    is_success: false,
    error: 'Too many requests'
  }
});
app.use(limiter);

// Routes
app.use('/bfhl', require('./routes/bfhl'));

// GET /health
app.get('/health', (req, res) => {
  res.status(200).json({
    is_success: true,
    official_email: process.env.OFFICIAL_EMAIL
  });
});

// GET / - root endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    is_success: true,
    message: 'API running',
    endpoints: ['POST /bfhl', 'GET /health']
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    is_success: false,
    error: 'Route not found'
  });
});

// Global error handler
app.use((err, req, res, next) => {
  res.status(err.status || 500).json({
    is_success: false,
    error: err.message || 'Internal server error'
  });
});

module.exports = app;
