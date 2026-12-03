const mongoose = require('mongoose');
const {
  MODEL_NAMES,
  USER_ROLE_VALUES,
  GRADUATION_YEAR_BOUNDS,
  DEFAULTS,
  EMAIL_REGEX,
} = require('../database/database.constants');


const AUTH_UPDATABLE_FIELDS = Object.freeze([
  'name',
  'email',
  'profileImage',
  'college',
  'branch',
  'graduationYear',
  'skills',
  'targetRoles',
]);

const userSchema = new mongoose.Schema(
  {
    firebaseUid: {
      type: String,
      required: [true, 'Firebase UID is required'],
      unique: true, // Creates the unique index on firebaseUid
      trim: true,
    },
    name: {
      type: String,
      trim: true,
      maxlength: [120, 'Name cannot exceed 120 characters'],
      default: '',
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
      lowercase: true,
      match: [EMAIL_REGEX, 'Please provide a valid email address'],
    },
    profileImage: {
      type: String,
      trim: true,
      default: '',
    },
    college: {
      type: String,
      trim: true,
      maxlength: [200, 'College name cannot exceed 200 characters'],
      default: '',
    },
    branch: {
      type: String,
      trim: true,
      maxlength: [120, 'Branch cannot exceed 120 characters'],
      default: '',
    },
    graduationYear: {
      type: Number,
      min: [
        GRADUATION_YEAR_BOUNDS.MIN,
        `Graduation year must be at least ${GRADUATION_YEAR_BOUNDS.MIN}`,
      ],
      max: [
        GRADUATION_YEAR_BOUNDS.MAX,
        `Graduation year cannot exceed ${GRADUATION_YEAR_BOUNDS.MAX}`,
      ],
    },
    skills: {
      type: [{ type: String, trim: true }],
      default: [],
    },
    targetRoles: {
      type: [{ type: String, trim: true }],
      default: [],
    },
    role: {
      type: String,
      enum: {
        values: USER_ROLE_VALUES,
        message: `Role must be one of: ${USER_ROLE_VALUES.join(', ')}`,
      },
      default: DEFAULTS.USER_ROLE,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);


userSchema.index({ email: 1 });


userSchema.statics.findByFirebaseUid = function findByFirebaseUid(firebaseUid) {
  if (!firebaseUid || typeof firebaseUid !== 'string') {
    return Promise.resolve(null);
  }
  return this.findOne({ firebaseUid: firebaseUid.trim() });
};


userSchema.statics.upsertByFirebaseUid = async function upsertByFirebaseUid(
  firebaseUid,
  profileData = {}
) {
  if (!firebaseUid || typeof firebaseUid !== 'string' || !firebaseUid.trim()) {
    throw new Error('firebaseUid is required to upsert a user profile.');
  }

  const normalizedUid = firebaseUid.trim();
  const safeSet = {};

  for (const field of AUTH_UPDATABLE_FIELDS) {
    if (profileData[field] !== undefined) {
      safeSet[field] = profileData[field];
    }
  }

  const updateQuery = {
    $setOnInsert: {
      firebaseUid: normalizedUid,
      role: DEFAULTS.USER_ROLE,
      isActive: true,
    },
  };

  if (Object.keys(safeSet).length > 0) {
    updateQuery.$set = safeSet;
  }

  return this.findOneAndUpdate({ firebaseUid: normalizedUid }, updateQuery, {
    new: true,
    upsert: true,
    runValidators: true,
    setDefaultsOnInsert: true,
  });
};

module.exports =
  mongoose.models[MODEL_NAMES.USER] || mongoose.model(MODEL_NAMES.USER, userSchema);
