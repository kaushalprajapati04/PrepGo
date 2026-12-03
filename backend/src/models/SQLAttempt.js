import mongoose from 'mongoose';

const sqlAttemptSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    sql_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SQLQuestion',
      required: true,
      index: true,
    },
    query: {
      type: String,
      required: true,
    },
    output: {
      type: mongoose.Schema.Types.Mixed,
    },
    status: {
      type: String,
      enum: ['Correct', 'Wrong', 'Syntax Error'],
      required: true,
    },
    error_message: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: { createdAt: 'submitted_at', updatedAt: false },
  }
);

const SQLAttempt = mongoose.model('SQLAttempt', sqlAttemptSchema);
export default SQLAttempt;
