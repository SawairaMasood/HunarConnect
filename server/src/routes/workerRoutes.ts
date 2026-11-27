import { Router } from 'express';
import { prisma } from '../config/prisma.js';
import { requireAuth, requireRole, type AuthenticatedRequest } from '../middleware/auth.js';
import { ForbiddenError, NotFoundError } from '../utils/errors.js';
import {
  portfolioCreateSchema,
  serviceCreateSchema,
  serviceRequestStatusSchema,
  verificationSubmitSchema,
  workerProfileUpdateSchema,
} from '../validators/schemas.js';

export const workerRouter = Router();

workerRouter.use(requireAuth, requireRole('WORKER', 'ADMIN'));

function computeProfileCompletion(params: {
  headline: string;
  bio: string;
  avatarUrl: string | null;
  skillsCount: number;
  servicesCount: number;
  portfolioCount: number;
  education: string;
}) {
  let score = 20; // account basics
  if (params.headline.trim().length >= 5) score += 15;
  if (params.bio.trim().length >= 20) score += 15;
  if (params.avatarUrl) score += 10;
  if (params.skillsCount > 0) score += 15;
  if (params.servicesCount > 0) score += 15;
  if (params.portfolioCount > 0) score += 5;
  if (params.education.trim().length > 0) score += 5;
  return Math.min(100, score);
}

workerRouter.get('/dashboard', async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = req.user!.id;
    const [user, services, portfolio, requests, applications, notifications, unreadMessages, verification] =
      await Promise.all([
        prisma.user.findUnique({
          where: { id: userId },
          include: {
            workerProfile: {
              include: {
                skills: {
                  include: { skill: { include: { category: true } } },
                },
              },
            },
          },
        }),
        prisma.service.findMany({
          where: { workerId: userId },
          include: { category: true },
          orderBy: { createdAt: 'desc' },
        }),
        prisma.portfolioItem.findMany({
          where: { workerId: userId },
          include: { category: true },
          orderBy: { createdAt: 'desc' },
        }),
        prisma.serviceRequest.findMany({
          where: { workerId: userId },
          include: {
            customer: { select: { id: true, fullName: true, district: true } },
            service: { select: { id: true, title: true } },
          },
          orderBy: { createdAt: 'desc' },
        }),
        prisma.application.findMany({
          where: { applicantId: userId },
          include: {
            opportunity: true,
          },
          orderBy: { createdAt: 'desc' },
        }),
        prisma.notification.findMany({
          where: { userId },
          orderBy: { createdAt: 'desc' },
          take: 10,
        }),
        prisma.message.count({
          where: {
            isRead: false,
            senderId: { not: userId },
            conversation: {
              OR: [{ participantAId: userId }, { participantBId: userId }],
            },
          },
        }),
        prisma.verificationRequest.findFirst({
          where: { userId },
          orderBy: { createdAt: 'desc' },
        }),
      ]);

    // Recommend open opportunities matching district or category
    const workerCategoryIds =
      user?.workerProfile?.skills.map((s) => s.skill.categoryId) || [];
    const recommendedOpportunities = await prisma.opportunity.findMany({
      where: {
        status: 'OPEN',
        OR: [
          ...(workerCategoryIds.length > 0 ? [{ categoryId: { in: workerCategoryIds } }] : []),
          ...(user?.district ? [{ district: user.district }] : []),
          { workMode: 'REMOTE' },
        ],
      },
      take: 4,
      orderBy: { createdAt: 'desc' },
    });

    res.json({
      profile: user?.workerProfile
        ? {
            ...user.workerProfile,
            certifications: JSON.parse(user.workerProfile.certificationsJson || '[]'),
            experience: JSON.parse(user.workerProfile.experienceJson || '[]'),
            skills: user.workerProfile.skills.map((ws) => ({
              id: ws.skill.id,
              name: ws.skill.name,
              proficiency: ws.proficiency,
              categoryId: ws.skill.categoryId,
              categoryName: ws.skill.category.nameEn,
            })),
          }
        : null,
      stats: {
        completionPercent: user?.workerProfile?.completionPercent || 20,
        profileViews: user?.workerProfile?.profileViews || 0,
        inquiriesCount: requests.length,
        activeServicesCount: services.filter((s) => s.isActive).length,
        unreadMessages,
        unreadNotifications: notifications.filter((n) => !n.isRead).length,
      },
      services,
      portfolio,
      requests,
      applications,
      recommendedOpportunities,
      notifications,
      verification,
    });
  } catch (err) {
    next(err);
  }
});

