const mongoose = require('mongoose');
const {
  MODEL_NAMES,
  RESUME_TEMPLATE_VALUES,
  DEFAULTS,
  EMAIL_REGEX,
} = require('../database/database.constants');


const personalInfoSchema = new mongoose.Schema(
  {
    fullName: { type: String, trim: true, maxlength: 120 },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      validate: {
        validator: (value) => !value || EMAIL_REGEX.test(value),
        message: 'Please provide a valid email address',
      },
    },
    phone: { type: String, trim: true, maxlength: 30 },
    location: { type: String, trim: true, maxlength: 120 },
    linkedin: { type: String, trim: true, maxlength: 300 },
    github: { type: String, trim: true, maxlength: 300 },
    portfolio: { type: String, trim: true, maxlength: 300 },
  },
  { _id: false }
);

const educationSchema = new mongoose.Schema({
  institution: { type: String, trim: true, maxlength: 200 },
  degree: { type: String, trim: true, maxlength: 150 },
  fieldOfStudy: { type: String, trim: true, maxlength: 150 },
  startDate: { type: String, trim: true, maxlength: 40 },
  endDate: { type: String, trim: true, maxlength: 40 },
  isCurrent: { type: Boolean, default: false },
  gpa: { type: String, trim: true, maxlength: 30 },
  description: { type: String, trim: true, maxlength: 1000 },
});

const experienceSchema = new mongoose.Schema({
  company: { type: String, trim: true, maxlength: 150 },
  role: { type: String, trim: true, maxlength: 150 },
  location: { type: String, trim: true, maxlength: 120 },
  startDate: { type: String, trim: true, maxlength: 40 },
  endDate: { type: String, trim: true, maxlength: 40 },
  isCurrent: { type: Boolean, default: false },
  description: { type: String, trim: true, maxlength: 2000 },
  highlights: {
    type: [{ type: String, trim: true }],
    default: [],
  },
});

const projectSchema = new mongoose.Schema({
  name: { type: String, trim: true, maxlength: 150 },
  description: { type: String, trim: true, maxlength: 2000 },
  techStack: {
    type: [{ type: String, trim: true }],
    default: [],
  },
  link: { type: String, trim: true, maxlength: 300 },
  githubUrl: { type: String, trim: true, maxlength: 300 },
  highlights: {
    type: [{ type: String, trim: true }],
    default: [],
  },
});

const certificationSchema = new mongoose.Schema({
  name: { type: String, trim: true, maxlength: 200 },
  issuer: { type: String, trim: true, maxlength: 150 },
  issueDate: { type: String, trim: true, maxlength: 40 },
  credentialUrl: { type: String, trim: true, maxlength: 300 },
});

const resumeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: MODEL_NAMES.USER,
      required: [true, 'User ID is required'],
    },
    title: {
      type: String,
      trim: true,
      maxlength: [150, 'Resume title cannot exceed 150 characters'],
      default: DEFAULTS.RESUME_TITLE,
    },
    personalInfo: {
      type: personalInfoSchema,
      default: () => ({}),
    },
    summary: {
      type: String,
      trim: true,
      maxlength: [2000, 'Summary cannot exceed 2000 characters'],
      default: '',
    },
    education: {
      type: [educationSchema],
      default: [],
    },
    experience: {
      type: [experienceSchema],
      default: [],
    },
    projects: {
      type: [projectSchema],
      default: [],
    },
    skills: {
      type: [{ type: String, trim: true }],
      default: [],
    },
    certifications: {
      type: [certificationSchema],
      default: [],
    },
    template: {
      type: String,
      enum: {
        values: RESUME_TEMPLATE_VALUES,
        message: `Template must be one of: ${RESUME_TEMPLATE_VALUES.join(', ')}`,
      },
      default: DEFAULTS.RESUME_TEMPLATE,
    },
  },
  {
    timestamps: true,
  }
);


resumeSchema.index({ userId: 1, updatedAt: -1 });

module.exports =
  mongoose.models[MODEL_NAMES.RESUME] ||
  mongoose.model(MODEL_NAMES.RESUME, resumeSchema);
