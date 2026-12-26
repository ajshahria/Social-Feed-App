import { Router, Request, Response, NextFunction, RequestHandler } from 'express';
import { protect } from '../middleware/auth.middleware';
import {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from '../controllers/notification.controller';

const wrap = (fn: (req: Request, res: Response) => Promise<void>): RequestHandler =>
  (req: Request, res: Response, next: NextFunction) => { fn(req, res).catch(next); };

const router = Router();

router.use(protect);

router.get('/', wrap(getNotifications));
router.patch('/read-all', wrap(markAllNotificationsRead));
router.patch('/:id/read', wrap(markNotificationRead));

export default router;
