import { Request, Response, NextFunction } from 'express';
import getPrisma from '../config/prisma';
import { ApiError } from '../utils/ApiError';

export type AppRole = 'USER' | 'MODERATOR' | 'ADMIN';

/** Returns the authorId of the resource the request targets, or null if it doesn't exist. */
export type AuthorLoader = (req: Request) => Promise<string | null>;

/**
 * Allows the request when the logged-in user owns the resource
 * or has one of the given roles. Must run after `protect`.
 */
export const ownerOrRoles = (loadAuthorId: AuthorLoader, ...roles: AppRole[]) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const authorId = await loadAuthorId(req);
      if (!authorId) {
        res.status(404).json(new ApiError(404, 'Resource not found'));
        return;
      }

      const isOwner = authorId === req.user?.id;
      const hasRole = roles.includes(req.user?.role);
      if (!isOwner && !hasRole) {
        res.status(403).json(new ApiError(403, 'You do not have permission to perform this action'));
        return;
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

// Loaders for each kind of content, keyed by route param (or body for the legacy /api/user/post routes)
export const postAuthor: AuthorLoader = async (req) => {
  const id = req.params.postId ?? req.body?.postId;
  if (!id) return null;
  const post = await getPrisma().post.findUnique({ where: { id }, select: { authorId: true } });
  return post?.authorId ?? null;
};

export const commentAuthor: AuthorLoader = async (req) => {
  const comment = await getPrisma().comment.findUnique({
    where: { id: req.params.commentId },
    select: { authorId: true },
  });
  return comment?.authorId ?? null;
};

export const replyAuthor: AuthorLoader = async (req) => {
  const reply = await getPrisma().reply.findUnique({
    where: { id: req.params.replyId },
    select: { authorId: true },
  });
  return reply?.authorId ?? null;
};
