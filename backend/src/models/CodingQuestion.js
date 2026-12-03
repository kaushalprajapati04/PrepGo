import mongoose from 'mongoose';

const testCaseSchema = new mongoose.Schema({
  input: { type: String, required: true },
  expected_output: { type: String, required: true },
  is_hidden: { type: Boolean, default: false },
});

const codingQuestionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    description: {
      type: String,
      required: true,
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      required: true,
      index: true,
    },
    topic: {
      type: String,
      required: true,
      index: true,
    },
    pattern: {
      type: String,
      default: 'General',
    },
    tags: [String],
    constraints: {
      type: String,
      default: '',
    },
    sample_input: {
      type: String,
      default: '',
    },
    sample_output: {
      type: String,
      default: '',
    },
    starter_code: {
      javascript: { type: String, default: '' },
      python: { type: String, default: '' },
      java: { type: String, default: '' },
      cpp: { type: String, default: '' },
    },
    test_cases: [testCaseSchema],
  },
  {
    timestamps: true,
  }
);

const CodingQuestion = mongoose.model('CodingQuestion', codingQuestionSchema);
export default CodingQuestion;
