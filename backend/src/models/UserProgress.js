import mongoose from 'mongoose';

const userProgressSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    module: {
      type: String,
      enum: ['Coding', 'SQL', 'Aptitude', 'Interview'],
      required: true,
    },
    total_questions: {
      type: Number,
      default: 0,
    },
    attempted: {
      type: Number,
      default: 0,
    },
    correct: {
      type: Number,
      default: 0,
    },
    accuracy: {
      type: Number,
      default: 0,
    },
    streak_count: {
      type: Number,
      default: 0,
    },
    last_practiced: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

userProgressSchema.index({ user_id: 1, module: 1 }, { unique: true });

const UserProgress = mongoose.model('UserProgress', userProgressSchema);
export default UserProgress;