workerRouter.put('/profile', async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = req.user!.id;
    const data = workerProfileUpdateSchema.parse(req.body);

    const existingUser = await prisma.user.findUnique({
      where: { id: userId },
      include: { workerProfile: true },
    });
    if (!existingUser) throw new NotFoundError('User not found');

    await prisma.user.update({
      where: { id: userId },
      data: {
        ...(data.fullName ? { fullName: data.fullName } : {}),
        ...(data.phone ? { phone: data.phone } : {}),
        ...(data.preferredLanguage ? { preferredLanguage: data.preferredLanguage } : {}),
        ...(data.province ? { province: data.province } : {}),
        ...(data.district ? { district: data.district } : {}),
        ...(data.tehsil !== undefined ? { tehsil: data.tehsil } : {}),
        ...(data.cityVillage ? { cityVillage: data.cityVillage } : {}),
        ...(data.avatarUrl !== undefined ? { avatarUrl: data.avatarUrl } : {}),
      },
    });

    const profile = await prisma.workerProfile.upsert({
      where: { userId },
      create: { userId },
      update: {
        ...(data.headline !== undefined ? { headline: data.headline } : {}),
        ...(data.bio !== undefined ? { bio: data.bio } : {}),
        ...(data.headlineUrdu !== undefined ? { headlineUrdu: data.headlineUrdu } : {}),
        ...(data.bioUrdu !== undefined ? { bioUrdu: data.bioUrdu } : {}),
        ...(data.yearsExperience !== undefined ? { yearsExperience: data.yearsExperience } : {}),
        ...(data.workType !== undefined ? { workType: data.workType } : {}),
        ...(data.availabilityStatus !== undefined ? { availabilityStatus: data.availabilityStatus } : {}),
        ...(data.showExactLocality !== undefined ? { showExactLocality: data.showExactLocality } : {}),
        ...(data.allowDirectPhone !== undefined ? { allowDirectPhone: data.allowDirectPhone } : {}),
        ...(data.womenFocusedSafe !== undefined ? { womenFocusedSafe: data.womenFocusedSafe } : {}),
        ...(data.onboardingStep !== undefined ? { onboardingStep: data.onboardingStep } : {}),
        ...(data.education !== undefined ? { education: data.education } : {}),
        ...(data.certifications !== undefined
          ? { certificationsJson: JSON.stringify(data.certifications) }
          : {}),
        ...(data.experience !== undefined
          ? { experienceJson: JSON.stringify(data.experience) }
          : {}),
      },
    });

    if (data.skills) {
      await prisma.workerSkill.deleteMany({ where: { workerProfileId: profile.id } });
      for (const s of data.skills) {
        const skill = await prisma.skill.upsert({
          where: { name: s.name },
          create: { name: s.name, categoryId: s.categoryId },
          update: {},
        });
        await prisma.workerSkill.create({
          data: {
            workerProfileId: profile.id,
            skillId: skill.id,
            proficiency: s.proficiency,
          },
        });
      }
    }

    const [skillsCount, servicesCount, portfolioCount, refreshedUser] = await Promise.all([
      prisma.workerSkill.count({ where: { workerProfileId: profile.id } }),
      prisma.service.count({ where: { workerId: userId, isActive: true } }),
      prisma.portfolioItem.count({ where: { workerId: userId } }),
      prisma.user.findUnique({ where: { id: userId }, include: { workerProfile: true } }),
    ]);

    const completionPercent = computeProfileCompletion({
      headline: refreshedUser?.workerProfile?.headline || '',
      bio: refreshedUser?.workerProfile?.bio || '',
      avatarUrl: refreshedUser?.avatarUrl || null,
      skillsCount,
      servicesCount,
      portfolioCount,
      education: refreshedUser?.workerProfile?.education || '',
    });

    const updatedProfile = await prisma.workerProfile.update({
      where: { id: profile.id },
      data: { completionPercent },
      include: {
        skills: { include: { skill: { include: { category: true } } } },
      },
    });

    res.json({ profile: updatedProfile, completionPercent });
  } catch (err) {
    next(err);
  }
});

