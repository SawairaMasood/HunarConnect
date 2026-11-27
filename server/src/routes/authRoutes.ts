import crypto from 'crypto';
import { Router } from 'express';
import { env } from '../config/env.js';
import { prisma } from '../config/prisma.js';
import {
  clearSessionCookie,
  localAuthAdapter,
  requireAuth,
  setSessionCookie,
  type AuthenticatedRequest,
} from '../middleware/auth.js';
import { BadRequestError, ConflictError, ForbiddenError, UnauthorizedError } from '../utils/errors.js';
import { hashPassword, hashToken, verifyPassword } from '../utils/password.js';
import {
  adminBootstrapSchema,
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from '../validators/schemas.js';

export const authRouter = Router();

authRouter.post('/register', async (req, res, next) => {
  try {
    const data = registerSchema.parse(req.body);
    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) {
      throw new ConflictError('An account with this email address already exists.');
    }

    const passwordHash = await hashPassword(data.password);

    const user = await prisma.user.create({
      data: {
        fullName: data.fullName,
        email: data.email,
        phone: data.phone,
        passwordHash,
        role: data.role,
        preferredLanguage: data.preferredLanguage,
        province: data.province,
        district: data.district,
        tehsil: data.tehsil || null,
        cityVillage: data.cityVillage,
        ...(data.role === 'WORKER'
          ? {
              workerProfile: {
                create: {
                  onboardingStep: 1,
                  completionPercent: 25,
                },
              },
            }
          : {}),
      },
      include: { workerProfile: true },
    });

    const token = localAuthAdapter.signToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });
    setSessionCookie(res, token);

    res.status(201).json({
      token,
      authProvider: localAuthAdapter.providerName,
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        preferredLanguage: user.preferredLanguage,
        province: user.province,
        district: user.district,
        tehsil: user.tehsil,
        cityVillage: user.cityVillage,
        avatarUrl: user.avatarUrl,
        workerProfile: user.workerProfile,
      },
    });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/login', async (req, res, next) => {
  try {
    const data = loginSchema.parse(req.body);
    const user = await prisma.user.findUnique({
      where: { email: data.email },
      include: { workerProfile: true },
    });

    if (!user) {
      throw new UnauthorizedError('Invalid email or password.');
    }
    if (user.status !== 'ACTIVE') {
      throw new ForbiddenError('This account has been suspended. Please contact support.');
    }

    const valid = await verifyPassword(data.password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedError('Invalid email or password.');
    }

    const token = localAuthAdapter.signToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });
    setSessionCookie(res, token);

    res.json({
      token,
      authProvider: localAuthAdapter.providerName,
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        preferredLanguage: user.preferredLanguage,
        province: user.province,
        district: user.district,
        tehsil: user.tehsil,
        cityVillage: user.cityVillage,
        avatarUrl: user.avatarUrl,
        workerProfile: user.workerProfile,
      },
    });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/logout', (_req, res) => {
  clearSessionCookie(res);
  res.json({ ok: true });
});

authRouter.get('/me', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        role: true,
        preferredLanguage: true,
        province: true,
        district: true,
        tehsil: true,
        cityVillage: true,
        avatarUrl: true,
        status: true,
        createdAt: true,
        workerProfile: {
          include: {
            skills: {
              include: { skill: { include: { category: true } } },
            },
          },
        },
      },
    });
    res.json({ user, authProvider: localAuthAdapter.providerName });
  } catch (err) {
    next(err);
  }
});

