import React, { useState, useEffect } from 'react';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import Loader from '../../components/common/Loader';
import api from '../../services/api';
import {
  Database,
  Search,
  Play,
  Send,
  RotateCcw,
  Lightbulb,
  CheckCircle2,
  Table,
  Check,
  AlertTriangle
} from 'lucide-react';

const SQLPractice = () => {
  const [questions, setQuestions] = useState([]);
  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [detailError, setDetailError] = useState(null);
  const [query, setQuery] = useState('');
  const [executing, setExecuting] = useState(false);
  const [executionResult, setExecutionResult] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);

  // Filters
  const [category, setCategory] = useState('All');
  const [difficulty, setDifficulty] = useState('All');
  const [search, setSearch] = useState('');

  const categories = [
    'All', 'SELECT', 'WHERE & SELECT', 'GROUP BY & HAVING',
    'JOIN & Self JOIN', 'JOIN & Subqueries', 'Subqueries & Limits',
    'Window Functions & Self JOIN', 'Aggregate Functions', 'CTEs'
  ];

  const fetchQuestions = async () => {
    setLoading(true);
    setError(null);
    try {
      const queryParams = new URLSearchParams();
      if (category !== 'All') queryParams.append('category', category);
      if (difficulty !== 'All') queryParams.append('difficulty', difficulty);
      if (search) queryParams.append('search', search);

      const res = await api.get(`/sql/questions?${queryParams.toString()}`);
      if (res.data.success) {
        setQuestions(res.data.questions || []);
        if (res.data.questions.length > 0 && !selectedQuestion) {
          fetchQuestionDetails(res.data.questions[0]._id);
        }
      }
    } catch (e) {
      setError(e.response?.data?.message || 'Could not load SQL questions. Make sure the backend is running and try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, [category, difficulty, search]);

  const fetchQuestionDetails = async (sqlId) => {
    try {
      const res = await api.get(`/sql/questions/${sqlId}`);
      if (res.data.success) {
        const q = res.data.question;
        setSelectedQuestion(q);
        setQuery(q.latest_attempt?.query || 'SELECT * FROM employees;');
        setExecutionResult(null);
        setShowHint(false);
        setShowSolution(false);
      }
    } catch (e) {
      setDetailError('Could not load this question. Try another one or reload the list.');
    }
  };

  const handleRun = async () => {
    if (!selectedQuestion) return;
    setExecuting(true);
    setExecutionResult(null);

    try {
      const res = await api.post('/sql/run', {
        sql_id: selectedQuestion._id,
        query,
      });

      if (res.data.success) {
        setExecutionResult(res.data.result);
      }
    } catch (err) {
      setExecutionResult({
        status: 'Syntax Error',
        error_message: err.response?.data?.message || err.message,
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
      const res = await api.post('/sql/submit', {
        sql_id: selectedQuestion._id,
        query,
      });

      if (res.data.success) {
        setExecutionResult(res.data.result);
        if (res.data.result.is_correct) {
          setSelectedQuestion((prev) => ({ ...prev, is_solved: true }));
          setQuestions((prev) =>
            prev.map((q) => (q._id === selectedQuestion._id ? { ...q, is_solved: true } : q))
          );
        }
      }
    } catch (err) {
      setExecutionResult({
        status: 'Syntax Error',
        error_message: err.response?.data?.message || err.message,
      });
    } finally {
      setExecuting(false);
    }
  };

  if (loading && questions.length === 0) {
    return <Loader fullPage text="Loading SQL questions…" />;
  }

  if (error && questions.length === 0) {
    return <ErrorState title="Couldn't load SQL questions" message={error} onRetry={fetchQuestions} />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Database}
        iconClassName="text-[#FF9E19]"
        title="SQL Practice Module"
        subtitle="Execute real relational queries in an isolated WebAssembly SQL engine with instant schema feedback."
      />
      {error && (
        <p role="alert" className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs font-medium">{error}</p>
      )}

      {/* Main Grid Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:min-h-[720px]">
        {/* Left Column (5 cols): SQL Questions and Schema Viewer */}
        <div className="lg:col-span-5 min-w-0 flex flex-col space-y-4">
          <div className="rounded-3xl p-4 bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 shadow-sm space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
              <input
                type="search"
                aria-label="Search SQL exercises"
                placeholder="Search SQL exercises..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-[#02191F] border border-slate-200 dark:border-white/10 text-xs focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
              <select
                aria-label="Filter by category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-[#02191F] border border-slate-200 dark:border-white/10 text-xs"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>

              <select
                aria-label="Filter by difficulty"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-[#02191F] border border-slate-200 dark:border-white/10 text-xs"
              >
                <option value="All">All</option>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>

            {/* Questions list */}
            <div className="max-h-48 overflow-y-auto space-y-1.5 divide-y divide-slate-100 dark:divide-white/5 pr-1">
              {questions.length === 0 && !loading ? (
                <EmptyState
                  title="No questions found"
                  message="Try a different search or clear the category / difficulty filters."
                  actionLabel="Clear filters"
                  onAction={() => { setSearch(''); setCategory('All'); setDifficulty('All'); }}
                />
              ) : (
                questions.slice(0, 50).map((q) => {
                const isSelected = selectedQuestion?._id === q._id;

                return (
                  <button
                    key={q._id}
                    onClick={() => fetchQuestionDetails(q._id)}
                    className={`w-full text-left p-2.5 rounded-xl text-xs flex items-center justify-between transition-colors ${
                      isSelected
                        ? 'bg-[#FF9E19]/15 border border-[#FF9E19]/30 text-[#FF9E19] font-bold'
                        : 'hover:bg-slate-50 dark:hover:bg-white/5 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      {q.is_solved ? (
                        <CheckCircle2 size={14} className="text-[#00BFA5] shrink-0" />
                      ) : (
                        <div className="w-3.5 h-3.5 rounded-full border border-slate-300 dark:border-white/20 shrink-0" />
                      )}
                      <span className="truncate">{q.title}</span>
                    </div>

                    <span className="text-[10px] text-slate-400 shrink-0">{q.category}</span>
                  </button>
                );
              })
              )}
            </div>
            {detailError && (
              <p role="alert" className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs font-medium">{detailError}</p>
            )}
          </div>

          {/* Question Details & Schema */}
          {selectedQuestion && (
            <div className="flex-1 rounded-3xl p-6 bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 shadow-sm overflow-y-auto space-y-4">
              <div className="border-b border-slate-200 dark:border-white/10 pb-3">
                <h2 className="text-lg font-bold">{selectedQuestion.title}</h2>
                <div className="flex items-center gap-2 mt-1 text-xs">
                  <span className="px-2 py-0.5 rounded-full font-bold text-amber-500 bg-amber-500/10">
                    {selectedQuestion.difficulty}
                  </span>
                  <span className="text-slate-400 font-semibold">{selectedQuestion.category}</span>
                  {selectedQuestion.is_solved && (
                    <span className="text-[#00BFA5] font-bold flex items-center gap-1">
                      <Check size={13} /> Solved
                    </span>
                  )}
                </div>
              </div>

              <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed space-y-3">
                <p>{selectedQuestion.description}</p>

                {/* Schema Information Box */}
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#02191F] border border-slate-200/50 dark:border-white/5 space-y-2">
                  <div className="font-bold text-xs uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <Table size={14} className="text-[#FF9E19]" /> Table Schema:
                  </div>
                  <pre className="text-xs font-mono text-amber-400/90 whitespace-pre-wrap">
                    {selectedQuestion.schema_info}
                  </pre>
                </div>

                {/* Hints / Solution Toggle */}
                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowHint(!showHint)}
                    className="text-xs font-semibold text-[#00BFA5] hover:underline flex items-center gap-1"
                  >
                    <Lightbulb size={13} /> {showHint ? 'Hide Hint' : 'Show Hint'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowSolution(!showSolution)}
                    className="text-xs font-semibold text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  >
                    {showSolution ? 'Hide Solution' : 'Show Solution'}
                  </button>
                </div>

                {showHint && selectedQuestion.hints?.length > 0 && (
                  <div className="p-3 rounded-xl bg-teal-500/10 border border-teal-500/20 text-xs text-teal-300">
                    {selectedQuestion.hints.map((h, i) => (
                      <p key={i}>• {h}</p>
                    ))}
                  </div>
                )}

                {showSolution && selectedQuestion.solution_query && (
                  <div className="p-3 rounded-xl bg-slate-100 dark:bg-[#02191F] border border-slate-200 dark:border-white/10 font-mono text-xs text-emerald-400">
                    {selectedQuestion.solution_query}
                  </div>
                )}
              </div>
            </div>
          )}
          {!selectedQuestion && !loading && (
            <EmptyState title="No question selected" message="Choose a question from the list to see its description and table schema here." />
          )}
        </div>

        {/* Right Column (7 cols): SQL Editor & Result Grid */}
        <div className="lg:col-span-7 min-w-0 flex flex-col rounded-3xl bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 shadow-sm overflow-hidden">
          {/* Header Controls */}
          <div className="p-4 border-b border-slate-200 dark:border-white/10 flex items-center justify-between gap-4 bg-slate-50 dark:bg-[#02191F]/50">
            <span className="text-xs font-bold font-mono text-amber-400 flex items-center gap-1.5">
              <Database size={15} /> SQL Editor
            </span>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setQuery('SELECT * FROM employees;')}
                aria-label="Reset query"
                className="p-2 rounded-xl border border-slate-200 dark:border-white/10 text-slate-500 hover:text-slate-900 dark:hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00BFA5]"
                title="Reset Query"
              >
                <RotateCcw size={15} />
              </button>
              <Button variant="outline" size="sm" loading={executing} onClick={handleRun}>
                <Play size={14} className="fill-current" /> Run Query
              </Button>
              <Button variant="primary" size="sm" loading={executing} onClick={handleSubmit}>
                <Send size={14} /> Submit Query
              </Button>
            </div>
          </div>

          {/* SQL Textarea */}
          <div className="relative bg-[#02191F] min-h-[280px]">
            <textarea
              id="sql-editor"
              aria-label="SQL query editor"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              spellCheck="false"
              className="w-full h-full p-4 font-mono text-sm bg-transparent text-amber-300 resize-none focus:outline-none"
              style={{ minHeight: '280px' }}
            />
          </div>

          {/* Query Output Result Table */}
          <div className="border-t border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#02191F] p-4 flex-1 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs font-bold mb-3">
              <span className="flex items-center gap-1.5 text-slate-400">
                <Table size={15} className="text-[#FF9E19]" /> Query Output Results
              </span>
              {executionResult && (
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                    executionResult.status === 'Correct'
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : 'bg-rose-500/20 text-rose-400'
                  }`}
                >
                  {executionResult.status}
                </span>
              )}
            </div>

            {executing ? (
              <div className="py-8 text-center text-xs text-slate-400 animate-pulse">
                Executing query against relational sandbox...
              </div>
            ) : executionResult ? (
              <div className="space-y-3 overflow-x-auto">
                {executionResult.error_message ? (
                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-mono">
                    {executionResult.error_message}
                  </div>
                ) : executionResult.output?.length > 0 ? (
                  <table className="w-full text-left text-xs font-mono border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-white/10 text-slate-400">
                        {executionResult.columns?.map((col) => (
                          <th key={col} className="p-2 font-bold">{col}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                      {executionResult.output.map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-slate-100 dark:hover:bg-white/5">
                          {executionResult.columns?.map((col) => (
                            <td key={col} className="p-2 text-slate-700 dark:text-slate-300">
                              {row[col] !== null ? String(row[col]) : 'NULL'}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="py-4 text-center text-xs text-slate-400 font-mono">
                    Query executed successfully. 0 rows returned.
                  </div>
                )}
              </div>
            ) : (
              <div className="py-8 text-center text-xs text-slate-400">
                Click <strong>Run Query</strong> to view relational results or <strong>Submit Query</strong> for scoring.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SQLPractice;
