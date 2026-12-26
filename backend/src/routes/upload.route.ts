import { Router } from 'express';
import { protect } from '../middleware/auth.middleware';
import { upload } from '../middleware/upload';
import { uploadImage } from "../controllers/upload.controller";

const router = Router();

router.post('/upload', protect, upload.single('file'), uploadImage as any);

export default router;
