import mongoose from 'mongoose';

const userActivitySchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    activity_type: {
      type: String,
      enum: ['coding', 'sql', 'aptitude', 'interview', 'mock', 'resume', 'ats', 'application', 'note'],
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    meta: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: false },
  }
);

userActivitySchema.index({ user_id: 1, created_at: -1 });

const UserActivity = mongoose.model('UserActivity', userActivitySchema);
export default UserActivity;
