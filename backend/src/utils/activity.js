import UserActivity from '../models/UserActivity.js';
import UserProgress from '../models/UserProgress.js';
import UserAchievement from '../models/UserAchievement.js';
import Notification from '../models/Notification.js';

export const logUserActivity = async (userId, activityType, description, meta = {}) => {
  try {
    await UserActivity.create({
      user_id: userId,
      activity_type: activityType,
      description,
      meta,
    });
  } catch (error) {
    console.error('Error logging user activity:', error.message);
  }
};

export const updateModuleProgressAndStreak = async (userId, moduleName, isCorrect = true) => {
  try {
    let progress = await UserProgress.findOne({ user_id: userId, module: moduleName });
    const now = new Date();

    if (!progress) {
      progress = new UserProgress({
        user_id: userId,
        module: moduleName,
        total_questions: 100,
        attempted: 1,
        correct: isCorrect ? 1 : 0,
        accuracy: isCorrect ? 100 : 0,
        streak_count: 1,
        last_practiced: now,
      });
    } else {
      progress.attempted += 1;
      if (isCorrect) {
        progress.correct += 1;
      }
      progress.accuracy = Math.round((progress.correct / progress.attempted) * 100);

      // Calculate streak
      const lastPracticed = progress.last_practiced ? new Date(progress.last_practiced) : null;
      if (lastPracticed) {
        const diffTime = Math.abs(now.setHours(0,0,0,0) - lastPracticed.setHours(0,0,0,0));
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 1) {
          progress.streak_count += 1;
        } else if (diffDays > 1) {
          progress.streak_count = 1;
        }
      } else {
        progress.streak_count = 1;
      }
      progress.last_practiced = new Date();
    }

    await progress.save();

    // Check achievement triggers
    await checkAndAwardAchievements(userId, moduleName, progress);

    return progress;
  } catch (error) {
    console.error('Error updating progress:', error.message);
  }
};

export const checkAndAwardAchievements = async (userId, triggerType, progressData = {}) => {
  const achievementsToCheck = [];

  if (triggerType === 'Coding') {
    if (progressData.correct >= 1) {
      achievementsToCheck.push({
        badge_key: 'first_coding',
        title: 'First Code Solved',
        description: 'Successfully solved your first coding challenge on PrepGo!',
        icon: 'Code',
        category: 'Coding',
      });
    }
    if (progressData.correct >= 10) {
      achievementsToCheck.push({
        badge_key: 'coding_10',
        title: 'Problem Solver',
        description: 'Solved 10+ algorithm & coding problems.',
        icon: 'Flame',
        category: 'Coding',
      });
    }
  }

  if (triggerType === 'SQL') {
    if (progressData.correct >= 1) {
      achievementsToCheck.push({
        badge_key: 'sql_beginner',
        title: 'SQL Starter',
        description: 'Executed and matched your first relational query.',
        icon: 'Database',
        category: 'SQL',
      });
    }
    if (progressData.correct >= 10) {
      achievementsToCheck.push({
        badge_key: 'sql_master',
        title: 'SQL Master',
        description: 'Solved 10 complex relational SQL queries.',
        icon: 'Award',
        category: 'SQL',
      });
    }
  }

  if (triggerType === 'Resume') {
    achievementsToCheck.push({
      badge_key: 'resume_created',
      title: 'Career Ready',
      description: 'Crafted and customized your professional placement resume.',
      icon: 'FileText',
      category: 'Resume',
    });
  }

  if (triggerType === 'Application') {
    achievementsToCheck.push({
      badge_key: 'first_application',
      title: 'Opportunity Seeker',
      description: 'Tracked your first placement job application on PrepGo.',
      icon: 'Briefcase',
      category: 'Applications',
    });
  }

  if (triggerType === 'Mock') {
    achievementsToCheck.push({
      badge_key: 'first_mock',
      title: 'Interview Ready',
      description: 'Completed a simulated placement mock interview.',
      icon: 'Video',
      category: 'Interview',
    });
  }

  for (const ach of achievementsToCheck) {
    const existing = await UserAchievement.findOne({ user_id: userId, badge_key: ach.badge_key });
    if (!existing) {
      await UserAchievement.create({
        user_id: userId,
        ...ach,
      });

      // Send in-app notification
      await Notification.create({
        user_id: userId,
        title: `Achievement Unlocked: ${ach.title}!`,
        message: ach.description,
        type: 'achievement',
        action_url: '/progress',
      });
    }
  }
};
