const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController.controllers');
const { verifyFirebaseToken } = require('../middleware/verifyFirebaseToken.middleware');
const {
  validateForgotPassword,
  validateRegisterOrSync,
  validateProfileUpdate
} = require('../middleware/validateAuth.middleware');
const {
  authRateLimiter,
  strictAuthRateLimiter
} = require('../middleware/authRateLimiter.middleware');

router.post(
  '/register',
  authRateLimiter,
  verifyFirebaseToken,
  validateRegisterOrSync,
  authController.register
);

router.post(
  '/login',
  authRateLimiter,
  verifyFirebaseToken,
  authController.login
);

router.get(
  '/me',
  verifyFirebaseToken,
  authController.getMe
);

router.get(
  '/verify',
  verifyFirebaseToken,
  authController.verifyToken
);

router.patch(
  '/profile',
  verifyFirebaseToken,
  validateProfileUpdate,
  authController.updateProfile
);

router.post(
  '/logout',
  verifyFirebaseToken,
  authController.logout
);

router.post(
  '/forgot-password',
  strictAuthRateLimiter,
  validateForgotPassword,
  authController.forgotPassword
);

module.exports = router;
