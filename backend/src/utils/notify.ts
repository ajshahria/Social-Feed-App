import getPrisma from '../config/prisma';

type NotificationType = 'LIKE' | 'COMMENT' | 'REPLY';

/** Records an in-app notification. Never notifies users about their own actions. */
export const notify = async (data: {
  recipientId: string;
  actorId: string;
  type: NotificationType;
  postId?: string;
  commentId?: string;
}): Promise<void> => {
  if (data.recipientId === data.actorId) return;
  try {
    await getPrisma().notification.create({ data });
  } catch (err) {
    // A failed notification must not fail the like/comment itself
    console.error('notify error:', err);
  }
};
