import express from 'express';
import { getProgress, getAchievements } from '../controllers/progress.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(protect);
router.get('/', getProgress);
router.get('/achievements', getAchievements);

export default router;
