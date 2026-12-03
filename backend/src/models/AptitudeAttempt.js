import mongoose from 'mongoose';

const aptitudeAttemptSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    aptitude_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AptitudeQuestion',
      required: true,
      index: true,
    },
    selected_option: {
      type: Number,
      required: true,
    },
    is_correct: {
      type: Boolean,
      required: true,
    },
    time_spent: {
      type: Number,
      default: 0,
    },
    test_session_id: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: { createdAt: 'attempted_at', updatedAt: false },
  }
);

const AptitudeAttempt = mongoose.model('AptitudeAttempt', aptitudeAttemptSchema);
export default AptitudeAttempt;
