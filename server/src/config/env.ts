import crypto from 'crypto';
import path from 'path';

const ephemeralJwtSecret = crypto.randomBytes(32).toString('hex');

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 3000,
  databaseUrl: process.env.DATABASE_URL || 'file:./dev.db',
  jwtSecret: process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length > 0
    ? process.env.JWT_SECRET
    : ephemeralJwtSecret,
  adminPasscode: process.env.ADMIN_PASSCODE?.trim() || '',
  appUrl: process.env.APP_URL || 'http://localhost:3000',
  uploadDir: path.resolve(process.cwd(), 'uploads'),
};
