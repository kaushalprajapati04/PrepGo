require('dotenv').config();

const assert = require('node:assert/strict');
const { connectDB, disconnectDB } = require('../src/config/db');
const { USER_ROLES, RESUME_TEMPLATES } = require('../src/database/database.constants');
const { syncDatabaseIndexes } = require('../src/database/indexes');
const User = require('../src/models/user.model');
const Resume = require('../src/models/resume.model');
const ATSReport = require('../src/models/atsReport.model');
const Progress = require('../src/models/progress.model');

const MODELS = [User, Resume, ATSReport, Progress];

async function clearTestCollections() {
  await Promise.all(MODELS.map((Model) => Model.deleteMany({})));
}

function assertTestEnvironmentSafety() {
  const testUri = process.env.MONGODB_TEST_URI ? process.env.MONGODB_TEST_URI.trim() : '';
  const mainUri = process.env.MONGODB_URI ? process.env.MONGODB_URI.trim() : '';

  if (!testUri) {
    throw new Error(
      'MONGODB_TEST_URI is missing. Add a dedicated test database URI to your .env file before running tests.'
    );
  }

  if (mainUri && testUri === mainUri) {
    throw new Error(
      'Safety abort: MONGODB_TEST_URI must NOT be the same as MONGODB_URI.'
    );
  }

  return testUri;
}

