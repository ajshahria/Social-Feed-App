import { Router } from 'express';
import { createReply, deleteReply, getReplies, toggleReplyLike, updateReply } from "../controllers/post.controller"
import {protect} from '../middleware/auth.middleware';
import { ownerOrRoles, replyAuthor } from '../middleware/authorize';

const router = Router();


router.post("/:commentId/replies", protect, createReply)
router.get("/comments/:commentId/replies", protect, getReplies)
router.put("/replies/:replyId", protect, ownerOrRoles(replyAuthor), updateReply)
router.delete("/replies/:replyId", protect, ownerOrRoles(replyAuthor, 'MODERATOR', 'ADMIN'), deleteReply)
router.post("/replies/:replyId/like", protect, toggleReplyLike)


export default router;
