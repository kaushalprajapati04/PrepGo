import mongoose from 'mongoose';

const resumeSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      default: 'My Software Engineer Resume',
    },
    template: {
      type: String,
      enum: ['classic', 'modern', 'professional', 'minimal', 'academic', 'developer'],
      default: 'classic',
    },
    personal_info: {
      full_name: { type: String, default: '' },
      email: { type: String, default: '' },
      phone: { type: String, default: '' },
      location: { type: String, default: '' },
      linkedin: { type: String, default: '' },
      github: { type: String, default: '' },
      portfolio: { type: String, default: '' },
    },
    summary: {
      type: String,
      default: '',
    },
    education: [
      {
        institution: String,
        degree: String,
        field_of_study: String,
        start_date: String,
        end_date: String,
        score: String,
      },
    ],
    experience: [
      {
        company: String,
        role: String,
        location: String,
        start_date: String,
        end_date: String,
        current: Boolean,
        description: String,
      },
    ],
    projects: [
      {
        title: String,
        technologies: String,
        link: String,
        description: String,
      },
    ],
    skills: [
      {
        category: String,
        items: [String],
      },
    ],
    certifications: [
      {
        name: String,
        issuer: String,
        date: String,
        url: String,
      },
    ],
    achievements: [String],
    languages: [String],
    ats_score: {
      type: Number,
      default: 85,
    },
    is_default: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

const Resume = mongoose.model('Resume', resumeSchema);
export default Resume;
