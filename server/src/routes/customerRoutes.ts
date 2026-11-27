import { Router } from 'express';
import { prisma } from '../config/prisma.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import { ForbiddenError, NotFoundError } from '../utils/errors.js';
import {
  reviewCreateSchema,
  serviceRequestCreateSchema,
  serviceRequestStatusSchema,
} from '../validators/schemas.js';

export const customerRouter = Router();

customerRouter.use(requireAuth);

customerRouter.get('/requests', async (req: AuthenticatedRequest, res, next) => {
  try {
    const requests = await prisma.serviceRequest.findMany({
      where: { customerId: req.user!.id },
      include: {
        worker: {
          select: {
            id: true,
            fullName: true,
            district: true,
            avatarUrl: true,
            workerProfile: { select: { headline: true, isVerified: true } },
          },
        },
        service: { select: { id: true, title: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ requests });
  } catch (err) {
    next(err);
  }
});

customerRouter.post('/requests', async (req: AuthenticatedRequest, res, next) => {
  try {
    const data = serviceRequestCreateSchema.parse(req.body);
    const worker = await prisma.user.findFirst({
      where: { id: data.workerId, role: 'WORKER', status: 'ACTIVE' },
    });
    if (!worker) throw new NotFoundError('Worker not found.');

    const created = await prisma.serviceRequest.create({
      data: {
        customerId: req.user!.id,
        workerId: data.workerId,
        serviceId: data.serviceId ?? null,
        title: data.title,
        details: data.details,
        location: data.location,
        preferredDate: data.preferredDate ?? null,
        budgetPkr: data.budgetPkr ?? null,
      },
    });

    await prisma.notification.create({
      data: {
        userId: data.workerId,
        type: 'INQUIRY',
        title: 'New Service Inquiry',
        message: `${req.user!.fullName} sent a service request: "${data.title}".`,
        link: '/dashboard/worker',
      },
    });

    res.status(201).json({ request: created });
  } catch (err) {
    next(err);
  }
});

customerRouter.patch('/requests/:id', async (req: AuthenticatedRequest, res, next) => {
  try {
    const { status } = serviceRequestStatusSchema.parse(req.body);
    const existing = await prisma.serviceRequest.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new NotFoundError('Request not found.');
    if (existing.customerId !== req.user!.id) {
      throw new ForbiddenError('Not authorized to update this request.');
    }
    const updated = await prisma.serviceRequest.update({
      where: { id: existing.id },
      data: { status },
    });
    res.json({ request: updated });
  } catch (err) {
    next(err);
  }
});

customerRouter.post('/reviews', async (req: AuthenticatedRequest, res, next) => {
  try {
    const data = reviewCreateSchema.parse(req.body);
    const review = await prisma.review.create({
      data: {
        workerId: data.workerId,
        authorId: req.user!.id,
        serviceRequestId: data.serviceRequestId ?? null,
        rating: data.rating,
        comment: data.comment,
      },
      include: {
        author: { select: { id: true, fullName: true, district: true } },
      },
    });
    res.status(201).json({ review });
  } catch (err) {
    next(err);
  }
});

customerRouter.get('/saved', async (req: AuthenticatedRequest, res, next) => {
  try {
    const items = await prisma.savedItem.findMany({
      where: { userId: req.user!.id },
      orderBy: { createdAt: 'desc' },
    });
    const workerIds = items.filter((i) => i.itemType === 'WORKER').map((i) => i.itemId);
    const oppIds = items.filter((i) => i.itemType === 'OPPORTUNITY').map((i) => i.itemId);
    const trainingIds = items.filter((i) => i.itemType === 'TRAINING').map((i) => i.itemId);

    const [workers, opportunities, trainings] = await Promise.all([
      workerIds.length
        ? prisma.user.findMany({
            where: { id: { in: workerIds } },
            select: {
              id: true,
              fullName: true,
              district: true,
              province: true,
              avatarUrl: true,
              workerProfile: { select: { headline: true, isVerified: true } },
            },
          })
        : [],
      oppIds.length
        ? prisma.opportunity.findMany({ where: { id: { in: oppIds } } })
        : [],
      trainingIds.length
        ? prisma.trainingProgram.findMany({ where: { id: { in: trainingIds } } })
        : [],
    ]);

    res.json({ items, workers, opportunities, trainings });
  } catch (err) {
    next(err);
  }
});

customerRouter.post('/saved', async (req: AuthenticatedRequest, res, next) => {
  try {
    const itemType = String(req.body.itemType || '');
    const itemId = String(req.body.itemId || '');
    if (!['WORKER', 'OPPORTUNITY', 'TRAINING'].includes(itemType) || !itemId) {
      return res.status(400).json({ error: { message: 'Valid itemType and itemId are required.' } });
    }

    const existing = await prisma.savedItem.findUnique({
      where: {
        userId_itemType_itemId: {
          userId: req.user!.id,
          itemType,
          itemId,
        },
      },
    });

    if (existing) {
      await prisma.savedItem.delete({ where: { id: existing.id } });
      return res.json({ saved: false });
    }

    await prisma.savedItem.create({
      data: { userId: req.user!.id, itemType, itemId },
    });
    res.json({ saved: true });
  } catch (err) {
    next(err);
  }
});
