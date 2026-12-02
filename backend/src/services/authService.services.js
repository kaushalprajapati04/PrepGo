const { auth } = require('../config/firebaseAdmin.config');

let injectedUserModel = null;

/**
 * Defense-in-depth allowlist matching src/models/user.model.js profile fields.
 * Protected fields (role, firebaseUid, email, isActive, _id) are strictly excluded.
 */
const ALLOWED_PROFILE_FIELDS = Object.freeze([
  'name',
  'profileImage',
  'college',
  'branch',
  'graduationYear',
  'skills',
  'targetRoles'
]);

const tryLoadUserModel = () => {
  if (injectedUserModel) return injectedUserModel;

  const candidatePaths = [
    '../../../src/models/user.model',
    '../models/user.model',
    '../models/User.model',
    '../models/user.models',
    '../models/User',
    '../models/user'
  ];

  for (const modelPath of candidatePaths) {
    try {
      const model = require(modelPath);
      if (model && (typeof model === 'function' || model.modelName === 'User' || model.schema)) {
        injectedUserModel = model;
        console.log(`[AuthService] Automatically loaded User model from: ${modelPath}`);
        return injectedUserModel;
      }
    } catch (err) {
      if (err.code !== 'MODULE_NOT_FOUND') {
        console.warn(`[AuthService Warning] Found model file at ${modelPath} but failed to load:`, err.message);
      }
    }
  }

  return null;
};

const isDatabaseReady = (UserModel) => {
  return Boolean(UserModel && UserModel.db && UserModel.db.readyState === 1);
};

const setUserModel = (model) => {
  injectedUserModel = model;
  console.log('[AuthService] User model successfully registered with AuthService.');
};

const getFirebaseUser = async (uid) => {
  const userRecord = await auth.getUser(uid);
  return {
    uid: userRecord.uid,
    email: userRecord.email,
    emailVerified: userRecord.emailVerified,
    displayName: userRecord.displayName || '',
    photoURL: userRecord.photoURL || '',
    disabled: userRecord.disabled,
    metadata: {
      creationTime: userRecord.metadata.creationTime,
      lastSignInTime: userRecord.metadata.lastSignInTime
    },
    customClaims: userRecord.customClaims || {}
  };
};

const formatUserProfile = (dbDoc, fallback = {}, dbConnected = false, persisted = false) => {
  const doc = dbDoc && typeof dbDoc.toObject === 'function' ? dbDoc.toObject() : dbDoc || {};
  const resolvedName = doc.name ?? fallback.name ?? fallback.displayName ?? '';
  const resolvedImage = doc.profileImage ?? fallback.profileImage ?? fallback.photoURL ?? '';

  return {
    ...(doc._id !== undefined && { _id: doc._id }),
    firebaseUid: doc.firebaseUid || fallback.firebaseUid || fallback.uid,
    email: doc.email || fallback.email || null,
    name: resolvedName,
    displayName: resolvedName,
    profileImage: resolvedImage,
    photoURL: resolvedImage,
    college: doc.college ?? fallback.college ?? '',
    branch: doc.branch ?? fallback.branch ?? '',
    graduationYear: doc.graduationYear ?? fallback.graduationYear ?? null,
    skills: Array.isArray(doc.skills) ? doc.skills : (fallback.skills || []),
    targetRoles: Array.isArray(doc.targetRoles) ? doc.targetRoles : (fallback.targetRoles || []),
    role: doc.role || fallback.role || 'student',
    isActive: doc.isActive !== undefined ? doc.isActive : true,
    ...(doc.createdAt !== undefined && { createdAt: doc.createdAt }),
    ...(doc.updatedAt !== undefined && { updatedAt: doc.updatedAt }),
    isDatabaseConnected: dbConnected,
    isProfilePersisted: persisted
  };
};

const sanitizeProfileUpdates = (updateData = {}) => {
  const mappedInput = { ...updateData };

  // Map auth API field names to teammate's user.model.js schema fields
  if (mappedInput.displayName !== undefined && mappedInput.name === undefined) {
    mappedInput.name = mappedInput.displayName;
  }
  if (mappedInput.photoURL !== undefined && mappedInput.profileImage === undefined) {
    mappedInput.profileImage = mappedInput.photoURL;
  }

  const sanitized = {};
  for (const field of ALLOWED_PROFILE_FIELDS) {
    if (mappedInput[field] !== undefined) {
      sanitized[field] = mappedInput[field];
    }
  }

  return sanitized;
};

