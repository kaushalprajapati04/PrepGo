const dotenv = require('dotenv');
dotenv.config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const { connectDB } = require('../src/config/db');
const authRoutes = require('./src/routes/authRoutes.routes');
const { sendError } = require('./src/utils/authErrors.utils');

const app = express();

app.use(helmet());

const clientUrl = (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/+$/, '');
const allowedOrigins = [
  clientUrl,
  'http://localhost:5173',
  'http://localhost:3000',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:3000'
];

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error(`CORS policy violation: Origin ${origin} is not allowed`));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
};
app.use(cors(corsOptions));

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

app.get('/', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'PrepGo Backend API is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

app.use('/api/auth', authRoutes);

app.use((req, res) => {
  return sendError(
    res,
    404,
    `Cannot ${req.method} ${req.originalUrl}. Route not found on PrepGo API.`,
    'ROUTE_NOT_FOUND'
  );
});

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return sendError(res, 400, 'Malformed JSON payload received.', 'INVALID_JSON');
  }

  if (err.message && err.message.includes('CORS policy violation')) {
    return sendError(res, 403, err.message, 'CORS_ERROR');
  }

  console.error('[Global Error]:', err);
  return sendError(
    res,
    err.status || 500,
    process.env.NODE_ENV === 'production'
      ? 'An unexpected error occurred on the server.'
      : err.message || 'Internal Server Error',
    'INTERNAL_SERVER_ERROR'
  );
});

const initializeDatabase = async () => {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri || !mongoUri.trim()) {
    console.warn(
      '[MongoDB Notice] MONGODB_URI is not set in backend/.env. Server running in Firebase-only fallback mode until MongoDB is configured.'
    );
    return;
  }

  try {
    await connectDB(mongoUri);
  } catch (err) {
    console.warn(
      `[MongoDB Warning] Database connection failed during startup (${err.message}). Auth endpoints will fall back gracefully.`
    );
  }
};

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`\n==============================================`);
  console.log(` PrepGo Backend Server running on port ${PORT}`);
  console.log(` Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(` Health Check: http://localhost:${PORT}/`);
  console.log(` Auth Endpoints: http://localhost:${PORT}/api/auth`);
  console.log(`==============================================\n`);
  initializeDatabase();
});

module.exports = { app, server };
