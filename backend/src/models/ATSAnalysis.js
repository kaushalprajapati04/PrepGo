import mongoose from 'mongoose';

const atsAnalysisSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    resume_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Resume',
    },
    filename: {
      type: String,
      default: 'Pasted_Resume.txt',
    },
    resume_text: {
      type: String,
      required: true,
    },
    job_description: {
      type: String,
      default: '',
    },
    score: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    rating_label: {
      type: String,
      enum: ['Needs Improvement', 'Good Match', 'Excellent Match'],
      required: true,
    },
    matched_keywords: [String],
    missing_keywords: [String],
    skills_analysis: {
      technical: [String],
      soft: [String],
      missing: [String],
    },
    formatting_score: {
      type: Number,
      default: 85,
    },
    section_completeness: {
      contact: { type: Boolean, default: false },
      summary: { type: Boolean, default: false },
      education: { type: Boolean, default: false },
      experience: { type: Boolean, default: false },
      skills: { type: Boolean, default: false },
      projects: { type: Boolean, default: false },
    },
    suggestions: [String],
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: false },
  }
);

const ATSAnalysis = mongoose.model('ATSAnalysis', atsAnalysisSchema);
export default ATSAnalysis;