authRouter.put('/account', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const fullName = typeof req.body.fullName === 'string' ? req.body.fullName.trim() : undefined;
    const phone = typeof req.body.phone === 'string' ? req.body.phone.trim() : undefined;
    const preferredLanguage = req.body.preferredLanguage === 'ur' ? 'ur' : req.body.preferredLanguage === 'en' ? 'en' : undefined;
    const province = typeof req.body.province === 'string' ? req.body.province.trim() : undefined;
    const district = typeof req.body.district === 'string' ? req.body.district.trim() : undefined;
    const tehsil = typeof req.body.tehsil === 'string' ? req.body.tehsil.trim() : undefined;
    const cityVillage = typeof req.body.cityVillage === 'string' ? req.body.cityVillage.trim() : undefined;

    const updated = await prisma.user.update({
      where: { id: req.user!.id },
      data: {
        ...(fullName && fullName.length >= 2 ? { fullName } : {}),
        ...(phone && phone.length >= 7 ? { phone } : {}),
        ...(preferredLanguage ? { preferredLanguage } : {}),
        ...(province ? { province } : {}),
        ...(district ? { district } : {}),
        ...(tehsil !== undefined ? { tehsil } : {}),
        ...(cityVillage ? { cityVillage } : {}),
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        role: true,
        preferredLanguage: true,
        province: true,
        district: true,
        tehsil: true,
        cityVillage: true,
        avatarUrl: true,
        workerProfile: true,
      },
    });
    res.json({ user: updated });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/forgot-password', async (req, res, next) => {
  try {
    const { email } = forgotPasswordSchema.parse(req.body);
    const user = await prisma.user.findUnique({ where: { email } });

    let devResetToken: string | undefined;
    if (user) {
      const rawToken = crypto.randomBytes(24).toString('hex');
      await prisma.passwordResetToken.create({
        data: {
          userId: user.id,
          tokenHash: hashToken(rawToken),
          expiresAt: new Date(Date.now() + 30 * 60 * 1000),
        },
      });
      if (env.nodeEnv !== 'production') {
        devResetToken = rawToken;
      }
    }

    res.json({
      message: 'If an account matches that email address, password reset instructions have been prepared.',
      ...(devResetToken ? { devResetToken } : {}),
    });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/reset-password', async (req, res, next) => {
  try {
    const { token, newPassword } = resetPasswordSchema.parse(req.body);
    const tokenHash = hashToken(token);
    const record = await prisma.passwordResetToken.findUnique({
      where: { tokenHash },
    });

    if (!record || record.used || record.expiresAt < new Date()) {
      throw new BadRequestError('Reset token is invalid or has expired.');
    }

    const passwordHash = await hashPassword(newPassword);
    await prisma.$transaction([
      prisma.user.update({
        where: { id: record.userId },
        data: { passwordHash },
      }),
      prisma.passwordResetToken.update({
        where: { id: record.id },
        data: { used: true },
      }),
    ]);

    res.json({ message: 'Password updated successfully. You may now sign in.' });
  } catch (err) {
    next(err);
  }
});

authRouter.get('/admin-status', async (_req, res, next) => {
  try {
    const adminCount = await prisma.user.count({ where: { role: 'ADMIN' } });
    const passcodeConfigured = Boolean(env.adminPasscode);
    res.json({
      hasAdminAccount: adminCount > 0,
      passcodeConfigured,
      requiresFirstRunClaim: adminCount === 0 && !passcodeConfigured,
    });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/admin-bootstrap', async (req, res, next) => {
  try {
    const data = adminBootstrapSchema.parse(req.body);
    const adminCount = await prisma.user.count({ where: { role: 'ADMIN' } });

    // If ADMIN_PASSCODE is configured on the server, verify against it
    if (env.adminPasscode) {
      const expected = Buffer.from(env.adminPasscode);
      const supplied = Buffer.from(data.password);
      if (expected.length !== supplied.length || !crypto.timingSafeEqual(expected, supplied)) {
        throw new UnauthorizedError('Invalid administrator passcode.');
      }

      let admin = await prisma.user.findUnique({ where: { email: data.email } });
      if (!admin) {
        const passwordHash = await hashPassword(data.password);
        admin = await prisma.user.create({
          data: {
            fullName: data.fullName || 'HunarConnect Administrator',
            email: data.email,
            phone: '+92-300-0000000',
            passwordHash,
            role: 'ADMIN',
            preferredLanguage: 'en',
            province: 'Punjab',
            district: 'Chakwal',
            cityVillage: 'District HQ',
          },
        });
      } else if (admin.role !== 'ADMIN') {
        throw new ForbiddenError('This email belongs to a non-admin account.');
      }

      const token = localAuthAdapter.signToken({
        userId: admin.id,
        email: admin.email,
        role: admin.role,
      });
      setSessionCookie(res, token);
      return res.json({
        token,
        user: {
          id: admin.id,
          fullName: admin.fullName,
          email: admin.email,
          role: admin.role,
          preferredLanguage: admin.preferredLanguage,
          province: admin.province,
          district: admin.district,
          cityVillage: admin.cityVillage,
        },
      });
    }

    // First-run setup: allow claiming the initial admin account only if no admin exists yet
    if (adminCount > 0) {
      throw new ForbiddenError('Administrator account has already been claimed. Please use regular Sign In.');
    }

    const existingEmail = await prisma.user.findUnique({ where: { email: data.email } });
    if (existingEmail) {
      throw new ConflictError('An account with this email already exists.');
    }

    const passwordHash = await hashPassword(data.password);
    const admin = await prisma.user.create({
      data: {
        fullName: data.fullName || 'Platform Administrator',
        email: data.email,
        phone: '+92-300-0000000',
        passwordHash,
        role: 'ADMIN',
        preferredLanguage: 'en',
        province: 'Punjab',
        district: 'Chakwal',
        cityVillage: 'District HQ',
      },
    });

    const token = localAuthAdapter.signToken({
      userId: admin.id,
      email: admin.email,
      role: admin.role,
    });
    setSessionCookie(res, token);
    res.status(201).json({
      token,
      user: {
        id: admin.id,
        fullName: admin.fullName,
        email: admin.email,
        role: admin.role,
        preferredLanguage: admin.preferredLanguage,
        province: admin.province,
        district: admin.district,
        cityVillage: admin.cityVillage,
      },
    });
  } catch (err) {
    next(err);
  }
});
