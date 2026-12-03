import express from 'express';
import multer from 'multer';
import {
  analyzeResume,
  getHistory,
  getAnalysisById,
} from '../controllers/ats.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB limit
});

const router = express.Router();

router.use(protect);
router.post('/analyze', upload.single('resume'), analyzeResume);
router.get('/history', getHistory);
router.get('/:id', getAnalysisById);

export default router;
