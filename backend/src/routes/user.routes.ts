import { Router } from 'express';
import {  getUser, getUserProfile } from '../controllers/user.controller';
import {protect} from '../middleware/auth.middleware';
import { ownerOrRoles, postAuthor } from '../middleware/authorize';
import { createPost, deletePost, editPost} from '../controllers/user.controller';
import { getPosts } from '../controllers/post.controller';
import { upload } from '../config/multer';

const router = Router();

router.get("/get-profile", protect, getUser as any)
router.get("/get-posts" , protect, getPosts as any)
router.post("/post" , protect, upload.array('files', 4), createPost as any)
router.delete("/post", protect, ownerOrRoles(postAuthor, 'MODERATOR', 'ADMIN'), deletePost as any)
router.put("/post/", protect, upload.array('files', 4), ownerOrRoles(postAuthor), editPost as any)
router.get("/:id", protect, getUserProfile)



export default router;