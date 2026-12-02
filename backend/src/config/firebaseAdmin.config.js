const admin = require('firebase-admin');
const { initializeApp, getApps, getApp, cert } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const path = require('path');
const fs = require('fs');

let isInitialized = false;

const formatPrivateKey = (key) => {
  if (!key) return '';
  return key.replace(/\\n/g, '\n').replace(/^["']|["']$/g, '');
};

const initializeFirebaseAdmin = () => {
  
  if (getApps().length > 0) {
    isInitialized = true;
    return getApp();
  }

  const projectId = process.env.FIREBASE_PROJECT_ID?.trim();
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL?.trim();
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.trim();
  const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH || process.env.GOOGLE_APPLICATION_CREDENTIALS;
  const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;

  try {
    
    if (projectId && clientEmail && privateKey) {
      const app = initializeApp({
        credential: cert({
          projectId,
          clientEmail,
          privateKey: formatPrivateKey(privateKey)
        })
      });
      isInitialized = true;
      console.log('[Firebase Admin] Successfully initialized with environment credentials.');
      return app;
    }

    
    if (serviceAccountPath) {
      const resolvedPath = path.isAbsolute(serviceAccountPath)
        ? serviceAccountPath
        : path.resolve(process.cwd(), serviceAccountPath);

      if (fs.existsSync(resolvedPath)) {
        const serviceAccount = JSON.parse(fs.readFileSync(resolvedPath, 'utf8'));
        const app = initializeApp({
          credential: cert(serviceAccount)
        });
        isInitialized = true;
        console.log(`[Firebase Admin] Successfully initialized from service account file: ${serviceAccountPath}`);
        return app;
      } else {
        console.warn(`[Firebase Admin] Service account file not found at path: ${resolvedPath}`);
      }
    }

    
    if (serviceAccountJson) {
      const serviceAccount = JSON.parse(serviceAccountJson);
      const app = initializeApp({
        credential: cert(serviceAccount)
      });
      isInitialized = true;
      console.log('[Firebase Admin] Successfully initialized from JSON string credential.');
      return app;
    }


    console.warn(
      '\n[Firebase Admin Notice] No Firebase credentials detected in .env.\n' +
      'To enable token verification, please set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL,\n' +
      'and FIREBASE_PRIVATE_KEY in your backend .env file.\n'
    );
  } catch (error) {
    console.error('[Firebase Admin Initialization Error]:', error.message);
  }

  return null;
};

initializeFirebaseAdmin();

const auth = {
  verifyIdToken: (...args) => {
    if (!isInitialized || getApps().length === 0) {
      throw new Error(
        'Firebase Admin SDK is not initialized. Please configure Firebase credentials in your .env file.'
      );
    }
    return getAuth().verifyIdToken(...args);
  },
  getUser: (...args) => {
    if (!isInitialized || getApps().length === 0) {
      throw new Error(
        'Firebase Admin SDK is not initialized. Please configure Firebase credentials in your .env file.'
      );
    }
    return getAuth().getUser(...args);
  },
  updateUser: (...args) => {
    if (!isInitialized || getApps().length === 0) {
      throw new Error(
        'Firebase Admin SDK is not initialized. Please configure Firebase credentials in your .env file.'
      );
    }
    return getAuth().updateUser(...args);
  },
  revokeRefreshTokens: (...args) => {
    if (!isInitialized || getApps().length === 0) {
      throw new Error(
        'Firebase Admin SDK is not initialized. Please configure Firebase credentials in your .env file.'
      );
    }
    return getAuth().revokeRefreshTokens(...args);
  },
  generatePasswordResetLink: (...args) => {
    if (!isInitialized || getApps().length === 0) {
      throw new Error(
        'Firebase Admin SDK is not initialized. Please configure Firebase credentials in your .env file.'
      );
    }
    return getAuth().generatePasswordResetLink(...args);
  }
};

const isFirebaseInitialized = () => {
  return isInitialized && getApps().length > 0;
};

module.exports = {
  admin,
  auth,
  isFirebaseInitialized,
  initializeFirebaseAdmin
};
