import React, { useEffect, useMemo, useState } from 'react';
import {
  MonitorCheck,
  Clock,
  Pause,
  Play,
  Flag,
  CheckCircle2,
  RotateCcw,
  ShieldAlert,
  ChevronLeft,
  ChevronRight,
  Trophy,
  Sparkles,
} from 'lucide-react';
import type {
  GkQuestion,
  GkSolution,
  MockHistoryEntry,
  SubjectId,
  SubjectMeta,
  TopicMeta,
  UserProgress,
} from '../types/gk';
import { QuestionCard } from '../components/QuestionCard';
import { FontScaleControl } from '../lib/subjectIcons';
import type { FontScalePreset } from '../lib/studyPreferences';

interface Props {
  subjects: SubjectMeta[];
  topics: TopicMeta[];
  selectedTopicId: string;
  onSelectTopic: (topicId: string) => void;
  questions: GkQuestion[];
  solutions: Record<string, GkSolution>;
  progress: UserProgress;
  fontScale: FontScalePreset;
  onChangeFontScale: (s: FontScalePreset) => void;
  onRecordMockCompletion: (
    entry: MockHistoryEntry,
    answers: Record<string, number>,
    mockQuestions: GkQuestion[],
    timeByQ: Record<string, number>,
    seenScopeKey?: string
  ) => void;
  onResetSeenPool: (scopeKey: string) => void;
  onAttemptReview: (q: GkQuestion, selectedIndex: number) => void;
  onClearAttempt: (qId: string) => void;
  onToggleBookmark: (qId: string) => void;
  onRateConfidence: (qId: string, topicId: string, rating: '1d' | '3d' | '7d') => void;
  onSaveCustomSolution: (qId: string, sol: GkSolution) => void;
  onLogGeminiDoubt: (topicId: string, label: string) => void;
}

type MockMode = 'chapter' | 'subject' | 'cbt1_official';
type MockStage = 'lobby' | 'instructions' | 'running' | 'result';

