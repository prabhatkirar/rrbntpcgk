import React, { useEffect, useMemo, useState } from 'react';
import {
  Zap,
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
  Trophy,
  Clock,
  Lock,
} from 'lucide-react';
import type {
  GkQuestion,
  GkSolution,
  SubjectMeta,
  TopicMeta,
  UserProgress,
} from '../types/gk';
import { SolutionInlinePanel } from '../components/SolutionInlinePanel';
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
  onAttempt: (q: GkQuestion, selectedIndex: number, timeSpentSec?: number) => void;
  onUpdateCursor: (topicId: string, setIndex: number, qIndex: number) => void;
  onCompleteRapidSet: (topicId: string, setIndex: number) => void;
  onToggleBookmark: (qId: string) => void;
  onRateConfidence: (qId: string, topicId: string, rating: '1d' | '3d' | '7d') => void;
  onSaveCustomSolution: (qId: string, sol: GkSolution) => void;
  onLogGeminiDoubt: (topicId: string, label: string) => void;
}

export const RapidPracticeView: React.FC<Props> = ({
  subjects,
  topics,
  selectedTopicId,
  onSelectTopic,
  questions,
  solutions,
  progress,
  fontScale,
  onChangeFontScale,
  onAttempt,
  onUpdateCursor,
  onCompleteRapidSet,
  onToggleBookmark,
  onRateConfidence,
  onSaveCustomSolution,
  onLogGeminiDoubt,
}) => {
  const topic = useMemo(
    () => topics.find((t) => t.id === selectedTopicId) || topics[0],
    [topics, selectedTopicId]
  );

  const chapterQuestions = useMemo(
    () => (topic ? questions.filter((q) => q.topicId === topic.id) : []),
    [questions, topic]
  );

  const sets = useMemo(() => {
    const out: GkQuestion[][] = [];
    for (let i = 0; i < chapterQuestions.length; i += 10) {
      out.push(chapterQuestions.slice(i, i + 10));
    }
    return out;
  }, [chapterQuestions]);

  const savedCursor = topic ? progress.rapidCursorByTopic[topic.id] : undefined;
  const [setIdx, setSetIdx] = useState(savedCursor?.setIndex || 0);
  const [qIdx, setQIdx] = useState(savedCursor?.qIndex || 0);
  const [autoAdvance, setAutoAdvance] = useState(false);
  const [showScorecard, setShowScorecard] = useState(false);
  const [setAnswers, setSetAnswers] = useState<Record<string, { selected: number; correct: boolean }>>({});
  const [elapsedSec, setElapsedSec] = useState(0);

  // Sync cursor when switching chapters
  useEffect(() => {
    const c = topic ? progress.rapidCursorByTopic[topic.id] : undefined;
    setSetIdx(Math.min(c?.setIndex || 0, Math.max(0, sets.length - 1)));
    setQIdx(c?.qIndex || 0);
    setShowScorecard(false);
    setSetAnswers({});
    setElapsedSec(0);
  }, [topic?.id, sets.length]);

  // Question timer
  useEffect(() => {
    if (showScorecard) return;
    const id = window.setInterval(() => {
      setElapsedSec((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [showScorecard, qIdx, setIdx]);

  const currentSet = sets[setIdx] || [];
  const activeQ = currentSet[qIdx];
  const completedSets = (topic && progress.rapidSetsCompleted[topic.id]) || [];
  const highestUnlocked = completedSets.length > 0 ? Math.max(...completedSets) + 1 : 0;

  const handlePickOption = (idx: number) => {
    if (!activeQ || !topic) return;
    const isCorrect = idx === activeQ.answerIndex;
    onAttempt(activeQ, idx, elapsedSec);
    setSetAnswers((prev) => ({
      ...prev,
      [activeQ.id]: { selected: idx, correct: isCorrect },
    }));

    if (autoAdvance) {
      window.setTimeout(() => {
        if (qIdx + 1 < currentSet.length) {
          const nextQ = qIdx + 1;
          setQIdx(nextQ);
          setElapsedSec(0);
          onUpdateCursor(topic.id, setIdx, nextQ);
        } else {
          onCompleteRapidSet(topic.id, setIdx);
          setShowScorecard(true);
        }
      }, 950);
    }
  };

  const handleNext = () => {
    if (!topic) return;
    if (qIdx + 1 < currentSet.length) {
      const nextQ = qIdx + 1;
      setQIdx(nextQ);
      setElapsedSec(0);
      onUpdateCursor(topic.id, setIdx, nextQ);
    } else {
      onCompleteRapidSet(topic.id, setIdx);
      setShowScorecard(true);
    }
  };

  const mm = Math.floor(elapsedSec / 60).toString().padStart(2, '0');
  const ss = (elapsedSec % 60).toString().padStart(2, '0');

  if (!topic || sets.length === 0) {
    return null;
  }

  const picked = activeQ ? setAnswers[activeQ.id] : undefined;
  const activeSol = activeQ
    ? progress.customAiSolutions[activeQ.id] || solutions[activeQ.id]
    : undefined;

  return (
    <div className="stage-enter space-y-5">
      {/* Header & Set Picker */}
      <section className="atlas-surface rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h2 className="font-display font-bold text-lg sm:text-xl flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-500" />
              Rapid 10 Sequence Trainer — {topic.titleEn}
            </h2>
            <p className="text-xs text-[var(--ink-muted)]">
              Fast 10-PYQ mini-decks with automatic cursor saving and instant 4-fact solutions
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={topic.id}
              onChange={(e) => onSelectTopic(e.target.value)}
              aria-label="Select Rapid 10 chapter"
              className="px-3 py-2 rounded-xl atlas-surface-alt border border-[var(--border-strong)] text-xs font-semibold max-w-full sm:max-w-[290px]"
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

            <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl atlas-surface-alt text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={autoAdvance}
                onChange={(e) => setAutoAdvance(e.target.checked)}
                className="accent-[var(--accent-primary)]"
              />
              Auto-Next
            </label>
          </div>
        </div>

        {/* Sequential Set Strip */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {sets.map((s, idx) => {
            const done = completedSets.includes(idx);
            const unlocked = idx <= highestUnlocked || done;
            const active = idx === setIdx;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setSetIdx(idx);
                  setQIdx(0);
                  setShowScorecard(false);
                  setSetAnswers({});
                  setElapsedSec(0);
                  onUpdateCursor(topic.id, idx, 0);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono-num font-bold border whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'accent-btn border-transparent'
                    : done
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
                    : 'atlas-surface-alt border-[var(--border-subtle)]'
                }`}
              >
                {!unlocked && <Lock className="w-3 h-3 opacity-60" />}
                Set {idx + 1} ({s.length} Qs)
                {done && <CheckCircle2 className="w-3.5 h-3.5" />}
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Active Card OR Scorecard */}
      {showScorecard ? (
        <section className="atlas-surface rounded-2xl p-6 sm:p-8 text-center space-y-5 max-w-2xl mx-auto">
          <Trophy className="w-12 h-12 text-amber-500 mx-auto" />
          <div className="space-y-1">
            <h3 className="font-display font-extrabold text-2xl">
              Set {setIdx + 1} Complete
            </h3>
            <p className="font-display text-sm text-[var(--ink-secondary)]">
              {topic.titleEn}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="atlas-surface-alt rounded-xl p-3">
              <div className="text-[11px] text-[var(--ink-muted)]">Correct</div>
              <div className="font-mono-num text-xl font-bold text-emerald-600 dark:text-emerald-400">
                {Object.values(setAnswers).filter((a) => a.correct).length}
              </div>
            </div>
            <div className="atlas-surface-alt rounded-xl p-3">
              <div className="text-[11px] text-[var(--ink-muted)]">Wrong</div>
              <div className="font-mono-num text-xl font-bold text-rose-600 dark:text-rose-400">
                {Object.values(setAnswers).filter((a) => !a.correct).length}
              </div>
            </div>
            <div className="atlas-surface-alt rounded-xl p-3">
              <div className="text-[11px] text-[var(--ink-muted)]">Total</div>
              <div className="font-mono-num text-xl font-bold">{currentSet.length}</div>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setQIdx(0);
                setSetAnswers({});
                setShowScorecard(false);
                setElapsedSec(0);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl atlas-surface-alt text-xs font-bold cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" /> Restart Set {setIdx + 1}
            </button>

            {setIdx + 1 < sets.length && (
              <button
                type="button"
                onClick={() => {
                  const nextSet = setIdx + 1;
                  setSetIdx(nextSet);
                  setQIdx(0);
                  setSetAnswers({});
                  setShowScorecard(false);
                  setElapsedSec(0);
                  onUpdateCursor(topic.id, nextSet, 0);
                }}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl accent-btn text-xs font-bold cursor-pointer"
              >
                Start Next Set {setIdx + 2} <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </section>
      ) : (
        activeQ && (
          <section className="paper-flashcard rounded-2xl p-5 sm:p-6 space-y-4 max-w-4xl mx-auto">
            {/* Progress Bar & Timer */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-mono-num font-bold text-slate-700">
                <span>
                  Set {setIdx + 1} · Q {qIdx + 1} / {currentSet.length}
                </span>
                <span className="text-slate-400">·</span>
                <span className="text-slate-600 font-sans font-medium">
                  {activeQ.setLabel}
                </span>
              </div>

              <div className="inline-flex items-center gap-1.5 font-mono-num text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-200/80 text-slate-800">
                <Clock className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                {mm}:{ss}
              </div>
            </div>

            <div className="h-1.5 rounded-full bg-slate-300/80 overflow-hidden">
              <div
                className="h-full bg-[var(--accent-primary)] transition-all"
                style={{ width: `${Math.round(((qIdx + 1) / currentSet.length) * 100)}%` }}
              />
            </div>

            <h3 className="font-hindi-scaled font-bold text-slate-950">
              {activeQ.question}
            </h3>

            {activeQ.questionImages && activeQ.questionImages.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {activeQ.questionImages.map((src, i) => (
                  <img
                    key={i}
                    src={src}
                    alt={`Question visual ${i + 1}`}
                    className="max-h-44 rounded-lg border border-slate-300 object-contain bg-slate-100"
                  />
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {activeQ.options.map((opt, idx) => {
                const answered = Boolean(picked);
                const isCorrect = idx === activeQ.answerIndex;
                const isSelected = picked?.selected === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handlePickOption(idx)}
                    className={`w-full text-left px-3.5 py-3 rounded-xl border text-xs sm:text-sm font-hindi flex items-start justify-between gap-2 cursor-pointer transition-colors ${
                      answered
                        ? isCorrect
                          ? 'bg-emerald-100 border-emerald-500 text-emerald-950 font-semibold'
                          : isSelected
                          ? 'bg-rose-100 border-rose-500 text-rose-950 font-semibold'
                          : 'bg-slate-200/40 border-slate-300/60 text-slate-600'
                        : 'bg-slate-200/60 border-slate-300 text-slate-900 hover:bg-rose-100/60'
                    }`}
                  >
                    <div className="space-y-1">
                      <div>
                        <strong className="font-mono-num mr-1.5">
                          {['A', 'B', 'C', 'D'][idx]}.
                        </strong>
                        {opt.text}
                      </div>
                      {opt.images && opt.images.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {opt.images.map((src, imgIdx) => (
                            <img
                              key={imgIdx}
                              src={src}
                              alt={`Option visual ${imgIdx + 1}`}
                              className="max-h-20 rounded border border-slate-300 object-contain"
                            />
                          ))}
                        </div>
                      )}
                    </div>
                    {answered && isCorrect && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                    )}
                    {answered && isSelected && !isCorrect && (
                      <XCircle className="w-4 h-4 text-rose-700 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                disabled={qIdx === 0}
                onClick={() => {
                  const prevQ = Math.max(0, qIdx - 1);
                  setQIdx(prevQ);
                  setElapsedSec(0);
                  onUpdateCursor(topic.id, setIdx, prevQ);
                }}
                className="px-3.5 py-2 rounded-xl bg-slate-200 text-slate-800 text-xs font-bold disabled:opacity-40 cursor-pointer"
              >
                &lt;- Previous
              </button>

              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl accent-btn text-xs font-bold cursor-pointer"
              >
                {qIdx + 1 < currentSet.length ? 'Next Question ->' : 'View Scorecard'}
              </button>
            </div>

            {picked && (
              <SolutionInlinePanel
                question={activeQ}
                solution={activeSol}
                topicTitle={topic.titleEn}
                isBookmarked={Boolean(progress.bookmarks[activeQ.id])}
                confidence={progress.confidenceQueue[activeQ.id]}
                hasAttempt={Boolean(progress.attempts[activeQ.id])}
                onToggleBookmark={onToggleBookmark}
                onRateConfidence={onRateConfidence}
                onSaveCustomSolution={onSaveCustomSolution}
                onLogGeminiDoubt={onLogGeminiDoubt}
              />
            )}
          </section>
        )
      )}
    </div>
  );
};
