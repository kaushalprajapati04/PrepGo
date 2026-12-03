import mongoose from 'mongoose';

const codingSubmissionSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    question_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CodingQuestion',
      required: true,
      index: true,
    },
    code: {
      type: String,
      required: true,
    },
    language: {
      type: String,
      required: true,
      default: 'javascript',
    },
    status: {
      type: String,
      enum: ['Accepted', 'Wrong Answer', 'Time Limit Exceeded', 'Runtime Error', 'Compilation Error'],
      required: true,
    },
    execution_time: {
      type: Number,
      default: 0,
    },
    memory_used: {
      type: Number,
      default: 0,
    },
    test_cases_passed: {
      type: Number,
      default: 0,
    },
    total_test_cases: {
      type: Number,
      default: 0,
    },
    output_log: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: { createdAt: 'submitted_at', updatedAt: false },
  }
);

const CodingSubmission = mongoose.model('CodingSubmission', codingSubmissionSchema);
export default CodingSubmission;
