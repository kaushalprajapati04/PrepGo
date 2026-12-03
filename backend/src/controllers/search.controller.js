import CodingQuestion from '../models/CodingQuestion.js';
import SQLQuestion from '../models/SQLQuestion.js';
import InterviewQuestion from '../models/InterviewQuestion.js';
import Company from '../models/Company.js';
import NoteDocument from '../models/NoteDocument.js';
import Application from '../models/Application.js';

// @desc    Global search across PrepGo modules
// @route   GET /api/search?q=
export const globalSearch = async (req, res, next) => {
  try {
    const q = (req.query.q || '').trim();
    if (!q || q.length < 2) {
      return res.status(200).json({
        success: true,
        results: {
          coding: [],
          sql: [],
          interview: [],
          companies: [],
          notes: [],
          applications: [],
        },
      });
    }

    const regex = new RegExp(q, 'i');

    const [coding, sql, interview, companies, notes, applications] = await Promise.all([
      CodingQuestion.find({ $or: [{ title: regex }, { topic: regex }, { tags: { $in: [regex] } }] })
        .select('title topic difficulty slug')
        .limit(5),
      SQLQuestion.find({ $or: [{ title: regex }, { category: regex }] })
        .select('title category difficulty')
        .limit(5),
      InterviewQuestion.find({ $or: [{ question: regex }, { category: regex }] })
        .select('question category difficulty')
        .limit(5),
      Company.find({ name: regex })
        .select('name industry')
        .limit(5),
      req.user ? NoteDocument.find({ user_id: req.user.id, $or: [{ title: regex }, { content: regex }] }).select('title category type').limit(5) : [],
      req.user ? Application.find({ user_id: req.user.id, $or: [{ company_name: regex }, { role: regex }] }).select('company_name role stage').limit(5) : [],
    ]);

    res.status(200).json({
      success: true,
      query: q,
      results: {
        coding,
        sql,
        interview,
        companies,
        notes,
        applications,
      },
    });
  } catch (error) {
    next(error);
  }
};
