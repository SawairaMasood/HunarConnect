import { Router } from 'express';
import { prisma } from '../config/prisma.js';
import { requireAuth, requireRole, type AuthenticatedRequest } from '../middleware/auth.js';
import { NotFoundError } from '../utils/errors.js';
import { categoryCreateSchema } from '../validators/schemas.js';

export const adminRouter = Router();

adminRouter.use(requireAuth, requireRole('ADMIN'));

async function logAdminAction(
  adminId: string,
  action: string,
  targetType: string,
  targetId: string,
  details: string,
) {
  await prisma.adminAuditLog.create({
    data: { adminId, action, targetType, targetId, details },
  });
}

adminRouter.get('/overview', async (_req, res, next) => {
  try {
    const [
      totalUsers,
      activeWorkers,
      customers,
      providers,
      activeServices,
      pendingVerifications,
      openReports,
      openOpportunities,
      totalApplications,
      workersByDistrictRaw,
      categoriesWithServices,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { role: 'WORKER', status: 'ACTIVE' } }),
      prisma.user.count({ where: { role: 'CUSTOMER' } }),
      prisma.user.count({ where: { role: 'PROVIDER' } }),
      prisma.service.count({ where: { isActive: true } }),
      prisma.verificationRequest.count({ where: { status: 'PENDING' } }),
      prisma.report.count({ where: { status: { in: ['OPEN', 'REVIEWING'] } } }),
      prisma.opportunity.count({ where: { status: 'OPEN' } }),
      prisma.application.count(),
      prisma.user.groupBy({
        by: ['district'],
        where: { role: 'WORKER' },
        _count: { id: true },
        orderBy: { _count: { id: 'desc' } },
      }),
      prisma.category.findMany({
        include: {
          _count: { select: { services: true, opportunities: true } },
        },
        orderBy: { sortOrder: 'asc' },
      }),
    ]);

    res.json({
      kpis: {
        totalUsers,
        activeWorkers,
        customers,
        providers,
        activeServices,
        pendingVerifications,
        openReports,
        openOpportunities,
        totalApplications,
      },
      workersByDistrict: workersByDistrictRaw.map((d) => ({
        district: d.district,
        count: d._count.id,
      })),
      categoryDistribution: categoriesWithServices.map((c) => ({
        name: c.nameEn,
        services: c._count.services,
        opportunities: c._count.opportunities,
      })),
    });
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/users', async (req, res, next) => {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const role = typeof req.query.role === 'string' ? req.query.role : '';

    const where: any = {};
    if (role) where.role = role;
    if (q) {
      where.OR = [
        { fullName: { contains: q } },
        { email: { contains: q } },
        { district: { contains: q } },
      ];
    }

    const users = await prisma.user.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        role: true,
        province: true,
        district: true,
        cityVillage: true,
        status: true,
        isDemo: true,
        createdAt: true,
        workerProfile: {
          select: { isVerified: true, verificationStatus: true, completionPercent: true },
        },
      },
    });
    res.json({ users });
  } catch (err) {
    next(err);
  }
});

adminRouter.patch('/users/:id/status', async (req: AuthenticatedRequest, res, next) => {
  try {
    const status = req.body.status === 'SUSPENDED' ? 'SUSPENDED' : 'ACTIVE';
    const target = await prisma.user.findUnique({ where: { id: req.params.id } });
    if (!target) throw new NotFoundError('User not found.');

    const updated = await prisma.user.update({
      where: { id: target.id },
      data: { status },
      select: { id: true, fullName: true, status: true },
    });

    await logAdminAction(
      req.user!.id,
      status === 'SUSPENDED' ? 'SUSPEND_USER' : 'ACTIVATE_USER',
      'USER',
      target.id,
      `Set account status for ${target.email} to ${status}`,
    );

    res.json({ user: updated });
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/verifications', async (_req, res, next) => {
  try {
    const requests = await prisma.verificationRequest.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
            district: true,
            province: true,
            workerProfile: true,
          },
        },
      },
    });
    res.json({ requests });
  } catch (err) {
    next(err);
  }
});

