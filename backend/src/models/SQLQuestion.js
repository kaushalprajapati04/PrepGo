import mongoose from 'mongoose';

const sqlQuestionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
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
    category: {
      type: String,
      required: true,
      index: true,
    },
    schema_info: {
      type: String,
      required: true,
    },
    init_sql: {
      type: String,
      default: '',
    },
    expected_output: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    solution_query: {
      type: String,
      required: true,
    },
    hints: [String],
  },
  {
    timestamps: true,
  }
);

const SQLQuestion = mongoose.model('SQLQuestion', sqlQuestionSchema);
export default SQLQuestion;
