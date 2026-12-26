import { Request, Response } from 'express';
import getPrisma from '../config/prisma';
import { ApiResponse } from '../utils/ApiResponce';
import { ApiError } from '../utils/ApiError';

const prisma = getPrisma();

// GET /api/notifications — latest 30 for the logged-in user + unread count
export const getNotifications = async (req: Request, res: Response): Promise<void> => {
  const recipientId = req.user.id;
  const [notifications, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where: { recipientId },
      include: { actor: { select: { id: true, firstName: true, lastName: true, profileImage: true } } },
      orderBy: { createdAt: 'desc' },
      take: 30,
    }),
    prisma.notification.count({ where: { recipientId, read: false } }),
  ]);
  res.status(200).json(new ApiResponse(200, { notifications, unreadCount }, 'Notifications fetched'));
};

// PATCH /api/notifications/:id/read
export const markNotificationRead = async (req: Request, res: Response): Promise<void> => {
  const { count } = await prisma.notification.updateMany({
    where: { id: req.params.id, recipientId: req.user.id },
    data: { read: true },
  });
  if (count === 0) {
    res.status(404).json(new ApiError(404, 'Notification not found'));
    return;
  }
  res.status(200).json(new ApiResponse(200, null, 'Notification marked as read'));
};

// PATCH /api/notifications/read-all
export const markAllNotificationsRead = async (req: Request, res: Response): Promise<void> => {
  const { count } = await prisma.notification.updateMany({
    where: { recipientId: req.user.id, read: false },
    data: { read: true },
  });
  res.status(200).json(new ApiResponse(200, { updated: count }, 'All notifications marked as read'));
};
