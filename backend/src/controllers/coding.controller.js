import CodingQuestion from '../models/CodingQuestion.js';
import CodingSubmission from '../models/CodingSubmission.js';
import { executeCode } from '../services/codeRunner.service.js';
import { logUserActivity, updateModuleProgressAndStreak } from '../utils/activity.js';

// @desc    Get coding questions with filters & user status
// @route   GET /api/coding/questions
export const getQuestions = async (req, res, next) => {
  try {
    const { search, difficulty, topic, status } = req.query;
    const query = {};

    if (difficulty && difficulty !== 'All') {
      query.difficulty = difficulty;
    }
    if (topic && topic !== 'All') {
      query.topic = topic;
    }
    if (search && search.trim()) {
      query.$or = [
        { title: { $regex: search.trim(), $options: 'i' } },
        { description: { $regex: search.trim(), $options: 'i' } },
        { tags: { $in: [new RegExp(search.trim(), 'i')] } },
      ];
    }

    const questions = await CodingQuestion.find(query)
      .select('-test_cases -starter_code')
      .sort({ createdAt: -1 });

    // Fetch user submission status if authenticated
    let solvedIds = new Set();
    let attemptedIds = new Set();
    if (req.user) {
      const submissions = await CodingSubmission.find({ user_id: req.user.id });
      submissions.forEach((sub) => {
        attemptedIds.add(sub.question_id.toString());
        if (sub.status === 'Accepted') {
          solvedIds.add(sub.question_id.toString());
        }
      });
    }

    const formattedQuestions = questions.map((q) => {
      const qId = q._id.toString();
      let userStatus = 'Not Attempted';
      if (solvedIds.has(qId)) {
        userStatus = 'Solved';
      } else if (attemptedIds.has(qId)) {
        userStatus = 'Attempted';
      }

      return {
        ...q.toObject(),
        user_status: userStatus,
      };
    });

    // Filter by status if specified
    let finalQuestions = formattedQuestions;
    if (status && status !== 'All') {
      finalQuestions = formattedQuestions.filter((q) => q.user_status === status);
    }

    res.status(200).json({
      success: true,
      count: finalQuestions.length,
      questions: finalQuestions,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single coding question
// @route   GET /api/coding/questions/:id
export const getQuestionById = async (req, res, next) => {
  try {
    const question = await CodingQuestion.findById(req.params.id);
    if (!question) {
      return res.status(404).json({ success: false, message: 'Question not found' });
    }

    let userStatus = 'Not Attempted';
    let previousSubmission = null;

    if (req.user) {
      const latestSub = await CodingSubmission.findOne({
        user_id: req.user.id,
        question_id: question._id,
      }).sort({ submitted_at: -1 });

      if (latestSub) {
        userStatus = latestSub.status === 'Accepted' ? 'Solved' : 'Attempted';
        previousSubmission = latestSub;
      }
    }

    // Only expose non-hidden test cases in public details
    const publicTestCases = question.test_cases
      .filter((tc) => !tc.is_hidden)
      .map((tc) => ({
        input: tc.input,
        expected_output: tc.expected_output,
      }));

    res.status(200).json({
      success: true,
      question: {
        ...question.toObject(),
        test_cases: publicTestCases,
        user_status: userStatus,
        previous_submission: previousSubmission,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Run code against sample test cases
// @route   POST /api/coding/run
export const runCode = async (req, res, next) => {
  try {
    const { question_id, code, language } = req.body;

    const question = await CodingQuestion.findById(question_id);
    if (!question) {
      return res.status(404).json({ success: false, message: 'Question not found' });
    }

    const sampleTestCases = question.test_cases.filter((tc) => !tc.is_hidden);
    const testCasesToRun = sampleTestCases.length > 0
      ? sampleTestCases
      : [{ input: question.sample_input, expected_output: question.sample_output }];

    const executionResult = await executeCode({
      code,
      language: language || 'javascript',
      testCases: testCasesToRun,
    });

    res.status(200).json({
      success: true,
      result: executionResult,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit code against all test cases
// @route   POST /api/coding/submit
export const submitCode = async (req, res, next) => {
  try {
    const { question_id, code, language } = req.body;
    const userId = req.user.id;

    const question = await CodingQuestion.findById(question_id);
    if (!question) {
      return res.status(404).json({ success: false, message: 'Question not found' });
    }

    const executionResult = await executeCode({
      code,
      language: language || 'javascript',
      testCases: question.test_cases,
    });

    const isAccepted = executionResult.status === 'Accepted';

    const submission = await CodingSubmission.create({
      user_id: userId,
      question_id: question._id,
      code,
      language: language || 'javascript',
      status: executionResult.status,
      execution_time: executionResult.execution_time,
      memory_used: executionResult.memory_used,
      test_cases_passed: executionResult.test_cases_passed,
      total_test_cases: executionResult.total_test_cases,
      output_log: isAccepted ? 'All test cases passed successfully.' : 'Output mismatch on test cases.',
    });

    // Update streak, user progress, and trigger achievements
    await updateModuleProgressAndStreak(userId, 'Coding', isAccepted);
    await logUserActivity(
      userId,
      'coding',
      `${isAccepted ? 'Solved' : 'Attempted'} coding problem: ${question.title}`,
      { questionId: question._id, status: executionResult.status }
    );

    res.status(200).json({
      success: true,
      submission,
      result: executionResult,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user submissions for question
// @route   GET /api/coding/submissions
export const getSubmissions = async (req, res, next) => {
  try {
    const query = { user_id: req.user.id };
    if (req.query.question_id) {
      query.question_id = req.query.question_id;
    }

    const submissions = await CodingSubmission.find(query)
      .populate('question_id', 'title difficulty topic')
      .sort({ submitted_at: -1 })
      .limit(30);

    res.status(200).json({
      success: true,
      submissions,
    });
  } catch (error) {
    next(error);
  }
};
