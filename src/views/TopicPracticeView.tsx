import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpenCheck,
  Printer,
  RotateCcw,
  Flame,
  LayoutGrid,
  Rows3,
  Layers,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Square,
} from 'lucide-react';
import type {
  GkQuestion,
  GkSolution,
  SubjectMeta,
  TopicMeta,
  UserProgress,
  WorkspaceTab,
} from '../types/gk';
import { QuestionCard } from '../components/QuestionCard';
import { FontScaleControl, SubjectIconCapsule } from '../lib/subjectIcons';
import type { FontScalePreset } from '../lib/studyPreferences';

interface Props {
  subjects: SubjectMeta[];
  topics: TopicMeta[];
  selectedTopicId: string;
  onSelectTopic: (topicId: string) => void;
  initialSubBlockFilter?: number | null;
  questions: GkQuestion[];
  solutions: Record<string, GkSolution>;
  progress: UserProgress;
  fontScale: FontScalePreset;
  onChangeFontScale: (s: FontScalePreset) => void;
  onAttempt: (q: GkQuestion, selectedIndex: number) => void;
  onClearAttempt: (qId: string) => void;
  onClearTopicAttempts: (topicId: string) => void;
  onToggleBookmark: (qId: string) => void;
  onRateConfidence: (qId: string, topicId: string, rating: '1d' | '3d' | '7d') => void;
  onSaveCustomSolution: (qId: string, sol: GkSolution) => void;
  onLogGeminiDoubt: (topicId: string, label: string) => void;
  onJumpToTopic: (topicId: string, tab: WorkspaceTab) => void;
}

const PAGE_SIZE = 25;

