const mongoose = require('mongoose');
const { MODEL_NAMES, SCORE_BOUNDS } = require('../database/database.constants');


const progressSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: MODEL_NAMES.USER,
      required: [true, 'User ID is required'],
      unique: true, 
    },
    completedTopics: {
      type: [{ type: String, trim: true }],
      default: [],
    },
    completedQuestions: {
      type: Number,
      min: [0, 'Completed questions cannot be negative'],
      default: 0,
    },
    practiceSessions: {
      type: Number,
      min: [0, 'Practice sessions cannot be negative'],
      default: 0,
    },
    goals: {
      type: [{ type: String, trim: true }],
      default: [],
    },
    progressPercentage: {
      type: Number,
      min: [
        SCORE_BOUNDS.MIN,
        `Progress percentage cannot be less than ${SCORE_BOUNDS.MIN}`,
      ],
      max: [
        SCORE_BOUNDS.MAX,
        `Progress percentage cannot exceed ${SCORE_BOUNDS.MAX}`,
      ],
      default: 0,
    },
  },
  {
    timestamps: { createdAt: false, updatedAt: true },
  }
);

module.exports =
  mongoose.models[MODEL_NAMES.PROGRESS] ||
  mongoose.model(MODEL_NAMES.PROGRESS, progressSchema);
