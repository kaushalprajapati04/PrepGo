import express from 'express';
import {
  getQuestions,
  submitAnswer,
  submitTestSession,
} from '../controllers/aptitude.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

router.get('/questions', getQuestions);
router.post('/submit', protect, submitAnswer);
router.post('/submit-test', protect, submitTestSession);

export default router;
