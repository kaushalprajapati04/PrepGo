import mongoose from 'mongoose';

const mockInterviewSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ['Technical', 'HR', 'Behavioural', 'System Design'],
      required: true,
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      default: 'Medium',
    },
    topics: [String],
    questions: [
      {
        question: { type: String, required: true },
        answer: { type: String, default: '' },
        score: { type: Number, default: 0 },
        feedback: { type: String, default: '' },
      },
    ],
    total_score: {
      type: Number,
      default: 0,
    },
    feedback: {
      communication: { type: String, default: '' },
      technical_accuracy: { type: String, default: '' },
      confidence: { type: String, default: '' },
      areas_to_improve: [String],
      recommendations: [String],
    },
    status: {
      type: String,
      enum: ['in_progress', 'completed'],
      default: 'in_progress',
    },
  },
  {
    timestamps: true,
  }
);

const MockInterview = mongoose.model('MockInterview', mockInterviewSchema);
export default MockInterview;
