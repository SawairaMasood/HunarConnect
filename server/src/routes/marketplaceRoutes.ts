import { Router } from 'express';
import { prisma } from '../config/prisma.js';
import { PAKISTAN_DISTRICTS, PAKISTAN_PROVINCES } from '../data/pakistanLocations.js';
import { marketplaceRepository } from '../repositories/prismaRepository.js';
import { NotFoundError } from '../utils/errors.js';

export const marketplaceRouter = Router();

marketplaceRouter.get('/categories', async (_req, res, next) => {
  try {
    const categories = await marketplaceRepository.listCategories();
    res.json({ categories });
  } catch (err) {
    next(err);
  }
});

marketplaceRouter.get('/locations', (_req, res) => {
  res.json({
    provinces: PAKISTAN_PROVINCES,
    districts: PAKISTAN_DISTRICTS,
  });
});

marketplaceRouter.get('/stats', async (_req, res, next) => {
  try {
    const [workersTotal, workersDemo, servicesTotal, opportunitiesTotal, trainingsTotal, districtsRaw] =
      await Promise.all([
        prisma.user.count({ where: { role: 'WORKER', status: 'ACTIVE' } }),
        prisma.user.count({ where: { role: 'WORKER', status: 'ACTIVE', isDemo: true } }),
        prisma.service.count({ where: { isActive: true } }),
        prisma.opportunity.count({ where: { status: 'OPEN' } }),
        prisma.trainingProgram.count(),
        prisma.user.findMany({
          where: { role: 'WORKER', status: 'ACTIVE' },
          select: { district: true },
          distinct: ['district'],
        }),
      ]);

    res.json({
      workersTotal,
      workersDemo,
      servicesTotal,
      opportunitiesTotal,
      trainingsTotal,
      districtsCovered: districtsRaw.length,
      containsSampleData: workersDemo > 0,
    });
  } catch (err) {
    next(err);
  }
});

marketplaceRouter.get('/workers', async (req, res, next) => {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q : undefined;
    const category = typeof req.query.category === 'string' ? req.query.category : undefined;
    const province = typeof req.query.province === 'string' ? req.query.province : undefined;
    const district = typeof req.query.district === 'string' ? req.query.district : undefined;
    const workType = typeof req.query.workType === 'string' ? req.query.workType : undefined;
    const availability = typeof req.query.availability === 'string' ? req.query.availability : undefined;
    const experience = typeof req.query.experience === 'string' ? req.query.experience : undefined;
    const verifiedOnly = req.query.verifiedOnly === 'true';
    const womenOnly = req.query.womenOnly === 'true';
    const minPrice = req.query.minPrice ? Number(req.query.minPrice) : undefined;
    const maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : undefined;
    const page = req.query.page ? Number(req.query.page) : 1;
    const limit = req.query.limit ? Number(req.query.limit) : 9;
    const sort =
      req.query.sort === 'experience' || req.query.sort === 'views' ? req.query.sort : 'recent';

    const result = await marketplaceRepository.searchWorkers({
      q,
      category,
      province,
      district,
      workType,
      availability,
      experience,
      verifiedOnly,
      womenOnly,
      minPrice: Number.isFinite(minPrice) ? minPrice : undefined,
      maxPrice: Number.isFinite(maxPrice) ? maxPrice : undefined,
      page,
      limit,
      sort,
    });

    res.json(result);
  } catch (err) {
    next(err);
  }
});

marketplaceRouter.get('/workers/:id', async (req, res, next) => {
  try {
    const worker = await marketplaceRepository.getWorkerPublicProfile(req.params.id, true);
    if (!worker) {
      throw new NotFoundError('Skilled worker profile not found.');
    }
    res.json({ worker });
  } catch (err) {
    next(err);
  }
});
