import mongoose from 'mongoose';

const aptitudeQuestionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      enum: ['Quantitative Aptitude', 'Logical Reasoning', 'Verbal Ability', 'Data Interpretation'],
      required: true,
      index: true,
    },
    sub_topic: {
      type: String,
      required: true,
      index: true,
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      default: 'Medium',
    },
    options: {
      type: [String],
      required: true,
      validate: [val => val.length === 4, 'Must have exactly 4 options'],
    },
    correct_option: {
      type: Number,
      required: true,
      min: 0,
      max: 3,
    },
    explanation: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const AptitudeQuestion = mongoose.model('AptitudeQuestion', aptitudeQuestionSchema);
export default AptitudeQuestion;
