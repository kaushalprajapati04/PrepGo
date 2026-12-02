const { sendError } = require('../utils/authErrors.utils');

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

const isValidUrl = (string) => {
  if (!string || typeof string !== 'string') return false;
  try {
    const url = new URL(string);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
};

const validateForgotPassword = (req, res, next) => {
  const { email } = req.body;

  if (!email || typeof email !== 'string' || !email.trim()) {
    return sendError(
      res,
      400,
      'Email address is required.',
      'VALIDATION_ERROR',
      { field: 'email', reason: 'Email cannot be empty' }
    );
  }

  const normalizedEmail = email.trim().toLowerCase();

  if (!EMAIL_REGEX.test(normalizedEmail)) {
    return sendError(
      res,
      400,
      'Invalid email format. Please provide a valid email address.',
      'VALIDATION_ERROR',
      { field: 'email', reason: 'Email format does not match standard pattern' }
    );
  }

  req.body.email = normalizedEmail;
  next();
};

const validateRegisterOrSync = (req, res, next) => {
  const body = req.body || {};

  const forbiddenKeys = ['role', 'uid', 'firebaseUid', 'email', 'isAdmin', 'admin'];
  const presentForbidden = forbiddenKeys.filter((key) => key in body);

  if (presentForbidden.length > 0) {
    return sendError(
      res,
      400,
      `Cannot supply protected fields in request body: ${presentForbidden.join(', ')}. Identity is verified exclusively via Firebase ID token.`,
      'FORBIDDEN_FIELDS_ERROR'
    );
  }

  if (body.displayName !== undefined) {
    if (typeof body.displayName !== 'string' || body.displayName.trim().length > 100) {
      return sendError(
        res,
        400,
        'Display name must be a string up to 100 characters.',
        'VALIDATION_ERROR',
        { field: 'displayName' }
      );
    }
  }

  if (body.photoURL !== undefined && body.photoURL !== '') {
    if (!isValidUrl(body.photoURL)) {
      return sendError(
        res,
        400,
        'Photo URL must be a valid HTTP/HTTPS URL.',
        'VALIDATION_ERROR',
        { field: 'photoURL' }
      );
    }
  }

  next();
};

const validateProfileUpdate = (req, res, next) => {
  const body = req.body;

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return sendError(
      res,
      400,
      'Request body must be a valid JSON object.',
      'INVALID_PAYLOAD'
    );
  }

  const keys = Object.keys(body);
  if (keys.length === 0) {
    return sendError(
      res,
      400,
      'Update payload cannot be empty. Please provide at least one field to update.',
      'EMPTY_UPDATE_PAYLOAD'
    );
  }

  const protectedFields = [
    'role',
    'uid',
    'firebaseUid',
    'email',
    '_id',
    'id',
    'createdAt',
    'updatedAt',
    'emailVerified',
    'isActive',
    'admin',
    'isAdmin',
    'password',
    'authTime',
    'firebase'
  ];

  const attemptedProtected = keys.filter((key) => protectedFields.includes(key));
  if (attemptedProtected.length > 0) {
    return sendError(
      res,
      400,
      `Modification of protected field(s) (${attemptedProtected.join(', ')}) is forbidden. User roles and core identifiers cannot be altered.`,
      'PROTECTED_FIELD_VIOLATION'
    );
  }

  const allowedFields = [
    'displayName',
    'photoURL',
    'phoneNumber',
    'bio',
    'headline',
    'skills',
    'githubUrl',
    'linkedinUrl',
    'portfolioUrl',
    'targetRoles',
    'graduationYear',
    'college',
    'branch'
  ];

  const invalidFields = keys.filter((key) => !allowedFields.includes(key));
  if (invalidFields.length > 0) {
    return sendError(
      res,
      400,
      `Unrecognized or disallowed field(s) in profile update: ${invalidFields.join(', ')}.`,
      'UNKNOWN_FIELD_ERROR',
      { allowedFields }
    );
  }

  if (body.displayName !== undefined) {
    if (typeof body.displayName !== 'string' || body.displayName.trim().length === 0 || body.displayName.length > 100) {
      return sendError(
        res,
        400,
        'displayName must be a non-empty string with maximum 100 characters.',
        'VALIDATION_ERROR',
        { field: 'displayName' }
      );
    }
    body.displayName = body.displayName.trim();
  }

  if (body.phoneNumber !== undefined && body.phoneNumber !== null && body.phoneNumber !== '') {
    if (typeof body.phoneNumber !== 'string' || !/^\+?[0-9\s\-()]{7,20}$/.test(body.phoneNumber.trim())) {
      return sendError(
        res,
        400,
        'phoneNumber must be a valid phone number string (7-20 digits).',
        'VALIDATION_ERROR',
        { field: 'phoneNumber' }
      );
    }
  }

  if (body.bio !== undefined) {
    if (typeof body.bio !== 'string' || body.bio.length > 1000) {
      return sendError(
        res,
        400,
        'bio must be a string with maximum 1000 characters.',
        'VALIDATION_ERROR',
        { field: 'bio' }
      );
    }
  }

  if (body.headline !== undefined) {
    if (typeof body.headline !== 'string' || body.headline.trim().length === 0 || body.headline.trim().length > 150) {
      return sendError(
        res,
        400,
        'headline must be a non-empty string with maximum 150 characters.',
        'VALIDATION_ERROR',
        { field: 'headline' }
      );
    }
    body.headline = body.headline.trim();
  }

  if (body.college !== undefined) {
    if (typeof body.college !== 'string' || body.college.trim().length === 0 || body.college.trim().length > 200) {
      return sendError(
        res,
        400,
        'college must be a non-empty string with maximum 200 characters.',
        'VALIDATION_ERROR',
        { field: 'college' }
      );
    }
    body.college = body.college.trim();
  }

  if (body.branch !== undefined) {
    if (typeof body.branch !== 'string' || body.branch.trim().length === 0 || body.branch.trim().length > 120) {
      return sendError(
        res,
        400,
        'branch must be a non-empty string with maximum 120 characters.',
        'VALIDATION_ERROR',
        { field: 'branch' }
      );
    }
    body.branch = body.branch.trim();
  }

  if (body.skills !== undefined) {
    if (!Array.isArray(body.skills)) {
      return sendError(
        res,
        400,
        'skills must be an array of skill names.',
        'VALIDATION_ERROR',
        { field: 'skills' }
      );
    }
    const hasInvalidSkill = body.skills.some((s) => typeof s !== 'string' || s.trim().length === 0);
    if (hasInvalidSkill) {
      return sendError(
        res,
        400,
        'Each item in skills must be a non-empty string.',
        'VALIDATION_ERROR',
        { field: 'skills' }
      );
    }
    body.skills = body.skills.map((s) => s.trim());
  }

  if (body.targetRoles !== undefined) {
    if (!Array.isArray(body.targetRoles)) {
      return sendError(
        res,
        400,
        'targetRoles must be an array of strings.',
        'VALIDATION_ERROR',
        { field: 'targetRoles' }
      );
    }
    const hasInvalidRole = body.targetRoles.some((r) => typeof r !== 'string' || r.trim().length === 0);
    if (hasInvalidRole) {
      return sendError(
        res,
        400,
        'Each item in targetRoles must be a non-empty string.',
        'VALIDATION_ERROR',
        { field: 'targetRoles' }
      );
    }
    body.targetRoles = body.targetRoles.map((r) => r.trim());
  }

  const urlFields = ['photoURL', 'githubUrl', 'linkedinUrl', 'portfolioUrl'];
  for (const urlField of urlFields) {
    if (body[urlField] !== undefined && body[urlField] !== null && body[urlField] !== '') {
      if (!isValidUrl(body[urlField])) {
        return sendError(
          res,
          400,
          `${urlField} must be a valid URL starting with http:// or https://`,
          'VALIDATION_ERROR',
          { field: urlField }
        );
      }
    }
  }

  if (body.graduationYear !== undefined && body.graduationYear !== null) {
    const year = Number(body.graduationYear);
    if (!Number.isInteger(year) || year < 1990 || year > 2100) {
      return sendError(
        res,
        400,
        'graduationYear must be a valid 4-digit year (e.g. 2026).',
        'VALIDATION_ERROR',
        { field: 'graduationYear' }
      );
    }
  }

  next();
};

module.exports = {
  EMAIL_REGEX,
  isValidUrl,
  validateForgotPassword,
  validateRegisterOrSync,
  validateProfileUpdate
};
