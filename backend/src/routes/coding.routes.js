import express from 'express';
import {
  getQuestions,
  getQuestionById,
  runCode,
  submitCode,
  getSubmissions,
} from '../controllers/coding.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Optional auth middleware: sets req.user if token is present, but doesn't block if absent
const optionalAuth = async (req, res, next) => {
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      const token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || 'prepgo_super_secret_jwt_key_2026_final_year_project_group_165'
      );
      req.user = await User.findById(decoded.id).select('-password');
    } catch (e) {
      // Ignore token failure for public listing
    }
  }
  next();
};

const router = express.Router();

router.get('/questions', optionalAuth, getQuestions);
router.get('/questions/:id', optionalAuth, getQuestionById);
router.post('/run', optionalAuth, runCode);
router.post('/submit', protect, submitCode);
router.get('/submissions', protect, getSubmissions);

export default router;
