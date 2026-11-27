import { Router } from 'express';
import { prisma } from '../config/prisma.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import { uploadMiddleware } from '../middleware/upload.js';
import { BadRequestError } from '../utils/errors.js';
import { contactSchema, reportCreateSchema } from '../validators/schemas.js';

export const uploadAndPublicRouter = Router();

uploadAndPublicRouter.post('/uploads', requireAuth, uploadMiddleware.single('file'), (req: AuthenticatedRequest, res, next) => {
  try {
    if (!req.file) {
      throw new BadRequestError('No file provided.');
    }
    res.status(201).json({
      url: `/uploads/${req.file.filename}`,
      mimeType: req.file.mimetype,
      size: req.file.size,
    });
  } catch (err) {
    next(err);
  }
});

uploadAndPublicRouter.post('/reports', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const data = reportCreateSchema.parse(req.body);
    const report = await prisma.report.create({
      data: {
        reporterId: req.user!.id,
        targetType: data.targetType,
        targetId: data.targetId,
        reason: data.reason,
        details: data.details,
      },
    });
    res.status(201).json({ report });
  } catch (err) {
    next(err);
  }
});

uploadAndPublicRouter.post('/contact', async (req, res, next) => {
  try {
    const data = contactSchema.parse(req.body);
    const inquiry = await prisma.contactInquiry.create({ data });
    res.status(201).json({
      inquiryId: inquiry.id,
      message: 'Thank you. Your message has been recorded for our community support team.',
    });
  } catch (err) {
    next(err);
  }
});

uploadAndPublicRouter.post('/opportunity-alerts', async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const district = String(req.body.district || 'All Pakistan').trim();
    const category = String(req.body.category || 'All Skills').trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new BadRequestError('Please enter a valid email address.');
    }
    const inquiry = await prisma.contactInquiry.create({
      data: {
        name: 'Opportunity Alert Subscriber',
        email,
        subject: '[Opportunity Alert Subscription]',
        message: `Subscribed for verified opportunity alerts — District: ${district}, Category: ${category}`,
      },
    });
    res.status(201).json({
      id: inquiry.id,
      message: 'You are registered for notifications when verified opportunities are published.',
    });
  } catch (err) {
    next(err);
  }
});
