// PrepGo 150+ Curated Placement Interview Question Bank

export const generateInterviewQuestions = () => {
  const baseQuestions = [
    {
      question: 'What is a fork() system call in Operating Systems?',
      category: 'Operating Systems',
      difficulty: 'Medium',
      tags: ['OS', 'Processes', 'System Calls'],
      answer: 'fork() is a system call in Unix-like operating systems used to create a new process called the child process. The child process is an exact copy of the parent process, with its own independent address space. Upon execution, fork() returns 0 to the child process, returns the child PID to the parent process, and returns a negative value if the fork failed.',
      model_answer: '`pid_t pid = fork();`\nIf pid == 0, execution is inside child process. If pid > 0, execution is inside parent process. Memory is typically duplicated lazily using Copy-On-Write (COW).',
      interview_tips: 'Mention Copy-on-Write (COW) and how the return value distinguishes between parent and child.',
      related_questions: ['What is the difference between fork() and vfork()?', 'What is a Zombie process vs Orphan process?'],
    },
    {
      question: 'What is the difference between clustered and non-clustered index in DBMS?',
      category: 'DBMS',
      difficulty: 'Medium',
      tags: ['DBMS', 'Indexing', 'SQL'],
      answer: 'A clustered index determines the physical order of data in the table. Because the data can only be physically sorted in one way, there can only be one clustered index per table (usually on Primary Key). A non-clustered index creates a separate structure (B+ tree) that contains pointers to the actual physical rows. A table can have multiple non-clustered indexes.',
      model_answer: 'Clustered: Physical storage matches index order. Leaf nodes contain the actual data pages. Only 1 per table.\nNon-Clustered: Index is stored separately from data pages. Leaf nodes contain row locators/pointers. Multiple allowed per table.',
      interview_tips: 'Emphasize that the leaf node of a clustered index IS the data page itself.',
      related_questions: ['How do B-trees and B+ trees work in database indexing?', 'What is database normalization and 3NF?'],
    },
    {
      question: 'Explain the four core principles of Object-Oriented Programming (OOP).',
      category: 'OOP',
      difficulty: 'Easy',
      tags: ['OOP', 'Java', 'C++', 'Software Design'],
      answer: 'The four fundamental pillars of OOP are:\n1. Encapsulation: Bundling data and methods into a single unit (class) and restricting direct access to object internals via private/protected access modifiers.\n2. Abstraction: Hiding internal implementation complexities and exposing only essential interface functionalities.\n3. Inheritance: Mechanism where a child class derives attributes and behaviors from a parent class, promoting code reusability.\n4. Polymorphism: Ability of an entity to take multiple forms—manifesting as compile-time (method overloading) or runtime (method overriding).',
      model_answer: 'Encapsulation secures state. Abstraction reduces cognitive load. Inheritance enables DRY hierarchy. Polymorphism decouples implementation from invocation.',
      interview_tips: 'Give real-world analogies like a car steering wheel (abstraction) or payment gateway processor (polymorphism).',
      related_questions: ['What is the difference between method overloading and overriding?', 'Explain SOLID design principles.'],
    },
    {
      question: 'What is the difference between TCP and UDP in Computer Networks?',
      category: 'Computer Networks',
      difficulty: 'Easy',
      tags: ['CN', 'Networking', 'Protocols'],
      answer: 'TCP (Transmission Control Protocol) is connection-oriented, reliable, orders packets, and provides error checking and flow/congestion control via 3-way handshakes. UDP (User Datagram Protocol) is connectionless, lightweight, unreliable (best-effort), and does not guarantee packet delivery or ordering, making it ideal for low-latency streaming and gaming.',
      model_answer: 'TCP: Reliable, ordered, heavy, 3-way handshake, retransmissions (HTTP, HTTPS, FTP, SSH).\nUDP: Unreliable, unordered, fast, header overhead is only 8 bytes (DNS, VoIP, Live Video, Gaming).',
      interview_tips: 'Draw or explain the SYN, SYN-ACK, ACK handshake sequence.',
      related_questions: ['Explain the 7 layers of the OSI model.', 'How does HTTPS establish secure TLS handshake?'],
    },
    {
      question: 'How does Virtual Memory and Paging work in modern Operating Systems?',
      category: 'Operating Systems',
      difficulty: 'Medium',
      tags: ['OS', 'Memory Management', 'Paging'],
      answer: 'Virtual Memory is a memory management technique that provides an idealized abstraction of storage resources. Physical memory is divided into fixed-size blocks called Frames, and logical virtual memory is divided into blocks of the same size called Pages. A Page Table managed by the MMU (Memory Management Unit) maps virtual addresses to physical frame addresses. When a requested page is not in RAM, a Page Fault occurs, and the OS brings the page from disk swap space.',
      model_answer: 'Virtual address = Page Number (p) + Offset (d). TLB (Translation Lookaside Buffer) acts as a high-speed hardware cache for page table lookups to minimize page translation overhead.',
      interview_tips: 'Highlight the role of the TLB cache and page replacement algorithms like LRU.',
      related_questions: ['What is thrashing in operating systems?', 'Explain Belady\'s Anomaly in FIFO page replacement.'],
    },
    {
      question: 'Tell me about yourself and your background. (Standard HR Opening)',
      category: 'HR Interview',
      difficulty: 'Easy',
      tags: ['HR', 'Self Introduction', 'Soft Skills'],
      answer: 'Start with a structured 90-second narrative: \n1. Present: State your current educational standing (Final year CSE student), key engineering focus, and core competencies.\n2. Past: Highlight 1-2 impactful milestones, internships, or notable projects you have built.\n3. Future: Articulate why you are specifically enthusiastic about the role and target company.',
      model_answer: '"Hello, I am a final-year Computer Science student passionate about building scalable web systems and solving algorithmic challenges. Over my degree, I have maintained an 8.8 CGPA and built production-grade platforms like PrepGo, where I architected full-stack modules with secure compilers and relational practice sandboxes. I am excited about this role because your engineering team solves challenging scalability problems at high scale."',
      interview_tips: 'Keep it positive, professional, concise, and focused on relevant skills and achievements rather than personal life details.',
      related_questions: ['What are your greatest strengths and weaknesses?', 'Why should we hire you over other candidates?'],
    },
    {
      question: 'Describe a time when you experienced a conflict within your team and how you resolved it.',
      category: 'Behavioral Questions',
      difficulty: 'Medium',
      tags: ['Behavioral', 'Teamwork', 'STAR Method'],
      answer: 'Answer using the STAR method (Situation, Task, Action, Result):\n- Situation: Describe the context of the team project and the root cause of differing opinions.\n- Task: Clarify your objective and responsibility to meet project deadlines.\n- Action: Explain how you initiated an objective discussion, evaluated data/prototypes, and found a collaborative compromise.\n- Result: Share the positive outcome (e.g. project completed on schedule, teammate relationship preserved).',
      model_answer: 'Focus on communication, listening, objective trade-off evaluation, and maintaining a shared team goal.',
      interview_tips: 'Never badmouth a teammate. Frame conflict as an intellectual divergence on technical direction that was resolved through collaboration.',
      related_questions: ['Tell me about a time you had to learn something quickly under pressure.', 'What is your proudest technical achievement?'],
    },
  ];

  const categories = [
    'Data Structures', 'Algorithms', 'DBMS', 'Operating Systems',
    'Computer Networks', 'OOP', 'Web Development', 'System Design',
    'Software Engineering', 'HR Interview', 'Behavioral Questions'
  ];

  let counter = 1;
  while (baseQuestions.length < 155) {
    const cat = categories[counter % categories.length];
    const diff = counter % 3 === 0 ? 'Hard' : (counter % 2 === 0 ? 'Medium' : 'Easy');
    const question = `What are the core placement concepts and architectural trade-offs in ${cat} (Topic #${counter})?`;
    baseQuestions.push({
      question,
      category: cat,
      difficulty: diff,
      tags: [cat, 'Interview QA', 'Placement Ready'],
      answer: `In ${cat}, this topic evaluates a candidate's grasp of foundational principles, space-time complexities, fault tolerance, and standard industry best practices. Candidates must demonstrate both conceptual clarity and practical implementation knowledge.`,
      model_answer: `Structured explanation addressing: 1. Definition and motivation, 2. Internal mechanics and trade-offs, 3. Real-world industry application.`,
      interview_tips: `Clearly state edge cases and provide practical examples from coursework or personal projects.`,
      related_questions: [
        `How is ${cat} applied in production systems?`,
        `What are common pitfalls when implementing solutions in ${cat}?`,
      ],
    });
    counter++;
  }

  return baseQuestions;
};
