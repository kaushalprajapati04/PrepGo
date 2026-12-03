import mongoose from 'mongoose';

const interviewQuestionSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      index: true,
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      default: 'Medium',
    },
    tags: [String],
    answer: {
      type: String,
      required: true,
    },
    model_answer: {
      type: String,
      default: '',
    },
    interview_tips: {
      type: String,
      default: '',
    },
    related_questions: [String],
  },
  {
    timestamps: true,
  }
);

const InterviewQuestion = mongoose.model('InterviewQuestion', interviewQuestionSchema);
export default InterviewQuestion;
