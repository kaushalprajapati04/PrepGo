import express from 'express';
import { globalSearch } from '../controllers/search.controller.js';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const optionalAuth = async (req, res, next) => {
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      const token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || 'prepgo_super_secret_jwt_key_2026_final_year_project_group_165'
      );
      req.user = await User.findById(decoded.id).select('-password');
    } catch (e) {}
  }
  next();
};

const router = express.Router();

router.get('/', optionalAuth, globalSearch);

export default router;
