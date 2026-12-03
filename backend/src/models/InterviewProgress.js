import mongoose from 'mongoose';

const interviewProgressSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    interview_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'InterviewQuestion',
      required: true,
      index: true,
    },
    is_bookmarked: {
      type: Boolean,
      default: false,
    },
    is_completed: {
      type: Boolean,
      default: false,
    },
    personal_notes: {
      type: String,
      default: '',
    },
    rating: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

interviewProgressSchema.index({ user_id: 1, interview_id: 1 }, { unique: true });

const InterviewProgress = mongoose.model('InterviewProgress', interviewProgressSchema);
export default InterviewProgress;
