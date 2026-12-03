import React, { useState, useEffect } from 'react';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import Loader from '../../components/common/Loader';
import api from '../../services/api';
import {
  Brain,
  Clock,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Award,
  RotateCcw,
  Play,
  ArrowRight,
  ArrowLeft,
  Bookmark
} from 'lucide-react';

const Aptitude = () => {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [testMode, setTestMode] = useState(false); // false = practice mode, true = timed test mode
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState({}); // { [index]: selectedOptionNumber }
  const [reviewMarks, setReviewMarks] = useState({}); // { [index]: boolean }
  const [timerSeconds, setTimerSeconds] = useState(600); // 10 minutes default
  const [testSubmitted, setTestSubmitted] = useState(false);
  const [testSummary, setTestSummary] = useState(null);
  const [error, setError] = useState(null);
  const [submitError, setSubmitError] = useState('');

  const categories = [
    'All',
    'Quantitative Aptitude',
    'Logical Reasoning',
    'Verbal Ability',
    'Data Interpretation',
  ];

  useEffect(() => {
    fetchQuestions();
  }, [selectedCategory]);

  useEffect(() => {
    let interval = null;
    if (testMode && !testSubmitted && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev - 1);
      }, 1000);
    } else if (timerSeconds === 0 && testMode && !testSubmitted) {
      handleFinishTest();
    }
    return () => clearInterval(interval);
  }, [testMode, testSubmitted, timerSeconds]);

  const fetchQuestions = async () => {
    setLoading(true);
    setError(null);
    try {
      const param = selectedCategory !== 'All' ? `?category=${encodeURIComponent(selectedCategory)}` : '';
      const res = await api.get(`/aptitude/questions${param}`);
      if (res.data.success) {
        setQuestions(res.data.questions || []);
        setCurrentIndex(0);
        setUserAnswers({});
        setReviewMarks({});
        setTestSubmitted(false);
        setTestSummary(null);
      }
    } catch (e) {
      setError(e.response?.data?.message || 'Could not load aptitude questions. Make sure the backend is running and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectOption = (optIdx) => {
    if (testSubmitted) return;
    setUserAnswers((prev) => ({
      ...prev,
      [currentIndex]: optIdx,
    }));
  };

  const toggleMarkForReview = () => {
    setReviewMarks((prev) => ({
      ...prev,
      [currentIndex]: !prev[currentIndex],
    }));
  };

  const handleStartTest = () => {
    setTestMode(true);
    setCurrentIndex(0);
    setUserAnswers({});
    setReviewMarks({});
    setTimerSeconds(questions.length * 60); // 1 min per question
    setTestSubmitted(false);
    setTestSummary(null);
  };

  const handleFinishTest = async () => {
    const formattedAnswers = questions.map((q, idx) => ({
      aptitude_id: q._id,
      selected_option: userAnswers[idx] !== undefined ? userAnswers[idx] : -1,
    }));

    try {
      const res = await api.post('/aptitude/submit-test', {
        answers: formattedAnswers,
        total_time_spent: (questions.length * 60) - timerSeconds,
      });

      if (res.data.success) {
        setTestSummary(res.data.summary);
        setTestSubmitted(true);
      }
    } catch (e) {
      setSubmitError('Could not submit the test. Your answers are kept — try submitting again.');
    }
  };

  const currentQ = questions[currentIndex];

  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return <Loader fullPage text="Loading aptitude questions…" />;
  }

  if (error) {
    return <ErrorState title="Couldn't load aptitude questions" message={error} onRetry={fetchQuestions} />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Brain}
        iconClassName="text-[#FF287A]"
        title="Aptitude Practice & Assessments"
        subtitle="Practice Quantitative Aptitude, Logical Reasoning, Verbal Ability, and Data Interpretation for company assessments."
        actions={!testMode && questions.length > 0 ? (
          <Button variant="gradient" onClick={handleStartTest}>
            <Play size={15} className="fill-current" /> Start Timed Assessment
          </Button>
        ) : undefined}
      />
      {submitError && (
        <p role="alert" className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs font-medium">{submitError}</p>
      )}
      {!currentQ && !testSubmitted && (
        <EmptyState
          title="No questions found"
          message="There are no questions in this category yet. Try another category."
          actionLabel="Show all categories"
          onAction={() => setSelectedCategory('All')}
        />
      )}

      {/* Category Tabs (shown when not in test) */}
      {!testMode && (
        <div className="flex items-center gap-2 overflow-x-auto pb-2 text-xs">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl font-bold whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-[#00BFA5] text-[#02191F] shadow-sm'
                  : 'bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-[#00BFA5]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {/* Test Active Header */}
      {testMode && !testSubmitted && (
        <div className="p-4 rounded-2xl bg-white dark:bg-[#032B2C] border border-[#00BFA5]/30 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-2 font-bold text-sm text-[#00BFA5]">
            <span>Assessment Session</span>
            <span className="text-slate-400 font-normal">({questions.length} Questions)</span>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-xs font-mono font-bold px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-[#02191F] text-amber-400 border border-amber-400/20">
              <Clock size={14} /> {formatTimer(timerSeconds)}
            </div>
              <Button variant="danger" size="sm" onClick={handleFinishTest}>
                Submit Test
              </Button>
          </div>
        </div>
      )}

      {/* Test Results Screen */}
      {testSubmitted && testSummary && (
        <div className="rounded-3xl p-6 sm:p-8 bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 shadow-xl space-y-6 text-center animate-fade-in">
          <div className="w-16 h-16 rounded-full bg-teal-500/20 text-[#00BFA5] mx-auto flex items-center justify-center">
            <Award size={36} />
          </div>

          <div className="space-y-1">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#17313C] dark:text-white">
              Assessment Completed!
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Here is your performance breakdown across the aptitude topics.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl mx-auto pt-2">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#02191F] border border-slate-200/50 dark:border-white/5">
              <div className="text-2xl sm:text-3xl font-black text-[#00BFA5]">{testSummary.score}%</div>
              <div className="text-xs text-slate-400 mt-1">Overall Score</div>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#02191F] border border-slate-200/50 dark:border-white/5">
              <div className="text-2xl sm:text-3xl font-black text-emerald-400">{testSummary.correct_answers}</div>
              <div className="text-xs text-slate-400 mt-1">Correct Answers</div>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#02191F] border border-slate-200/50 dark:border-white/5">
              <div className="text-2xl sm:text-3xl font-black text-rose-400">{testSummary.incorrect_answers}</div>
              <div className="text-xs text-slate-400 mt-1">Incorrect Answers</div>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#02191F] border border-slate-200/50 dark:border-white/5">
              <div className="text-2xl sm:text-3xl font-black text-amber-400">{Math.round(testSummary.time_spent / 60)}m</div>
              <div className="text-xs text-slate-400 mt-1">Time Taken</div>
            </div>
          </div>

          <div className="pt-4 flex items-center justify-center gap-3">
            <Button
              onClick={() => {
                setTestMode(false);
                setTestSubmitted(false);
              }}
            >
              Back to Practice Bank
            </Button>
            <Button variant="outline" onClick={handleStartTest}>
              Retake Test
            </Button>
          </div>
        </div>
      )}

      {/* Main Question Card & Options */}
      {currentQ && !testSubmitted && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Question area (8 cols) */}
          <div className="lg:col-span-8 rounded-3xl p-6 sm:p-8 bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 shadow-sm space-y-6">
            <div className="flex items-center justify-between text-xs font-semibold pb-3 border-b border-slate-200 dark:border-white/10">
              <span className="text-[#00BFA5]">
                Question {currentIndex + 1} of {questions.length}
              </span>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-md bg-pink-500/10 text-pink-400 font-bold">
                  {currentQ.category}
                </span>
                <span className="text-slate-400">{currentQ.sub_topic}</span>
              </div>
            </div>

            {/* Question Text */}
            <h3 className="text-base sm:text-lg font-bold text-[#17313C] dark:text-white leading-relaxed">
              {currentQ.title}
            </h3>

            {/* 4 Multiple Choice Options */}
            <div className="space-y-3 pt-2">
              {currentQ.options?.map((opt, optIdx) => {
                const isSelected = userAnswers[currentIndex] === optIdx;

                return (
                  <button
                    key={optIdx}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleSelectOption(optIdx)}
                    className={`w-full text-left p-4 rounded-2xl text-xs sm:text-sm font-semibold border transition-all flex items-center justify-between ${
                      isSelected
                        ? 'bg-[#00BFA5]/15 border-[#00BFA5] text-[#00BFA5] shadow-sm ring-1 ring-[#00BFA5]/30'
                        : 'bg-slate-50 dark:bg-[#02191F]/40 border-slate-200 dark:border-white/5 hover:border-slate-300 dark:hover:border-white/20 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                          isSelected
                            ? 'bg-[#00BFA5] text-[#02191F]'
                            : 'bg-slate-200 dark:bg-white/10 text-slate-500'
                        }`}
                      >
                        {String.fromCharCode(65 + optIdx)}
                      </div>
                      <span>{opt}</span>
                    </div>

                    {isSelected && <CheckCircle2 size={16} className="text-[#00BFA5]" />}
                  </button>
                );
              })}
            </div>

            {/* Navigation buttons */}
            <div className="flex items-center justify-between pt-6 border-t border-slate-200 dark:border-white/10">
              <Button variant="subtle" size="sm" disabled={currentIndex === 0} onClick={() => setCurrentIndex((prev) => prev - 1)}>
                <ArrowLeft size={14} /> Previous
              </Button>

              <button
                type="button"
                onClick={toggleMarkForReview}
                className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 ${
                  reviewMarks[currentIndex]
                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30 font-bold'
                    : 'border border-slate-200 dark:border-white/10 text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Bookmark size={14} /> {reviewMarks[currentIndex] ? 'Marked for Review' : 'Mark for Review'}
              </button>

              <Button size="sm" disabled={currentIndex === questions.length - 1} onClick={() => setCurrentIndex((prev) => prev + 1)}>
                Next <ArrowRight size={14} />
              </Button>
            </div>
          </div>

          {/* Palette Sidebar (4 cols) */}
          <div className="lg:col-span-4 rounded-3xl p-6 bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 shadow-sm space-y-4">
            <h4 className="font-bold text-sm">Question Navigation</h4>

            <div className="grid grid-cols-5 gap-2">
              {questions.map((_, i) => {
                const isCurrent = currentIndex === i;
                const isAnswered = userAnswers[i] !== undefined;
                const isMarked = reviewMarks[i];

                return (
                  <button
                    key={i}
                    type="button"
                    aria-label={`Go to question ${i + 1}`}
                    aria-current={isCurrent}
                    onClick={() => setCurrentIndex(i)}
                    className={`h-9 rounded-xl text-xs font-bold transition-all relative ${
                      isCurrent
                        ? 'ring-2 ring-[#00BFA5] font-black'
                        : ''
                    } ${
                      isAnswered
                        ? 'bg-[#00BFA5] text-[#02191F]'
                        : isMarked
                        ? 'bg-amber-400 text-[#02191F]'
                        : 'bg-slate-100 dark:bg-[#02191F] text-slate-500 border border-slate-200 dark:border-white/10'
                    }`}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-white/10 space-y-2 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <div className="w-3.5 h-3.5 rounded bg-[#00BFA5]" /> Answered
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3.5 h-3.5 rounded bg-amber-400" /> Marked for Review
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3.5 h-3.5 rounded bg-slate-200 dark:bg-[#02191F] border border-slate-300 dark:border-white/10" /> Not Attempted
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Aptitude;
