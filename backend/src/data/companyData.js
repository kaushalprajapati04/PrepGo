// PrepGo Company Preparation Directory

export const generateCompanyData = () => {
  return [
    {
      name: 'Google',
      logo_url: 'https://www.google.com/favicon.ico',
      website: 'https://careers.google.com',
      industry: 'Product & Cloud Services',
      description: 'Google is a global technology leader focusing on search, cloud computing, artificial intelligence, advertising, software, and hardware.',
      recruitment_process: [
        { round_number: 1, round_name: 'Online Assessment', description: '2 LeetCode Medium/Hard algorithmic coding questions (90 minutes)', duration: '90 mins' },
        { round_number: 2, round_name: 'Technical Interview 1', description: 'Data structures, graph algorithms, and edge-case handling', duration: '45 mins' },
        { round_number: 3, round_name: 'Technical Interview 2', description: 'Advanced dynamic programming or trees with optimization', duration: '45 mins' },
        { round_number: 4, round_name: 'Googliness & Leadership', description: 'Behavioral scenarios, team collaboration, and ethical decision making', duration: '45 mins' },
      ],
      eligibility: {
        min_cgpa: 7.0,
        allowed_branches: ['CSE', 'IT', 'ECE', 'EE', 'Math & Computing'],
        backlog_policy: 'No active backlogs permitted',
      },
      skills_required: ['Data Structures & Algorithms', 'C++', 'Java', 'Python', 'System Design', 'Time Complexity Analysis'],
      common_questions: [
        'Find median in a stream of integers',
        'Word Ladder II (Shortest transformation sequence)',
        'Course Schedule (Detect cycle in directed graph)',
        'Design a rate limiter for an API endpoint',
      ],
      interview_experiences: [
        {
          role: 'Software Engineer (L3)',
          year: '2026',
          author: 'Rohit Sharma (IIT Delhi)',
          summary: 'The interviewer was very friendly and cared more about how I reasoned about edge cases and space optimization than jumping immediately into code.',
          difficulty: 'Hard',
          tips: 'Always communicate your thought process out loud. State trade-offs before writing a single line of code.',
        },
      ],
    },
    {
      name: 'Microsoft',
      logo_url: 'https://www.microsoft.com/favicon.ico',
      website: 'https://careers.microsoft.com',
      industry: 'Software & Enterprise Cloud',
      description: 'Microsoft produces computer software, consumer electronics, personal computers, and enterprise cloud solutions (Azure).',
      recruitment_process: [
        { round_number: 1, round_name: 'Online Coding Assessment', description: 'Codility test with 3 coding challenges', duration: '75 mins' },
        { round_number: 2, round_name: 'Technical Round 1', description: 'Arrays, Strings, Linked Lists, and OOP design', duration: '45 mins' },
        { round_number: 3, round_name: 'Technical Round 2', description: 'Trees, Graphs, and CS fundamentals (OS, DBMS)', duration: '45 mins' },
        { round_number: 4, round_name: 'AA (As Appropriate) Round', description: 'High-level system design discussion & behavioral fit', duration: '45 mins' },
      ],
      eligibility: {
        min_cgpa: 7.0,
        allowed_branches: ['CSE', 'IT', 'ECE'],
        backlog_policy: 'No active backlogs allowed',
      },
      skills_required: ['C++', 'C#', 'Java', 'Data Structures', 'Operating Systems', 'OOPs'],
      common_questions: [
        'Lowest Common Ancestor in Binary Tree',
        'LRU Cache Implementation',
        'Merge Two Sorted Linked Lists',
        'Explain virtual functions in C++',
      ],
      interview_experiences: [
        {
          role: 'Software Engineer',
          year: '2026',
          author: 'Priya Verma (NIT Trichy)',
          summary: 'Round 1 was focused on clean object-oriented code. In Round 2, I was asked to write unit tests for my solution.',
          difficulty: 'Medium',
          tips: 'Write modular, well-formatted code with clean variable naming. Test your code manually with edge cases.',
        },
      ],
    },
    {
      name: 'Amazon',
      logo_url: 'https://www.amazon.com/favicon.ico',
      website: 'https://www.amazon.jobs',
      industry: 'E-commerce & Cloud Services (AWS)',
      description: 'Amazon focuses on e-commerce, cloud computing, online advertising, digital streaming, and artificial intelligence.',
      recruitment_process: [
        { round_number: 1, round_name: 'Online Assessment (OA)', description: '2 coding problems + Amazon Work Style assessment', duration: '90 mins' },
        { round_number: 2, round_name: 'Technical Interview 1', description: 'DSA (Trees, Graphs) + Leadership Principles (STAR format)', duration: '60 mins' },
        { round_number: 3, round_name: 'Technical Interview 2', description: 'Dynamic Programming / Heaps + Leadership Principles', duration: '60 mins' },
        { round_number: 4, round_name: 'Bar Raiser Round', description: 'Complex problem solving, customer obsession, and culture fit', duration: '60 mins' },
      ],
      eligibility: {
        min_cgpa: 6.5,
        allowed_branches: ['CSE', 'IT', 'ECE', 'EE'],
        backlog_policy: 'No active backlogs at time of interview',
      },
      skills_required: ['Java', 'C++', 'Data Structures', 'AWS', 'Amazon 16 Leadership Principles'],
      common_questions: [
        'Top K Frequent Words',
        'Word Search in Matrix',
        'Connecting Cities with Minimum Cost (MST)',
        'Tell me about a time you showed Customer Obsession',
      ],
      interview_experiences: [
        {
          role: 'SDE-1',
          year: '2026',
          author: 'Aditya Gupta (VIT Vellore)',
          summary: 'Amazon takes Leadership Principles very seriously. 50% of each interview was dedicated to LP questions using the STAR framework.',
          difficulty: 'Hard',
          tips: 'Prepare at least two distinct stories for each Amazon Leadership Principle beforehand.',
        },
      ],
    },
    {
      name: 'TCS (Tata Consultancy Services)',
      logo_url: 'https://www.tcs.com/favicon.ico',
      website: 'https://www.tcs.com/careers',
      industry: 'IT Services & Consulting',
      description: 'TCS is one of the largest multinational information technology service and consulting companies globally.',
      recruitment_process: [
        { round_number: 1, round_name: 'TCS NQT (National Qualifier Test)', description: 'Numerical ability, reasoning ability, verbal ability, and advanced coding', duration: '120 mins' },
        { round_number: 2, round_name: 'Technical Interview', description: 'C/C++/Java basics, DBMS queries, final year project walkthrough', duration: '30 mins' },
        { round_number: 3, round_name: 'Managerial & HR Round', description: 'Willingness to relocate, communication skills, career aspirations', duration: '20 mins' },
      ],
      eligibility: {
        min_cgpa: 6.0,
        allowed_branches: ['All Engineering Branches'],
        backlog_policy: 'Maximum 1 active backlog permitted in select drives',
      },
      skills_required: ['C', 'Java', 'Python', 'SQL', 'Aptitude', 'Project Presentation'],
      common_questions: [
        'Write SQL query to find 2nd highest salary',
        'Difference between Call by Value and Call by Reference',
        'Explain your B.Tech CSE Final Year Major Project architecture',
        'What are ACID properties in DBMS?',
      ],
      interview_experiences: [
        {
          role: 'TCS Digital / Ninja',
          year: '2026',
          author: 'Kaushal Kumar Prajapati',
          summary: 'NQT was heavily speed-oriented. The technical interviewer grilled thoroughly on project database schemas and normalization.',
          difficulty: 'Medium',
          tips: 'Know every line and diagram of your final year project. Review basic SQL commands and pointers.',
        },
      ],
    },
    {
      name: 'Infosys',
      logo_url: 'https://www.infosys.com/favicon.ico',
      website: 'https://www.infosys.com/careers',
      industry: 'IT Services & Business Consulting',
      description: 'Infosys provides next-generation digital services, software development, and consulting to clients in over 50 countries.',
      recruitment_process: [
        { round_number: 1, round_name: 'Online Test (InfyTQ / HackWithInfy)', description: 'Reasoning, mathematical ability, verbal ability, and pseudo-code', duration: '100 mins' },
        { round_number: 2, round_name: 'Technical Interview', description: 'Core CS concepts (OOPs, DBMS, OS) and coding logic', duration: '35 mins' },
        { round_number: 3, round_name: 'HR Interview', description: 'Behavioral questions and relocation flexibility', duration: '15 mins' },
      ],
      eligibility: {
        min_cgpa: 6.5,
        allowed_branches: ['CSE', 'IT', 'ECE', 'EE'],
        backlog_policy: 'No active backlogs allowed',
      },
      skills_required: ['Java', 'Python', 'SQL', 'DBMS', 'Software Engineering'],
      common_questions: [
        'Explain method overloading vs overriding with code snippet',
        'Primary key vs Unique key differences',
        'Reverse an array without using extra space',
        'What are the advantages of cloud computing?',
      ],
      interview_experiences: [
        {
          role: 'Specialist Programmer (SP) / DSE',
          year: '2026',
          author: 'Ananya Roy',
          summary: 'For the SP role, the coding round featured greedy algorithms and graph traversal. The interview was technical and direct.',
          difficulty: 'Medium',
          tips: 'Practice pseudocode debugging and time management for the aptitude section.',
        },
      ],
    },
  ];
};
