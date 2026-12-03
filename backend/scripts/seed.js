import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { connectDB, disconnectDB } from '../src/config/database.js';

import User from '../src/models/User.js';
import CodingQuestion from '../src/models/CodingQuestion.js';
import SQLQuestion from '../src/models/SQLQuestion.js';
import AptitudeQuestion from '../src/models/AptitudeQuestion.js';
import InterviewQuestion from '../src/models/InterviewQuestion.js';
import Company from '../src/models/Company.js';
import Resume from '../src/models/Resume.js';
import Application from '../src/models/Application.js';
import NoteDocument from '../src/models/NoteDocument.js';
import Notification from '../src/models/Notification.js';
import UserProgress from '../src/models/UserProgress.js';
import UserAchievement from '../src/models/UserAchievement.js';

import { generateCodingQuestions } from '../src/data/codingData.js';
import { generateSQLQuestions } from '../src/data/sqlData.js';
import { generateInterviewQuestions } from '../src/data/interviewData.js';
import { generateAptitudeQuestions } from '../src/data/aptitudeData.js';
import { generateCompanyData } from '../src/data/companyData.js';

dotenv.config();

export const seedDatabase = async () => {
  try {
    console.log('--- Starting PrepGo Database Seed Process ---');
    await connectDB();

    // 1. Seed Coding Questions
    console.log('Seeding 250+ Pattern-wise Coding Questions...');
    await CodingQuestion.deleteMany({});
    const codingQuestions = generateCodingQuestions();
    await CodingQuestion.insertMany(codingQuestions);
    console.log(`✓ Inserted ${codingQuestions.length} Coding Questions.`);

    // 2. Seed SQL Questions
    console.log('Seeding 50+ Interactive SQL Practice Questions...');
    await SQLQuestion.deleteMany({});
    const sqlQuestions = generateSQLQuestions();
    await SQLQuestion.insertMany(sqlQuestions);
    console.log(`✓ Inserted ${sqlQuestions.length} SQL Questions.`);

    // 3. Seed Interview Questions
    console.log('Seeding 150+ Technical & HR Interview Questions...');
    await InterviewQuestion.deleteMany({});
    const interviewQuestions = generateInterviewQuestions();
    await InterviewQuestion.insertMany(interviewQuestions);
    console.log(`✓ Inserted ${interviewQuestions.length} Interview Questions.`);

    // 4. Seed Aptitude Questions
    console.log('Seeding Aptitude Practice Bank...');
    await AptitudeQuestion.deleteMany({});
    const aptitudeQuestions = generateAptitudeQuestions();
    await AptitudeQuestion.insertMany(aptitudeQuestions);
    console.log(`✓ Inserted ${aptitudeQuestions.length} Aptitude Questions.`);

    // 5. Seed Company Profiles
    console.log('Seeding Top Tech Placement Employers...');
    await Company.deleteMany({});
    const companies = generateCompanyData();
    await Company.insertMany(companies);
    console.log(`✓ Inserted ${companies.length} Company Profiles.`);

    // 6. Seed Default Demo Student User
    console.log('Setting up Demo Placement Student User...');
    let demoUser = await User.findOne({ email: 'kaushal@prepgo.edu' });
    if (!demoUser) {
      demoUser = await User.create({
        name: 'Kaushal Kumar Prajapati',
        email: 'kaushal@prepgo.edu',
        password: 'Password123!',
        college: 'Department of Computer Engineering & Applications',
        branch: 'B.Tech Computer Science & Engineering',
        year: 'Final Year (2026-27)',
        location: 'New Delhi / Bangalore, India',
        bio: 'B.Tech CSE final year student passionate about scalable web architecture, competitive programming, and backend engineering. Actively preparing for campus placements.',
        skills: ['Java', 'C++', 'Python', 'React', 'Node.js', 'MongoDB', 'SQL', 'Data Structures & Algorithms', 'System Design'],
        career_interests: ['Software Development Engineer (SDE-1)', 'Backend Engineer', 'Full Stack Developer'],
        preferred_roles: ['SDE-1', 'Graduate Engineer Trainee', 'Software Developer'],
      });
      console.log('✓ Created Demo User: kaushal@prepgo.edu / Password123!');
    }

    const userId = demoUser._id;

    // 7. Seed Initial User Progress & Streaks
    await UserProgress.deleteMany({ user_id: userId });
    await UserProgress.create([
      { user_id: userId, module: 'Coding', total_questions: 250, attempted: 28, correct: 24, accuracy: 86, streak_count: 12, last_practiced: new Date() },
      { user_id: userId, module: 'SQL', total_questions: 50, attempted: 14, correct: 12, accuracy: 85, streak_count: 12, last_practiced: new Date() },
      { user_id: userId, module: 'Aptitude', total_questions: 60, attempted: 20, correct: 17, accuracy: 85, streak_count: 12, last_practiced: new Date() },
      { user_id: userId, module: 'Interview', total_questions: 150, attempted: 35, correct: 35, accuracy: 100, streak_count: 12, last_practiced: new Date() },
    ]);

    // 8. Seed Default Resume
    await Resume.deleteMany({ user_id: userId });
    await Resume.create({
      user_id: userId,
      title: 'Software_Resume.pdf',
      template: 'classic',
      personal_info: {
        full_name: 'Kaushal Kumar Prajapati',
        email: 'kaushal@prepgo.edu',
        phone: '+91 98765 43210',
        location: 'New Delhi, India',
        linkedin: 'linkedin.com/in/kaushalkumar',
        github: 'github.com/kaushalprajapati04',
        portfolio: 'kaushalprajapati.dev',
      },
      summary: 'Aspiring Software Development Engineer (SDE) with deep expertise in algorithmic problem solving, RESTful APIs, distributed databases, and full-stack software development.',
      education: [
        {
          institution: 'Department of Computer Engineering & Applications',
          degree: 'Bachelor of Technology in Computer Science & Engineering',
          field_of_study: 'Computer Science',
          start_date: '2023',
          end_date: '2027',
          score: '8.9 CGPA',
        },
      ],
      experience: [
        {
          company: 'Acme Cloud Technologies',
          role: 'Backend Engineering Intern',
          location: 'Bangalore (Remote)',
          start_date: 'Jun 2026',
          end_date: 'Aug 2026',
          current: false,
          description: 'Engineered high-throughput REST APIs handling 5,000+ daily requests using Express and MongoDB. Reduced database query latency by 42% through compound indexing.',
        },
      ],
      projects: [
        {
          title: 'PrepGo - Integrated Placement Preparation Platform',
          technologies: 'React, Node.js, Express, MongoDB, Tailwind CSS, WebAssembly SQL',
          link: 'https://github.com/kaushalprajapati04/MJ-165',
          description: 'Architected full-stack placement portal unifying 250+ coding patterns, isolated SQL runner, ATS resume checker, and job tracker in a responsive SaaS workspace.',
        },
      ],
      skills: [
        { category: 'Programming Languages', items: ['Java', 'C++', 'Python', 'JavaScript'] },
        { category: 'Frameworks & Tools', items: ['React', 'Node.js', 'Express', 'Tailwind CSS', 'Docker', 'Git'] },
        { category: 'Databases & CS Concepts', items: ['MongoDB', 'SQL', 'Operating Systems', 'DBMS', 'Computer Networks'] },
      ],
      certifications: [
        { name: 'Algorithmic Toolbox & Data Structures', issuer: 'Coursera', date: '2026', url: '' },
      ],
      achievements: [
        'Solved 250+ coding problems across LeetCode and HackerRank',
        'Final Year Major Project Group 165 Lead Developer',
      ],
      ats_score: 87,
      is_default: true,
    });

    // 9. Seed Sample Applications
    await Application.deleteMany({ user_id: userId });
    await Application.create([
      {
        user_id: userId,
        company_name: 'TCS',
        role: 'SDE Intern',
        job_type: 'Internship',
        job_location: 'Noida / Delhi NCR',
        application_date: new Date('2026-10-12'),
        stage: 'Applied',
        salary_package: '7 - 9 LPA',
        next_action: 'Wait for Update',
        notes: 'Submitted via campus placement portal.',
      },
      {
        user_id: userId,
        company_name: 'Infosys',
        role: 'Specialist Programmer (SDE)',
        job_type: 'Full-time',
        job_location: 'Bangalore / Pune',
        application_date: new Date('2026-10-15'),
        stage: 'Aptitude',
        salary_package: '9.5 LPA',
        next_action: 'Prepare for Assessment Test',
        notes: 'Aptitude and coding exam scheduled for next week.',
      },
      {
        user_id: userId,
        company_name: 'Amazon',
        role: 'SDE Intern (Summer 2027)',
        job_type: 'Internship',
        job_location: 'Hyderabad',
        application_date: new Date('2026-10-20'),
        stage: 'Technical Interview',
        salary_package: '1.1 Lakh/month Stipend',
        next_action: 'Prepare for Technical Interview Round 1',
        notes: 'Cleared online assessment with 100% test cases passed.',
      },
      {
        user_id: userId,
        company_name: 'Google',
        role: 'Software Engineer',
        job_type: 'Full-time',
        job_location: 'Bangalore',
        application_date: new Date('2026-10-25'),
        stage: 'Rejected',
        salary_package: '32 LPA',
        next_action: 'Analyse & Improve DSA Optimization',
        notes: 'OA round had tricky DP problem; need more graph & DP practice.',
      },
    ]);

    // 10. Seed Sample Notes & Cheat Sheets
    await NoteDocument.deleteMany({ user_id: userId });
    await NoteDocument.create([
      {
        user_id: userId,
        title: 'DSA Revision Notes: Two Pointers & Sliding Window',
        type: 'cheat_sheet',
        category: 'DSA',
        is_pinned: true,
        content: `### Two Pointers Technique
Used when searching for pairs in sorted arrays or reversing sequences in O(N) time and O(1) space.
Key variations:
1. Opposite ends moving toward center (e.g. Two Sum II, Container With Most Water, Valid Palindrome).
2. Fast and slow pointers (e.g. Floyd's Cycle Detection, Middle of Linked List).

### Sliding Window Technique
Maintains a dynamic window [left, right] to find subarrays satisfying constraints.
Rule of thumb: Expand window by advancing \`right\`; when constraint is violated, shrink by advancing \`left\`.`,
        tags: ['DSA', 'Pointers', 'Sliding Window'],
      },
      {
        user_id: userId,
        title: 'Operating System Important Concepts',
        type: 'note',
        category: 'OS',
        is_pinned: true,
        content: `### Core OS Checklist
- Process vs Thread: Processes have separate address space; threads share heap, code, data of parent process.
- Deadlock Conditions (Coffman): Mutual Exclusion, Hold and Wait, No Preemption, Circular Wait.
- Virtual Memory: Page Table translates virtual page to physical frame; TLB caches mappings.`,
        tags: ['OS', 'Processes', 'Deadlock'],
      },
      {
        user_id: userId,
        title: 'DBMS Important Concepts & Normalization',
        type: 'note',
        category: 'DBMS',
        is_pinned: false,
        content: `### Normalization Forms
1. 1NF: Atomic values only. No repeating groups.
2. 2NF: 1NF + No partial dependency (non-prime attributes fully dependent on candidate key).
3. 3NF: 2NF + No transitive dependency (non-prime depends on non-prime).
4. BCNF: For every functional dependency X -> Y, X must be a super key.`,
        tags: ['DBMS', 'SQL', 'Normalization'],
      },
    ]);

    // 11. Seed Notifications
    await Notification.deleteMany({ user_id: userId });
    await Notification.create([
      {
        user_id: userId,
        title: 'Upcoming Technical Interview',
        message: 'Amazon SDE Intern Technical Round 1 scheduled in 48 hours. Review your DSA revision notes.',
        type: 'upcoming_interview',
        action_url: '/tracker',
      },
      {
        user_id: userId,
        title: '12-Day Streak Active! 🔥',
        message: 'You have practiced placement problems for 12 days in a row! Keep it up to hit your 30-day target.',
        type: 'streak_reminder',
        action_url: '/progress',
      },
      {
        user_id: userId,
        title: 'Resume ATS Analysis Completed',
        message: 'Software_Resume.pdf achieved an 87% ATS Compatibility Score (Good Match). Check recommended keywords.',
        type: 'ats_completed',
        action_url: '/ats',
      },
    ]);

    // 12. Seed User Achievements
    await UserAchievement.deleteMany({ user_id: userId });
    await UserAchievement.create([
      { user_id: userId, badge_key: 'first_coding', title: 'First Code Solved', description: 'Solved first challenge on PrepGo', icon: 'Code', category: 'Coding' },
      { user_id: userId, badge_key: 'coding_10', title: 'Problem Solver', description: 'Solved 10+ algorithm problems', icon: 'Flame', category: 'Coding' },
      { user_id: userId, badge_key: 'sql_beginner', title: 'SQL Starter', description: 'Executed and matched first relational query', icon: 'Database', category: 'SQL' },
      { user_id: userId, badge_key: 'resume_created', title: 'Career Ready', description: 'Crafted professional placement resume', icon: 'FileText', category: 'Resume' },
      { user_id: userId, badge_key: 'first_application', title: 'Opportunity Seeker', description: 'Tracked first placement application', icon: 'Briefcase', category: 'Applications' },
    ]);

    console.log('✓ Database Seeding Successfully Completed!');
  } catch (error) {
    console.error('Error during database seed:', error);
  }
};

// If run directly from terminal:
if (process.argv[1].endsWith('seed.js')) {
  seedDatabase().then(async () => {
    await disconnectDB();
    process.exit(0);
  });
}
