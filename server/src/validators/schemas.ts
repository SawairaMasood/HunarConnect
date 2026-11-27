import { z } from 'zod';

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(100),
  email: z.string().trim().email('Valid email address is required').toLowerCase(),
  phone: z.string().trim().min(7, 'Valid phone number is required').max(20),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
  confirmPassword: z.string(),
  province: z.string().trim().min(2, 'Province is required').max(60),
  district: z.string().trim().min(2, 'District is required').max(60),
  tehsil: z.string().trim().max(60).optional().default(''),
  cityVillage: z.string().trim().min(2, 'City or village is required').max(80),
  preferredLanguage: z.enum(['en', 'ur']).default('en'),
  role: z.enum(['WORKER', 'CUSTOMER', 'PROVIDER']).default('WORKER'),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

export const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Valid email is required').toLowerCase(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(10),
  newPassword: z.string().min(8, 'Password must be at least 8 characters').max(128),
});

export const adminBootstrapSchema = z.object({
  fullName: z.string().trim().min(2).max(100).optional(),
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(8).max(128),
});

export const workerProfileUpdateSchema = z.object({
  fullName: z.string().trim().min(2).max(100).optional(),
  phone: z.string().trim().min(7).max(20).optional(),
  preferredLanguage: z.enum(['en', 'ur']).optional(),
  province: z.string().trim().min(2).max(60).optional(),
  district: z.string().trim().min(2).max(60).optional(),
  tehsil: z.string().trim().max(60).optional(),
  cityVillage: z.string().trim().min(2).max(80).optional(),
  avatarUrl: z.string().max(400).optional().nullable(),
  headline: z.string().trim().max(160).optional(),
  bio: z.string().trim().max(2000).optional(),
  headlineUrdu: z.string().trim().max(200).optional().nullable(),
  bioUrdu: z.string().trim().max(2500).optional().nullable(),
  yearsExperience: z.number().int().min(0).max(70).optional(),
  workType: z.enum(['HOME_BASED', 'ON_SITE', 'REMOTE', 'HYBRID']).optional(),
  availabilityStatus: z.enum(['AVAILABLE', 'BUSY', 'PART_TIME']).optional(),
  showExactLocality: z.boolean().optional(),
  allowDirectPhone: z.boolean().optional(),
  womenFocusedSafe: z.boolean().optional(),
  onboardingStep: z.number().int().min(1).max(8).optional(),
  education: z.string().trim().max(500).optional(),
  certifications: z.array(z.string().trim().max(200)).max(20).optional(),
  experience: z.array(z.object({
    title: z.string().trim().max(120),
    organization: z.string().trim().max(120),
    period: z.string().trim().max(60),
    description: z.string().trim().max(400).optional().default(''),
  })).max(15).optional(),
  skills: z.array(z.object({
    name: z.string().trim().min(1).max(80),
    categoryId: z.string().min(1),
    proficiency: z.enum(['BEGINNER', 'INTERMEDIATE', 'MASTER']).default('INTERMEDIATE'),
  })).max(25).optional(),
});

export const serviceCreateSchema = z.object({
  categoryId: z.string().min(1, 'Category is required'),
  title: z.string().trim().min(3, 'Service title is required').max(120),
  titleUr: z.string().trim().max(150).optional().nullable(),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(1500),
  descriptionUr: z.string().trim().max(2000).optional().nullable(),
  pricingType: z.enum(['FIXED', 'HOURLY', 'QUOTE']).default('FIXED'),
  priceMin: z.number().int().min(0).max(10000000).optional().nullable(),
  priceMax: z.number().int().min(0).max(10000000).optional().nullable(),
  serviceLocation: z.string().trim().min(2).max(120),
  workMode: z.enum(['HOME_BASED', 'ON_SITE', 'REMOTE']).default('ON_SITE'),
  availability: z.string().trim().max(60).default('AVAILABLE'),
  imageUrl: z.string().max(400).optional().nullable(),
  isActive: z.boolean().default(true),
});

