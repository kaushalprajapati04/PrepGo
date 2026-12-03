import mongoose from 'mongoose';

const companySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    logo_url: {
      type: String,
      default: '',
    },
    website: {
      type: String,
      default: '',
    },
    description: {
      type: String,
      required: true,
    },
    industry: {
      type: String,
      default: 'Information Technology',
    },
    recruitment_process: [
      {
        round_number: { type: Number, required: true },
        round_name: { type: String, required: true },
        description: { type: String, default: '' },
        duration: { type: String, default: '60 mins' },
      },
    ],
    eligibility: {
      min_cgpa: { type: Number, default: 6.5 },
      allowed_branches: { type: [String], default: ['CSE', 'IT', 'ECE', 'EE'] },
      backlog_policy: { type: String, default: 'No active backlogs permitted at the time of onboarding' },
    },
    skills_required: [String],
    common_questions: [String],
    interview_experiences: [
      {
        role: String,
        year: String,
        author: String,
        summary: String,
        difficulty: String,
        tips: String,
      },
    ],
  },
  {
    timestamps: true,
  }
);

const Company = mongoose.model('Company', companySchema);
export default Company;
