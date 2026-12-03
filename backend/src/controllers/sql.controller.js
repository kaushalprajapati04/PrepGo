import SQLQuestion from '../models/SQLQuestion.js';
import SQLAttempt from '../models/SQLAttempt.js';
import { executeSqlQuery } from '../services/sqlRunner.service.js';
import { logUserActivity, updateModuleProgressAndStreak } from '../utils/activity.js';

// @desc    Get SQL questions with category filter & user status
// @route   GET /api/sql/questions
export const getQuestions = async (req, res, next) => {
  try {
    const { category, difficulty, search } = req.query;
    const query = {};

    if (category && category !== 'All') {
      query.category = category;
    }
    if (difficulty && difficulty !== 'All') {
      query.difficulty = difficulty;
    }
    if (search && search.trim()) {
      query.$or = [
        { title: { $regex: search.trim(), $options: 'i' } },
        { description: { $regex: search.trim(), $options: 'i' } },
      ];
    }

    const questions = await SQLQuestion.find(query)
      .select('-solution_query -init_sql')
      .sort({ createdAt: -1 });

    let solvedIds = new Set();
    if (req.user) {
      const attempts = await SQLAttempt.find({ user_id: req.user.id, status: 'Correct' });
      attempts.forEach((a) => solvedIds.add(a.sql_id.toString()));
    }

    const formattedQuestions = questions.map((q) => ({
      ...q.toObject(),
      is_solved: solvedIds.has(q._id.toString()),
    }));

    res.status(200).json({
      success: true,
      count: formattedQuestions.length,
      questions: formattedQuestions,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single SQL question
// @route   GET /api/sql/questions/:id
export const getQuestionById = async (req, res, next) => {
  try {
    const question = await SQLQuestion.findById(req.params.id);
    if (!question) {
      return res.status(404).json({ success: false, message: 'SQL question not found' });
    }

    let isSolved = false;
    let latestAttempt = null;

    if (req.user) {
      latestAttempt = await SQLAttempt.findOne({
        user_id: req.user.id,
        sql_id: question._id,
      }).sort({ submitted_at: -1 });

      if (latestAttempt && latestAttempt.status === 'Correct') {
        isSolved = true;
      }
    }

    res.status(200).json({
      success: true,
      question: {
        ...question.toObject(),
        is_solved: isSolved,
        latest_attempt: latestAttempt,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Run SQL query in sandbox
// @route   POST /api/sql/run
export const runQuery = async (req, res, next) => {
  try {
    const { sql_id, query } = req.body;

    const question = await SQLQuestion.findById(sql_id);
    if (!question) {
      return res.status(404).json({ success: false, message: 'Question not found' });
    }

    const execution = await executeSqlQuery({
      query,
      initSql: question.init_sql,
      expectedOutput: question.expected_output,
    });

    res.status(200).json({
      success: true,
      result: execution,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit SQL query for scoring
// @route   POST /api/sql/submit
export const submitQuery = async (req, res, next) => {
  try {
    const { sql_id, query } = req.body;
    const userId = req.user.id;

    const question = await SQLQuestion.findById(sql_id);
    if (!question) {
      return res.status(404).json({ success: false, message: 'Question not found' });
    }

    const execution = await executeSqlQuery({
      query,
      initSql: question.init_sql,
      expectedOutput: question.expected_output,
    });

    const isCorrect = execution.is_correct === true;

    const attempt = await SQLAttempt.create({
      user_id: userId,
      sql_id: question._id,
      query,
      output: execution.output,
      status: execution.status,
      error_message: execution.error_message || '',
    });

    await updateModuleProgressAndStreak(userId, 'SQL', isCorrect);
    await logUserActivity(
      userId,
      'sql',
      `${isCorrect ? 'Successfully solved' : 'Attempted'} SQL problem: ${question.title}`,
      { sqlId: question._id, status: execution.status }
    );

    res.status(200).json({
      success: true,
      attempt,
      result: execution,
    });
  } catch (error) {
    next(error);
  }
};
