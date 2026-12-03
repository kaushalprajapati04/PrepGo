// PrepGo Comprehensive Aptitude Question Bank

export const generateAptitudeQuestions = () => {
  return [
    // Quantitative Aptitude
    {
      title: 'A train travels 120 km in 2 hours. What is its speed in km/h?',
      category: 'Quantitative Aptitude',
      sub_topic: 'Time and Distance',
      difficulty: 'Easy',
      options: ['40 km/h', '50 km/h', '60 km/h', '70 km/h'],
      correct_option: 2, // 60 km/h
      explanation: 'Speed = Distance / Time = 120 km / 2 hours = 60 km/h.',
    },
    {
      title: 'A person buys an article for Rs. 500 and sells it for Rs. 600. What is the profit percentage?',
      category: 'Quantitative Aptitude',
      sub_topic: 'Profit and Loss',
      difficulty: 'Easy',
      options: ['15%', '20%', '25%', '30%'],
      correct_option: 1, // 20%
      explanation: 'Profit = Selling Price - Cost Price = 600 - 500 = 100. Profit % = (Profit / CP) * 100 = (100 / 500) * 100 = 20%.',
    },
    {
      title: 'If 12 men can complete a project in 15 days, in how many days can 20 men complete the same project?',
      category: 'Quantitative Aptitude',
      sub_topic: 'Time and Work',
      difficulty: 'Medium',
      options: ['8 days', '9 days', '10 days', '12 days'],
      correct_option: 1, // 9 days
      explanation: 'Total work = Men * Days = 12 * 15 = 180 man-days. Days required by 20 men = 180 / 20 = 9 days.',
    },
    {
      title: 'The ratio of ages of A and B is 3:4. Four years hence, the ratio of their ages will become 4:5. What is A’s present age?',
      category: 'Quantitative Aptitude',
      sub_topic: 'Ratio and Proportion',
      difficulty: 'Medium',
      options: ['12 years', '16 years', '18 years', '20 years'],
      correct_option: 0, // 12 years
      explanation: 'Let ages be 3x and 4x. (3x + 4) / (4x + 4) = 4/5 => 5(3x + 4) = 4(4x + 4) => 15x + 20 = 16x + 16 => x = 4. A\'s age = 3 * 4 = 12 years.',
    },
    {
      title: 'What is the simple interest on Rs. 8,000 at an annual interest rate of 5% for 3 years?',
      category: 'Quantitative Aptitude',
      sub_topic: 'Simple and Compound Interest',
      difficulty: 'Easy',
      options: ['Rs. 1,000', 'Rs. 1,200', 'Rs. 1,400', 'Rs. 1,500'],
      correct_option: 1, // Rs. 1,200
      explanation: 'SI = (P * R * T) / 100 = (8000 * 5 * 3) / 100 = Rs. 1,200.',
    },

    // Logical Reasoning
    {
      title: 'Pointing to a photograph, a man said: "His mother is the only daughter of my mother\'s father." How is the person in the photograph related to the man?',
      category: 'Logical Reasoning',
      sub_topic: 'Blood Relations',
      difficulty: 'Medium',
      options: ['Brother', 'Son', 'Father', 'Uncle'],
      correct_option: 0, // Brother or Himself/Son
      explanation: 'Mother\'s father is maternal grandfather. The only daughter of grandfather is the speaker\'s mother. The person\'s mother is speaker\'s mother, so the person is the man himself or his brother.',
    },
    {
      title: 'Find the next term in the series: 3, 7, 15, 31, 63, ?',
      category: 'Logical Reasoning',
      sub_topic: 'Series',
      difficulty: 'Easy',
      options: ['95', '125', '127', '129'],
      correct_option: 2, // 127
      explanation: 'Each term is (previous * 2) + 1. 3*2+1=7, 7*2+1=15, 15*2+1=31, 31*2+1=63, 63*2+1=127.',
    },
    {
      title: 'A person walks 5 km North, turns right and walks 3 km, then turns right again and walks 5 km. In which direction is he from the starting point?',
      category: 'Logical Reasoning',
      sub_topic: 'Direction Sense',
      difficulty: 'Easy',
      options: ['North', 'South', 'East', 'West'],
      correct_option: 2, // East
      explanation: 'The 5 km North and 5 km South cancel out. He is 3 km directly East from the starting point.',
    },

    // Verbal Ability
    {
      title: 'Choose the antonym of the word: EPHEMERAL',
      category: 'Verbal Ability',
      sub_topic: 'Vocabulary',
      difficulty: 'Medium',
      options: ['Transient', 'Permanent', 'Fleeting', 'Brief'],
      correct_option: 1, // Permanent
      explanation: 'Ephemeral means lasting for a very short time. Its exact antonym is Permanent.',
    },
    {
      title: 'Select the correctly spelled word:',
      category: 'Verbal Ability',
      sub_topic: 'Grammar',
      difficulty: 'Easy',
      options: ['Accomodation', 'Accommodation', 'Acommodation', 'Acomodation'],
      correct_option: 1, // Accommodation
      explanation: 'Accommodation is spelled with double "c" and double "m".',
    },

    // Data Interpretation
    {
      title: 'In a company of 200 employees, 60% are engineers, 20% are designers, and the remaining are managers. How many managers are there?',
      category: 'Data Interpretation',
      sub_topic: 'Pie Charts & Percentages',
      difficulty: 'Easy',
      options: ['20', '30', '40', '50'],
      correct_option: 2, // 40
      explanation: 'Engineers + Designers = 60% + 20% = 80%. Managers = 100% - 80% = 20%. 20% of 200 = 40 managers.',
    },
  ];
};
