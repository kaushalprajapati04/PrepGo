const { auth, isFirebaseInitialized } = require('../config/firebaseAdmin.config');
const { sendError, handleFirebaseError } = require('../utils/authErrors.utils');

const verifyFirebaseToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return sendError(
        res,
        401,
        'Access denied. Missing Authorization header.',
        'MISSING_AUTH_HEADER'
      );
    }

    if (!authHeader.startsWith('Bearer ')) {
      return sendError(
        res,
        401,
        'Invalid Authorization format. Expected format: Bearer <token>',
        'MALFORMED_AUTH_HEADER'
      );
    }

    const token = authHeader.substring(7).trim();
    if (!token) {
      return sendError(
        res,
        401,
        'Access denied. Bearer token is empty.',
        'EMPTY_TOKEN'
      );
    }

    if (!isFirebaseInitialized()) {
      return sendError(
        res,
        500,
        'Authentication service is currently unconfigured. Server requires Firebase credentials in .env.',
        'FIREBASE_NOT_CONFIGURED'
      );
    }

    const decodedToken = await auth.verifyIdToken(token, true);

    req.user = {
      uid: decodedToken.uid,
      email: decodedToken.email || null,
      emailVerified: decodedToken.email_verified || false,
      displayName: decodedToken.name || null,
      photoURL: decodedToken.picture || null,
      role: decodedToken.role || 'student', // Default role for PrepGo platform
      authTime: decodedToken.auth_time,
      firebase: decodedToken.firebase
    };

    next();
  } catch (error) {
    return handleFirebaseError(error, res);
  }
};

module.exports = {
  verifyFirebaseToken
};
