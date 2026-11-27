import { prisma } from '../config/prisma.js';
import type {
  OpportunityFilterParams,
  TrainingFilterParams,
  WorkerSearchParams,
} from './interfaces.js';

export const marketplaceRepository = {
  async listCategories() {
    return prisma.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
      include: {
        _count: {
          select: {
            services: { where: { isActive: true } },
            opportunities: { where: { status: 'OPEN' } },
            trainings: true,
          },
        },
      },
    });
  },

  async searchWorkers(params: WorkerSearchParams) {
    const page = Math.max(1, params.page || 1);
    const limit = Math.min(24, Math.max(1, params.limit || 9));
    const skip = (page - 1) * limit;

    const where: any = {
      role: 'WORKER',
      status: 'ACTIVE',
      workerProfile: {
        isNot: null,
      },
    };

    const wpWhere: any = {};
    if (params.verifiedOnly) wpWhere.isVerified = true;
    if (params.womenOnly) wpWhere.womenFocusedSafe = true;
    if (params.workType) wpWhere.workType = params.workType;
    if (params.availability) wpWhere.availabilityStatus = params.availability;
    if (params.experience === 'ENTRY') {
      wpWhere.yearsExperience = { lt: 2 };
    } else if (params.experience === 'INTERMEDIATE') {
      wpWhere.yearsExperience = { gte: 2, lt: 5 };
    } else if (params.experience === 'EXPERIENCED') {
      wpWhere.yearsExperience = { gte: 5 };
    }

    if (params.province) where.province = params.province;
    if (params.district) where.district = params.district;

    if (params.category) {
      where.OR = [
        {
          services: {
            some: {
              isActive: true,
              category: { slug: params.category },
            },
          },
        },
        {
          workerProfile: {
            skills: {
              some: {
                skill: {
                  category: { slug: params.category },
                },
              },
            },
          },
        },
      ];
    }

    if (params.minPrice !== undefined || params.maxPrice !== undefined) {
      where.services = {
        some: {
          isActive: true,
          ...(params.minPrice !== undefined ? { priceMin: { gte: params.minPrice } } : {}),
          ...(params.maxPrice !== undefined ? { priceMin: { lte: params.maxPrice } } : {}),
        },
      };
    }

    if (params.q && params.q.trim()) {
      const q = params.q.trim();
      const searchConds = [
        { fullName: { contains: q } },
        { district: { contains: q } },
        { cityVillage: { contains: q } },
        { workerProfile: { headline: { contains: q } } },
        { workerProfile: { bio: { contains: q } } },
        {
          services: {
            some: {
              isActive: true,
              OR: [{ title: { contains: q } }, { description: { contains: q } }],
            },
          },
        },
        {
          workerProfile: {
            skills: {
              some: {
                skill: { name: { contains: q } },
              },
            },
          },
        },
      ];
      if (where.AND) {
        where.AND.push({ OR: searchConds });
      } else {
        where.AND = [{ OR: searchConds }];
      }
    }

    if (Object.keys(wpWhere).length > 0) {
      where.workerProfile = { is: wpWhere };
    }

    const orderBy: any =
      params.sort === 'experience'
        ? { workerProfile: { yearsExperience: 'desc' } }
        : params.sort === 'views'
        ? { workerProfile: { profileViews: 'desc' } }
        : { createdAt: 'desc' };

    const [total, users] = await Promise.all([
      prisma.user.count({ where }),
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        select: {
          id: true,
          fullName: true,
          province: true,
          district: true,
          tehsil: true,
          cityVillage: true,
          avatarUrl: true,
          isDemo: true,
          createdAt: true,
          workerProfile: {
            include: {
              skills: {
                include: {
                  skill: {
                    include: { category: true },
                  },
                },
              },
            },
          },
          services: {
            where: { isActive: true },
            take: 3,
            include: { category: true },
          },
          portfolioItems: {
            take: 2,
            orderBy: { createdAt: 'desc' },
          },
          reviewsReceived: {
            select: { rating: true },
          },
        },
      }),
    ]);

    return {
      items: users.map((u) => {
        const ratings = u.reviewsReceived.map((r) => r.rating);
        const avgRating =
          ratings.length > 0
            ? Number((ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1))
            : null;
        return {
          id: u.id,
          fullName: u.fullName,
          province: u.province,
          district: u.district,
          tehsil: u.tehsil,
          cityVillage: u.workerProfile?.showExactLocality ? u.cityVillage : undefined,
          avatarUrl: u.avatarUrl,
          isDemo: u.isDemo,
          headline: u.workerProfile?.headline || '',
          headlineUrdu: u.workerProfile?.headlineUrdu || null,
          bio: u.workerProfile?.bio || '',
          yearsExperience: u.workerProfile?.yearsExperience || 0,
          workType: u.workerProfile?.workType || 'ON_SITE',
          availabilityStatus: u.workerProfile?.availabilityStatus || 'AVAILABLE',
          isVerified: u.workerProfile?.isVerified || false,
          womenFocusedSafe: u.workerProfile?.womenFocusedSafe || false,
          skills: u.workerProfile?.skills.map((ws) => ({
            name: ws.skill.name,
            proficiency: ws.proficiency,
            categorySlug: ws.skill.category.slug,
            categoryName: ws.skill.category.nameEn,
          })) || [],
          services: u.services,
          portfolioPreview: u.portfolioItems,
          reviewCount: ratings.length,
          averageRating: avgRating,
        };
      }),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  },

  async getWorkerPublicProfile(workerId: string, incrementViews = true) {
    const user = await prisma.user.findFirst({
      where: { id: workerId, role: 'WORKER', status: 'ACTIVE' },
      include: {
        workerProfile: {
          include: {
            skills: {
              include: { skill: { include: { category: true } } },
            },
          },
        },
        services: {
          where: { isActive: true },
          include: { category: true },
          orderBy: { createdAt: 'desc' },
        },
        portfolioItems: {
          include: { category: true },
          orderBy: { createdAt: 'desc' },
        },
        reviewsReceived: {
          include: {
            author: { select: { id: true, fullName: true, district: true } },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!user || !user.workerProfile) return null;

    if (incrementViews) {
      await prisma.workerProfile.update({
        where: { id: user.workerProfile.id },
        data: { profileViews: { increment: 1 } },
      });
    }

    const ratings = user.reviewsReceived.map((r) => r.rating);
    const avgRating =
      ratings.length > 0
        ? Number((ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1))
        : null;

    return {
      id: user.id,
      fullName: user.fullName,
      province: user.province,
      district: user.district,
      tehsil: user.tehsil,
      cityVillage: user.workerProfile.showExactLocality ? user.cityVillage : null,
      phone: user.workerProfile.allowDirectPhone ? user.phone : null,
      avatarUrl: user.avatarUrl,
      isDemo: user.isDemo,
      createdAt: user.createdAt,
      profile: {
        ...user.workerProfile,
        certifications: JSON.parse(user.workerProfile.certificationsJson || '[]'),
        experience: JSON.parse(user.workerProfile.experienceJson || '[]'),
        skills: user.workerProfile.skills.map((ws) => ({
          id: ws.skill.id,
          name: ws.skill.name,
          proficiency: ws.proficiency,
          categoryId: ws.skill.categoryId,
          categorySlug: ws.skill.category.slug,
          categoryName: ws.skill.category.nameEn,
        })),
      },
      services: user.services,
      portfolio: user.portfolioItems,
      reviews: user.reviewsReceived,
      reviewCount: ratings.length,
      averageRating: avgRating,
    };
  },
};

export const opportunityRepository = {
  async list(params: OpportunityFilterParams) {
    const page = Math.max(1, params.page || 1);
    const limit = Math.min(24, Math.max(1, params.limit || 9));
    const skip = (page - 1) * limit;

    const where: any = { status: 'OPEN' };
    if (params.type) where.type = params.type;
    if (params.province) where.province = params.province;
    if (params.district) where.district = params.district;
    if (params.workMode) where.workMode = params.workMode;
    if (params.experienceLevel) where.experienceLevel = params.experienceLevel;
    if (params.womenOnly) where.isWomenFocused = true;
    if (params.category) where.category = { slug: params.category };
    if (params.q && params.q.trim()) {
      const q = params.q.trim();
      where.OR = [
        { title: { contains: q } },
        { organizationName: { contains: q } },
        { skillsRequired: { contains: q } },
        { description: { contains: q } },
        { district: { contains: q } },
      ];
    }

    const [total, items] = await Promise.all([
      prisma.opportunity.count({ where }),
      prisma.opportunity.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          category: true,
          _count: { select: { applications: true } },
        },
      }),
    ]);

    return {
      items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  },

  async getById(id: string) {
    return prisma.opportunity.findUnique({
      where: { id },
      include: {
        category: true,
        organization: true,
        provider: { select: { id: true, fullName: true, district: true } },
        _count: { select: { applications: true } },
      },
    });
  },
};

export const trainingRepository = {
  async list(params: TrainingFilterParams) {
    const where: any = {};
    if (params.province) where.province = params.province;
    if (params.district) where.district = params.district;
    if (params.format) where.format = params.format;
    if (params.feeType) where.feeType = params.feeType;
    if (params.womenFriendly) where.isWomenFriendly = true;
    if (params.category) where.category = { slug: params.category };
    if (params.q && params.q.trim()) {
      const q = params.q.trim();
      where.OR = [
        { title: { contains: q } },
        { providerName: { contains: q } },
        { description: { contains: q } },
      ];
    }

    return prisma.trainingProgram.findMany({
      where,
      orderBy: { startDate: 'asc' },
      include: {
        category: true,
        organization: true,
        _count: { select: { enrollments: true } },
      },
    });
  },

  async getById(id: string) {
    return prisma.trainingProgram.findUnique({
      where: { id },
      include: {
        category: true,
        organization: true,
        _count: { select: { enrollments: true } },
      },
    });
  },
};
