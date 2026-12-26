import { Request, Response } from 'express';
import getPrisma from '../config/prisma';
import { ApiResponse } from '../utils/ApiResponce';
import { ApiError } from '../utils/ApiError';

const prisma = getPrisma();
const ROLES = ['USER', 'MODERATOR', 'ADMIN'] as const;
const authorSelect = { id: true, firstName: true, lastName: true, email: true, role: true };

// GET /api/admin/moderation/posts — newest posts (including private) for moderators to review
export const listPostsForReview = async (req: Request, res: Response): Promise<void> => {
  const take = Math.min(Number(req.query.limit) || 50, 100);
  const posts = await prisma.post.findMany({
    include: { media: true, author: { select: authorSelect }, _count: { select: { likes: true, comments: true } } },
    orderBy: { createdAt: 'desc' },
    take,
  });
  res.status(200).json(new ApiResponse(200, posts, 'Posts for review'));
};

// GET /api/admin/moderation/comments — newest comments for moderators to review
export const listCommentsForReview = async (req: Request, res: Response): Promise<void> => {
  const take = Math.min(Number(req.query.limit) || 50, 100);
  const comments = await prisma.comment.findMany({
    include: { author: { select: authorSelect } },
    orderBy: { createdAt: 'desc' },
    take,
  });
  res.status(200).json(new ApiResponse(200, comments, 'Comments for review'));
};

// PATCH /api/admin/users/:id/role — admin changes a user's role
export const setUserRole = async (req: Request, res: Response): Promise<void> => {
  const { role } = req.body ?? {};
  if (!ROLES.includes(role)) {
    res.status(400).json(new ApiError(400, `role must be one of ${ROLES.join(', ')}`));
    return;
  }

  const existing = await prisma.user.findUnique({ where: { id: req.params.id }, select: { id: true } });
  if (!existing) {
    res.status(404).json(new ApiError(404, 'User not found'));
    return;
  }

  const user = await prisma.user.update({
    where: { id: req.params.id },
    data: { role },
    select: authorSelect,
  });
  res.status(200).json(new ApiResponse(200, user, 'Role updated'));
};
