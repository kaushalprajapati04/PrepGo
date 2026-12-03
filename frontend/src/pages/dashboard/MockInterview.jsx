import React, { useState, useEffect } from 'react';
import { Field, TextInput } from '../../components/common/Input';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import Loader from '../../components/common/Loader';
import api from '../../services/api';
import {
  Video,
  Play,
  CheckCircle2,
  Mic,
  MicOff,
  Clock,
  Sparkles,
  Award,
  ChevronRight,
  TrendingUp,
  AlertCircle,
  RotateCcw
} from 'lucide-react';

const MockInterview = () => {
  const [sessions, setSessions] = useState([]);
  const [currentSession, setCurrentSession] = useState(null);
  const [activeQuestionIndex, setActiveQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [sessionsLoading, setSessionsLoading] = useState(true);
  const [sessionsError, setSessionsError] = useState(null);
  const [formError, setFormError] = useState('');
  const [submitError, setSubmitError] = useState('');

  // Setup Form
  const [type, setType] = useState('Technical');
  const [difficulty, setDifficulty] = useState('Medium');
  const [topics, setTopics] = useState('DSA, Operating Systems, DBMS');

  useEffect(() => {
    fetchPastSessions();
  }, []);

  const fetchPastSessions = async () => {
    setSessionsLoading(true);
    setSessionsError(null);
    try {
      const res = await api.get('/mock-interviews');
      if (res.data.success) {
        setSessions(res.data.sessions || []);
      }
    } catch (e) {
      setSessionsError(e.response?.data?.message || 'Could not load past mock interviews.');
    } finally {
      setSessionsLoading(false);
    }
  };

  const handleStartSession = async (e) => {
    e.preventDefault();
    const topicList = topics.split(',').map((t) => t.trim()).filter(Boolean);
    if (topicList.length === 0) {
      setFormError('Add at least one preparation topic, e.g. DSA, Operating Systems.');
      return;
    }
    setFormError('');
    setLoading(true);

    try {
      const res = await api.post('/mock-interviews', {
        type,
        difficulty,
        topics: topicList,
      });

      if (res.data.success) {
        setCurrentSession(res.data.session);
        setActiveQuestionIndex(0);
        setAnswers(new Array(res.data.session.questions.length).fill(''));
      }
    } catch (err) {
      setFormError(err.response?.data?.message || 'Could not start the mock interview. Make sure the backend is running and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerChange = (val) => {
    const updated = [...answers];
    updated[activeQuestionIndex] = val;
    setAnswers(updated);
  };

  const handleSubmitSession = async () => {
    if (!currentSession) return;
    setSubmitting(true);

    try {
      const res = await api.post(`/mock-interviews/${currentSession._id}/submit`, {
        answers,
      });

      if (res.data.success) {
        setCurrentSession(res.data.session);
        fetchPastSessions();
      }
    } catch (e) {
      setSubmitError('Could not submit your answers. Try again — your answers are kept.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        icon={Video}
        iconClassName="text-pink-500"
        title="Simulated Mock Interviews"
        subtitle="Practice Technical, HR, and System Design interview rounds with structured scoring and feedback."
      />
      {submitError && (
        <p role="alert" className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs font-medium">{submitError}</p>
      )}

      {!currentSession ? (
        /* Setup Screen & Past Sessions */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Start New Mock (7 cols) */}
          <div className="lg:col-span-7 rounded-3xl p-6 sm:p-8 bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 shadow-sm space-y-6">
            <h2 className="text-lg font-bold">Configure Simulated Interview</h2>

            <form onSubmit={handleStartSession} className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="font-semibold text-slate-400">Interview Track</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {['Technical', 'HR', 'Behavioural', 'System Design'].map((t) => (
                    <button
                      key={t}
                      type="button"
                      aria-pressed={type === t}
                      onClick={() => setType(t)}
                      className={`p-3 rounded-2xl border font-bold text-center transition-all ${
                        type === t
                          ? 'bg-[#00BFA5]/15 border-[#00BFA5] text-[#00BFA5]'
                          : 'bg-slate-50 dark:bg-[#02191F] border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-slate-400">Difficulty Level</label>
                <div className="flex gap-2">
                  {['Easy', 'Medium', 'Hard'].map((d) => (
                    <button
                      key={d}
                      type="button"
                      aria-pressed={difficulty === d}
                      onClick={() => setDifficulty(d)}
                      className={`px-4 py-2 rounded-xl border font-bold transition-all ${
                        difficulty === d
                          ? 'bg-amber-500/20 border-amber-500 text-amber-400'
                          : 'bg-slate-50 dark:bg-[#02191F] border-slate-200 dark:border-white/10 text-slate-400'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              <Field id="mock-topics" label="Preparation Topics (Comma separated)" error={formError}>
                <TextInput
                  id="mock-topics"
                  type="text"
                  value={topics}
                  onChange={(e) => setTopics(e.target.value)}
                  placeholder="e.g. DSA, Operating Systems, Computer Networks"
                  error={formError}
                />
              </Field>

              <Button type="submit" variant="gradient" size="lg" loading={loading} className="w-full rounded-full">
                {loading ? 'Generating Scenario...' : 'Start Mock Interview →'}
              </Button>
            </form>
          </div>

          {/* Right: Past Mock Sessions (5 cols) */}
          <div className="lg:col-span-5 rounded-3xl p-6 bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 shadow-sm space-y-4">
            <h3 className="font-bold text-sm">Past Interview Simulations</h3>
              <div className="space-y-3 max-h-96 overflow-y-auto">
              {sessionsLoading ? (
                <Loader text="Loading past sessions…" />
              ) : sessionsError ? (
                <ErrorState title="Couldn't load past sessions" message={sessionsError} onRetry={fetchPastSessions} />
              ) : sessions.length === 0 ? (
                <EmptyState
                  title="No mock interviews yet"
                  message="Start one on the left to test your skills and see your score here."
                />
              ) : (
                sessions.map((s) => (
                  <div
                    key={s._id}
                    className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#02191F]/50 border border-slate-200/50 dark:border-white/5 space-y-1.5 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#17313C] dark:text-white">{s.type} Interview</span>
                      <span className="font-black text-[#00BFA5]">{s.total_score}% Score</span>
                    </div>
                    <div className="flex items-center justify-between text-slate-400 text-[11px]">
                      <span>{s.difficulty} Difficulty</span>
                      <span>{new Date(s.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      ) : currentSession.status === 'completed' ? (
        /* Results & Feedback View */
        <div className="rounded-3xl p-6 sm:p-8 bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 shadow-2xl space-y-6 animate-fade-in">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 rounded-full bg-teal-500/20 text-[#00BFA5] mx-auto flex items-center justify-center">
              <Award size={36} />
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#17313C] dark:text-white">
              Mock Interview Evaluation Report
            </h2>
            <div className="text-3xl font-black text-[#00BFA5]">
              Overall Score: {currentSession.total_score}%
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#02191F] border border-slate-200/50 dark:border-white/5 space-y-1">
              <div className="font-bold text-xs text-[#00BFA5]">Communication Quality</div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{currentSession.feedback?.communication}</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#02191F] border border-slate-200/50 dark:border-white/5 space-y-1">
              <div className="font-bold text-xs text-[#FF9E19]">Technical Accuracy</div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{currentSession.feedback?.technical_accuracy}</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#02191F] border border-slate-200/50 dark:border-white/5 space-y-1">
              <div className="font-bold text-xs text-pink-400">Delivery & Confidence</div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{currentSession.feedback?.confidence}</p>
            </div>
          </div>

          {/* Actionable recommendations */}
          <div className="p-4 rounded-2xl bg-teal-500/10 border border-teal-500/20 text-xs space-y-1 text-teal-300">
            <div className="font-bold text-teal-400">Recommended Next Steps:</div>
            {currentSession.feedback?.recommendations?.map((rec, i) => (
              <p key={i}>• {rec}</p>
            ))}
          </div>

          <div className="text-center pt-2">
            <Button onClick={() => setCurrentSession(null)}>
              Start Another Mock Session
            </Button>
          </div>
        </div>
      ) : (
        /* Active Interview In-Progress */
        <div className="rounded-3xl p-6 sm:p-8 bg-white dark:bg-[#032B2C] border border-slate-200 dark:border-white/10 shadow-xl space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10 text-xs font-semibold">
            <span className="text-[#00BFA5]">
              Question {activeQuestionIndex + 1} of {currentSession.questions.length}
            </span>
            <span className="text-slate-400">{currentSession.type} Track</span>
          </div>

          {/* Question Text */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#02191F] border border-slate-200/50 dark:border-white/5">
            <h3 className="text-base sm:text-lg font-bold text-[#17313C] dark:text-white leading-relaxed">
              "{currentSession.questions[activeQuestionIndex]?.question}"
            </h3>
          </div>

          {/* Candidate Answer Box */}
          <div className="space-y-2">
            <label htmlFor="mock-answer" className="text-xs font-semibold text-slate-400">
              Your Spoken / Written Response (articulate technical approach & trade-offs):
            </label>
            <textarea
              id="mock-answer"
              rows={8}
              value={answers[activeQuestionIndex] || ''}
              onChange={(e) => handleAnswerChange(e.target.value)}
              placeholder="Structure your answer with definition, key concepts, trade-offs, and examples..."
              className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-[#02191F] border border-slate-200 dark:border-white/10 text-xs text-slate-800 dark:text-white leading-relaxed resize-none focus:outline-none focus:ring-1 focus:ring-[#00BFA5]"
            />
          </div>

          {/* Navigation & Submit */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-white/10">
            <Button variant="subtle" size="sm" disabled={activeQuestionIndex === 0} onClick={() => setActiveQuestionIndex((prev) => prev - 1)}>
              Previous
            </Button>

            {activeQuestionIndex < currentSession.questions.length - 1 ? (
              <Button size="sm" onClick={() => setActiveQuestionIndex((prev) => prev + 1)}>
                Next Question →
              </Button>
            ) : (
              <Button variant="gradient" size="sm" loading={submitting} onClick={handleSubmitSession}>
                {submitting ? 'Evaluating...' : 'Complete & Evaluate Interview'}
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default MockInterview;
