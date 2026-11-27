import { Router } from 'express';
import { prisma } from '../config/prisma.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import { trainingRepository } from '../repositories/prismaRepository.js';
import { ConflictError, ForbiddenError, NotFoundError } from '../utils/errors.js';

export const trainingRouter = Router();

trainingRouter.get('/', async (req, res, next) => {
  try {
    const programs = await trainingRepository.list({
      q: typeof req.query.q === 'string' ? req.query.q : undefined,
      category: typeof req.query.category === 'string' ? req.query.category : undefined,
      province: typeof req.query.province === 'string' ? req.query.province : undefined,
      district: typeof req.query.district === 'string' ? req.query.district : undefined,
      format: typeof req.query.format === 'string' ? req.query.format : undefined,
      feeType: typeof req.query.feeType === 'string' ? req.query.feeType : undefined,
      womenFriendly: req.query.womenFriendly === 'true',
    });
    res.json({ programs });
  } catch (err) {
    next(err);
  }
});

trainingRouter.get('/enrollments/mine', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const enrollments = await prisma.trainingEnrollment.findMany({
      where: { userId: req.user!.id },
      include: {
        training: { include: { category: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ enrollments });
  } catch (err) {
    next(err);
  }
});

trainingRouter.get('/:id', async (req, res, next) => {
  try {
    const program = await trainingRepository.getById(req.params.id);
    if (!program) throw new NotFoundError('Training program not found.');
    res.json({ program });
  } catch (err) {
    next(err);
  }
});

trainingRouter.post('/:id/enroll', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const program = await prisma.trainingProgram.findUnique({ where: { id: req.params.id } });
    if (!program) throw new NotFoundError('Training program not found.');

    const existing = await prisma.trainingEnrollment.findUnique({
      where: {
        trainingId_userId: {
          trainingId: program.id,
          userId: req.user!.id,
        },
      },
    });
    if (existing) {
      throw new ConflictError('You have already registered for this training program.');
    }

    const enrollment = await prisma.trainingEnrollment.create({
      data: {
        trainingId: program.id,
        userId: req.user!.id,
        status: 'APPLIED',
        progress: 10,
      },
      include: { training: true },
    });

    await prisma.notification.create({
      data: {
        userId: req.user!.id,
        type: 'SYSTEM',
        title: 'Training Registration Recorded',
        message: `You registered for "${program.title}".`,
        link: '/training',
      },
    });

    res.status(201).json({ enrollment });
  } catch (err) {
    next(err);
  }
});

trainingRouter.patch('/enrollments/:id', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const existing = await prisma.trainingEnrollment.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new NotFoundError('Enrollment not found.');
    if (existing.userId !== req.user!.id) {
      throw new ForbiddenError('Not authorized to update this enrollment.');
    }
    const progress = Math.min(100, Math.max(0, Number(req.body.progress ?? existing.progress)));
    const status = progress >= 100 ? 'COMPLETED' : progress > 0 ? 'IN_PROGRESS' : 'APPLIED';
    const updated = await prisma.trainingEnrollment.update({
      where: { id: existing.id },
      data: { progress, status },
    });
    res.json({ enrollment: updated });
  } catch (err) {
    next(err);
  }
});
