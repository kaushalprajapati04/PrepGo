const authService = require('../services/authService.services');
const { isFirebaseInitialized } = require('../config/firebaseAdmin.config');
const { sendSuccess, sendError, handleFirebaseError } = require('../utils/authErrors.utils');

const register = async (req, res) => {
  try {
    const verifiedUser = req.user; 
    const additionalData = req.body || {};

    const syncedUser = await authService.syncUserProfile(verifiedUser, additionalData);

    return sendSuccess(
      res,
      201,
      'User registered and synchronized successfully.',
      {
        user: syncedUser
      }
    );
  } catch (error) {
    return handleFirebaseError(error, res);
  }
};

const login = async (req, res) => {
  try {
    const verifiedUser = req.user; 
    const userProfile = await authService.syncUserProfile(verifiedUser);

    return sendSuccess(
      res,
      200,
      'User authenticated and session established successfully.',
      {
        user: userProfile
      }
    );
  } catch (error) {
    return handleFirebaseError(error, res);
  }
};


const getMe = async (req, res) => {
  try {
    const { uid } = req.user;
    const profile = await authService.getUserProfile(uid, req.user);

    return sendSuccess(
      res,
      200,
      'Current authenticated user retrieved successfully.',
      {
        user: profile
      }
    );
  } catch (error) {
    return handleFirebaseError(error, res);
  }
};


const verifyToken = async (req, res) => {
  try {
    return sendSuccess(
      res,
      200,
      'Token is valid.',
      {
        valid: true,
        user: {
          uid: req.user.uid,
          email: req.user.email,
          role: req.user.role,
          displayName: req.user.displayName,
          emailVerified: req.user.emailVerified
        }
      }
    );
  } catch (error) {
    return handleFirebaseError(error, res);
  }
};

const updateProfile = async (req, res) => {
  try {
    const { uid } = req.user;
    const updateData = req.body; 

    const updatedProfile = await authService.updateUserProfile(uid, updateData, req.user);

    return sendSuccess(
      res,
      200,
      'User profile updated successfully.',
      {
        user: updatedProfile
      }
    );
  } catch (error) {
    return handleFirebaseError(error, res);
  }
};

const logout = async (req, res) => {
  try {
    const { uid } = req.user;
    await authService.revokeUserSessions(uid);

    return sendSuccess(
      res,
      200,
      'User logged out successfully. Active refresh tokens have been revoked.',
      {
        loggedOut: true,
        uid
      }
    );
  } catch (error) {
    return handleFirebaseError(error, res);
  }
};

const forgotPassword = async (req, res) => {
  try {
    if (!isFirebaseInitialized()) {
      return sendError(
        res,
        500,
        'Authentication service is currently unconfigured. Server requires Firebase credentials in .env.',
        'FIREBASE_NOT_CONFIGURED'
      );
    }

    const { email } = req.body; 
    const resetLink = await authService.generatePasswordResetLink(email);

    if (process.env.NODE_ENV !== 'production') {
      console.log(`[Auth] Password reset link generated for ${email}: ${resetLink}`);
    }

    return sendSuccess(
      res,
      200,
      'If an account exists with this email, a password reset link has been processed.',
      process.env.NODE_ENV === 'development' ? { devResetLink: resetLink } : null
    );
  } catch (error) {
    
    if (error?.code === 'auth/user-not-found') {
      return sendSuccess(
        res,
        200,
        'If an account exists with this email, a password reset link has been processed.'
      );
    }
    return handleFirebaseError(error, res);
  }
};

module.exports = {
  register,
  login,
  getMe,
  verifyToken,
  updateProfile,
  logout,
  forgotPassword
};
