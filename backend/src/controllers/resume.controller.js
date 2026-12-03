import Resume from '../models/Resume.js';
import { logUserActivity, checkAndAwardAchievements } from '../utils/activity.js';

// @desc    Get all user resumes
// @route   GET /api/resumes
export const getResumes = async (req, res, next) => {
  try {
    const resumes = await Resume.find({ user_id: req.user.id }).sort({ updatedAt: -1 });
    res.status(200).json({
      success: true,
      count: resumes.length,
      resumes,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new resume
// @route   POST /api/resumes
export const createResume = async (req, res, next) => {
  try {
    const { title, template, personal_info, education, experience, projects, skills, certifications, achievements, summary } = req.body;
    const userId = req.user.id;

    // Demo profile: every new resume starts fully filled, so the preview
    // and the form show real content right away. Name/email always come
    // from the logged-in user; everything below is editable demo data.
    const nameSlug = (req.user.name || 'student').toLowerCase().replace(/[^a-z0-9]+/g, '');

    const resume = await Resume.create({
      user_id: userId,
      title: title || 'Placement Resume',
      template: template || 'classic',
      personal_info: personal_info || {
        full_name: req.user.name,
        email: req.user.email,
        phone: '+91 98765 43210',
        location: 'Mathura, Uttar Pradesh',
        linkedin: `linkedin.com/in/${nameSlug}`,
        github: `github.com/${nameSlug}`,
        portfolio: `${nameSlug}.dev`,
      },
      summary: summary || 'Computer Science undergraduate (B.Tech CSE, 2027) with hands-on experience building full-stack web apps using the MERN stack. Strong in data structures, algorithms and problem solving, with 300+ DSA problems solved. Looking for a software developer role where I can ship real products and keep learning.',
      education: education || [
        {
          institution: 'GLA University, Mathura',
          degree: 'Bachelor of Technology',
          field_of_study: 'Computer Science & Engineering',
          start_date: '2023',
          end_date: '2027',
          score: '8.5 CGPA',
        },
        {
          institution: 'CBSE Board',
          degree: 'Senior Secondary (Class XII)',
          field_of_study: 'Science (PCM)',
          start_date: '2022',
          end_date: '2023',
          score: '92%',
        },
      ],
      experience: experience || [
        {
          company: 'Tech Solutions Inc.',
          role: 'Software Developer Intern',
          location: 'Remote',
          start_date: 'Jun 2026',
          end_date: 'Aug 2026',
          current: false,
          description: 'Built REST APIs with Node.js and Express serving 2,000+ daily requests. Added Redis caching, cutting average response time by 35%. Wrote unit tests raising coverage from 40% to 75%.',
        },
        {
          company: 'Coding Club, GLA University',
          role: 'Technical Lead',
          location: 'Mathura, UP',
          start_date: 'Aug 2025',
          end_date: 'Present',
          current: true,
          description: 'Organise weekly DSA practice sessions and hackathons for 100+ students. Mentor juniors on C++, Java and interview preparation.',
        },
      ],
      projects: projects || [
        {
          title: 'PrepGo Placement Platform',
          technologies: 'React, Node.js, Express, MongoDB, Tailwind CSS',
          link: 'https://github.com/SagarXdev23/major',
          description: 'Full-stack placement preparation platform: coding & SQL practice with live code execution, mock interviews, ATS resume checker and application tracker.',
        },
        {
          title: 'ToolLove — Free Online Tools',
          technologies: 'JavaScript, HTML, CSS, Cloudflare Workers',
          link: 'https://github.com/SagarXdev23',
          description: 'Built 90+ free in-browser tools (PDF, image, text, finance) used by students and small businesses, with zero backend cost.',
        },
        {
          title: 'Kharcha — Offline Expense Tracker',
          technologies: 'Android, Capacitor, JavaScript, SQLite',
          link: '',
          description: 'Offline-first expense tracker with budgets, smart insights and backup/restore. Built for the Play Store with a 14-day closed testing plan.',
        },
      ],
      skills: skills || [
        { category: 'Programming Languages', items: ['Java', 'C++', 'Python', 'JavaScript'] },
        { category: 'Web Technologies', items: ['React', 'Node.js', 'Express', 'MongoDB', 'Tailwind CSS'] },
        { category: 'Tools & Platforms', items: ['Git', 'GitHub', 'Docker', 'Postman', 'VS Code'] },
        { category: 'Core CS Subjects', items: ['Data Structures & Algorithms', 'DBMS', 'Operating Systems', 'Computer Networks'] },
      ],
      certifications: certifications || [
        { name: 'JavaScript Algorithms and Data Structures', issuer: 'freeCodeCamp', date: '2025', url: '' },
        { name: 'SQL (Intermediate)', issuer: 'HackerRank', date: '2026', url: '' },
        { name: 'Cloud Computing Fundamentals', issuer: 'NPTEL', date: '2025', url: '' },
      ],
      achievements: achievements || [
        'Solved 300+ data structure & algorithm problems on LeetCode and CodeChef',
        'Finalist, Smart India Hackathon 2025',
        '5-star coder in Java on HackerRank',
        'Led 2 coding workshops for 100+ students at GLA University',
      ],
      ats_score: 87,
    });

    await logUserActivity(userId, 'resume', `Created new resume: ${resume.title}`, { resumeId: resume._id });
    await checkAndAwardAchievements(userId, 'Resume');

    res.status(201).json({
      success: true,
      resume,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single resume
// @route   GET /api/resumes/:id
export const getResumeById = async (req, res, next) => {
  try {
    const resume = await Resume.findOne({
      _id: req.params.id,
      user_id: req.user.id,
    });

    if (!resume) {
      return res.status(404).json({ success: false, message: 'Resume not found' });
    }

    res.status(200).json({
      success: true,
      resume,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update resume
// @route   PUT /api/resumes/:id
export const updateResume = async (req, res, next) => {
  try {
    let resume = await Resume.findOne({
      _id: req.params.id,
      user_id: req.user.id,
    });

    if (!resume) {
      return res.status(404).json({ success: false, message: 'Resume not found' });
    }

    const fields = [
      'title', 'template', 'personal_info', 'summary', 'education',
      'experience', 'projects', 'skills', 'certifications', 'achievements',
      'languages', 'ats_score', 'is_default'
    ];

    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        resume[field] = req.body[field];
      }
    });

    await resume.save();

    await logUserActivity(req.user.id, 'resume', `Updated resume: ${resume.title}`, { resumeId: resume._id });

    res.status(200).json({
      success: true,
      message: 'Resume updated successfully',
      resume,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete resume
// @route   DELETE /api/resumes/:id
export const deleteResume = async (req, res, next) => {
  try {
    const resume = await Resume.findOneAndDelete({
      _id: req.params.id,
      user_id: req.user.id,
    });

    if (!resume) {
      return res.status(404).json({ success: false, message: 'Resume not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Resume deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Duplicate resume
// @route   POST /api/resumes/:id/duplicate
export const duplicateResume = async (req, res, next) => {
  try {
    const original = await Resume.findOne({
      _id: req.params.id,
      user_id: req.user.id,
    });

    if (!original) {
      return res.status(404).json({ success: false, message: 'Resume not found' });
    }

    const obj = original.toObject();
    delete obj._id;
    delete obj.createdAt;
    delete obj.updatedAt;

    obj.title = `${original.title} (Copy)`;

    const duplicated = await Resume.create(obj);

    res.status(201).json({
      success: true,
      resume: duplicated,
    });
  } catch (error) {
    next(error);
  }
};
