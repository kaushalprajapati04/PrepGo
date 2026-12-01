

const MODEL_NAMES = Object.freeze({
  USER: 'User',
  RESUME: 'Resume',
  ATS_REPORT: 'ATSReport',
  PROGRESS: 'Progress',
});

const USER_ROLES = Object.freeze({
  STUDENT: 'student',
  ADMIN: 'admin',
});

const USER_ROLE_VALUES = Object.freeze(Object.values(USER_ROLES));

const RESUME_TEMPLATES = Object.freeze({
  CLASSIC: 'classic',
  MODERN: 'modern',
  MINIMAL: 'minimal',
  PROFESSIONAL: 'professional',
});

const RESUME_TEMPLATE_VALUES = Object.freeze(Object.values(RESUME_TEMPLATES));

const SCORE_BOUNDS = Object.freeze({
  MIN: 0,
  MAX: 100,
});

const GRADUATION_YEAR_BOUNDS = Object.freeze({
  MIN: 1990,
  MAX: 2100,
});

const DEFAULTS = Object.freeze({
  USER_ROLE: USER_ROLES.STUDENT,
  RESUME_TITLE: 'Untitled Resume',
  RESUME_TEMPLATE: RESUME_TEMPLATES.CLASSIC,
});


const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

module.exports = {
  MODEL_NAMES,
  USER_ROLES,
  USER_ROLE_VALUES,
  RESUME_TEMPLATES,
  RESUME_TEMPLATE_VALUES,
  SCORE_BOUNDS,
  GRADUATION_YEAR_BOUNDS,
  DEFAULTS,
  EMAIL_REGEX,
};
