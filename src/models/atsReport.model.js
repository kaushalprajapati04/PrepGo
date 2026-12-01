const mongoose = require('mongoose');
const { MODEL_NAMES, SCORE_BOUNDS } = require('../database/database.constants');


function createScoreField(isRequired = false) {
  const field = {
    type: Number,
    min: [SCORE_BOUNDS.MIN, `Score cannot be less than ${SCORE_BOUNDS.MIN}`],
    max: [SCORE_BOUNDS.MAX, `Score cannot exceed ${SCORE_BOUNDS.MAX}`],
  };

  if (isRequired) {
    field.required = [true, 'Overall score is required'];
  }

  return field;
}

const categoryScoresSchema = new mongoose.Schema(
  {
    keywordMatch: createScoreField(false),
    formatting: createScoreField(false),
    experienceRelevance: createScoreField(false),
    skillsAlignment: createScoreField(false),
    readability: createScoreField(false),
  },
  { _id: false }
);

const atsReportSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: MODEL_NAMES.USER,
      required: [true, 'User ID is required'],
    },
    resumeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: MODEL_NAMES.RESUME,
      default: null,
    },
    jobDescription: {
      type: String,
      required: [true, 'Job description is required'],
      trim: true,
    },
    overallScore: createScoreField(true),
    categoryScores: {
      type: categoryScoresSchema,
      default: () => ({}),
    },
    matchedKeywords: {
      type: [{ type: String, trim: true }],
      default: [],
    },
    missingKeywords: {
      type: [{ type: String, trim: true }],
      default: [],
    },
    strengths: {
      type: [{ type: String, trim: true }],
      default: [],
    },
    weaknesses: {
      type: [{ type: String, trim: true }],
      default: [],
    },
    suggestions: {
      type: [{ type: String, trim: true }],
      default: [],
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);


atsReportSchema.index({ userId: 1, createdAt: -1 });
atsReportSchema.index({ resumeId: 1 });

module.exports =
  mongoose.models[MODEL_NAMES.ATS_REPORT] ||
  mongoose.model(MODEL_NAMES.ATS_REPORT, atsReportSchema);
