import { Router } from 'express';
import { prisma } from '../config/prisma.js';
import { requireAuth, requireRole, type AuthenticatedRequest } from '../middleware/auth.js';
import { opportunityRepository } from '../repositories/prismaRepository.js';
import { ConflictError, ForbiddenError, NotFoundError } from '../utils/errors.js';
import { applicationCreateSchema, opportunityCreateSchema } from '../validators/schemas.js';

export const opportunityRouter = Router();

opportunityRouter.get('/', async (req, res, next) => {
  try {
    const result = await opportunityRepository.list({
      q: typeof req.query.q === 'string' ? req.query.q : undefined,
      type: typeof req.query.type === 'string' ? req.query.type : undefined,
      category: typeof req.query.category === 'string' ? req.query.category : undefined,
      province: typeof req.query.province === 'string' ? req.query.province : undefined,
      district: typeof req.query.district === 'string' ? req.query.district : undefined,
      workMode: typeof req.query.workMode === 'string' ? req.query.workMode : undefined,
      experienceLevel: typeof req.query.experienceLevel === 'string' ? req.query.experienceLevel : undefined,
      womenOnly: req.query.womenOnly === 'true',
      page: req.query.page ? Number(req.query.page) : 1,
      limit: req.query.limit ? Number(req.query.limit) : 9,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

opportunityRouter.get('/provider/mine', requireAuth, requireRole('PROVIDER', 'ADMIN'), async (req: AuthenticatedRequest, res, next) => {
  try {
    const listings = await prisma.opportunity.findMany({
      where: { providerId: req.user!.id },
      include: {
        category: true,
        applications: {
          include: {
            applicant: {
              select: { id: true, fullName: true, district: true, email: true, phone: true },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ listings });
  } catch (err) {
    next(err);
  }
});

opportunityRouter.get('/applications/mine', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const applications = await prisma.application.findMany({
      where: { applicantId: req.user!.id },
      include: {
        opportunity: {
          include: { category: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ applications });
  } catch (err) {
    next(err);
  }
});

opportunityRouter.get('/:id', async (req, res, next) => {
  try {
    const opp = await opportunityRepository.getById(req.params.id);
    if (!opp) throw new NotFoundError('Opportunity not found.');
    res.json({ opportunity: opp });
  } catch (err) {
    next(err);
  }
});

opportunityRouter.post('/', requireAuth, requireRole('PROVIDER', 'ADMIN'), async (req: AuthenticatedRequest, res, next) => {
  try {
    const data = opportunityCreateSchema.parse(req.body);
    const created = await prisma.opportunity.create({
      data: {
        providerId: req.user!.id,
        categoryId: data.categoryId || null,
        title: data.title,
        titleUr: data.titleUr ?? null,
        organizationName: data.organizationName,
        type: data.type,
        description: data.description,
        eligibility: data.eligibility,
        skillsRequired: data.skillsRequired,
        requirements: data.requirements,
        province: data.province,
        district: data.district,
        workMode: data.workMode,
        experienceLevel: data.experienceLevel,
        compensation: data.compensation ?? null,
        applicationMethod: data.applicationMethod,
        deadline: new Date(data.deadline),
        isWomenFocused: data.isWomenFocused,
      },
      include: { category: true },
    });
    res.status(201).json({ opportunity: created });
  } catch (err) {
    next(err);
  }
});

opportunityRouter.post('/:id/apply', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const opp = await prisma.opportunity.findUnique({ where: { id: req.params.id } });
    if (!opp || opp.status !== 'OPEN') {
      throw new NotFoundError('Opportunity is no longer open.');
    }

    const parsed = applicationCreateSchema.parse({
      opportunityId: req.params.id,
      coverNote: req.body.coverNote,
      documentUrl: req.body.documentUrl,
    });

    const existing = await prisma.application.findUnique({
      where: {
        opportunityId_applicantId: {
          opportunityId: opp.id,
          applicantId: req.user!.id,
        },
      },
    });
    if (existing) {
      throw new ConflictError('You have already applied to this opportunity.');
    }

    const application = await prisma.application.create({
      data: {
        opportunityId: opp.id,
        applicantId: req.user!.id,
        coverNote: parsed.coverNote,
        documentUrl: parsed.documentUrl ?? null,
      },
    });

    await prisma.notification.create({
      data: {
        userId: opp.providerId,
        type: 'APPLICATION',
        title: 'New Opportunity Application',
        message: `${req.user!.fullName} applied to "${opp.title}".`,
        link: '/opportunities',
      },
    });

    res.status(201).json({ application });
  } catch (err) {
    next(err);
  }
});

opportunityRouter.patch('/applications/:id/withdraw', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const existing = await prisma.application.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new NotFoundError('Application not found.');
    if (existing.applicantId !== req.user!.id) {
      throw new ForbiddenError('You can only withdraw your own application.');
    }
    const updated = await prisma.application.update({
      where: { id: existing.id },
      data: { status: 'WITHDRAWN' },
    });
    res.json({ application: updated });
  } catch (err) {
    next(err);
  }
});

opportunityRouter.patch('/applications/:id/status', requireAuth, requireRole('PROVIDER', 'ADMIN'), async (req: AuthenticatedRequest, res, next) => {
  try {
    const status = String(req.body.status || '');
    if (!['SUBMITTED', 'SHORTLISTED', 'ACCEPTED', 'REJECTED'].includes(status)) {
      return res.status(400).json({ error: { message: 'Invalid application status.' } });
    }
    const existing = await prisma.application.findUnique({
      where: { id: req.params.id },
      include: { opportunity: true },
    });
    if (!existing) throw new NotFoundError('Application not found.');
    if (existing.opportunity.providerId !== req.user!.id && req.user!.role !== 'ADMIN') {
      throw new ForbiddenError('Not authorized to update this application.');
    }

    const updated = await prisma.application.update({
      where: { id: existing.id },
      data: { status },
    });

    await prisma.notification.create({
      data: {
        userId: existing.applicantId,
        type: 'APPLICATION',
        title: `Application ${status}`,
        message: `Your application for "${existing.opportunity.title}" is now ${status}.`,
        link: '/dashboard/worker',
      },
    });

    res.json({ application: updated });
  } catch (err) {
    next(err);
  }
});
