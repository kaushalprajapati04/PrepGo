import React, { useState, useEffect } from 'react';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import Loader from '../../components/common/Loader';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import {
  Code,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Play,
  Send,
  RotateCcw,
  Check,
  AlertTriangle,
  ChevronRight,
  BookOpen,
  Cpu
} from 'lucide-react';

const CodingPractice = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [questions, setQuestions] = useState([]);
  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [detailError, setDetailError] = useState(null);
  const [executing, setExecuting] = useState(false);
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [activeTab, setActiveTab] = useState('problem'); // 'problem' | 'solution' | 'submissions'
  const [executionResult, setExecutionResult] = useState(null);

  // Filters
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState('All');
  const [topic, setTopic] = useState('All');
  const [status, setStatus] = useState('All');

  const topicsList = [
    'All',
    'Arrays & Hashing',
    'Two Pointers',
    'Sliding Window',
    'Stack & Queue',
    'Binary Search',
    'Linked List',
    'Trees & BST',
    'Graphs',
    'Dynamic Programming',
    'Greedy',
  ];

  // Fetch questions list
  const fetchQuestions = async () => {
    setLoading(true);
    setError(null);
    try {
      const queryParams = new URLSearchParams();
      if (search) queryParams.append('search', search);
      if (difficulty !== 'All') queryParams.append('difficulty', difficulty);
      if (topic !== 'All') queryParams.append('topic', topic);
      if (status !== 'All') queryParams.append('status', status);

      const res = await api.get(`/coding/questions?${queryParams.toString()}`);
      if (res.data.success) {
        setQuestions(res.data.questions || []);
        if (id) {
          fetchQuestionDetails(id);
        } else if (res.data.questions.length > 0 && !selectedQuestion) {
          fetchQuestionDetails(res.data.questions[0]._id);
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load coding questions. Make sure the backend is running and try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, [search, difficulty, topic, status, id]);

  const fetchQuestionDetails = async (qId) => {
    try {
      const res = await api.get(`/coding/questions/${qId}`);
      if (res.data.success) {
        const q = res.data.question;
        setSelectedQuestion(q);
        const starter = q.starter_code?.[language] || q.starter_code?.javascript || '// Write your algorithm here\nfunction solution(input) {\n  \n}';
        setCode(starter);
        setExecutionResult(null);
      }
    } catch (e) {
      setDetailError('Could not load this question. Try another one or reload the list.');
    }
  };

  const handleLanguageChange = (lang) => {
    setLanguage(lang);
    if (selectedQuestion?.starter_code?.[lang]) {
      setCode(selectedQuestion.starter_code[lang]);
    }
  };

  const handleRun = async () => {
    if (!selectedQuestion) return;
    setExecuting(true);
    setExecutionResult(null);

    try {
      const res = await api.post('/coding/run', {
        question_id: selectedQuestion._id,
        code,
        language,
      });

      if (res.data.success) {
        setExecutionResult(res.data.result);
      }
    } catch (err) {
      setExecutionResult({
        status: 'Runtime Error',
        results: [{ error: err.response?.data?.message || err.message }],
      });
    } finally {
      setExecuting(false);
    }
  };

  const handleSubmit = async () => {
    if (!selectedQuestion) return;
    setExecuting(true);
    setExecutionResult(null);

    try {
      const res = await api.post('/coding/submit', {
        question_id: selectedQuestion._id,
        code,
        language,
      });

      if (res.data.success) {
        setExecutionResult(res.data.result);
        if (res.data.result.status === 'Accepted') {
          // Update local status badge
          setSelectedQuestion((prev) => ({ ...prev, user_status: 'Solved' }));
          setQuestions((prev) =>
            prev.map((q) => (q._id === selectedQuestion._id ? { ...q, user_status: 'Solved' } : q))
          );
        }
      }
    } catch (err) {
      setExecutionResult({
        status: 'Runtime Error',
        results: [{ error: err.response?.data?.message || err.message }],
      });
    } finally {
      setExecuting(false);
    }
  };

  const resetCode = () => {
    if (selectedQuestion?.starter_code?.[language]) {
      setCode(selectedQuestion.starter_code[language]);
    }
    setExecutionResult(null);
  };

  if (loading && questions.length === 0) {
    return <Loader fullPage text="Loading coding questions…" />;
  }

  if (error && questions.length === 0) {
    return <ErrorState title="Couldn't load coding questions" message={error} onRetry={fetchQuestions} />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Code}
        title="Coding Practice Platform"
        subtitle="Master 250+ curated pattern-wise algorithm questions with our isolated sandboxed compiler."
      />
      {error && (
        <p role="alert" className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs font-medium">{error}</p>
      )}

      {/* Main Workspace: Split View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:min-h-[750px]">
        {/* Left Column (5 cols): Question Bank & Problem Details */}
        <div className="lg:col-span-5 min-w-0 flex flex-col space-y-4">
          {/* Question List Accordion / Selector */}
          <div className="rounded-3xl p-4 bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 shadow-sm space-y-3">
            {/* Search & Filter Bar */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
              <input
                type="search"
                aria-label="Search coding problems"
                placeholder="Search coding problems..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-[#02191F] border border-slate-200 dark:border-white/10 text-xs focus:outline-none focus:ring-1 focus:ring-[#00BFA5]"
              />
            </div>

            {/* Topic & Difficulty Chips */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
              <select
                aria-label="Filter by difficulty"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-[#02191F] border border-slate-200 dark:border-white/10 text-xs"
              >
                <option value="All">All Difficulties</option>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>

              <select
                aria-label="Filter by topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-[#02191F] border border-slate-200 dark:border-white/10 text-xs"
              >
                {topicsList.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>

              <select
                aria-label="Filter by status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-[#02191F] border border-slate-200 dark:border-white/10 text-xs"
              >
                <option value="All">All Status</option>
                <option value="Solved">Solved</option>
                <option value="Attempted">Attempted</option>
                <option value="Not Attempted">Not Attempted</option>
              </select>
            </div>

            {/* Question Quick Selector List */}
            <div className="max-h-48 overflow-y-auto space-y-1.5 divide-y divide-slate-100 dark:divide-white/5 pr-1">
              {questions.length === 0 && !loading ? (
                <EmptyState
                  title="No questions found"
                  message="Try a different search or clear the difficulty / topic filters."
                  actionLabel="Clear filters"
                  onAction={() => { setSearch(''); setDifficulty('All'); setTopic('All'); setStatus('All'); }}
                />
              ) : (
                questions.slice(0, 50).map((q) => {
                const isSelected = selectedQuestion?._id === q._id;
                const isSolved = q.user_status === 'Solved';

                return (
                  <button
                    key={q._id}
                    onClick={() => fetchQuestionDetails(q._id)}
                    className={`w-full text-left p-2.5 rounded-xl text-xs flex items-center justify-between transition-colors ${
                      isSelected
                        ? 'bg-[#00BFA5]/15 border border-[#00BFA5]/30 text-[#00BFA5] font-bold'
                        : 'hover:bg-slate-50 dark:hover:bg-white/5 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      {isSolved ? (
                        <CheckCircle2 size={14} className="text-[#00BFA5] shrink-0" />
                      ) : (
                        <div className="w-3.5 h-3.5 rounded-full border border-slate-300 dark:border-white/20 shrink-0" />
                      )}
                      <span className="truncate">{q.title}</span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                          q.difficulty === 'Easy'
                            ? 'text-emerald-500 bg-emerald-500/10'
                            : q.difficulty === 'Medium'
                            ? 'text-amber-500 bg-amber-500/10'
                            : 'text-rose-500 bg-rose-500/10'
                        }`}
                      >
                        {q.difficulty}
                      </span>
                    </div>
                  </button>
                );
              })
              )}
            </div>
            {detailError && (
              <p role="alert" className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs font-medium">{detailError}</p>
            )}
          </div>

          {/* Detailed Question Description */}
          {selectedQuestion && (
            <div className="flex-1 rounded-3xl p-6 bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 shadow-sm overflow-y-auto space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-slate-200 dark:border-white/10 pb-3">
                <div>
                  <h2 className="text-lg font-bold text-[#17313C] dark:text-white">
                    {selectedQuestion.title}
                  </h2>
                  <div className="flex items-center gap-2 mt-1">
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                        selectedQuestion.difficulty === 'Easy'
                          ? 'text-emerald-500 bg-emerald-500/10'
                          : selectedQuestion.difficulty === 'Medium'
                          ? 'text-amber-500 bg-amber-500/10'
                          : 'text-rose-500 bg-rose-500/10'
                      }`}
                    >
                      {selectedQuestion.difficulty}
                    </span>
                    <span className="text-xs font-semibold text-slate-400">
                      {selectedQuestion.topic}
                    </span>
                    {selectedQuestion.user_status === 'Solved' && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#00BFA5]">
                        <Check size={13} /> Solved
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Problem Description */}
              <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed space-y-3 break-words">
                <p>{selectedQuestion.description}</p>

                {selectedQuestion.sample_input && (
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#02191F] border border-slate-200/50 dark:border-white/5 space-y-1 font-mono text-xs">
                    <div><span className="font-bold text-slate-400">Input:</span> {selectedQuestion.sample_input}</div>
                    <div><span className="font-bold text-slate-400">Output:</span> {selectedQuestion.sample_output}</div>
                  </div>
                )}

                {selectedQuestion.constraints && (
                  <div className="pt-2">
                    <span className="font-bold text-xs uppercase tracking-wider text-slate-400">Constraints:</span>
                    <pre className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-1 whitespace-pre-wrap">
                      {selectedQuestion.constraints}
                    </pre>
                  </div>
                )}
              </div>
            </div>
          )}
          {!selectedQuestion && !loading && (
            <EmptyState title="No question selected" message="Choose a question from the list to see its description here." />
          )}
        </div>

        {/* Right Column (7 cols): Sandboxed Code Editor & Execution Results */}
        <div className="lg:col-span-7 min-w-0 flex flex-col rounded-3xl bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 shadow-sm overflow-hidden">
          {/* Editor Header Bar */}
          <div className="p-4 border-b border-slate-200 dark:border-white/10 flex items-center justify-between gap-4 bg-slate-50 dark:bg-[#02191F]/50">
            {/* Language Selector */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-400">Language:</span>
              <select
                aria-label="Programming language"
                value={language}
                onChange={(e) => handleLanguageChange(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 text-xs font-bold text-[#00BFA5] focus:outline-none"
              >
                <option value="javascript">JavaScript (ES6)</option>
                <option value="python">Python 3</option>
                <option value="cpp">C++ (GCC)</option>
                <option value="java">Java 17</option>
              </select>
            </div>

            {/* Action Buttons: Reset, Run, Submit */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={resetCode}
                aria-label="Reset code template"
                className="p-2 rounded-xl border border-slate-200 dark:border-white/10 text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 transition-all text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00BFA5]"
                title="Reset code template"
              >
                <RotateCcw size={15} />
              </button>

              <Button variant="outline" size="sm" loading={executing} onClick={handleRun}>
                <Play size={14} className="fill-current" /> Run Test Cases
              </Button>

              <Button variant="primary" size="sm" loading={executing} onClick={handleSubmit}>
                <Send size={14} /> Submit Solution
              </Button>
            </div>
          </div>

          {/* Interactive Code Area */}
          <div className="flex-1 relative bg-[#02191F] min-h-[350px]">
            <textarea
              id="code-editor"
              aria-label="Code editor"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck="false"
              className="w-full h-full p-4 font-mono text-sm bg-transparent text-emerald-300 resize-none focus:outline-none"
              style={{ minHeight: '350px' }}
            />
          </div>

          {/* Test Case Execution Output Tray */}
          <div className="border-t border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#02191F] p-4 space-y-3">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                <Cpu size={15} className="text-[#00BFA5]" /> Test Case Execution Results
              </span>
              {executionResult && (
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-extrabold ${
                    executionResult.status === 'Accepted'
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : 'bg-rose-500/20 text-rose-400'
                  }`}
                >
                  {executionResult.status} ({executionResult.test_cases_passed || 0}/{executionResult.total_test_cases || 0} Passed)
                </span>
              )}
            </div>

            {executing ? (
              <div className="py-6 text-center text-xs text-slate-400 animate-pulse">
                Running in sandboxed executor against test cases...
              </div>
            ) : executionResult ? (
              <div className="space-y-2 max-h-48 overflow-y-auto">
                <div className="flex items-center gap-4 text-xs font-mono text-slate-400">
                  <span>Execution Time: {executionResult.execution_time || 0} ms</span>
                  <span>Memory: {executionResult.memory_used || 0} KB</span>
                </div>

                <div className="grid grid-cols-1 gap-2 pt-1">
                  {executionResult.results?.map((res, i) => (
                    <div
                      key={i}
                      className={`p-2.5 rounded-xl border text-xs font-mono flex items-center justify-between ${
                        res.passed
                          ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-400'
                          : 'bg-rose-500/5 border-rose-500/20 text-rose-400'
                      }`}
                    >
                      <div>
                        <span className="font-bold">Case {res.test_case_index}: </span>
                        <span>{res.passed ? 'Passed ✓' : 'Failed ✗'}</span>
                        {!res.passed && res.error && (
                          <div className="text-[11px] text-red-400 mt-1">{res.error}</div>
                        )}
                      </div>
                      <div className="text-right text-[11px] text-slate-400">
                        <div>Exp: {res.expected_output}</div>
                        <div>Act: {res.actual_output}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="py-4 text-center text-xs text-slate-400">
                Click <strong>Run Test Cases</strong> to evaluate against sample inputs or <strong>Submit Solution</strong> for full evaluation.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CodingPractice;
