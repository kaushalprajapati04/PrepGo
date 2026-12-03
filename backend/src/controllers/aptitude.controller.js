import AptitudeQuestion from '../models/AptitudeQuestion.js';
import AptitudeAttempt from '../models/AptitudeAttempt.js';
import { logUserActivity, updateModuleProgressAndStreak } from '../utils/activity.js';

// @desc    Get aptitude questions by category/topic
// @route   GET /api/aptitude/questions
export const getQuestions = async (req, res, next) => {
  try {
    const { category, sub_topic, difficulty, limit = 20 } = req.query;
    const query = {};

    if (category && category !== 'All') {
      query.category = category;
    }
    if (sub_topic && sub_topic !== 'All') {
      query.sub_topic = sub_topic;
    }
    if (difficulty && difficulty !== 'All') {
      query.difficulty = difficulty;
    }

    const questions = await AptitudeQuestion.find(query)
      .select('-correct_option -explanation')
      .limit(Number(limit));

    res.status(200).json({
      success: true,
      count: questions.length,
      questions,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit single question answer
// @route   POST /api/aptitude/submit
export const submitAnswer = async (req, res, next) => {
  try {
    const { aptitude_id, selected_option, time_spent, test_session_id } = req.body;
    const userId = req.user.id;

    const question = await AptitudeQuestion.findById(aptitude_id);
    if (!question) {
      return res.status(404).json({ success: false, message: 'Question not found' });
    }

    const isCorrect = Number(selected_option) === question.correct_option;

    const attempt = await AptitudeAttempt.create({
      user_id: userId,
      aptitude_id: question._id,
      selected_option: Number(selected_option),
      is_correct: isCorrect,
      time_spent: time_spent || 0,
      test_session_id: test_session_id || '',
    });

    await updateModuleProgressAndStreak(userId, 'Aptitude', isCorrect);
    await logUserActivity(
      userId,
      'aptitude',
      `Answered aptitude question on ${question.sub_topic} (${isCorrect ? 'Correct' : 'Incorrect'})`,
      { aptitudeId: question._id, isCorrect }
    );

    res.status(200).json({
      success: true,
      is_correct: isCorrect,
      correct_option: question.correct_option,
      explanation: question.explanation,
      attempt,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit batch test results
// @route   POST /api/aptitude/submit-test
export const submitTestSession = async (req, res, next) => {
  try {
    const { answers, total_time_spent } = req.body; // answers: [{ aptitude_id, selected_option }]
    const userId = req.user.id;

    if (!Array.isArray(answers) || answers.length === 0) {
      return res.status(400).json({ success: false, message: 'No answers submitted' });
    }

    const questionIds = answers.map((a) => a.aptitude_id);
    const questions = await AptitudeQuestion.find({ _id: { $in: questionIds } });
    const questionMap = new Map();
    questions.forEach((q) => questionMap.set(q._id.toString(), q));

    let correctCount = 0;
    const detailedResults = [];

    for (const ans of answers) {
      const q = questionMap.get(ans.aptitude_id);
      if (!q) continue;

      const isCorrect = Number(ans.selected_option) === q.correct_option;
      if (isCorrect) correctCount++;

      await AptitudeAttempt.create({
        user_id: userId,
        aptitude_id: q._id,
        selected_option: Number(ans.selected_option),
        is_correct: isCorrect,
        time_spent: Math.round((total_time_spent || 60) / answers.length),
      });

      detailedResults.push({
        question_id: q._id,
        title: q.title,
        category: q.category,
        sub_topic: q.sub_topic,
        options: q.options,
        selected_option: Number(ans.selected_option),
        correct_option: q.correct_option,
        is_correct: isCorrect,
        explanation: q.explanation,
      });
    }

    const totalQuestions = answers.length;
    const score = Math.round((correctCount / totalQuestions) * 100);

    await updateModuleProgressAndStreak(userId, 'Aptitude', correctCount > 0);
    await logUserActivity(
      userId,
      'aptitude',
      `Completed Aptitude Test Assessment with score ${score}% (${correctCount}/${totalQuestions})`,
      { score, totalQuestions, correctCount }
    );

    res.status(200).json({
      success: true,
      summary: {
        score,
        total_questions: totalQuestions,
        correct_answers: correctCount,
        incorrect_answers: totalQuestions - correctCount,
        accuracy: score,
        time_spent: total_time_spent || 0,
      },
      results: detailedResults,
    });
  } catch (error) {
    next(error);
  }
};