export const TopicPracticeView: React.FC<Props> = ({
  subjects,
  topics,
  selectedTopicId,
  onSelectTopic,
  initialSubBlockFilter = null,
  questions,
  solutions,
  progress,
  fontScale,
  onChangeFontScale,
  onAttempt,
  onClearAttempt,
  onClearTopicAttempts,
  onToggleBookmark,
  onRateConfidence,
  onSaveCustomSolution,
  onLogGeminiDoubt,
  onJumpToTopic,
}) => {
  const [orderMode, setOrderMode] = useState<'story' | 'shift'>('story');
  const [yearFilter, setYearFilter] = useState<'all' | '2025' | '2024'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unsolved' | 'wrong' | 'bookmarked'>('all');
  const [subFilter, setSubFilter] = useState<number | 'all'>(initialSubBlockFilter ?? 'all');
  const [onlyRepeated, setOnlyRepeated] = useState(false);
  const [columns, setColumns] = useState<1 | 2>(1);
  const [page, setPage] = useState(1);
  const [clearArmed, setClearArmed] = useState(false);

  // Batch Pre-Solver state
  const [batchRunning, setBatchRunning] = useState(false);
  const [batchProgress, setBatchProgress] = useState({ done: 0, total: 0, errors: 0 });
  const [batchNotice, setBatchNotice] = useState('');
  const batchAbortRef = useRef(false);

  useEffect(() => {
    setSubFilter(initialSubBlockFilter ?? 'all');
    setPage(1);
    batchAbortRef.current = true;
    setBatchRunning(false);
    setBatchNotice('');
  }, [selectedTopicId, initialSubBlockFilter]);

  useEffect(() => {
    return () => {
      batchAbortRef.current = true;
    };
  }, []);

  const topic = useMemo(
    () => topics.find((t) => t.id === selectedTopicId) || topics[0],
    [topics, selectedTopicId]
  );
  const subject = useMemo(
    () => subjects.find((s) => s.id === topic?.subjectId),
    [subjects, topic]
  );

  const chapterQuestions = useMemo(() => {
    if (!topic) return [];
    let list = questions.filter((q) => q.topicId === topic.id);

    if (yearFilter !== 'all') list = list.filter((q) => q.examYear === yearFilter);
    if (subFilter !== 'all') list = list.filter((q) => q.subBlockOrder === subFilter);
    if (onlyRepeated) list = list.filter((q) => q.repeatCount >= 2);
    if (statusFilter === 'unsolved') {
      list = list.filter((q) => !progress.attempts[q.id]);
    } else if (statusFilter === 'wrong') {
      list = list.filter((q) => progress.attempts[q.id]?.correct === false);
    } else if (statusFilter === 'bookmarked') {
      list = list.filter((q) => Boolean(progress.bookmarks[q.id]));
    }

    if (orderMode === 'shift') {
      list = [...list].sort((a, b) => {
        if (a.examYear !== b.examYear) return b.examYear.localeCompare(a.examYear);
        if (a.setNum !== b.setNum) return a.setNum - b.setNum;
        return a.qNum - b.qNum;
      });
    }
    return list;
  }, [
    questions,
    topic,
    yearFilter,
    subFilter,
    onlyRepeated,
    statusFilter,
    orderMode,
    progress.attempts,
    progress.bookmarks,
  ]);

  const unsolvedSolutionQueue = useMemo(() => {
    if (!topic) return [];
    return questions.filter((q) => {
      if (q.topicId !== topic.id) return false;
      const custom = progress.customAiSolutions[q.id];
      const base = solutions[q.id];
      return !(custom?.verifiedFact || base?.verifiedFact);
    });
  }, [questions, topic, progress.customAiSolutions, solutions]);

  const handleBatchPreSolve = async () => {
    if (!topic) return;
    if (batchRunning) {
      batchAbortRef.current = true;
      setBatchRunning(false);
      return;
    }
    const queue = unsolvedSolutionQueue;
    if (queue.length === 0) {
      setBatchNotice('All PYQs in this chapter are already pre-solved.');
      return;
    }

    batchAbortRef.current = false;
    setBatchRunning(true);
    setBatchNotice('');
    setBatchProgress({ done: 0, total: queue.length, errors: 0 });

    let done = 0;
    let errors = 0;
    for (const q of queue) {
      if (batchAbortRef.current) break;
      try {
        const res = await fetch('/api/gemini/solve-question', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            question: q.question,
            options: q.options.map((o) => o.text),
            answerLetter: q.answerLetter,
            answerText: q.options[q.answerIndex]?.text || '',
            topicTitle: topic.titleEn,
          }),
        });
        if (!res.ok) {
          errors++;
        } else {
          const data = (await res.json()) as {
            memoryHook?: string;
            storyBreakdown?: string;
            whyNotOthers?: [string, string, string, string];
            connectedRule?: string;
          };
          if (data.storyBreakdown && data.memoryHook) {
            onSaveCustomSolution(q.id, {
              id: q.id,
              verifiedFact: true,
              memoryHook: data.memoryHook,
              storyBreakdown: data.storyBreakdown,
              whyNotOthers: data.whyNotOthers || ['', '', '', ''],
              connectedRule: data.connectedRule || '',
            });
          } else {
            errors++;
          }
        }
      } catch {
        errors++;
      }
      done++;
      setBatchProgress({ done, total: queue.length, errors });
      if (!batchAbortRef.current) {
        await new Promise((r) => window.setTimeout(r, 420));
      }
    }

    setBatchRunning(false);
    if (batchAbortRef.current) {
      setBatchNotice(`Stopped: ${done - errors} solutions saved locally.`);
    } else {
      setBatchNotice(
        errors === 0
          ? `Completed: all ${done} solutions cached locally.`
          : `${done - errors} solutions saved (${errors} skipped — retry later).`
      );
    }
  };

  const totalPages = Math.max(1, Math.ceil(chapterQuestions.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageQuestions = chapterQuestions.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  if (!topic) return null;

  return (
    <div className="stage-enter space-y-5">
      {/* Sticky Filter & Chapter Header */}
      <section className="no-print atlas-surface rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <SubjectIconCapsule subjectId={topic.subjectId} topicId={topic.id} size="lg" />
            <div className="space-y-0.5">
              <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: subject?.accentLight }}>
                {subject?.nameEn} · SEQUENCED TOPIC PRACTICE
              </div>
              <h2 className="font-display font-bold text-lg sm:text-xl">
                {topic.titleEn}
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={topic.id}
              onChange={(e) => {
                onSelectTopic(e.target.value);
                setPage(1);
              }}
              aria-label="Select practice chapter"
              className="px-3 py-2 rounded-xl atlas-surface-alt border border-[var(--border-strong)] text-xs font-semibold max-w-full sm:max-w-[270px]"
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

            <FontScaleControl scale={fontScale} onChange={onChangeFontScale} />

            <button
              type="button"
              onClick={() => void handleBatchPreSolve()}
              disabled={!batchRunning && unsolvedSolutionQueue.length === 0}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer disabled:opacity-50 ${
                batchRunning ? 'bg-rose-600 text-slate-50' : 'accent-btn'
              }`}
              title="Pre-solve remaining 4-Fact solutions in this chapter with Gemini"
            >
              {batchRunning ? (
                <>
                  <Square className="w-3.5 h-3.5" />
                  Stop ({batchProgress.done}/{batchProgress.total})
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  Batch Pre-Solve ({unsolvedSolutionQueue.length})
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onJumpToTopic(topic.id, 'visual_vault')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl atlas-surface-alt text-xs font-bold cursor-pointer"
            >
              <Layers className="w-4 h-4 text-[var(--accent-primary)]" /> PPT/Mind-Map
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl atlas-surface-alt text-xs font-bold cursor-pointer"
            >
              <Printer className="w-4 h-4" /> A4 Print
            </button>
          </div>
        </div>

        {(batchRunning || batchNotice) && (
          <div className="rounded-xl atlas-surface-alt px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span>
              {batchRunning
                ? `Pre-solving chapter solutions: ${batchProgress.done} / ${batchProgress.total}`
                : batchNotice}
            </span>
            {batchRunning && (
              <div className="w-40 h-1.5 rounded bg-black/15 overflow-hidden">
                <div
                  className="h-full transition-all"
                  style={{
                    width: `${Math.round((batchProgress.done / Math.max(1, batchProgress.total)) * 100)}%`,
                    backgroundColor: 'var(--accent-primary)',
                  }}
                />
              </div>
            )}
          </div>
        )}

        {/* Filters Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border-subtle)]">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setOrderMode((m) => (m === 'story' ? 'shift' : 'story'))}
              className="px-2.5 py-1.5 rounded-lg accent-soft-badge text-xs font-bold cursor-pointer"
            >
              Order: {orderMode === 'story' ? 'Story Sequence' : 'Shift / Year'}
            </button>

            {(['all', '2025', '2024'] as const).map((y) => (
              <button
                key={y}
                type="button"
                onClick={() => {
                  setYearFilter(y);
                  setPage(1);
                }}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  yearFilter === y ? 'accent-btn' : 'atlas-surface-alt'
                }`}
              >
                {y === 'all' ? 'All Years' : y}
              </button>
            ))}

            {([
              { id: 'all', label: 'All' },
              { id: 'unsolved', label: 'Unsolved' },
              { id: 'wrong', label: 'Wrong' },
              { id: 'bookmarked', label: 'Bookmarked' },
            ] as const).map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => {
                  setStatusFilter(st.id);
                  setPage(1);
                }}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  statusFilter === st.id ? 'accent-btn' : 'atlas-surface-alt'
                }`}
              >
                {st.label}
              </button>
            ))}

            <button
              type="button"
              onClick={() => {
                setOnlyRepeated((v) => !v);
                setPage(1);
              }}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                onlyRepeated
                  ? 'bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/40'
                  : 'atlas-surface-alt'
              }`}
            >
              <Flame className="w-3.5 h-3.5" /> Repeated
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setColumns((c) => (c === 1 ? 2 : 1))}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg atlas-surface-alt text-xs font-semibold cursor-pointer"
            >
              {columns === 1 ? <LayoutGrid className="w-3.5 h-3.5" /> : <Rows3 className="w-3.5 h-3.5" />}
              {columns === 1 ? '2-Col' : '1-Col'}
            </button>

            {!clearArmed ? (
              <button
                type="button"
                onClick={() => setClearArmed(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg atlas-surface-alt text-xs font-semibold text-rose-600 dark:text-rose-400 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Clear Chapter
              </button>
            ) : (
              <div className="inline-flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    onClearTopicAttempts(topic.id);
                    setClearArmed(false);
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-rose-600 text-slate-50 text-xs font-bold cursor-pointer"
                >
                  Confirm?
                </button>
                <button
                  type="button"
                  onClick={() => setClearArmed(false)}
                  className="px-2 py-1.5 rounded-lg atlas-surface-alt text-xs cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Sub-Block Micro-Topic Primer Selector */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 pt-1">
          {topic.subBlocks.map((sb) => {
            const active = subFilter === sb.order;
            return (
              <button
                key={sb.order}
                type="button"
                onClick={() => {
                  setSubFilter(active ? 'all' : sb.order);
                  setPage(1);
                }}
                className={`text-left rounded-xl p-3 border transition-colors cursor-pointer space-y-1 ${
                  active
                    ? 'accent-soft-badge'
                    : 'atlas-surface-alt border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                }`}
              >
                <div className="text-[11px] font-bold text-[var(--accent-primary)]">
                  Part {sb.order}: {sb.title}
                </div>
                <p className="font-hindi text-[11px] text-[var(--ink-secondary)] line-clamp-2">
                  {sb.primerSummary}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Questions List */}
      {pageQuestions.length === 0 ? (
        <div className="atlas-surface rounded-2xl p-8 text-center space-y-2">
          <BookOpenCheck className="w-8 h-8 mx-auto text-[var(--ink-muted)]" />
          <div className="font-display font-bold text-sm">
            No questions match the selected filters.
          </div>
        </div>
      ) : (
        <section
          className={`grid gap-4 ${
            columns === 2 ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'
          }`}
        >
          {pageQuestions.map((q, idx) => (
            <QuestionCard
              key={q.id}
              question={q}
              displayIndex={(safePage - 1) * PAGE_SIZE + idx + 1}
              topicTitle={topic.titleEn}
              attempt={progress.attempts[q.id]}
              solution={progress.customAiSolutions[q.id] || solutions[q.id]}
              isBookmarked={Boolean(progress.bookmarks[q.id])}
              confidence={progress.confidenceQueue[q.id]}
              onAttempt={onAttempt}
              onClearAttempt={onClearAttempt}
              onToggleBookmark={onToggleBookmark}
              onRateConfidence={onRateConfidence}
              onSaveCustomSolution={onSaveCustomSolution}
              onLogGeminiDoubt={onLogGeminiDoubt}
            />
          ))}
        </section>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="no-print atlas-surface rounded-xl px-4 py-3 flex items-center justify-between">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => {
              setPage((p) => Math.max(1, p - 1));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg atlas-surface-alt text-xs font-bold disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" /> Previous Page
          </button>
          <span className="font-mono-num text-xs font-bold">
            Page {safePage} / {totalPages} ({chapterQuestions.length} questions)
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => {
              setPage((p) => Math.min(totalPages, p + 1));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg accent-btn text-xs font-bold disabled:opacity-40 cursor-pointer"
          >
            Next Page <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Clickable End-of-Page Answer Key Grid */}
      {pageQuestions.length > 0 && (
        <section className="atlas-surface rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
            Quick Jump &amp; Answer Key Grid ({pageQuestions.length} questions on this page)
          </div>
          <div className="grid grid-cols-5 sm:grid-cols-10 md:grid-cols-12 lg:grid-cols-15 gap-1.5">
            {pageQuestions.map((q, idx) => {
              const att = progress.attempts[q.id];
              const num = (safePage - 1) * PAGE_SIZE + idx + 1;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => {
                    document.getElementById(`q-${q.id}`)?.scrollIntoView({
                      behavior: 'smooth',
                      block: 'center',
                    });
                  }}
                  className={`px-2 py-1.5 rounded-lg font-mono-num text-xs font-bold border cursor-pointer transition-colors ${
                    att
                      ? att.correct
                        ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-800 dark:text-emerald-300'
                        : 'bg-rose-500/20 border-rose-500/50 text-rose-800 dark:text-rose-300'
                      : 'atlas-surface-alt border-[var(--border-subtle)]'
                  }`}
                >
                  {num}·{q.answerLetter}
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
