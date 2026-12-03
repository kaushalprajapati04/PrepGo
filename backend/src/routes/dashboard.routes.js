import express from 'express';
import { getDashboardOverview, getDashboardActivity } from '../controllers/dashboard.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(protect);
router.get('/overview', getDashboardOverview);
router.get('/activity', getDashboardActivity);

export default router;
