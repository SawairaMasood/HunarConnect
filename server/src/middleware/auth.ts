import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { prisma } from '../config/prisma.js';
import type { AuthTokenPayload, IAuthAdapter } from '../repositories/interfaces.js';
import { ForbiddenError, UnauthorizedError } from '../utils/errors.js';

export const COOKIE_NAME = 'hc_session';

export const localAuthAdapter: IAuthAdapter = {
  providerName: 'local',
  signToken(payload: AuthTokenPayload): string {
    return jwt.sign(payload, env.jwtSecret, { expiresIn: '7d' });
  },
  verifyToken(token: string): AuthTokenPayload {
    return jwt.verify(token, env.jwtSecret) as AuthTokenPayload;
  },
};

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
    fullName: string;
  };
}

function extractToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  const cookieHeader = req.headers.cookie;
  if (cookieHeader) {
    const cookies = cookieHeader.split(';').map((c) => c.trim());
    const sessionCookie = cookies.find((c) => c.startsWith(`${COOKIE_NAME}=`));
    if (sessionCookie) {
      return decodeURIComponent(sessionCookie.slice(COOKIE_NAME.length + 1));
    }
  }
  return null;
}

export async function requireAuth(req: AuthenticatedRequest, _res: Response, next: NextFunction) {
  try {
    const token = extractToken(req);
    if (!token) {
      return next(new UnauthorizedError('Please sign in to continue.'));
    }

    const payload = localAuthAdapter.verifyToken(token);
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: { id: true, email: true, role: true, fullName: true, status: true },
    });

    if (!user || user.status !== 'ACTIVE') {
      return next(new UnauthorizedError('Your session is no longer active. Please sign in again.'));
    }

    req.user = {
      id: user.id,
      email: user.email,
      role: user.role,
      fullName: user.fullName,
    };
    next();
  } catch {
    next(new UnauthorizedError('Invalid or expired session. Please sign in again.'));
  }
}

export async function optionalAuth(req: AuthenticatedRequest, _res: Response, next: NextFunction) {
  try {
    const token = extractToken(req);
    if (!token) return next();
    const payload = localAuthAdapter.verifyToken(token);
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: { id: true, email: true, role: true, fullName: true, status: true },
    });
    if (user && user.status === 'ACTIVE') {
      req.user = { id: user.id, email: user.email, role: user.role, fullName: user.fullName };
    }
  } catch {
    // Ignore invalid optional tokens
  }
  next();
}

export function requireRole(...roles: string[]) {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new UnauthorizedError('Please sign in to continue.'));
    }
    if (!roles.includes(req.user.role)) {
      return next(new ForbiddenError('You do not have access to this resource.'));
    }
    next();
  };
}

export function setSessionCookie(res: Response, token: string) {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
    partitioned: true,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

export function clearSessionCookie(res: Response) {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: true,
    sameSite: 'none',
    partitioned: true,
    path: '/',
  });
}
