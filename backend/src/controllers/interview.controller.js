import InterviewQuestion from '../models/InterviewQuestion.js';
import InterviewProgress from '../models/InterviewProgress.js';
import { logUserActivity, updateModuleProgressAndStreak } from '../utils/activity.js';

// @desc    Get interview questions with filters & user progress
// @route   GET /api/interview/questions
export const getQuestions = async (req, res, next) => {
  try {
    const { category, difficulty, search, bookmarked, completed } = req.query;
    const query = {};

    if (category && category !== 'All') {
      query.category = category;
    }
    if (difficulty && difficulty !== 'All') {
      query.difficulty = difficulty;
    }
    if (search && search.trim()) {
      query.$or = [
        { question: { $regex: search.trim(), $options: 'i' } },
        { answer: { $regex: search.trim(), $options: 'i' } },
        { tags: { $in: [new RegExp(search.trim(), 'i')] } },
      ];
    }

    const questions = await InterviewQuestion.find(query).sort({ createdAt: -1 });

    let progressMap = new Map();
    if (req.user) {
      const userProgresses = await InterviewProgress.find({ user_id: req.user.id });
      userProgresses.forEach((p) => {
        progressMap.set(p.interview_id.toString(), p);
      });
    }

    let formatted = questions.map((q) => {
      const qId = q._id.toString();
      const prog = progressMap.get(qId);
      return {
        ...q.toObject(),
        is_bookmarked: prog ? prog.is_bookmarked : false,
        is_completed: prog ? prog.is_completed : false,
        personal_notes: prog ? prog.personal_notes : '',
      };
    });

    if (bookmarked === 'true') {
      formatted = formatted.filter((q) => q.is_bookmarked);
    }
    if (completed === 'true') {
      formatted = formatted.filter((q) => q.is_completed);
    }

    res.status(200).json({
      success: true,
      count: formatted.length,
      questions: formatted,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get interview categories with counts
// @route   GET /api/interview/categories
export const getCategories = async (req, res, next) => {
  try {
    const categories = await InterviewQuestion.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    res.status(200).json({
      success: true,
      categories: categories.map((c) => ({ category: c._id, count: c.count })),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single interview question
// @route   GET /api/interview/questions/:id
export const getQuestionById = async (req, res, next) => {
  try {
    const question = await InterviewQuestion.findById(req.params.id);
    if (!question) {
      return res.status(404).json({ success: false, message: 'Question not found' });
    }

    let isBookmarked = false;
    let isCompleted = false;
    let personalNotes = '';

    if (req.user) {
      const prog = await InterviewProgress.findOne({
        user_id: req.user.id,
        interview_id: question._id,
      });
      if (prog) {
        isBookmarked = prog.is_bookmarked;
        isCompleted = prog.is_completed;
        personalNotes = prog.personal_notes;
      }
    }

    res.status(200).json({
      success: true,
      question: {
        ...question.toObject(),
        is_bookmarked: isBookmarked,
        is_completed: isCompleted,
        personal_notes: personalNotes,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update question progress (bookmark, complete, notes)
// @route   POST /api/interview/questions/:id/progress
export const updateProgress = async (req, res, next) => {
  try {
    const { is_bookmarked, is_completed, personal_notes, rating } = req.body;
    const userId = req.user.id;
    const questionId = req.params.id;

    let progress = await InterviewProgress.findOne({
      user_id: userId,
      interview_id: questionId,
    });

    if (!progress) {
      progress = new InterviewProgress({
        user_id: userId,
        interview_id: questionId,
      });
    }

    if (is_bookmarked !== undefined) progress.is_bookmarked = is_bookmarked;
    if (is_completed !== undefined) progress.is_completed = is_completed;
    if (personal_notes !== undefined) progress.personal_notes = personal_notes;
    if (rating !== undefined) progress.rating = rating;

    await progress.save();

    if (is_completed) {
      await updateModuleProgressAndStreak(userId, 'Interview', true);
      const q = await InterviewQuestion.findById(questionId);
      await logUserActivity(
        userId,
        'interview',
        `Prepared interview question: ${q ? q.question.slice(0, 50) : 'Technical QA'}...`,
        { questionId }
      );
    }

    res.status(200).json({
      success: true,
      progress,
    });
  } catch (error) {
    next(error);
  }
};
