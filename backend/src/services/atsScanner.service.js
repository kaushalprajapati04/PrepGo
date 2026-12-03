const CORE_TECH_KEYWORDS = [
  'JavaScript', 'Python', 'Java', 'C++', 'React', 'Node.js', 'Express',
  'MongoDB', 'SQL', 'PostgreSQL', 'HTML', 'CSS', 'Git', 'GitHub', 'REST API',
  'Docker', 'AWS', 'Data Structures', 'Algorithms', 'DBMS', 'Operating Systems',
  'Computer Networks', 'Object Oriented Programming', 'OOP', 'Agile', 'CI/CD',
  'Linux', 'Redux', 'TypeScript', 'Tailwind', 'Microservices', 'Unit Testing'
];

const SOFT_SKILLS = [
  'Problem Solving', 'Communication', 'Teamwork', 'Collaboration',
  'Leadership', 'Critical Thinking', 'Adaptability', 'Time Management'
];

const ACTION_VERBS = [
  'developed', 'designed', 'implemented', 'engineered', 'optimized',
  'built', 'created', 'deployed', 'managed', 'led', 'architected',
  'refactored', 'integrated', 'achieved', 'increased', 'reduced'
];

export const analyzeResumeContent = ({ resumeText, jobDescription = '', filename = 'Resume.pdf' }) => {
  const textLower = resumeText.toLowerCase();
  const jdLower = (jobDescription || '').toLowerCase();

  // 1. Check Section Completeness
  const sections = {
    contact: /(email|phone|linkedin|github|portfolio|contact)/i.test(resumeText),
    summary: /(summary|objective|about me|profile)/i.test(resumeText),
    education: /(education|b\.tech|bachelor|degree|college|university|cgpa|gpa)/i.test(resumeText),
    experience: /(experience|internship|work history|employment)/i.test(resumeText),
    skills: /(skills|technologies|technical proficiencies|competencies)/i.test(resumeText),
    projects: /(projects|academic projects|personal projects)/i.test(resumeText),
  };

  const sectionKeys = Object.keys(sections);
  const presentSectionsCount = sectionKeys.filter(k => sections[k]).length;
  const sectionScore = Math.round((presentSectionsCount / sectionKeys.length) * 100);

  // 2. Keyword & Skills Analysis
  const matchedKeywords = [];
  const missingKeywords = [];

  CORE_TECH_KEYWORDS.forEach((kw) => {
    if (textLower.includes(kw.toLowerCase())) {
      matchedKeywords.push(kw);
    } else {
      missingKeywords.push(kw);
    }
  });

  const matchedSoft = SOFT_SKILLS.filter(s => textLower.includes(s.toLowerCase()));
  const missingSoft = SOFT_SKILLS.filter(s => !textLower.includes(s.toLowerCase()));

  // 3. Formatting & Metrics Analysis
  let formattingScore = 70;
  // Has measurable impact numbers (% or metrics)
  if (/\b\d+([%+]|x|k)\b/i.test(resumeText)) formattingScore += 15;
  // Has strong action verbs
  const hasActionVerbs = ACTION_VERBS.some(v => textLower.includes(v));
  if (hasActionVerbs) formattingScore += 15;
  if (resumeText.length > 500 && resumeText.length < 5000) formattingScore += 10;
  formattingScore = Math.min(100, formattingScore);

  // 4. Job Description Match (if provided)
  let jdScore = 80;
  if (jdLower.trim().length > 20) {
    const jdWords = jdLower
      .replace(/[^\w\s]/gi, '')
      .split(/\s+/)
      .filter(w => w.length > 4);
    const uniqueJdWords = [...new Set(jdWords)];
    const matchingWords = uniqueJdWords.filter(w => textLower.includes(w));
    jdScore = uniqueJdWords.length > 0 ? Math.round((matchingWords.length / uniqueJdWords.length) * 100) : 75;
  }

  // Calculate Overall Weighted Score
  // 30% sections + 35% skills + 20% formatting + 15% JD
  const skillRatio = Math.min(1, matchedKeywords.length / 8);
  const skillScore = Math.round(skillRatio * 100);

  const finalScore = Math.min(
    98,
    Math.max(
      35,
      Math.round(sectionScore * 0.30 + skillScore * 0.35 + formattingScore * 0.20 + jdScore * 0.15)
    )
  );

  let ratingLabel = 'Needs Improvement';
  if (finalScore >= 85) {
    ratingLabel = 'Excellent Match';
  } else if (finalScore >= 70) {
    ratingLabel = 'Good Match';
  }

  // Actionable Suggestions
  const suggestions = [];
  if (!sections.summary) {
    suggestions.push('Add a concise 2-3 line Professional Summary highlighting your placement objectives and top technical stack.');
  }
  if (!sections.projects) {
    suggestions.push('Include 2-3 substantial technical projects with GitHub links and tech stack tags.');
  }
  if (matchedKeywords.length < 5) {
    suggestions.push('Enhance your technical skills section with in-demand keywords like ' + missingKeywords.slice(0, 4).join(', ') + '.');
  }
  if (!/\b\d+([%+]|x|k)\b/i.test(resumeText)) {
    suggestions.push('Quantify your project outcomes and achievements (e.g. "improved query performance by 40%", "served 500+ daily requests").');
  }
  if (!hasActionVerbs) {
    suggestions.push('Begin bullet points with impactful action verbs like "Architected", "Engineered", "Implemented", and "Optimized".');
  }
  if (jobDescription && jdScore < 70) {
    suggestions.push('Align your experience bullet points more closely with the specific requirements in the job description.');
  }
  if (suggestions.length === 0) {
    suggestions.push('Your resume is strongly optimized for ATS filters! Maintain clean typography and consistent dates.');
  }

  return {
    filename,
    score: finalScore,
    rating_label: ratingLabel,
    matched_keywords: matchedKeywords.slice(0, 15),
    missing_keywords: missingKeywords.slice(0, 10),
    skills_analysis: {
      technical: matchedKeywords.slice(0, 12),
      soft: matchedSoft,
      missing: missingKeywords.slice(0, 6),
    },
    formatting_score: formattingScore,
    section_completeness: sections,
    suggestions,
  };
};
