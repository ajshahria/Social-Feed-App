import { Router, Request, Response, NextFunction, RequestHandler } from 'express';
import { protect, restrictTo } from '../middleware/auth.middleware';
import { listPostsForReview, listCommentsForReview, setUserRole } from '../controllers/admin.controller';

// Forward async errors to the error handler
const wrap = (fn: (req: Request, res: Response) => Promise<void>): RequestHandler =>
  (req: Request, res: Response, next: NextFunction) => { fn(req, res).catch(next); };

const router = Router();

router.use(protect);

router.get('/moderation/posts', restrictTo('MODERATOR', 'ADMIN'), wrap(listPostsForReview));
router.get('/moderation/comments', restrictTo('MODERATOR', 'ADMIN'), wrap(listCommentsForReview));
router.patch('/users/:id/role', restrictTo('ADMIN'), wrap(setUserRole));

export default router;