export const TopicMockView: React.FC<Props> = ({
  subjects,
  topics,
  selectedTopicId,
  onSelectTopic,
  questions,
  solutions,
  progress,
  fontScale,
  onChangeFontScale,
  onRecordMockCompletion,
  onResetSeenPool,
  onAttemptReview,
  onClearAttempt,
  onToggleBookmark,
  onRateConfidence,
  onSaveCustomSolution,
  onLogGeminiDoubt,
}) => {
  const [stage, setStage] = useState<MockStage>('lobby');
  const [mode, setMode] = useState<MockMode>('cbt1_official');
  const [selectedOfficialSet, setSelectedOfficialSet] = useState<number>(0); // 0 = Adaptive Unseen Mix, 1..11 = Official Set #X
  const [subjectId, setSubjectId] = useState<SubjectId>('polity');
  const [qLimit, setQLimit] = useState<15 | 30 | 999>(15);
  const [declared, setDeclared] = useState(false);

  // Active CBT Exam states
  const [mockQuestions, setMockQuestions] = useState<GkQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [visited, setVisited] = useState<Record<string, boolean>>({});
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [marked, setMarked] = useState<Record<string, boolean>>({});
  const [timeLeftSec, setTimeLeftSec] = useState(35 * 60);
  const [totalBudgetSec, setTotalBudgetSec] = useState(35 * 60);
  const [timeByQ, setTimeByQ] = useState<Record<string, number>>({});
  const [paused, setPaused] = useState(false);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [lastResult, setLastResult] = useState<MockHistoryEntry | null>(null);
  const [reviewFilter, setReviewFilter] = useState<'all' | 'wrong' | 'marked'>('all');

  const officialSetNumbers = useMemo(() => {
    const nums = Array.from(
      new Set(questions.map((q) => q.setNum).filter((n) => n > 0))
    ).sort((a, b) => a - b);
    return nums;
  }, [questions]);

  const topic = useMemo(
    () => topics.find((t) => t.id === selectedTopicId) || topics[0],
    [topics, selectedTopicId]
  );

  const scopeKey =
    mode === 'chapter'
      ? `mock2026_ch_${topic?.id || 'chapter'}`
      : mode === 'subject'
      ? `mock2026_subj_${subjectId}`
      : selectedOfficialSet > 0
      ? `mock2026_set_${selectedOfficialSet}`
      : 'mock2026_cbt1_adaptive';

  const seenSet = useMemo(() => {
    const rawIds = progress.mockSeenByTopic[scopeKey] || [];
    return new Set(rawIds.filter((id) => id.startsWith('mock2026-')));
  }, [progress.mockSeenByTopic, scopeKey]);

  const candidatePool = useMemo(() => {
    if (mode === 'chapter') {
      return questions.filter((q) => q.topicId === topic?.id);
    }
    if (mode === 'subject') {
      return questions.filter((q) => q.subjectId === subjectId);
    }
    if (selectedOfficialSet > 0) {
      return questions
        .filter((q) => q.setNum === selectedOfficialSet)
        .sort((a, b) => a.qNum - b.qNum);
    }
    return questions;
  }, [mode, questions, topic?.id, subjectId, selectedOfficialSet]);

  const unseenCount = useMemo(
    () => candidatePool.filter((q) => !seenSet.has(q.id)).length,
    [candidatePool, seenSet]
  );

  const buildExamQuestions = () => {
    if (mode === 'cbt1_official' && selectedOfficialSet > 0) {
      return [...candidatePool];
    }

    let pool = candidatePool.filter((q) => !seenSet.has(q.id));
    if (pool.length === 0) {
      pool = [...candidatePool];
    }

    let picked: GkQuestion[] = [];
    if (mode === 'cbt1_official') {
      // Exact 2024–2025 RRB NTPC UG CBT-1 weightage blueprint (40 Qs)
      const quotas: Record<SubjectId, number> = {
        history: 5,
        polity: 7,
        geography: 5,
        biology: 2,
        physics_chem: 3,
        economy_comp: 4,
        static_gk: 7,
        current_affairs: 7,
      };
      for (const s of subjects) {
        const subPool = pool.filter((q) => q.subjectId === s.id);
        const shuffled = [...subPool].sort(() => Math.random() - 0.5);
        picked.push(...shuffled.slice(0, quotas[s.id]));
      }
      if (picked.length < 40) {
        const used = new Set(picked.map((q) => q.id));
        const extra = pool
          .filter((q) => !used.has(q.id))
          .sort(() => Math.random() - 0.5)
          .slice(0, 40 - picked.length);
        picked.push(...extra);
      }
    } else {
      const target =
        mode === 'subject' ? 25 : qLimit === 999 ? pool.length : Math.min(qLimit, pool.length);
      picked = [...pool].sort(() => Math.random() - 0.5).slice(0, target);
    }
    return picked;
  };

  const handleStartExam = () => {
    const qs = buildExamQuestions();
    if (qs.length === 0) return;
    const budget = mode === 'cbt1_official' ? 35 * 60 : Math.max(600, qs.length * 50);
    setMockQuestions(qs);
    setCurrentIdx(0);
    setVisited({ [qs[0].id]: true });
    setAnswers({});
    setMarked({});
    setTimeByQ({});
    setTotalBudgetSec(budget);
    setTimeLeftSec(budget);
    setPaused(false);
    setConfirmSubmit(false);
    setStage('running');
  };

  const finalizeSubmit = () => {
    let correctCount = 0;
    let wrongCount = 0;
    let unansweredCount = 0;
    for (const q of mockQuestions) {
      const ans = answers[q.id];
      if (ans === undefined) {
        unansweredCount++;
      } else if (ans === q.answerIndex) {
        correctCount++;
      } else {
        wrongCount++;
      }
    }
    const netScore = Number((correctCount - wrongCount / 3).toFixed(2));
    const attempted = correctCount + wrongCount;
    const accuracyPct = attempted > 0 ? Math.round((correctCount / attempted) * 100) : 0;
    const durationSec = Math.max(1, totalBudgetSec - timeLeftSec);

    const scopeTitle =
      mode === 'cbt1_official'
        ? selectedOfficialSet > 0
          ? `2026 Expected Mock Set #${selectedOfficialSet} (40 Qs)`
          : '2026 Expected CBT-1 GA Mix (40 Qs)'
        : mode === 'subject'
        ? `${subjects.find((s) => s.id === subjectId)?.nameEn || ''} 2026 Expected Mock`
        : `${topic?.titleEn || ''} 2026 Expected Chapter Mock`;

    const entry: MockHistoryEntry = {
      id: `mock_${Date.now()}`,
      mode,
      scopeId: scopeKey,
      scopeTitle,
      totalQuestions: mockQuestions.length,
      correctCount,
      wrongCount,
      unansweredCount,
      netScore,
      accuracyPct,
      durationSec,
      createdAt: Date.now(),
    };

    onRecordMockCompletion(entry, answers, mockQuestions, timeByQ, scopeKey);
    setLastResult(entry);
    setConfirmSubmit(false);
    setStage('result');
  };

  // Running countdown timer + per-Q time tracking
  useEffect(() => {
    if (stage !== 'running' || paused || confirmSubmit) return;
    const id = window.setInterval(() => {
      setTimeLeftSec((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
      const q = mockQuestions[currentIdx];
      if (q) {
        setTimeByQ((prev) => ({ ...prev, [q.id]: (prev[q.id] || 0) + 1 }));
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [stage, paused, confirmSubmit, mockQuestions, currentIdx]);

  // Auto-submit on clock expiry
  useEffect(() => {
    if (stage === 'running' && timeLeftSec === 0 && mockQuestions.length > 0) {
      finalizeSubmit();
    }
  }, [stage, timeLeftSec]);

  const activeQ = mockQuestions[currentIdx];
  const mm = Math.floor(timeLeftSec / 60).toString().padStart(2, '0');
  const ss = (timeLeftSec % 60).toString().padStart(2, '0');

  return (
    <div className="stage-enter space-y-5">
      {/* ==================== STAGE 1: LOBBY ==================== */}
      {stage === 'lobby' && (
        <div className="space-y-5">
          <section className="atlas-surface rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-display font-bold text-xl flex items-center gap-2">
                  <MonitorCheck className="w-5 h-5 text-[var(--accent-primary)]" />
                  RRB NTPC UG 2026 Expected CBT Mock Simulator (+1 / -1/3)
                </h2>
                <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                  100% Fresh 2026 Expected Bank ({questions.length} Qs · 0% Overlap with Practice/Rapid PYQs) — Weighted to 2024-25 Exam Blueprint
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg accent-soft-badge border border-[var(--border-strong)] text-[11px] font-bold">
                <Sparkles className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                Expected 2026 · Weightage Match
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {[
                {
                  id: 'cbt1_official',
                  title: 'Official CBT-1 (40 Expected GA)',
                  desc: '11 full-length sets weighted strictly to the 8-subject blueprint (5+7+5+2+3+4+7+7)',
                },
                {
                  id: 'chapter',
                  title: 'Chapter 2026 Mini-Mock (10-15 Qs)',
                  desc: 'Focused test of fresh 2026 high-probability questions for any selected chapter',
                },
                {
                  id: 'subject',
                  title: 'Full Subject 2026 Marathon (25 Qs)',
                  desc: 'Subject-level 2026 expected assessment across History, Polity, Geography, or Science',
                },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id as MockMode)}
                  className={`text-left rounded-xl p-4 border transition-colors cursor-pointer space-y-1 ${
                    mode === m.id
                      ? 'accent-soft-badge border-[var(--accent-primary)]'
                      : 'atlas-surface-alt border-[var(--border-subtle)]'
                  }`}
                >
                  <div className="font-display font-bold text-sm">{m.title}</div>
                  <p className="text-xs text-[var(--ink-secondary)]">{m.desc}</p>
                </button>
              ))}
            </div>

            {mode === 'cbt1_official' && officialSetNumbers.length > 0 && (
              <div className="space-y-2 pt-1">
                <div className="text-[11px] font-bold text-[var(--ink-muted)]">
                  Select an official 40-question mock set (11 full sets · 2024-25 weightage blueprint):
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSelectedOfficialSet(0)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                      selectedOfficialSet === 0 ? 'accent-btn' : 'atlas-surface-alt'
                    }`}
                  >
                    Unseen Adaptive Mix (40 Qs)
                  </button>
                  {officialSetNumbers.map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setSelectedOfficialSet(num)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold font-mono-num cursor-pointer ${
                        selectedOfficialSet === num ? 'accent-btn' : 'atlas-surface-alt'
                      }`}
                    >
                      Set #{num}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {mode === 'chapter' && (
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <select
                  value={topic?.id}
                  onChange={(e) => onSelectTopic(e.target.value)}
                  aria-label="Select mock chapter"
                  className="px-3 py-2 rounded-xl atlas-surface-alt border border-[var(--border-strong)] text-xs font-semibold max-w-full sm:max-w-[320px]"
                >
                  {subjects.map((s) => (
                    <optgroup key={s.id} label={s.nameEn}>
                      {topics
                        .filter((t) => t.subjectId === s.id)
                        .map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.order}. {t.titleEn}
                          </option>
                        ))}
                    </optgroup>
                  ))}
                </select>

                <div className="flex gap-1.5">
                  {([15, 30, 999] as const).map((lim) => (
                    <button
                      key={lim}
                      type="button"
                      onClick={() => setQLimit(lim)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                        qLimit === lim ? 'accent-btn' : 'atlas-surface-alt'
                      }`}
                    >
                      {lim === 999 ? 'All Unseen' : `${lim} Qs`}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {mode === 'subject' && (
              <div className="flex flex-wrap gap-2 pt-1">
                {subjects.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSubjectId(s.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                      subjectId === s.id ? 'accent-btn' : 'atlas-surface-alt'
                    }`}
                  >
                    {s.nameEn}
                  </button>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--border-subtle)]">
              <div className="text-xs font-mono-num text-[var(--ink-secondary)]">
                Unseen available in pool: <strong>{unseenCount}</strong> / {candidatePool.length}
                {seenSet.size > 0 && (
                  <button
                    type="button"
                    onClick={() => onResetSeenPool(scopeKey)}
                    className="ml-3 text-[var(--accent-primary)] hover:underline font-sans font-semibold cursor-pointer"
                  >
                    Reset Seen Pool
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  setDeclared(false);
                  setStage('instructions');
                }}
                className="px-5 py-2.5 rounded-xl accent-btn text-xs font-bold cursor-pointer"
              >
                Continue — Read Exam Instructions -&gt;
              </button>
            </div>
          </section>

          {/* Past Mock History */}
          {progress.mockHistory.length > 0 && (
            <section className="atlas-surface rounded-2xl p-5 space-y-3">
              <h3 className="font-display font-bold text-sm">
                Past CBT Mock Test Records ({progress.mockHistory.length})
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] text-[var(--ink-muted)]">
                      <th className="py-2 px-2">Exam Scope</th>
                      <th className="py-2 px-2">Score (+1 / -1/3)</th>
                      <th className="py-2 px-2">Correct / Wrong / Skipped</th>
                      <th className="py-2 px-2">Accuracy</th>
                      <th className="py-2 px-2">Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {progress.mockHistory.slice(0, 10).map((m) => (
                      <tr key={m.id} className="border-b border-[var(--border-subtle)]/60">
                        <td className="py-2 px-2 font-display font-semibold">{m.scopeTitle}</td>
                        <td className="py-2 px-2 font-mono-num font-bold text-[var(--accent-primary)]">
                          {m.netScore} / {m.totalQuestions}
                        </td>
                        <td className="py-2 px-2 font-mono-num">
                          <span className="text-emerald-600 dark:text-emerald-400 font-semibold">{m.correctCount}</span>{' '}
                          / <span className="text-rose-600 dark:text-rose-400 font-semibold">{m.wrongCount}</span>{' '}
                          / <span>{m.unansweredCount}</span>
                        </td>
                        <td className="py-2 px-2 font-mono-num">{m.accuracyPct}%</td>
                        <td className="py-2 px-2 font-mono-num">
                          {Math.floor(m.durationSec / 60)}m {m.durationSec % 60}s
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>
      )}

      {/* ==================== STAGE 2: INSTRUCTIONS & DECLARATION ==================== */}
      {stage === 'instructions' && (
        <section className="atlas-surface rounded-2xl p-6 max-w-3xl mx-auto space-y-5">
          <h2 className="font-display font-extrabold text-xl">
            RRB NTPC CBT-1 General Instructions &amp; Palette Rules
          </h2>

          <ul className="space-y-2 text-xs sm:text-sm text-[var(--ink-secondary)] list-disc pl-5">
            <li>Each correct answer awards <strong>+1 mark</strong> and each wrong answer incurs a <strong>1/3 (0.33) negative mark</strong>.</li>
            <li>Unanswered questions carry zero penalty (0 marks).</li>
            <li>
              <strong>5-State Question Palette:</strong> Gray = Not Visited, Rose = Not Answered, Emerald = Answered, Purple = Marked for Review, Purple + Emerald ring = Answered &amp; Marked for Review.
            </li>
            <li>Click <strong>Save &amp; Next</strong> to save your response and advance to the next question.</li>
          </ul>

          <label className="flex items-start gap-2.5 p-3.5 rounded-xl atlas-surface-alt border border-[var(--border-strong)] cursor-pointer text-xs">
            <input
              type="checkbox"
              checked={declared}
              onChange={(e) => setDeclared(e.target.checked)}
              className="mt-0.5 accent-[var(--accent-primary)]"
            />
            <span>
              I have read and understood all exam instructions and I am ready to begin the CBT simulation under real exam conditions.
            </span>
          </label>

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setStage('lobby')}
              className="px-4 py-2 rounded-xl atlas-surface-alt text-xs font-bold cursor-pointer"
            >
              &lt;- Back
            </button>
            <button
              type="button"
              disabled={!declared}
              onClick={handleStartExam}
              className="px-6 py-2.5 rounded-xl bg-emerald-600 text-slate-50 text-xs font-bold hover:bg-emerald-700 disabled:opacity-40 cursor-pointer"
            >
              I am Ready to Begin -&gt;
            </button>
          </div>
        </section>
      )}

      {/* ==================== STAGE 3: RUNNING CBT INTERFACE ==================== */}
      {stage === 'running' && activeQ && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Left: Question Area */}
          <div className="lg:col-span-8 space-y-4">
            <div className="atlas-surface rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-2">
              <div className="font-mono-num text-xs font-bold">
                Question {currentIdx + 1} / {mockQuestions.length}
                <span className="ml-2 text-[var(--ink-muted)] font-normal">
                  (+1 / -0.33)
                </span>
              </div>

              <div className="flex items-center gap-2">
                <FontScaleControl scale={fontScale} onChange={onChangeFontScale} />

                <div
                  className={`inline-flex items-center gap-1.5 font-mono-num text-sm font-extrabold px-3 py-1 rounded-lg ${
                    timeLeftSec < 120
                      ? 'bg-rose-500/20 text-rose-600 dark:text-rose-300'
                      : 'atlas-surface-alt'
                  }`}
                >
                  <Clock className="w-4 h-4" />
                  {mm}:{ss}
                </div>

                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg atlas-surface-alt text-xs font-bold cursor-pointer"
                >
                  {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                  {paused ? 'Resume' : 'Pause'}
                </button>
              </div>
            </div>

            {paused ? (
              <div className="atlas-surface rounded-2xl p-12 text-center space-y-3">
                <Pause className="w-10 h-10 mx-auto text-amber-500" />
                <h3 className="font-display font-bold text-lg">Test Paused</h3>
                <button
                  type="button"
                  onClick={() => setPaused(false)}
                  className="px-5 py-2 rounded-xl accent-btn text-xs font-bold cursor-pointer"
                >
                  Resume Test
                </button>
              </div>
            ) : (
              <div className="paper-flashcard rounded-2xl p-5 sm:p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-num text-slate-600">
                  <span>{activeQ.setLabel}</span>
                  {activeQ.isExpected2026 && (
                    <span className="inline-flex items-center gap-1 font-sans font-bold text-rose-700 bg-rose-100 border border-rose-300 px-2 py-0.5 rounded-md">
                      <Sparkles className="w-3 h-3" />
                      {activeQ.weightageBadge || 'Expected 2026 · Weightage Match'}
                    </span>
                  )}
                </div>
                <h3 className="font-hindi-scaled font-bold text-slate-950">
                  {activeQ.question}
                </h3>

                <div className="space-y-2.5">
                  {activeQ.options.map((opt, idx) => {
                    const selected = answers[activeQ.id] === idx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() =>
                          setAnswers((prev) => ({ ...prev, [activeQ.id]: idx }))
                        }
                        className={`w-full text-left px-4 py-3 rounded-xl border text-xs sm:text-sm font-hindi flex items-center gap-3 cursor-pointer transition-colors ${
                          selected
                            ? 'accent-soft-badge border-[var(--accent-primary)] font-bold'
                            : 'bg-slate-200/60 border-slate-300 text-slate-900 hover:bg-slate-200'
                        }`}
                      >
                        <span
                          className={`w-6 h-6 rounded-full border flex items-center justify-center font-mono-num text-xs font-bold shrink-0 ${
                            selected
                              ? 'accent-btn border-transparent'
                              : 'border-slate-400 text-slate-700'
                          }`}
                        >
                          {['A', 'B', 'C', 'D'][idx]}
                        </span>
                        <span>{opt.text}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Action Footer */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-300">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={currentIdx === 0}
                      onClick={() => {
                        const prev = Math.max(0, currentIdx - 1);
                        setCurrentIdx(prev);
                        setVisited((v) => ({ ...v, [mockQuestions[prev].id]: true }));
                      }}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-slate-200 text-slate-800 text-xs font-bold disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" /> Previous
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setAnswers((prev) => {
                          const next = { ...prev };
                          delete next[activeQ.id];
                          return next;
                        })
                      }
                      className="px-3 py-2 rounded-lg bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                    >
                      Clear Response
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMarked((m) => ({ ...m, [activeQ.id]: !m[activeQ.id] }));
                        if (currentIdx + 1 < mockQuestions.length) {
                          const nxt = currentIdx + 1;
                          setCurrentIdx(nxt);
                          setVisited((v) => ({ ...v, [mockQuestions[nxt].id]: true }));
                        }
                      }}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-purple-600 text-slate-50 text-xs font-bold cursor-pointer"
                    >
                      <Flag className="w-3.5 h-3.5" /> Mark &amp; Next
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (currentIdx + 1 < mockQuestions.length) {
                        const nxt = currentIdx + 1;
                        setCurrentIdx(nxt);
                        setVisited((v) => ({ ...v, [mockQuestions[nxt].id]: true }));
                      } else {
                        setConfirmSubmit(true);
                      }
                    }}
                    className="inline-flex items-center gap-1 px-5 py-2 rounded-lg bg-emerald-600 text-slate-50 text-xs font-bold hover:bg-emerald-700 cursor-pointer"
                  >
                    Save &amp; Next <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right: 5-State Question Palette */}
          <aside className="lg:col-span-4 atlas-surface rounded-2xl p-4 space-y-4">
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
              Question Palette (5-State Palette)
            </div>

            <div className="grid grid-cols-5 gap-2">
              {mockQuestions.map((q, idx) => {
                const isAns = answers[q.id] !== undefined;
                const isMark = Boolean(marked[q.id]);
                const isVis = Boolean(visited[q.id]);
                let cls = 'bg-slate-400/20 border-slate-400/40 text-[var(--ink-secondary)]';
                if (isAns && isMark) {
                  cls = 'bg-purple-600 text-slate-50 border-emerald-400 ring-2 ring-emerald-400';
                } else if (isMark) {
                  cls = 'bg-purple-600 text-slate-50 border-purple-700';
                } else if (isAns) {
                  cls = 'bg-emerald-600 text-slate-50 border-emerald-700';
                } else if (isVis) {
                  cls = 'bg-rose-600 text-slate-50 border-rose-700';
                }
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      setCurrentIdx(idx);
                      setVisited((v) => ({ ...v, [q.id]: true }));
                    }}
                    className={`py-2 rounded-lg font-mono-num text-xs font-bold border cursor-pointer ${cls} ${
                      idx === currentIdx ? 'ring-2 ring-amber-400' : ''
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-1.5 text-[11px] pt-2 border-t border-[var(--border-subtle)]">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-emerald-600 inline-block" /> Answered ({Object.keys(answers).length})
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-purple-600 inline-block" /> Marked ({Object.values(marked).filter(Boolean).length})
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-rose-600 inline-block" /> Not Answered
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-slate-400/40 inline-block" /> Not Visited
              </div>
            </div>

            <button
              type="button"
              onClick={() => setConfirmSubmit(true)}
              className="w-full py-2.5 rounded-xl accent-btn text-xs font-bold cursor-pointer"
            >
              Submit Mock Test
            </button>
          </aside>

          {/* Submit Confirm Overlay */}
          {confirmSubmit && (
            <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4">
              <div className="atlas-surface max-w-md w-full rounded-2xl p-5 space-y-4 border border-[var(--border-strong)]">
                <div className="flex items-center gap-2 text-amber-500">
                  <ShieldAlert className="w-5 h-5" />
                  <h3 className="font-display font-bold text-base">
                    Confirm Test Submission
                  </h3>
                </div>
                <p className="text-xs text-[var(--ink-secondary)]">
                  You have answered <strong>{Object.keys(answers).length}</strong> out of{' '}
                  <strong>{mockQuestions.length}</strong> questions. Submit and view your final scorecard?
                </p>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmSubmit(false)}
                    className="px-4 py-2 rounded-lg atlas-surface-alt text-xs font-bold cursor-pointer"
                  >
                    Return to Test
                  </button>
                  <button
                    type="button"
                    onClick={finalizeSubmit}
                    className="px-4 py-2 rounded-lg bg-emerald-600 text-slate-50 text-xs font-bold cursor-pointer"
                  >
                    Yes, Submit
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== STAGE 4: RESULT & DEEP REVIEW ==================== */}
      {stage === 'result' && lastResult && (
        <div className="space-y-5">
          <section className="atlas-surface rounded-2xl p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Trophy className="w-10 h-10 text-amber-500 shrink-0" />
                <div>
                  <h2 className="font-display font-extrabold text-xl">
                    Mock Test Scorecard · {lastResult.scopeTitle}
                  </h2>
                  <p className="text-xs text-[var(--ink-muted)]">
                    RRB NTPC Official Marking (+1 Correct / -1/3 Wrong)
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setStage('lobby')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl accent-btn text-xs font-bold cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" /> Take Another Mock
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div className="atlas-surface-alt rounded-xl p-3">
                <div className="text-[11px] text-[var(--ink-muted)]">Net Score</div>
                <div className="font-mono-num text-2xl font-extrabold text-[var(--accent-primary)]">
                  {lastResult.netScore}
                </div>
              </div>
              <div className="atlas-surface-alt rounded-xl p-3">
                <div className="text-[11px] text-[var(--ink-muted)]">Correct</div>
                <div className="font-mono-num text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
                  {lastResult.correctCount}
                </div>
              </div>
              <div className="atlas-surface-alt rounded-xl p-3">
                <div className="text-[11px] text-[var(--ink-muted)]">Wrong</div>
                <div className="font-mono-num text-2xl font-extrabold text-rose-600 dark:text-rose-400">
                  {lastResult.wrongCount}
                </div>
              </div>
              <div className="atlas-surface-alt rounded-xl p-3">
                <div className="text-[11px] text-[var(--ink-muted)]">Accuracy</div>
                <div className="font-mono-num text-2xl font-extrabold">
                  {lastResult.accuracyPct}%
                </div>
              </div>
              <div className="atlas-surface-alt rounded-xl p-3">
                <div className="text-[11px] text-[var(--ink-muted)]">Total Time</div>
                <div className="font-mono-num text-2xl font-extrabold">
                  {Math.floor(lastResult.durationSec / 60)}m {lastResult.durationSec % 60}s
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-2 border-t border-[var(--border-subtle)]">
              {[
                { id: 'all', label: `All (${mockQuestions.length})` },
                { id: 'wrong', label: `Wrong (${lastResult.wrongCount})` },
                { id: 'marked', label: `Marked (${Object.values(marked).filter(Boolean).length})` },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setReviewFilter(t.id as 'all' | 'wrong' | 'marked')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                    reviewFilter === t.id ? 'accent-btn' : 'atlas-surface-alt'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </section>

          <section className="space-y-4">
            {mockQuestions
              .filter((q) => {
                if (reviewFilter === 'wrong') {
                  return answers[q.id] !== undefined && answers[q.id] !== q.answerIndex;
                }
                if (reviewFilter === 'marked') {
                  return Boolean(marked[q.id]);
                }
                return true;
              })
              .map((q, idx) => {
                const pickedIdx = answers[q.id];
                const tTitle =
                  topics.find((t) => t.id === q.topicId)?.titleEn || 'GK/GS';
                return (
                  <div key={q.id} className="space-y-1">
                    <div className="text-[11px] font-mono-num text-[var(--ink-muted)] px-1 flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                      Time on Q: {timeByQ[q.id] || 0}s · Your Answer:{' '}
                      {pickedIdx !== undefined ? ['A', 'B', 'C', 'D'][pickedIdx] : 'Skipped'}
                    </div>
                    <QuestionCard
                      question={q}
                      displayIndex={idx + 1}
                      topicTitle={tTitle}
                      attempt={progress.attempts[q.id]}
                      solution={progress.customAiSolutions[q.id] || solutions[q.id]}
                      isBookmarked={Boolean(progress.bookmarks[q.id])}
                      confidence={progress.confidenceQueue[q.id]}
                      showAnswerImmediately
                      onAttempt={onAttemptReview}
                      onClearAttempt={onClearAttempt}
                      onToggleBookmark={onToggleBookmark}
                      onRateConfidence={onRateConfidence}
                      onSaveCustomSolution={onSaveCustomSolution}
                      onLogGeminiDoubt={onLogGeminiDoubt}
                    />
                  </div>
                );
              })}
          </section>
        </div>
      )}
    </div>
  );
};