workerRouter.post('/services', async (req: AuthenticatedRequest, res, next) => {
  try {
    const data = serviceCreateSchema.parse(req.body);
    const service = await prisma.service.create({
      data: {
        workerId: req.user!.id,
        categoryId: data.categoryId,
        title: data.title,
        titleUr: data.titleUr ?? null,
        description: data.description,
        descriptionUr: data.descriptionUr ?? null,
        pricingType: data.pricingType,
        priceMin: data.priceMin ?? null,
        priceMax: data.priceMax ?? null,
        serviceLocation: data.serviceLocation,
        workMode: data.workMode,
        availability: data.availability,
        imageUrl: data.imageUrl ?? null,
        isActive: data.isActive,
      },
      include: { category: true },
    });
    res.status(201).json({ service });
  } catch (err) {
    next(err);
  }
});

workerRouter.put('/services/:id', async (req: AuthenticatedRequest, res, next) => {
  try {
    const existing = await prisma.service.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new NotFoundError('Service not found.');
    if (existing.workerId !== req.user!.id && req.user!.role !== 'ADMIN') {
      throw new ForbiddenError('You can only update your own services.');
    }

    const data = serviceCreateSchema.partial().parse(req.body);
    const service = await prisma.service.update({
      where: { id: existing.id },
      data,
      include: { category: true },
    });
    res.json({ service });
  } catch (err) {
    next(err);
  }
});

workerRouter.delete('/services/:id', async (req: AuthenticatedRequest, res, next) => {
  try {
    const existing = await prisma.service.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new NotFoundError('Service not found.');
    if (existing.workerId !== req.user!.id && req.user!.role !== 'ADMIN') {
      throw new ForbiddenError('You can only delete your own services.');
    }
    await prisma.service.delete({ where: { id: existing.id } });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

workerRouter.post('/portfolio', async (req: AuthenticatedRequest, res, next) => {
  try {
    const data = portfolioCreateSchema.parse(req.body);
    const item = await prisma.portfolioItem.create({
      data: {
        workerId: req.user!.id,
        categoryId: data.categoryId,
        title: data.title,
        description: data.description,
        imageUrl: data.imageUrl ?? null,
        completedOn: data.completedOn,
        skillsUsed: data.skillsUsed,
      },
      include: { category: true },
    });
    res.status(201).json({ item });
  } catch (err) {
    next(err);
  }
});

workerRouter.delete('/portfolio/:id', async (req: AuthenticatedRequest, res, next) => {
  try {
    const existing = await prisma.portfolioItem.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new NotFoundError('Portfolio item not found.');
    if (existing.workerId !== req.user!.id && req.user!.role !== 'ADMIN') {
      throw new ForbiddenError('You can only delete your own portfolio items.');
    }
    await prisma.portfolioItem.delete({ where: { id: existing.id } });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

workerRouter.post('/verification', async (req: AuthenticatedRequest, res, next) => {
  try {
    const data = verificationSubmitSchema.parse(req.body);
    const reqRecord = await prisma.verificationRequest.create({
      data: {
        userId: req.user!.id,
        documentType: data.documentType,
        documentNumber: data.documentNumber,
        documentUrl: data.documentUrl ?? null,
        notes: data.notes ?? null,
      },
    });
    await prisma.workerProfile.updateMany({
      where: { userId: req.user!.id },
      data: { verificationStatus: 'PENDING' },
    });
    res.status(201).json({ verification: reqRecord });
  } catch (err) {
    next(err);
  }
});

workerRouter.patch('/requests/:id', async (req: AuthenticatedRequest, res, next) => {
  try {
    const { status } = serviceRequestStatusSchema.parse(req.body);
    const existing = await prisma.serviceRequest.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new NotFoundError('Service request not found.');
    if (existing.workerId !== req.user!.id) {
      throw new ForbiddenError('Not authorized to update this request.');
    }
    const updated = await prisma.serviceRequest.update({
      where: { id: existing.id },
      data: { status },
    });
    await prisma.notification.create({
      data: {
        userId: existing.customerId,
        type: 'INQUIRY',
        title: `Service Request ${status}`,
        message: `${req.user!.fullName} updated your request "${existing.title}" to ${status}.`,
        link: '/dashboard/customer',
      },
    });
    res.json({ request: updated });
  } catch (err) {
    next(err);
  }
});