async function runTests() {
  const testUri = assertTestEnvironmentSafety();
  let passed = 0;

  async function test(name, fn) {
    try {
      await fn();
      passed += 1;
      console.log(`PASS: ${name}`);
    } catch (err) {
      console.error(`FAIL: ${name}`);
      throw err;
    }
  }

  try {
  
    await test('rejects missing connection URI', async () => {
      await assert.rejects(() => connectDB(''), /MongoDB connection URI is missing/);
    });

    await test('rejects invalid/unreachable connection URI', async () => {
      await assert.rejects(() =>
        connectDB('mongodb://127.0.0.1:1/prepgo_unreachable?serverSelectionTimeoutMS=500')
      );
    });

    
    await test('connects to MONGODB_TEST_URI and syncs indexes', async () => {
      const conn = await connectDB(testUri);
      assert.equal(conn.readyState, 1);
      await syncDatabaseIndexes();
      await clearTestCollections();
    });

   
    let createdUser;
    await test('creates a User and rejects duplicate firebaseUid (E11000)', async () => {
      createdUser = await User.create({
        firebaseUid: 'fb_test_user_001',
        name: 'Anshika Sharma',
        email: 'ANSHIKA@Example.com',
        college: 'ABC Engineering College',
        branch: 'CSE',
        graduationYear: 2027,
        skills: ['Node.js', 'MongoDB'],
        targetRoles: ['Backend Developer'],
      });

      assert.equal(createdUser.email, 'anshika@example.com');
      assert.equal(createdUser.role, USER_ROLES.STUDENT);
      assert.equal(createdUser.isActive, true);

      await assert.rejects(
        () =>
          User.create({
            firebaseUid: 'fb_test_user_001',
            name: 'Duplicate User',
            email: 'dup@example.com',
          }),
        (err) => err.code === 11000
      );
    });

  
    await test('User.upsertByFirebaseUid updates safe fields without overwriting role', async () => {
      await User.updateOne({ _id: createdUser._id }, { $set: { role: USER_ROLES.ADMIN } });

      const updated = await User.upsertByFirebaseUid('fb_test_user_001', {
        name: 'Anshika S.',
        college: 'XYZ Institute',
        role: USER_ROLES.STUDENT, // Attempted overwrite must be ignored
        isActive: false, // Attempted overwrite must be ignored
      });

      assert.equal(updated.name, 'Anshika S.');
      assert.equal(updated.college, 'XYZ Institute');
      assert.equal(updated.role, USER_ROLES.ADMIN);
      assert.equal(updated.isActive, true);

      const newUpserted = await User.upsertByFirebaseUid('fb_test_user_002', {
        name: 'Rahul Verma',
        email: 'rahul@example.com',
        role: USER_ROLES.ADMIN, // Must still default to student on insert
      });
      assert.equal(newUpserted.role, USER_ROLES.STUDENT);
    });

    
    let firstResume;
    await test('creates multiple Resumes (including incomplete draft) and sorts by updatedAt desc', async () => {
      firstResume = await Resume.create({
        userId: createdUser._id,
        title: 'Backend Intern Draft',
        personalInfo: { fullName: 'Anshika S.', email: '' }, // Empty email allowed for drafts
        template: RESUME_TEMPLATES.MODERN,
      });

      const secondResume = await Resume.create({
        userId: createdUser._id,
        title: 'SDE Full-Time Resume',
        skills: ['JavaScript', 'Express', 'MongoDB'],
      });

      
      await new Promise((resolve) => setTimeout(resolve, 25));
      firstResume.summary = 'Backend engineering student';
      await firstResume.save();

      const resumes = await Resume.find({ userId: createdUser._id }).sort({ updatedAt: -1 });
      assert.equal(resumes.length, 2);
      assert.equal(String(resumes[0]._id), String(firstResume._id));
      assert.equal(String(resumes[1]._id), String(secondResume._id));
    });

    
    await test('creates linked and standalone ATSReports sorted by createdAt desc', async () => {
      const linkedReport = await ATSReport.create({
        userId: createdUser._id,
        resumeId: firstResume._id,
        jobDescription: 'Looking for Node.js and MongoDB backend intern.',
        overallScore: 84,
        categoryScores: {
          keywordMatch: 88,
          formatting: 80,
        },
        matchedKeywords: ['Node.js', 'MongoDB'],
        missingKeywords: ['Docker'],
        strengths: ['Strong database skills'],
        suggestions: ['Add containerization experience'],
      });

      await new Promise((resolve) => setTimeout(resolve, 25));

      const standaloneReport = await ATSReport.create({
        userId: createdUser._id,
        resumeId: null,
        jobDescription: 'Frontend React developer role.',
        overallScore: 62,
      });

      const reports = await ATSReport.find({ userId: createdUser._id }).sort({ createdAt: -1 });
      assert.equal(reports.length, 2);
      assert.equal(String(reports[0]._id), String(standaloneReport._id));
      assert.equal(reports[0].resumeId, null);
      assert.equal(String(reports[1]._id), String(linkedReport._id));
    });

   
    await test('creates Progress for a user and rejects duplicate Progress for same user', async () => {
      const progress = await Progress.create({
        userId: createdUser._id,
        completedTopics: ['MongoDB Indexing', 'REST APIs'],
        completedQuestions: 15,
        practiceSessions: 3,
        goals: ['Complete 50 DSA problems'],
        progressPercentage: 30,
      });

      assert.equal(progress.completedQuestions, 15);

      await assert.rejects(
        () =>
          Progress.create({
            userId: createdUser._id,
            completedQuestions: 1,
          }),
        (err) => err.code === 11000
      );
    });

   
    await test('enforces schema validation rules across models', async () => {
      await assert.rejects(
        () =>
          User.create({
            firebaseUid: 'fb_invalid_email',
            email: 'not-an-email',
          }),
        (err) => err.name === 'ValidationError'
      );

      await assert.rejects(
        () =>
          ATSReport.create({
            userId: createdUser._id,
            jobDescription: 'Valid JD',
            overallScore: 105,
          }),
        (err) => err.name === 'ValidationError'
      );

      await assert.rejects(
        () =>
          Progress.create({
            userId: createdUser._id,
            completedQuestions: -5,
          }),
        (err) => err.name === 'ValidationError'
      );
    });


    await test('verifies all expected indexes exist in MongoDB', async () => {
      const userIndexes = await User.collection.indexes();
      assert.ok(
        userIndexes.some((idx) => idx.key.firebaseUid === 1 && idx.unique === true),
        'Expected unique index on User.firebaseUid'
      );
      assert.ok(
        userIndexes.some((idx) => idx.key.email === 1),
        'Expected index on User.email'
      );

      const resumeIndexes = await Resume.collection.indexes();
      assert.ok(
        resumeIndexes.some((idx) => idx.key.userId === 1 && idx.key.updatedAt === -1),
        'Expected compound index on Resume { userId: 1, updatedAt: -1 }'
      );

      const atsIndexes = await ATSReport.collection.indexes();
      assert.ok(
        atsIndexes.some((idx) => idx.key.userId === 1 && idx.key.createdAt === -1),
        'Expected compound index on ATSReport { userId: 1, createdAt: -1 }'
      );
      assert.ok(
        atsIndexes.some((idx) => idx.key.resumeId === 1),
        'Expected index on ATSReport.resumeId'
      );

      const progressIndexes = await Progress.collection.indexes();
      assert.ok(
        progressIndexes.some((idx) => idx.key.userId === 1 && idx.unique === true),
        'Expected unique index on Progress.userId'
      );
    });

    console.log(`\nAll ${passed} database tests passed.`);
  } finally {
    if (require('mongoose').connection.readyState === 1) {
      await clearTestCollections();
    }
    await disconnectDB();
    console.log('Test cleanup complete and MongoDB connection closed.');
  }
}

runTests().catch((err) => {
  console.error('\nDatabase test suite failed:', err);
  process.exit(1);
});
