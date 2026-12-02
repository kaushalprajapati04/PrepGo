const sendSuccess = (res, statusCode = 200, message = 'Success', data = null) => {
  const response = {
    success: true,
    message,
    ...(data !== null && { data })
  };
  return res.status(statusCode).json(response);
};

const sendError = (res, statusCode = 500, message = 'An unexpected error occurred', errorCode = 'SERVER_ERROR', details = null) => {
  const response = {
    success: false,
    message,
    error: {
      code: errorCode,
      ...(details !== null && { details })
    }
  };
  return res.status(statusCode).json(response);
};

const handleFirebaseError = (error, res) => {
  const code = error?.code || '';
  const message = error?.message || '';

  if (code === 'auth/id-token-expired') {
    return sendError(
      res,
      401,
      'Firebase ID token has expired. Please refresh your session on the client.',
      'TOKEN_EXPIRED'
    );
  }

  if (code === 'auth/id-token-revoked') {
    return sendError(
      res,
      401,
      'Firebase ID token has been revoked. Please sign in again.',
      'TOKEN_REVOKED'
    );
  }

  if (
    code === 'auth/argument-error' ||
    code === 'auth/invalid-id-token' ||
    message.includes('Decoding Firebase ID token failed')
  ) {
    return sendError(
      res,
      401,
      'The provided authentication token is invalid or malformed.',
      'INVALID_TOKEN'
    );
  }

  if (code === 'auth/user-not-found') {
    return sendError(
      res,
      404,
      'No user account was found with the specified credentials.',
      'USER_NOT_FOUND'
    );
  }

  if (code === 'auth/user-disabled') {
    return sendError(
      res,
      403,
      'This user account has been disabled. Please contact support.',
      'USER_DISABLED'
    );
  }

  if (code === 'auth/email-already-exists') {
    return sendError(
      res,
      409,
      'The provided email address is already in use by another account.',
      'EMAIL_ALREADY_EXISTS'
    );
  }

  if (code === 'auth/invalid-email') {
    return sendError(
      res,
      400,
      'The provided email address is not valid.',
      'INVALID_EMAIL'
    );
  }

  if (
    code === 'auth/project-not-found' ||
    code === 'auth/insufficient-permission' ||
    code === 'app/invalid-credential'
  ) {
    console.error('[Firebase Config Error]:', message);
    return sendError(
      res,
      500,
      'Authentication service configuration issue. Please check Firebase Admin credentials.',
      'FIREBASE_CONFIGURATION_ERROR'
    );
  }

  if (message.includes('Firebase Admin SDK is not initialized') || message.includes('Firebase credentials')) {
    return sendError(
      res,
      500,
      'Authentication service is currently unconfigured. Server requires Firebase credentials in .env.',
      'FIREBASE_NOT_CONFIGURED'
    );
  }

  if (error?.name === 'ValidationError') {
    return sendError(
      res,
      400,
      error.message || 'Database validation error occurred.',
      'VALIDATION_ERROR',
      error.errors
    );
  }

  console.error('[Auth Firebase Error]:', error);
  return sendError(
    res,
    500,
    'An authentication error occurred while processing your request.',
    'FIREBASE_AUTH_ERROR'
  );
};

module.exports = {
  sendSuccess,
  sendError,
  handleFirebaseError
};