adminRouter.patch('/verifications/:id', async (req: AuthenticatedRequest, res, next) => {
  try {
    const status = req.body.status === 'APPROVED' ? 'APPROVED' : 'REJECTED';
    const reviewerNotes = String(req.body.reviewerNotes || '');
    const reqRecord = await prisma.verificationRequest.findUnique({ where: { id: req.params.id } });
    if (!reqRecord) throw new NotFoundError('Verification request not found.');

    const updated = await prisma.verificationRequest.update({
      where: { id: reqRecord.id },
      data: { status, reviewerNotes },
    });

    await prisma.workerProfile.updateMany({
      where: { userId: reqRecord.userId },
      data: {
        isVerified: status === 'APPROVED',
        verificationStatus: status === 'APPROVED' ? 'VERIFIED' : 'REJECTED',
      },
    });

    await prisma.notification.create({
      data: {
        userId: reqRecord.userId,
        type: 'VERIFICATION',
        title: `Verification ${status}`,
        message:
          status === 'APPROVED'
            ? 'Your skilled worker verification badge is now active on your profile.'
            : `Your verification request was reviewed: ${reviewerNotes || 'Please resubmit clearer documents.'}`,
        link: '/dashboard/worker',
      },
    });

    await logAdminAction(
      req.user!.id,
      `VERIFICATION_${status}`,
      'VERIFICATION_REQUEST',
      reqRecord.id,
      `Updated verification for user ${reqRecord.userId} to ${status}`,
    );

    res.json({ request: updated });
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/reports', async (_req, res, next) => {
  try {
    const reports = await prisma.report.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        reporter: { select: { id: true, fullName: true, email: true } },
      },
    });
    res.json({ reports });
  } catch (err) {
    next(err);
  }
});

adminRouter.patch('/reports/:id', async (req: AuthenticatedRequest, res, next) => {
  try {
    const status = ['OPEN', 'REVIEWING', 'RESOLVED', 'DISMISSED'].includes(req.body.status)
      ? req.body.status
      : 'RESOLVED';
    const resolution = String(req.body.resolution || '');

    const report = await prisma.report.findUnique({ where: { id: req.params.id } });
    if (!report) throw new NotFoundError('Report not found.');

    const updated = await prisma.report.update({
      where: { id: report.id },
      data: { status, resolution },
    });

    await logAdminAction(
      req.user!.id,
      'UPDATE_REPORT',
      'REPORT',
      report.id,
      `Updated report ${report.id} status to ${status}`,
    );

    res.json({ report: updated });
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/opportunities', async (_req, res, next) => {
  try {
    const opportunities = await prisma.opportunity.findMany({
      orderBy: { createdAt: 'desc' },
      include: { category: true, _count: { select: { applications: true } } },
    });
    res.json({ opportunities });
  } catch (err) {
    next(err);
  }
});

adminRouter.patch('/opportunities/:id/moderate', async (req: AuthenticatedRequest, res, next) => {
  try {
    const status = ['OPEN', 'CLOSED', 'MODERATED'].includes(req.body.status)
      ? req.body.status
      : 'MODERATED';
    const updated = await prisma.opportunity.update({
      where: { id: req.params.id },
      data: { status },
    });
    await logAdminAction(
      req.user!.id,
      'MODERATE_OPPORTUNITY',
      'OPPORTUNITY',
      updated.id,
      `Set opportunity "${updated.title}" status to ${status}`,
    );
    res.json({ opportunity: updated });
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/categories', async (req: AuthenticatedRequest, res, next) => {
  try {
    const data = categoryCreateSchema.parse(req.body);
    const created = await prisma.category.create({ data });
    await logAdminAction(req.user!.id, 'CREATE_CATEGORY', 'CATEGORY', created.id, `Created category ${created.nameEn}`);
    res.status(201).json({ category: created });
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/audit-logs', async (_req, res, next) => {
  try {
    const logs = await prisma.adminAuditLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: {
        admin: { select: { id: true, fullName: true, email: true } },
      },
    });
    res.json({ logs });
  } catch (err) {
    next(err);
  }
});
