import Application from '../models/Application.js';
import Notification from '../models/Notification.js';
import { logUserActivity, checkAndAwardAchievements } from '../utils/activity.js';

// @desc    Get user applications
// @route   GET /api/applications
export const getApplications = async (req, res, next) => {
  try {
    const { stage, search, sort } = req.query;
    const query = { user_id: req.user.id };

    if (stage && stage !== 'All') {
      query.stage = stage;
    }
    if (search && search.trim()) {
      query.$or = [
        { company_name: { $regex: search.trim(), $options: 'i' } },
        { role: { $regex: search.trim(), $options: 'i' } },
      ];
    }

    let sortOption = { createdAt: -1 };
    if (sort === 'deadline') {
      sortOption = { deadline: 1 };
    }

    const applications = await Application.find(query).sort(sortOption);

    res.status(200).json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new application
// @route   POST /api/applications
export const createApplication = async (req, res, next) => {
  try {
    const {
      company_name,
      role,
      job_type,
      job_location,
      application_date,
      deadline,
      job_link,
      salary_package,
      stage,
      next_action,
      notes,
    } = req.body;
    const userId = req.user.id;

    if (!company_name || !role) {
      return res.status(400).json({
        success: false,
        message: 'Company name and Role are required fields',
      });
    }

    const application = await Application.create({
      user_id: userId,
      company_name,
      role,
      job_type: job_type || 'Full-time',
      job_location: job_location || 'Bangalore / Remote',
      application_date: application_date || Date.now(),
      deadline,
      job_link: job_link || '',
      salary_package: salary_package || 'Not specified',
      stage: stage || 'Applied',
      next_action: next_action || 'Wait for assessment link',
      notes: notes || '',
    });

    if (deadline) {
      await Notification.create({
        user_id: userId,
        title: `Application Deadline Reminder`,
        message: `Upcoming deadline for ${role} at ${company_name} on ${new Date(deadline).toLocaleDateString()}`,
        type: 'application_deadline',
        action_url: '/tracker',
      });
    }

    await logUserActivity(
      userId,
      'application',
      `Tracked application for ${role} at ${company_name} (${application.stage})`,
      { applicationId: application._id }
    );
    await checkAndAwardAchievements(userId, 'Application');

    res.status(201).json({
      success: true,
      application,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single application
// @route   GET /api/applications/:id
export const getApplicationById = async (req, res, next) => {
  try {
    const application = await Application.findOne({
      _id: req.params.id,
      user_id: req.user.id,
    });

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    res.status(200).json({
      success: true,
      application,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update application
// @route   PUT /api/applications/:id
export const updateApplication = async (req, res, next) => {
  try {
    let application = await Application.findOne({
      _id: req.params.id,
      user_id: req.user.id,
    });

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    const fields = [
      'company_name', 'role', 'job_type', 'job_location', 'application_date',
      'deadline', 'job_link', 'salary_package', 'stage', 'next_action', 'notes'
    ];

    fields.forEach((f) => {
      if (req.body[f] !== undefined) {
        application[f] = req.body[f];
      }
    });

    await application.save();

    await logUserActivity(
      req.user.id,
      'application',
      `Updated ${application.company_name} application stage to "${application.stage}"`,
      { applicationId: application._id, stage: application.stage }
    );

    res.status(200).json({
      success: true,
      application,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete application
// @route   DELETE /api/applications/:id
export const deleteApplication = async (req, res, next) => {
  try {
    const application = await Application.findOneAndDelete({
      _id: req.params.id,
      user_id: req.user.id,
    });

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Application removed successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get application analytics
// @route   GET /api/applications/analytics
export const getAnalytics = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const total = await Application.countDocuments({ user_id: userId });
    const applied = await Application.countDocuments({ user_id: userId, stage: 'Applied' });
    const onlineAssessment = await Application.countDocuments({
      user_id: userId,
      stage: { $in: ['Online Assessment', 'Aptitude', 'Coding Test'] },
    });
    const interview = await Application.countDocuments({
      user_id: userId,
      stage: { $in: ['Technical Interview', 'HR Interview'] },
    });
    const offers = await Application.countDocuments({ user_id: userId, stage: 'Offer' });
    const rejected = await Application.countDocuments({ user_id: userId, stage: 'Rejected' });

    const successRate = total > 0 ? Math.round((offers / total) * 100) : 0;

    res.status(200).json({
      success: true,
      analytics: {
        total,
        applied,
        onlineAssessment,
        interview,
        offers,
        rejected,
        successRate,
      },
    });
  } catch (error) {
    next(error);
  }
};
