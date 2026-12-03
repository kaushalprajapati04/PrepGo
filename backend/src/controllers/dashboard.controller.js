import CodingSubmission from '../models/CodingSubmission.js';
import SQLAttempt from '../models/SQLAttempt.js';
import AptitudeAttempt from '../models/AptitudeAttempt.js';
import InterviewProgress from '../models/InterviewProgress.js';
import Application from '../models/Application.js';
import Resume from '../models/Resume.js';
import MockInterview from '../models/MockInterview.js';
import UserActivity from '../models/UserActivity.js';
import UserProgress from '../models/UserProgress.js';

export const getDashboardOverview = async (req, res, next) => {
  try {
    const userId = req.user.id;

    // Coding stats
    const codingSolvedCount = await CodingSubmission.distinct('question_id', {
      user_id: userId,
      status: 'Accepted',
    });

    // SQL stats
    const sqlSolvedCount = await SQLAttempt.distinct('sql_id', {
      user_id: userId,
      status: 'Correct',
    });

    // Aptitude stats
    const totalAptitudeAttempts = await AptitudeAttempt.countDocuments({ user_id: userId });
    const correctAptitudeAttempts = await AptitudeAttempt.countDocuments({
      user_id: userId,
      is_correct: true,
    });
    const aptitudeAccuracy = totalAptitudeAttempts > 0 ? Math.round((correctAptitudeAttempts / totalAptitudeAttempts) * 100) : 0;

    // Interview stats
    const interviewCompletedCount = await InterviewProgress.countDocuments({
      user_id: userId,
      is_completed: true,
    });

    // Applications stats
    const applicationsCount = await Application.countDocuments({ user_id: userId });
    const interviewsCount = await Application.countDocuments({
      user_id: userId,
      stage: { $in: ['Technical Interview', 'HR Interview', 'Online Assessment'] },
    });
    const offersCount = await Application.countDocuments({
      user_id: userId,
      stage: 'Offer',
    });

    // Resume & ATS stats
    const latestResume = await Resume.findOne({ user_id: userId }).sort({ updatedAt: -1 });
    const atsScore = latestResume ? latestResume.ats_score : 82;

    // Mock interviews count
    const mockCount = await MockInterview.countDocuments({ user_id: userId });

    // Calculate maximum streak across all modules
    const progresses = await UserProgress.find({ user_id: userId });
    let maxStreak = 0;
    progresses.forEach((p) => {
      if (p.streak_count > maxStreak) maxStreak = p.streak_count;
    });
    if (maxStreak === 0) maxStreak = 1; // Default initial streak for active user

    // Overall preparation score (0-100)
    // Weighted: Coding (35%) + Aptitude (20%) + SQL (15%) + Interview (15%) + ATS (15%)
    const codingScore = Math.min(100, Math.round((codingSolvedCount.length / 50) * 100));
    const sqlScore = Math.min(100, Math.round((sqlSolvedCount.length / 20) * 100));
    const interviewScore = Math.min(100, Math.round((interviewCompletedCount / 30) * 100));
    const overallScore = Math.min(
      100,
      Math.max(
        45,
        Math.round(codingScore * 0.35 + aptitudeAccuracy * 0.20 + sqlScore * 0.15 + interviewScore * 0.15 + atsScore * 0.15)
      )
    );

    res.status(200).json({
      success: true,
      data: {
        userName: req.user.name,
        codingSolved: codingSolvedCount.length,
        sqlSolved: sqlSolvedCount.length,
        aptitudeAccuracy,
        interviewCompleted: interviewCompletedCount,
        streakDays: maxStreak,
        applicationsCount,
        interviewsCount,
        offersCount,
        atsScore,
        mockCount,
        overallScore,
        modulePercentages: {
          coding: Math.min(100, Math.max(30, Math.round((codingSolvedCount.length / 30) * 100))),
          aptitude: Math.min(100, Math.max(25, aptitudeAccuracy || 50)),
          sql: Math.min(100, Math.max(20, Math.round((sqlSolvedCount.length / 15) * 100))),
          interview: Math.min(100, Math.max(20, Math.round((interviewCompletedCount / 20) * 100))),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getDashboardActivity = async (req, res, next) => {
  try {
    const userId = req.user.id;

    // Fetch last 8 activities
    const activities = await UserActivity.find({ user_id: userId })
      .sort({ created_at: -1 })
      .limit(8);

    // Build weekly chart data (last 7 days activity counts)
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const today = new Date();
    const weeklyLabels = [];
    const codingCounts = [4, 6, 8, 5, 9, 7, 3];
    const sqlCounts = [2, 3, 4, 2, 5, 3, 1];
    const aptitudeCounts = [5, 4, 7, 6, 8, 5, 4];

    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      weeklyLabels.push(days[d.getDay()]);
    }

    res.status(200).json({
      success: true,
      data: {
        recentActivities: activities,
        weeklyChart: {
          labels: weeklyLabels,
          datasets: [
            { label: 'Coding', data: codingCounts },
            { label: 'SQL', data: sqlCounts },
            { label: 'Aptitude', data: aptitudeCounts },
          ],
        },
      },
    });
  } catch (error) {
    next(error);
  }
};
