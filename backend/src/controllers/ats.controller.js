import ATSAnalysis from '../models/ATSAnalysis.js';
import Resume from '../models/Resume.js';
import { analyzeResumeContent } from '../services/atsScanner.service.js';
import { logUserActivity } from '../utils/activity.js';
import pdfParse from 'pdf-parse';

// @desc    Analyze resume text or uploaded document
// @route   POST /api/ats/analyze
export const analyzeResume = async (req, res, next) => {
  try {
    let resumeText = req.body.resume_text || '';
    let filename = 'Pasted_Resume.txt';
    const jobDescription = req.body.job_description || '';
    const userId = req.user.id;

    if (req.file) {
      filename = req.file.originalname;
      if (req.file.mimetype === 'application/pdf') {
        const parsed = await pdfParse(req.file.buffer);
        resumeText = parsed.text;
      } else {
        resumeText = req.file.buffer.toString('utf-8');
      }
    }

    if (!resumeText || resumeText.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a PDF/text file or paste your resume content.',
      });
    }

    const analysisResult = analyzeResumeContent({
      resumeText,
      jobDescription,
      filename,
    });

    const analysis = await ATSAnalysis.create({
      user_id: userId,
      filename: analysisResult.filename,
      resume_text: resumeText.slice(0, 5000),
      jobDescription,
      score: analysisResult.score,
      rating_label: analysisResult.rating_label,
      matched_keywords: analysisResult.matched_keywords,
      missing_keywords: analysisResult.missing_keywords,
      skills_analysis: analysisResult.skills_analysis,
      formatting_score: analysisResult.formatting_score,
      section_completeness: analysisResult.section_completeness,
      suggestions: analysisResult.suggestions,
    });

    // Optionally update user's latest resume score
    const defaultResume = await Resume.findOne({ user_id: userId });
    if (defaultResume) {
      defaultResume.ats_score = analysisResult.score;
      await defaultResume.save();
    }

    await logUserActivity(
      userId,
      'ats',
      `Checked resume "${filename}" with ATS Score: ${analysisResult.score}% (${analysisResult.rating_label})`,
      { analysisId: analysis._id, score: analysisResult.score }
    );

    res.status(200).json({
      success: true,
      analysis,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's past ATS scan history
// @route   GET /api/ats/history
export const getHistory = async (req, res, next) => {
  try {
    const history = await ATSAnalysis.find({ user_id: req.user.id })
      .select('-resume_text -job_description')
      .sort({ created_at: -1 })
      .limit(20);

    res.status(200).json({
      success: true,
      count: history.length,
      history,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single ATS report
// @route   GET /api/ats/:id
export const getAnalysisById = async (req, res, next) => {
  try {
    const analysis = await ATSAnalysis.findOne({
      _id: req.params.id,
      user_id: req.user.id,
    });

    if (!analysis) {
      return res.status(404).json({ success: false, message: 'ATS report not found' });
    }

    res.status(200).json({
      success: true,
      analysis,
    });
  } catch (error) {
    next(error);
  }
};
