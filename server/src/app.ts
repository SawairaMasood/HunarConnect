import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import fs from 'fs';
import helmet from 'helmet';
import { env } from './config/env.js';
import { resolveSafeUploadPath } from './middleware/upload.js';
import { adminRouter } from './routes/adminRoutes.js';
import { authRouter } from './routes/authRoutes.js';
import { customerRouter } from './routes/customerRoutes.js';
import { marketplaceRouter } from './routes/marketplaceRoutes.js';
import { messagingRouter } from './routes/messagingRoutes.js';
import { opportunityRouter } from './routes/opportunityRoutes.js';
import { trainingRouter } from './routes/trainingRoutes.js';
import { uploadAndPublicRouter } from './routes/uploadAndPublicRoutes.js';
import { workerRouter } from './routes/workerRoutes.js';
import { errorHandler } from './utils/errors.js';

export function createApiApp() {
  const app = express();

  app.set('trust proxy', 1);

  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false,
      frameguard: false, // Required for AI Studio iframe preview
    }),
  );

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        callback(null, origin);
      },
      credentials: true,
    }),
  );

  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 60,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: { code: 'RATE_LIMITED', message: 'Too many authentication attempts. Please wait a moment.' } },
  });

  const apiLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 180,
    standardHeaders: true,
    legacyHeaders: false,
  });

  app.use('/api', apiLimiter);
  app.use('/api/auth/login', authLimiter);
  app.use('/api/auth/register', authLimiter);

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'hunarconnect-api' });
  });

  app.use('/api/auth', authRouter);
  app.use('/api/marketplace', marketplaceRouter);
  app.use('/api/worker', workerRouter);
  app.use('/api/customer', customerRouter);
  app.use('/api/opportunities', opportunityRouter);
  app.use('/api/training', trainingRouter);
  app.use('/api/messages', messagingRouter);
  app.use('/api/admin', adminRouter);
  app.use('/api', uploadAndPublicRouter);

  // Securely serve uploaded files with path confinement
  app.get('/uploads/:filename', (req, res, next) => {
    const safePath = resolveSafeUploadPath(req.params.filename);
    if (!safePath || !fs.existsSync(safePath)) {
      return res.status(404).json({ error: { message: 'File not found' } });
    }
    res.sendFile(safePath);
  });

  app.use('/api/*', (_req, res) => {
    res.status(404).json({ error: { code: 'NOT_FOUND', message: 'API endpoint not found' } });
  });

  app.use(errorHandler);
  return app;
}
