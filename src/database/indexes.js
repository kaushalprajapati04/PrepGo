

const User = require('../models/user.model');
const Resume = require('../models/resume.model');
const ATSReport = require('../models/atsReport.model');
const Progress = require('../models/progress.model');

const MODELS = Object.freeze([User, Resume, ATSReport, Progress]);

const INDEX_DEFINITIONS = Object.freeze({
  User: [
    {
      keys: { firebaseUid: 1 },
      unique: true,
      reason: 'Primary auth lookup key and 1:1 link to Firebase Authentication.',
    },
    {
      keys: { email: 1 },
      unique: false,
      reason: 'Fast email-based lookups for admin/support without duplicating firebaseUid uniqueness.',
    },
  ],
  Resume: [
    {
      keys: { userId: 1, updatedAt: -1 },
      unique: false,
      reason: 'Serves both user-scoped resume queries and newest-first sorting without a redundant { userId: 1 } index.',
    },
  ],
  ATSReport: [
    {
      keys: { userId: 1, createdAt: -1 },
      unique: false,
      reason: 'Fast student ATS scan history sorted newest-first.',
    },
    {
      keys: { resumeId: 1 },
      unique: false,
      reason: 'Lookup all ATS reports generated for a specific resume.',
    },
  ],
  Progress: [
    {
      keys: { userId: 1 },
      unique: true,
      reason: 'Enforces one lightweight progress document per student and O(log n) lookup.',
    },
  ],
});


async function syncDatabaseIndexes() {
  const results = [];

  for (const Model of MODELS) {
    const droppedIndexes = await Model.syncIndexes();
    results.push({
      model: Model.modelName,
      droppedIndexes,
    });
  }

  return results;
}


async function ensureDatabaseIndexes() {
  for (const Model of MODELS) {
    await Model.createIndexes();
  }

  return MODELS.map((Model) => Model.modelName);
}

module.exports = {
  INDEX_DEFINITIONS,
  syncDatabaseIndexes,
  ensureDatabaseIndexes,
};
