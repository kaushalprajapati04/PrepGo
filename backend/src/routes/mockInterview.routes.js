import express from 'express';
import {
  startMockSession,
  getMockSessions,
  getMockSessionById,
  submitMockSession,
} from '../controllers/mockInterview.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(protect);
router.post('/', startMockSession);
router.get('/', getMockSessions);
router.get('/:id', getMockSessionById);
router.post('/:id/submit', submitMockSession);

export default router;
