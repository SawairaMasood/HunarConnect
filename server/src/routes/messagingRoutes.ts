import { Router } from 'express';
import { prisma } from '../config/prisma.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import { BadRequestError, ForbiddenError, NotFoundError } from '../utils/errors.js';
import { messageCreateSchema } from '../validators/schemas.js';

export const messagingRouter = Router();

messagingRouter.use(requireAuth);

messagingRouter.get('/conversations', async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = req.user!.id;
    const conversations = await prisma.conversation.findMany({
      where: {
        OR: [{ participantAId: userId }, { participantBId: userId }],
      },
      orderBy: { lastMessageAt: 'desc' },
      include: {
        participantA: { select: { id: true, fullName: true, role: true, district: true, avatarUrl: true } },
        participantB: { select: { id: true, fullName: true, role: true, district: true, avatarUrl: true } },
        messages: {
          take: 1,
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    const formatted = await Promise.all(
      conversations.map(async (c) => {
        const unreadCount = await prisma.message.count({
          where: {
            conversationId: c.id,
            senderId: { not: userId },
            isRead: false,
          },
        });
        const otherUser = c.participantAId === userId ? c.participantB : c.participantA;
        return {
          id: c.id,
          otherUser,
          blockedById: c.blockedById,
          lastMessageAt: c.lastMessageAt,
          lastMessage: c.messages[0] || null,
          unreadCount,
        };
      }),
    );

    res.json({ conversations: formatted });
  } catch (err) {
    next(err);
  }
});

messagingRouter.get('/conversations/:id', async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = req.user!.id;
    const convo = await prisma.conversation.findUnique({
      where: { id: req.params.id },
      include: {
        participantA: { select: { id: true, fullName: true, role: true, district: true, avatarUrl: true } },
        participantB: { select: { id: true, fullName: true, role: true, district: true, avatarUrl: true } },
        messages: {
          orderBy: { createdAt: 'asc' },
          include: {
            sender: { select: { id: true, fullName: true, avatarUrl: true } },
          },
        },
      },
    });
    if (!convo) throw new NotFoundError('Conversation not found.');
    if (convo.participantAId !== userId && convo.participantBId !== userId) {
      throw new ForbiddenError('Not authorized to view this conversation.');
    }

    await prisma.message.updateMany({
      where: {
        conversationId: convo.id,
        senderId: { not: userId },
        isRead: false,
      },
      data: { isRead: true },
    });

    const otherUser = convo.participantAId === userId ? convo.participantB : convo.participantA;
    res.json({
      conversation: {
        id: convo.id,
        otherUser,
        blockedById: convo.blockedById,
        messages: convo.messages,
      },
    });
  } catch (err) {
    next(err);
  }
});

messagingRouter.post('/send', async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = req.user!.id;
    const data = messageCreateSchema.parse(req.body);

    let convo = null;
    if (data.conversationId) {
      convo = await prisma.conversation.findUnique({ where: { id: data.conversationId } });
      if (!convo) throw new NotFoundError('Conversation not found.');
      if (convo.participantAId !== userId && convo.participantBId !== userId) {
        throw new ForbiddenError('Not authorized to send messages in this conversation.');
      }
    } else if (data.recipientId) {
      if (data.recipientId === userId) {
        throw new BadRequestError('Cannot start a conversation with yourself.');
      }
      const [a, b] = [userId, data.recipientId].sort();
      convo = await prisma.conversation.findUnique({
        where: { participantAId_participantBId: { participantAId: a, participantBId: b } },
      });
      if (!convo) {
        const recipient = await prisma.user.findUnique({ where: { id: data.recipientId } });
        if (!recipient) throw new NotFoundError('Recipient user not found.');
        convo = await prisma.conversation.create({
          data: { participantAId: a, participantBId: b },
        });
      }
    } else {
      throw new BadRequestError('Either conversationId or recipientId is required.');
    }

    if (convo.blockedById) {
      throw new ForbiddenError('Messaging is disabled in this blocked conversation.');
    }

    const message = await prisma.message.create({
      data: {
        conversationId: convo.id,
        senderId: userId,
        body: data.body,
        attachmentUrl: data.attachmentUrl ?? null,
      },
      include: {
        sender: { select: { id: true, fullName: true, avatarUrl: true } },
      },
    });

    await prisma.conversation.update({
      where: { id: convo.id },
      data: { lastMessageAt: new Date() },
    });

    const recipientId = convo.participantAId === userId ? convo.participantBId : convo.participantAId;
    await prisma.notification.create({
      data: {
        userId: recipientId,
        type: 'MESSAGE',
        title: `New message from ${req.user!.fullName}`,
        message: data.body.slice(0, 100),
        link: `/messages?conversation=${convo.id}`,
      },
    });

    res.status(201).json({ message, conversationId: convo.id });
  } catch (err) {
    next(err);
  }
});

messagingRouter.post('/conversations/:id/block', async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = req.user!.id;
    const convo = await prisma.conversation.findUnique({ where: { id: req.params.id } });
    if (!convo) throw new NotFoundError('Conversation not found.');
    if (convo.participantAId !== userId && convo.participantBId !== userId) {
      throw new ForbiddenError('Not authorized.');
    }

    const nextBlockedById = convo.blockedById === userId ? null : userId;
    const updated = await prisma.conversation.update({
      where: { id: convo.id },
      data: { blockedById: nextBlockedById },
    });
    res.json({ blockedById: updated.blockedById });
  } catch (err) {
    next(err);
  }
});

messagingRouter.get('/notifications', async (req: AuthenticatedRequest, res, next) => {
  try {
    const notifications = await prisma.notification.findMany({
      where: { userId: req.user!.id },
      orderBy: { createdAt: 'desc' },
      take: 40,
    });
    res.json({
      notifications,
      unreadCount: notifications.filter((n) => !n.isRead).length,
    });
  } catch (err) {
    next(err);
  }
});

messagingRouter.patch('/notifications/:id/read', async (req: AuthenticatedRequest, res, next) => {
  try {
    const existing = await prisma.notification.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new NotFoundError('Notification not found.');
    if (existing.userId !== req.user!.id) throw new ForbiddenError('Not authorized.');
    const updated = await prisma.notification.update({
      where: { id: existing.id },
      data: { isRead: true },
    });
    res.json({ notification: updated });
  } catch (err) {
    next(err);
  }
});

messagingRouter.patch('/notifications/read-all', async (req: AuthenticatedRequest, res, next) => {
  try {
    await prisma.notification.updateMany({
      where: { userId: req.user!.id, isRead: false },
      data: { isRead: true },
    });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});
