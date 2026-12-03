import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    company_name: {
      type: String,
      required: true,
      trim: true,
    },
    company_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
    },
    role: {
      type: String,
      required: true,
      trim: true,
    },
    job_type: {
      type: String,
      enum: ['Full-time', 'Internship', 'Contract'],
      default: 'Full-time',
    },
    job_location: {
      type: String,
      default: 'Bangalore / Remote',
    },
    application_date: {
      type: Date,
      default: Date.now,
    },
    deadline: {
      type: Date,
    },
    job_link: {
      type: String,
      default: '',
    },
    salary_package: {
      type: String,
      default: '7 - 12 LPA',
    },
    stage: {
      type: String,
      enum: [
        'Interested',
        'Applied',
        'Online Assessment',
        'Aptitude',
        'Coding Test',
        'Technical Interview',
        'HR Interview',
        'Offer',
        'Rejected',
        'Withdrawn',
      ],
      default: 'Applied',
      index: true,
    },
    next_action: {
      type: String,
      default: 'Awaiting shortlisting notification',
    },
    notes: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

const Application = mongoose.model('Application', applicationSchema);
export default Application;