const syncUserProfile = async (firebaseUser, additionalData = {}) => {
  const UserModel = tryLoadUserModel();

  const incomingName = additionalData.displayName ?? additionalData.name ?? firebaseUser.displayName;
  const incomingPhoto = additionalData.photoURL ?? additionalData.profileImage ?? firebaseUser.photoURL;

  const dbSyncData = {};
  if (firebaseUser.email) {
    dbSyncData.email = firebaseUser.email;
  }
  if (typeof incomingName === 'string' && incomingName.trim() !== '') {
    dbSyncData.name = incomingName.trim();
  }
  if (typeof incomingPhoto === 'string' && incomingPhoto.trim() !== '') {
    dbSyncData.profileImage = incomingPhoto.trim();
  }

  if (isDatabaseReady(UserModel)) {
    try {
      let userDoc;
      if (typeof UserModel.upsertByFirebaseUid === 'function') {
        userDoc = await UserModel.upsertByFirebaseUid(firebaseUser.uid, dbSyncData);
      } else {
        const updateQuery = {
          $setOnInsert: {
            firebaseUid: firebaseUser.uid,
            role: 'student',
            isActive: true
          }
        };
        if (Object.keys(dbSyncData).length > 0) {
          updateQuery.$set = dbSyncData;
        }
        userDoc = await UserModel.findOneAndUpdate(
          { firebaseUid: firebaseUser.uid },
          updateQuery,
          { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
        );
      }

      return formatUserProfile(userDoc, firebaseUser, true, true);
    } catch (dbError) {
      console.error('[AuthService] Error writing to MongoDB User model:', dbError.message);
      throw dbError;
    }
  }

  return {
    ...formatUserProfile(null, {
      firebaseUid: firebaseUser.uid,
      email: firebaseUser.email,
      name: dbSyncData.name || '',
      profileImage: dbSyncData.profileImage || '',
      role: firebaseUser.role || 'student'
    }, false, false),
    syncedAt: new Date().toISOString(),
    _integrationStatus: 'MongoDB disconnected; serving Firebase-only fallback profile'
  };
};

const getUserProfile = async (uid, tokenClaims = {}) => {
  const UserModel = tryLoadUserModel();
  const dbReady = isDatabaseReady(UserModel);

  let dbProfile = null;
  if (dbReady) {
    try {
      if (typeof UserModel.findByFirebaseUid === 'function') {
        dbProfile = await UserModel.findByFirebaseUid(uid).lean();
      } else {
        dbProfile = await UserModel.findOne({ firebaseUid: uid }).lean();
      }
    } catch (err) {
      console.warn('[AuthService] Could not retrieve user from MongoDB:', err.message);
    }
  }

  let firebaseRecord = null;
  try {
    firebaseRecord = await getFirebaseUser(uid);
  } catch {
    firebaseRecord = {
      uid,
      email: tokenClaims.email,
      displayName: tokenClaims.displayName,
      photoURL: tokenClaims.photoURL
    };
  }

  return formatUserProfile(
    dbProfile,
    {
      firebaseUid: uid,
      email: firebaseRecord.email || tokenClaims.email,
      name: firebaseRecord.displayName || tokenClaims.displayName || '',
      profileImage: firebaseRecord.photoURL || tokenClaims.photoURL || '',
      role: tokenClaims.role || 'student'
    },
    dbReady,
    Boolean(dbProfile)
  );
};

const updateUserProfile = async (uid, updateData = {}, tokenClaims = {}) => {
  const sanitizedUpdates = sanitizeProfileUpdates(updateData);

  const firebaseUpdates = {};
  if (sanitizedUpdates.name !== undefined) {
    firebaseUpdates.displayName = sanitizedUpdates.name;
  }
  if (sanitizedUpdates.profileImage !== undefined) {
    firebaseUpdates.photoURL = sanitizedUpdates.profileImage;
  }

  if (Object.keys(firebaseUpdates).length > 0) {
    try {
      await auth.updateUser(uid, firebaseUpdates);
    } catch (fbErr) {
      console.warn('[AuthService] Firebase Auth profile update notice:', fbErr.message);
    }
  }

  const UserModel = tryLoadUserModel();
  if (isDatabaseReady(UserModel)) {
    if (Object.keys(sanitizedUpdates).length === 0) {
      return getUserProfile(uid, tokenClaims);
    }

    let insertEmail = tokenClaims?.email;
    if (!insertEmail) {
      try {
        const fbUser = await getFirebaseUser(uid);
        insertEmail = fbUser.email;
      } catch {
        // Proceed without email if unavailable
      }
    }

    const setOnInsert = {
      firebaseUid: uid,
      role: 'student',
      isActive: true,
      ...(insertEmail ? { email: insertEmail } : {})
    };

    const updatedDoc = await UserModel.findOneAndUpdate(
      { firebaseUid: uid },
      {
        $set: sanitizedUpdates,
        $setOnInsert: setOnInsert
      },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );

    if (updatedDoc) {
      return formatUserProfile(updatedDoc, tokenClaims, true, true);
    }
  }

  return {
    ...formatUserProfile(null, {
      firebaseUid: uid,
      email: tokenClaims?.email || null,
      ...sanitizedUpdates
    }, false, false),
    updatedAt: new Date().toISOString(),
    _integrationStatus: 'MongoDB disconnected; serving Firebase-only fallback profile'
  };
};

const revokeUserSessions = async (uid) => {
  await auth.revokeRefreshTokens(uid);
  return {
    revokedAt: new Date().toISOString()
  };
};

const generatePasswordResetLink = async (email) => {
  const resetLink = await auth.generatePasswordResetLink(email);
  return resetLink;
};

module.exports = {
  ALLOWED_PROFILE_FIELDS,
  setUserModel,
  tryLoadUserModel,
  isDatabaseReady,
  sanitizeProfileUpdates,
  getFirebaseUser,
  syncUserProfile,
  getUserProfile,
  updateUserProfile,
  revokeUserSessions,
  generatePasswordResetLink
};
