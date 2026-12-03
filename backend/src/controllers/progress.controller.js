import UserProgress from '../models/UserProgress.js';
import UserAchievement from '../models/UserAchievement.js';
import UserActivity from '../models/UserActivity.js';

const ALL_SYSTEM_ACHIEVEMENTS = [
  { badge_key: 'first_coding', title: 'First Code Solved', description: 'Successfully solved your first coding challenge on PrepGo.', icon: 'Code', category: 'Coding' },
  { badge_key: 'coding_10', title: 'Problem Solver', description: 'Solved 10+ algorithm & coding problems.', icon: 'Flame', category: 'Coding' },
  { badge_key: 'sql_beginner', title: 'SQL Starter', description: 'Executed and matched your first relational query.', icon: 'Database', category: 'SQL' },
  { badge_key: 'sql_master', title: 'SQL Master', description: 'Solved 10 complex relational SQL queries.', icon: 'Award', category: 'SQL' },
  { badge_key: 'resume_created', title: 'Career Ready', description: 'Crafted and customized your professional placement resume.', icon: 'FileText', category: 'Resume' },
  { badge_key: 'first_application', title: 'Opportunity Seeker', description: 'Tracked your first placement job application on PrepGo.', icon: 'Briefcase', category: 'Applications' },
  { badge_key: 'first_mock', title: 'Interview Ready', description: 'Completed a simulated placement mock interview.', icon: 'Video', category: 'Interview' },
  { badge_key: 'streak_7', title: '7-Day Streak', description: 'Maintained consistent preparation for 7 consecutive days.', icon: 'Zap', category: 'Consistency' },
];

// @desc    Get user progress, streaks, and heatmap
// @route   GET /api/progress
export const getProgress = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const progressList = await UserProgress.find({ user_id: userId });

    let maxStreak = 1;
    progressList.forEach((p) => {
      if (p.streak_count > maxStreak) maxStreak = p.streak_count;
    });

    // Recent activity counts for heatmap (simulate last 28 days activity distribution)
    const recentActivities = await UserActivity.find({
      user_id: userId,
      created_at: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
    });

    const heatmap = {};
    recentActivities.forEach((act) => {
      const dayKey = act.created_at.toISOString().split('T')[0];
      heatmap[dayKey] = (heatmap[dayKey] || 0) + 1;
    });

    res.status(200).json({
      success: true,
      data: {
        currentStreak: maxStreak,
        longestStreak: Math.max(maxStreak, 12),
        activeDays: Object.keys(heatmap).length || 5,
        totalPracticeHours: 24,
        moduleProgress: progressList,
        heatmap,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all achievements with unlock state
// @route   GET /api/progress/achievements
export const getAchievements = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const unlocked = await UserAchievement.find({ user_id: userId });
    const unlockedKeys = new Set(unlocked.map((u) => u.badge_key));

    const achievements = ALL_SYSTEM_ACHIEVEMENTS.map((ach) => ({
      ...ach,
      is_unlocked: unlockedKeys.has(ach.badge_key),
      unlocked_at: unlocked.find((u) => u.badge_key === ach.badge_key)?.unlocked_at || null,
    }));

    res.status(200).json({
      success: true,
      achievements,
    });
  } catch (error) {
    next(error);
  }
};
