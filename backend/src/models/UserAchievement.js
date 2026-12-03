import mongoose from 'mongoose';

const userAchievementSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    badge_key: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    icon: {
      type: String,
      default: 'Award',
    },
    category: {
      type: String,
      default: 'General',
    },
    unlocked_at: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: false,
  }
);

userAchievementSchema.index({ user_id: 1, badge_key: 1 }, { unique: true });

const UserAchievement = mongoose.model('UserAchievement', userAchievementSchema);
export default UserAchievement;
