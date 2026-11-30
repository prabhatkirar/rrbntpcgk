import React, { useMemo, useState } from 'react';
import { BarChart3, Sparkles, ArrowRight, CheckCircle2, Flame } from 'lucide-react';
import type {
  GkQuestion,
  GkSolution,
  SubjectMeta,
  TopicMeta,
  UserProgress,
} from '../types/gk';
import { SolutionInlinePanel } from './SolutionInlinePanel';

interface Props {
  subjects: SubjectMeta[];
  topics: TopicMeta[];
  questions: GkQuestion[];
  solutions: Record<string, GkSolution>;
  progress: UserProgress;
  onAttemptQuick: (q: GkQuestion, selectedIndex: number) => void;
  onOpenTopicPractice: (topicId: string) => void;
  onToggleBookmark?: (qId: string) => void;
  onRateConfidence?: (qId: string, topicId: string, rating: '1d' | '3d' | '7d') => void;
  onSaveCustomSolution?: (qId: string, sol: GkSolution) => void;
}

type ObservatoryMode = 'year_compare' | 'subject_share' | 'high_yield';

export const WeightageObservatory: React.FC<Props> = ({
  subjects,
  topics,
  questions,
  solutions,
  progress,
  onAttemptQuick,
  onOpenTopicPractice,
  onToggleBookmark,
  onRateConfidence,
  onSaveCustomSolution,
}) => {
  const [mode, setMode] = useState<ObservatoryMode>('subject_share');
  const [quickIdx, setQuickIdx] = useState(0);

  const subjectStats = useMemo(() => {
    const map = new Map<
      string,
      { total: number; y2025: number; y2024: number; solved: number }
    >();
    for (const s of subjects) {
      map.set(s.id, { total: 0, y2025: 0, y2024: 0, solved: 0 });
    }
    for (const q of questions) {
      const row = map.get(q.subjectId);
      if (!row) continue;
      row.total++;
      if (q.examYear === '2025') row.y2025++;
      else row.y2024++;
      if (progress.attempts[q.id]) row.solved++;
    }
    return subjects.map((s) => ({
      subject: s,
      ...(map.get(s.id) || { total: 0, y2025: 0, y2024: 0, solved: 0 }),
    }));
  }, [subjects, questions, progress.attempts]);

  const highYieldTopics = useMemo(() => {
    const counts = new Map<string, { total: number; repeated: number }>();
    for (const q of questions) {
      const cur = counts.get(q.topicId) || { total: 0, repeated: 0 };
      cur.total++;
      if (q.repeatCount >= 2) cur.repeated++;
      counts.set(q.topicId, cur);
    }
    return topics
      .map((t) => ({
        topic: t,
        total: counts.get(t.id)?.total || 0,
        repeated: counts.get(t.id)?.repeated || 0,
      }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 8);
  }, [topics, questions]);

  // Quick-Fire high-yield questions pool (prefer unsolved high-ROI)
  const quickPool = useMemo(() => {
    const unsolved = questions.filter((q) => !progress.attempts[q.id]);
    const list = unsolved.length > 0 ? unsolved : questions;
    return list.slice(0, 60);
  }, [questions, progress.attempts]);

  const quickQ = quickPool[quickIdx % Math.max(1, quickPool.length)];
  const quickAttempt = quickQ ? progress.attempts[quickQ.id] : undefined;
  const quickSol = quickQ
    ? progress.customAiSolutions[quickQ.id] || solutions[quickQ.id]
    : undefined;

  const maxSubjectTotal = Math.max(1, ...subjectStats.map((r) => r.total));

  return (
    <section className="atlas-surface rounded-2xl p-4 sm:p-6 space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl accent-soft-badge flex items-center justify-center">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display font-bold text-lg">
              Exam Weightage Observatory
            </h3>
            <p className="text-xs text-[var(--ink-muted)]">
              Subject &amp; year breakdown across 3,560 official PYQs + instant Quick-Fire drill
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'subject_share', label: 'Subject Share (3,560)' },
            { id: 'year_compare', label: '2025 vs 2024' },
            { id: 'high_yield', label: 'Top 8 High-ROI' },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id as ObservatoryMode)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                mode === m.id
                  ? 'accent-btn'
                  : 'atlas-surface-alt text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Data Visualization */}
        <div className="lg:col-span-7 atlas-surface-alt rounded-xl p-4 space-y-3">
          {mode === 'subject_share' &&
            subjectStats.map((row) => {
              const pct = Math.round((row.total / questions.length) * 100);
              const barW = Math.max(8, Math.round((row.total / maxSubjectTotal) * 100));
              return (
                <div key={row.subject.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold">
                      {row.subject.nameEn}
                    </span>
                    <span className="font-mono-num text-[var(--ink-secondary)]">
                      {row.total} PYQs ({pct}%) · Solved: {row.solved}
                    </span>
                  </div>
                  <div className="h-2.5 rounded-md bg-slate-400/20 overflow-hidden">
                    <div
                      className="h-full rounded-md transition-all duration-500"
                      style={{
                        width: `${barW}%`,
                        backgroundColor: row.subject.accentLight,
                      }}
                    />
                  </div>
                </div>
              );
            })}

          {mode === 'year_compare' &&
            subjectStats.map((row) => (
              <div key={row.subject.id} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold">{row.subject.nameEn}</span>
                  <span className="font-mono-num text-[var(--ink-secondary)]">
                    2025: {row.y2025} | 2024: {row.y2024}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <div className="h-2 rounded bg-slate-400/20 overflow-hidden">
                    <div
                      className="h-full bg-rose-500 rounded"
                      style={{ width: `${Math.min(100, Math.round((row.y2025 / 260) * 100))}%` }}
                    />
                  </div>
                  <div className="h-2 rounded bg-slate-400/20 overflow-hidden">
                    <div
                      className="h-full bg-amber-500 rounded"
                      style={{ width: `${Math.min(100, Math.round((row.y2024 / 450) * 100))}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}

          {mode === 'high_yield' &&
            highYieldTopics.map(({ topic, total }, i) => (
              <button
                key={topic.id}
                type="button"
                onClick={() => onOpenTopicPractice(topic.id)}
                className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg atlas-surface hover:border-[var(--accent-primary)] transition-colors text-left cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="font-mono-num text-xs font-bold text-[var(--accent-primary)] shrink-0">
                    #{i + 1}
                  </span>
                  <span className="text-xs font-semibold truncate">
                    {topic.titleEn}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-mono-num text-xs font-bold">{total} Qs</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
                </div>
              </button>
            ))}
        </div>

        {/* Right: Quick-Fire Single-Question Solver */}
        {quickQ && (
          <div className="lg:col-span-5 paper-flashcard rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-700">
                <Sparkles className="w-4 h-4 text-amber-600" />
                Quick-Fire 1-PYQ Dose
              </div>
              <button
                type="button"
                onClick={() => setQuickIdx((n) => n + 1)}
                className="text-xs font-semibold text-rose-700 hover:underline cursor-pointer"
              >
                Next Question &rarr;
              </button>
            </div>

            <div className="text-[11px] font-mono-num text-slate-600 flex items-center gap-2">
              <span>{quickQ.setLabel}</span>
              {quickQ.repeatCount >= 2 && (
                <span className="inline-flex items-center gap-0.5 text-amber-800 font-bold">
                  <Flame className="w-3 h-3" /> {quickQ.repeatCount}&times;
                </span>
              )}
            </div>

            <p className="font-hindi font-bold text-sm leading-relaxed text-slate-950">
              {quickQ.question}
            </p>

            <div className="space-y-1.5">
              {quickQ.options.map((opt, idx) => {
                const answered = Boolean(quickAttempt);
                const isCorrect = idx === quickQ.answerIndex;
                const isPicked = quickAttempt?.selectedIndex === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => onAttemptQuick(quickQ, idx)}
                    className={`w-full text-left px-3 py-2 rounded-lg border text-xs font-hindi flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                      answered
                        ? isCorrect
                          ? 'bg-emerald-100 border-emerald-500 text-emerald-950 font-semibold'
                          : isPicked
                          ? 'bg-rose-100 border-rose-500 text-rose-950'
                          : 'bg-slate-200/40 border-slate-300 text-slate-600'
                        : 'bg-slate-200/60 border-slate-300 hover:bg-rose-100/70'
                    }`}
                  >
                    <span>
                      <strong className="font-mono-num mr-1.5">
                        {['A', 'B', 'C', 'D'][idx]}.
                      </strong>
                      {opt.text}
                    </span>
                    {answered && isCorrect && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {quickAttempt && (
              <SolutionInlinePanel
                question={quickQ}
                solution={quickSol}
                topicTitle={
                  topics.find((t) => t.id === quickQ.topicId)?.titleEn || ''
                }
                isBookmarked={Boolean(progress.bookmarks[quickQ.id])}
                confidence={progress.confidenceQueue[quickQ.id]}
                hasAttempt={Boolean(quickAttempt)}
                onToggleBookmark={onToggleBookmark}
                onRateConfidence={onRateConfidence}
                onSaveCustomSolution={onSaveCustomSolution}
              />
            )}
          </div>
        )}
      </div>
    </section>
  );
};