export const portfolioCreateSchema = z.object({
  categoryId: z.string().min(1, 'Category is required'),
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().min(5).max(1000),
  imageUrl: z.string().max(400).optional().nullable(),
  completedOn: z.string().trim().min(2).max(40),
  skillsUsed: z.string().trim().max(300).default(''),
});

export const serviceRequestCreateSchema = z.object({
  workerId: z.string().min(1),
  serviceId: z.string().optional().nullable(),
  title: z.string().trim().min(3).max(140),
  details: z.string().trim().min(10).max(1500),
  location: z.string().trim().min(2).max(120),
  preferredDate: z.string().trim().max(40).optional(),
  budgetPkr: z.number().int().min(0).max(5000000).optional().nullable(),
});

export const serviceRequestStatusSchema = z.object({
  status: z.enum(['PENDING', 'ACCEPTED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED']),
});

export const reviewCreateSchema = z.object({
  workerId: z.string().min(1),
  serviceRequestId: z.string().optional().nullable(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(5).max(800),
});

export const opportunityCreateSchema = z.object({
  categoryId: z.string().optional().nullable(),
  title: z.string().trim().min(3).max(150),
  titleUr: z.string().trim().max(180).optional().nullable(),
  organizationName: z.string().trim().min(2).max(120),
  type: z.enum([
    'EMPLOYMENT',
    'FREELANCING',
    'LOCAL_WORK',
    'REMOTE_WORK',
    'APPRENTICESHIP',
    'INTERNSHIP',
    'SCHOLARSHIP',
    'VOCATIONAL_TRAINING',
    'WORKSHOP',
    'ENTREPRENEURSHIP',
    'SMALL_BUSINESS',
  ]),
  description: z.string().trim().min(15).max(2500),
  eligibility: z.string().trim().min(3).max(800),
  skillsRequired: z.string().trim().min(2).max(500),
  requirements: z.string().trim().min(3).max(1000),
  province: z.string().trim().min(2).max(60),
  district: z.string().trim().min(2).max(60),
  workMode: z.enum(['ON_SITE', 'REMOTE', 'HOME_BASED', 'HYBRID']).default('ON_SITE'),
  experienceLevel: z.enum(['ENTRY', 'INTERMEDIATE', 'EXPERIENCED']).default('ENTRY'),
  compensation: z.string().trim().max(120).optional().nullable(),
  applicationMethod: z.string().trim().max(120).default('PLATFORM'),
  deadline: z.string().min(4),
  isWomenFocused: z.boolean().default(false),
});

export const applicationCreateSchema = z.object({
  opportunityId: z.string().min(1),
  coverNote: z.string().trim().min(10, 'Please write a short introduction note').max(2000),
  documentUrl: z.string().max(400).optional().nullable(),
});

export const messageCreateSchema = z.object({
  recipientId: z.string().min(1).optional(),
  conversationId: z.string().min(1).optional(),
  body: z.string().trim().min(1, 'Message cannot be empty').max(2000),
  attachmentUrl: z.string().max(400).optional().nullable(),
});

export const verificationSubmitSchema = z.object({
  documentType: z.enum(['CNIC_MASKED', 'VOCATIONAL_CERT', 'COMMUNITY_REFERENCE']),
  documentNumber: z.string().trim().min(4).max(60),
  documentUrl: z.string().max(400).optional().nullable(),
  notes: z.string().trim().max(500).optional(),
});

export const reportCreateSchema = z.object({
  targetType: z.enum(['USER', 'SERVICE', 'OPPORTUNITY', 'CONVERSATION']),
  targetId: z.string().min(1),
  reason: z.string().trim().min(3).max(120),
  details: z.string().trim().min(10).max(1000),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email(),
  phone: z.string().trim().max(25).optional(),
  subject: z.string().trim().min(3).max(150),
  message: z.string().trim().min(10).max(2000),
});

export const categoryCreateSchema = z.object({
  slug: z.string().trim().min(2).max(60).regex(/^[a-z0-9-]+$/),
  nameEn: z.string().trim().min(2).max(80),
  nameUr: z.string().trim().min(2).max(100),
  description: z.string().trim().min(5).max(300),
  iconName: z.string().trim().min(2).max(40).default('Briefcase'),
});
