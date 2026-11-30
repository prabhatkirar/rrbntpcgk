import React, { useMemo, useRef, useState } from 'react';
import {
  Compass,
  Flame,
  Layers,
  BookOpenCheck,
  Zap,
  MonitorCheck,
  Search,
  LayoutGrid,
  Table2,
  Download,
  Upload,
  Trash2,
  CheckCircle2,
  Play,
  BrainCircuit,
} from 'lucide-react';
import type {
  GkDatasetMeta,
  GkQuestion,
  GkSolution,
  SubjectId,
  SubjectMeta,
  TopicMeta,
  UserProgress,
  WorkspaceTab,
} from '../types/gk';
import { WeightageObservatory } from '../components/WeightageObservatory';
import { DailyGoalCountdown } from '../components/DailyGoalCountdown';
import { SubjectIconCapsule } from '../lib/subjectIcons';

interface Props {
  meta: GkDatasetMeta | null;
  subjects: SubjectMeta[];
  topics: TopicMeta[];
  questions: GkQuestion[];
  solutions: Record<string, GkSolution>;
  progress: UserProgress;
  onToggleHighRoi: () => void;
  onToggleRound1: (topicId: string) => void;
  onToggleRound2: (topicId: string) => void;
  onJumpToTopic: (topicId: string, tab: WorkspaceTab) => void;
  onResumeRapid: () => void;
  onAttemptQuick: (q: GkQuestion, selectedIndex: number) => void;
  onToggleBookmark?: (qId: string) => void;
  onRateConfidence?: (qId: string, topicId: string, rating: '1d' | '3d' | '7d') => void;
  onSaveCustomSolution?: (qId: string, sol: GkSolution) => void;
  onImportProgress: (data: Partial<UserProgress>) => void;
  onResetProgress: () => void;
}

export const IndexTrackerView: React.FC<Props> = ({
  meta,
  subjects,
  topics,
  questions,
  solutions,
  progress,
  onToggleHighRoi,
  onToggleRound1,
  onToggleRound2,
  onJumpToTopic,
  onResumeRapid,
  onAttemptQuick,
  onToggleBookmark,
  onRateConfidence,
  onSaveCustomSolution,
  onImportProgress,
  onResetProgress,
}) => {
  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState<'all' | SubjectId>('all');
  const [viewLayout, setViewLayout] = useState<'cards' | 'table'>('cards');
  const [resetArmed, setResetArmed] = useState(false);
  const [importFeedback, setImportFeedback] = useState('');
  const fileRef = useRef<HTMLInputElement | null>(null);

  const todayKey = new Date().toISOString().slice(0, 10);
  const todayRec = progress.dailyActivity[todayKey];

  const stats = useMemo(() => {
    const attemptList = Object.values(progress.attempts);
    const solved = attemptList.length;
    const correct = attemptList.filter((a) => a.correct).length;
    const accuracy = solved > 0 ? Math.round((correct / solved) * 100) : 0;

    const byTopic = new Map<
      string,
      { total: number; solved: number; correct: number; repeated: number }
    >();
    for (const q of questions) {
      const cur = byTopic.get(q.topicId) || {
        total: 0,
        solved: 0,
        correct: 0,
        repeated: 0,
      };
      cur.total++;
      if (q.repeatCount >= 2) cur.repeated++;
      const att = progress.attempts[q.id];
      if (att) {
        cur.solved++;
        if (att.correct) cur.correct++;
      }
      byTopic.set(q.topicId, cur);
    }

    const r1DoneCount = Object.values(progress.round1Done).filter(Boolean).length;
    const decksDone = Object.values(progress.visualDecksDone).filter(Boolean).length;

    // Priority focus chapter = highest ROI unsolved/weak topic
    const priorityTopic =
      topics.find((t) => !progress.round1Done[t.id]) || topics[0];

    return {
      solved,
      correct,
      accuracy,
      byTopic,
      r1DoneCount,
      decksDone,
      priorityTopic,
    };
  }, [questions, topics, progress]);

  const orderedTopics = useMemo(() => {
    let list = topics.filter((t) => {
      if (subjectFilter !== 'all' && t.subjectId !== subjectFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return (
          t.titleHi.toLowerCase().includes(q) ||
          t.titleEn.toLowerCase().includes(q) ||
          t.storyArc.toLowerCase().includes(q)
        );
      }
      return true;
    });

    if (progress.highRoiOrder) {
      list = [...list].sort((a, b) => {
        if (a.roiPriority !== b.roiPriority) return a.roiPriority - b.roiPriority;
        const sa = subjects.find((s) => s.id === a.subjectId)?.roiRank ?? 9;
        const sb = subjects.find((s) => s.id === b.subjectId)?.roiRank ?? 9;
        if (sa !== sb) return sa - sb;
        return a.order - b.order;
      });
    } else {
      list = [...list].sort((a, b) => {
        const sa = subjects.findIndex((s) => s.id === a.subjectId);
        const sb = subjects.findIndex((s) => s.id === b.subjectId);
        if (sa !== sb) return sa - sb;
        return a.order - b.order;
      });
    }
    return list;
  }, [topics, subjects, subjectFilter, search, progress.highRoiOrder]);

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(progress, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rrb-ntpc-gk-backup-${todayKey}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      const txt = await f.text();
      const parsed = JSON.parse(txt) as Partial<UserProgress>;
      if (!parsed || typeof parsed !== 'object') throw new Error('Invalid JSON');
      onImportProgress(parsed);
      setImportFeedback('Backup restored successfully.');
      setTimeout(() => setImportFeedback(''), 3500);
    } catch {
      setImportFeedback('Invalid backup file. Please select a valid JSON export.');
    } finally {
      e.target.value = '';
    }
  };

  const subjectMap = useMemo(
    () => new Map(subjects.map((s) => [s.id, s])),
    [subjects]
  );

  return (
    <div className="stage-enter space-y-6">
      {/* 1. Split Hero Banner with Custom Astrolabe Overlay */}
      <section className="atlas-surface rounded-2xl overflow-hidden border border-[var(--border-strong)]">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-5 sm:p-7 flex flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-widest text-[var(--accent-primary)]">
                RRB NTPC UG 2026 · ZERO-TO-HERO STUDIO
              </div>
              <h1 className="font-display font-extrabold text-2xl sm:text-3xl leading-tight">
                Zero to Mastery — Mind-Maps, PPT Decks &amp; {questions.length.toLocaleString()} Official PYQs
              </h1>
              <p className="text-sm text-[var(--ink-secondary)] leading-relaxed max-w-2xl">
                Master every chapter visually first with <strong>Mind-Maps + Infographic PPTs</strong>, then lock in recall with sequentially ordered 2024–25 railway PYQs and 4-fact solutions.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onToggleHighRoi}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  progress.highRoiOrder
                    ? 'bg-amber-500/18 border-amber-500/50 text-amber-800 dark:text-amber-300'
                    : 'atlas-surface-alt border-[var(--border-subtle)] text-[var(--ink-secondary)]'
                }`}
              >
                <Flame className="w-4 h-4" />
                {progress.highRoiOrder
                  ? '80/20 High-ROI Order Active'
                  : 'Standard Order (Enable 80/20 ROI)'}
              </button>

              {stats.priorityTopic && (
                <button
                  type="button"
                  onClick={() => onJumpToTopic(stats.priorityTopic.id, 'visual_vault')}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold accent-btn transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <BrainCircuit className="w-4 h-4" />
                  Open Next Visual Chapter
                </button>
              )}

              {progress.rapidResume && (
                <button
                  type="button"
                  onClick={onResumeRapid}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold atlas-surface-alt hover:border-[var(--accent-primary)] cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Play className="w-3.5 h-3.5 text-emerald-500" />
                  Resume Rapid 10
                </button>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[210px] sm:min-h-[240px] bg-slate-950 overflow-hidden">
            <img
              src="/src/assets/images/hero_atlas_studio_1795845247836.jpg"
              alt="Knowledge Astrolabe Visual Atlas"
              className="w-full h-full object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-slate-950/75 via-slate-950/20 to-transparent" />
            {/* Pure CSS Animated Astrolabe Overlay (Zero SVG) */}
            <div
              className="absolute right-5 bottom-4 w-32 h-32 opacity-75 pointer-events-none flex items-center justify-center"
              aria-hidden="true"
            >
              <div className="astrolabe-cw absolute inset-0 rounded-full border border-dashed border-rose-300/80" />
              <div className="astrolabe-cw absolute inset-3 rounded-full border border-dotted border-amber-400/80" />
              <div className="astrolabe-ccw absolute inset-7 rounded-full border border-dashed border-rose-300/75 flex items-center justify-center">
                <span className="w-full h-px bg-rose-300/45 absolute" />
                <span className="h-full w-px bg-rose-300/45 absolute" />
              </div>
            </div>
            <div className="absolute left-4 bottom-3 text-slate-100 text-xs font-mono-num">
              89 Official Shifts · {topics.length} Chapters · 474+ PPT Slides
            </div>
          </div>
        </div>
      </section>

      {/* 1.5 Exam Countdown & Daily Goal Ring */}
      <DailyGoalCountdown todayRecord={todayRec} compact />

      {/* 2. 4-Column Telemetry Bar */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="atlas-surface rounded-xl p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
            Total Solved PYQs
          </div>
          <div className="font-mono-num text-2xl font-extrabold mt-1">
            {stats.solved.toLocaleString()}{' '}
            <span className="text-xs font-medium text-[var(--ink-muted)]">
              / {questions.length.toLocaleString()}
            </span>
          </div>
          <div className="mt-2 h-1.5 rounded bg-slate-400/20 overflow-hidden">
            <div
              className="h-full progress-glint"
              style={{
                width: `${Math.min(100, Math.round((stats.solved / Math.max(1, questions.length)) * 100))}%`,
                backgroundColor: 'var(--accent-primary)',
              }}
            />
          </div>
        </div>

        <div className="atlas-surface rounded-xl p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
            Overall Accuracy
          </div>
          <div className="font-mono-num text-2xl font-extrabold mt-1 text-emerald-600 dark:text-emerald-400">
            {stats.accuracy}%
          </div>
          <div className="text-xs text-[var(--ink-muted)] mt-1 font-mono-num">
            Correct: {stats.correct} · Bookmarks: {Object.keys(progress.bookmarks).length}
          </div>
        </div>

        <div className="atlas-surface rounded-xl p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
            Active Study Today
          </div>
          <div className="font-mono-num text-2xl font-extrabold mt-1 text-[var(--accent-primary)]">
            {Math.floor((todayRec?.activeSeconds || 0) / 60)}m{' '}
            {((todayRec?.activeSeconds || 0) % 60).toString().padStart(2, '0')}s
          </div>
          <div className="text-xs text-[var(--ink-muted)] mt-1 font-mono-num">
            Solved Today: {todayRec?.questionsSolved || 0} Qs
          </div>
        </div>

        <div className="atlas-surface rounded-xl p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
            Chapters &amp; Visual Decks
          </div>
          <div className="font-mono-num text-2xl font-extrabold mt-1">
            {stats.r1DoneCount} / {topics.length}
          </div>
          <div className="text-xs text-[var(--ink-muted)] mt-1 font-mono-num">
            PPT/Visual Done: {stats.decksDone} chapters
          </div>
        </div>
      </section>

      {/* 3. Weightage Observatory */}
      <WeightageObservatory
        subjects={subjects}
        topics={topics}
        questions={questions}
        solutions={solutions}
        progress={progress}
        onAttemptQuick={onAttemptQuick}
        onOpenTopicPractice={(tid) => onJumpToTopic(tid, 'practice')}
        onToggleBookmark={onToggleBookmark}
        onRateConfidence={onRateConfidence}
        onSaveCustomSolution={onSaveCustomSolution}
      />

      {/* 4. Zero-to-Hero Curriculum Directory */}
      <section className="atlas-surface rounded-2xl p-4 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h2 className="font-display font-bold text-lg sm:text-xl flex items-center gap-2">
              <Compass className="w-5 h-5 text-[var(--accent-primary)]" />
              Complete Zero-to-Hero Chapter Roadmap ({orderedTopics.length} Chapters)
            </h2>
            <p className="text-xs text-[var(--ink-muted)]">
              Recommended workflow: review the chapter <strong>Visual PPT / Mind-Map</strong> first, then drill <strong>PYQ Practice</strong> and <strong>Rapid 10</strong>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:w-56">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search chapters (e.g., Polity, Rivers)..."
                className="w-full pl-9 pr-3 py-1.5 rounded-lg atlas-surface-alt text-xs focus:outline-none focus:border-[var(--accent-primary)]"
              />
            </div>

            <div className="inline-flex rounded-lg atlas-surface-alt p-0.5">
              <button
                type="button"
                onClick={() => setViewLayout('cards')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold flex items-center gap-1 cursor-pointer ${
                  viewLayout === 'cards' ? 'accent-btn' : 'text-[var(--ink-secondary)]'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" /> Cards
              </button>
              <button
                type="button"
                onClick={() => setViewLayout('table')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold flex items-center gap-1 cursor-pointer ${
                  viewLayout === 'table' ? 'accent-btn' : 'text-[var(--ink-secondary)]'
                }`}
              >
                <Table2 className="w-3.5 h-3.5" /> Table
              </button>
            </div>
          </div>
        </div>

        {/* Subject Filter Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => setSubjectFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer border ${
              subjectFilter === 'all'
                ? 'accent-btn border-transparent'
                : 'atlas-surface-alt text-[var(--ink-secondary)] border-[var(--border-subtle)]'
            }`}
          >
            All Subjects ({questions.length})
          </button>
          {subjects.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSubjectFilter(s.id)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer border ${
                subjectFilter === s.id
                  ? 'accent-btn border-transparent'
                  : 'atlas-surface-alt text-[var(--ink-secondary)] border-[var(--border-subtle)]'
              }`}
            >
              <SubjectIconCapsule subjectId={s.id} size="sm" />
              <span>{s.nameEn}</span>
            </button>
          ))}
        </div>

        {viewLayout === 'cards' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
            {orderedTopics.map((topic, idx) => {
              const subj = subjectMap.get(topic.subjectId);
              const tStat = stats.byTopic.get(topic.id) || {
                total: 0,
                solved: 0,
                correct: 0,
                repeated: 0,
              };
              const pct = tStat.total > 0 ? Math.round((tStat.solved / tStat.total) * 100) : 0;
              const r1 = Boolean(progress.round1Done[topic.id]);
              const r2 = Boolean(progress.round2Done[topic.id]);

              return (
                <article
                  key={topic.id}
                  className="atlas-surface-alt card-kinetic rounded-xl p-4 flex flex-col justify-between gap-3 border border-[var(--border-subtle)]"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <div className="flex items-center gap-2 min-w-0">
                        <SubjectIconCapsule subjectId={topic.subjectId} topicId={topic.id} size="sm" />
                        <span
                          className="font-bold uppercase tracking-wider truncate"
                          style={{ color: subj?.accentLight }}
                        >
                          #{idx + 1} · {subj?.nameEn}
                        </span>
                      </div>
                      <span className="font-mono-num text-[var(--ink-muted)] shrink-0">
                        ROI #{topic.roiPriority} · {tStat.total} PYQs
                      </span>
                    </div>

                    <h3 className="font-display font-bold text-sm sm:text-[15px] leading-snug">
                      {topic.titleEn}
                    </h3>
                    <p className="font-hindi text-xs text-[var(--ink-secondary)] line-clamp-2">
                      {topic.storyArc}
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-mono-num text-[var(--ink-muted)]">
                        <span>Progress: {tStat.solved}/{tStat.total}</span>
                        <span>{pct}%</span>
                      </div>
                      <div className="h-1.5 rounded bg-slate-400/20 overflow-hidden">
                        <div
                          className="h-full rounded transition-all"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: subj?.accentLight || '#E11D48',
                          }}
                        />
                      </div>
                    </div>

                    {/* Round 1 & 2 Checkboxes */}
                    <div className="flex items-center justify-between text-xs pt-0.5">
                      <div className="flex items-center gap-3">
                        <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={r1}
                            onChange={() => onToggleRound1(topic.id)}
                            className="accent-rose-600 rounded"
                          />
                          <span className="text-[11px] font-semibold">Round 1</span>
                        </label>
                        <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={r2}
                            onChange={() => onToggleRound2(topic.id)}
                            className="accent-emerald-600 rounded"
                          />
                          <span className="text-[11px] font-semibold">Round 2</span>
                        </label>
                      </div>
                      {progress.visualDecksDone[topic.id] && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Visual Done
                        </span>
                      )}
                    </div>

                    {/* Direct Studio Launch Buttons */}
                    <div className="grid grid-cols-4 gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => onJumpToTopic(topic.id, 'visual_vault')}
                        className="px-2 py-1.5 rounded-lg accent-soft-badge text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                        title="Mind-Map & PPT"
                      >
                        <Layers className="w-3 h-3" /> PPT
                      </button>
                      <button
                        type="button"
                        onClick={() => onJumpToTopic(topic.id, 'practice')}
                        className="px-2 py-1.5 rounded-lg atlas-surface hover:border-[var(--accent-primary)] text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <BookOpenCheck className="w-3 h-3" /> PYQ
                      </button>
                      <button
                        type="button"
                        onClick={() => onJumpToTopic(topic.id, 'rapid_10')}
                        className="px-2 py-1.5 rounded-lg atlas-surface hover:border-[var(--accent-primary)] text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Zap className="w-3 h-3" /> 10
                      </button>
                      <button
                        type="button"
                        onClick={() => onJumpToTopic(topic.id, 'cbt_mocks')}
                        className="px-2 py-1.5 rounded-lg atlas-surface hover:border-[var(--accent-primary)] text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <MonitorCheck className="w-3 h-3" /> Mock
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[var(--ink-muted)]">
                  <th className="py-2 px-2">#</th>
                  <th className="py-2 px-2">Chapter</th>
                  <th className="py-2 px-2">Subject</th>
                  <th className="py-2 px-2">PYQs</th>
                  <th className="py-2 px-2">Solved / Accuracy</th>
                  <th className="py-2 px-2">R1 / R2</th>
                  <th className="py-2 px-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {orderedTopics.map((t, idx) => {
                  const subj = subjectMap.get(t.subjectId);
                  const st = stats.byTopic.get(t.id) || { total: 0, solved: 0, correct: 0 };
                  return (
                    <tr
                      key={t.id}
                      className="border-b border-[var(--border-subtle)]/60 hover:bg-slate-500/5"
                    >
                      <td className="py-2.5 px-2 font-mono-num font-bold">{idx + 1}</td>
                      <td className="py-2.5 px-2 font-semibold">{t.titleEn}</td>
                      <td className="py-2.5 px-2" style={{ color: subj?.accentLight }}>
                        {subj?.nameEn}
                      </td>
                      <td className="py-2.5 px-2 font-mono-num">{st.total}</td>
                      <td className="py-2.5 px-2 font-mono-num">
                        {st.solved} ({st.solved ? Math.round((st.correct / st.solved) * 100) : 0}%)
                      </td>
                      <td className="py-2.5 px-2 space-x-2">
                        <input
                          type="checkbox"
                          checked={Boolean(progress.round1Done[t.id])}
                          onChange={() => onToggleRound1(t.id)}
                          aria-label={`Round 1 ${t.titleEn}`}
                        />
                        <input
                          type="checkbox"
                          checked={Boolean(progress.round2Done[t.id])}
                          onChange={() => onToggleRound2(t.id)}
                          aria-label={`Round 2 ${t.titleEn}`}
                        />
                      </td>
                      <td className="py-2.5 px-2 text-right space-x-1.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onJumpToTopic(t.id, 'visual_vault')}
                          className="px-2 py-1 rounded accent-soft-badge font-semibold cursor-pointer"
                        >
                          PPT
                        </button>
                        <button
                          type="button"
                          onClick={() => onJumpToTopic(t.id, 'practice')}
                          className="px-2 py-1 rounded atlas-surface-alt font-semibold cursor-pointer"
                        >
                          Practice
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* 5. Local Backup Export / Import & Two-Step Reset */}
      <section className="atlas-surface rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="text-xs font-bold">Progress Backup &amp; Data Safety ({meta?.totalQuestions || 3560} Qs)</div>
          <p className="text-[11px] text-[var(--ink-muted)]">
            Download or restore a local JSON backup, or reset your practice history.
          </p>
          {importFeedback && (
            <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              {importFeedback}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg atlas-surface-alt hover:border-[var(--border-strong)] text-xs font-semibold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Export JSON
          </button>

          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            onChange={handleImportFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg atlas-surface-alt hover:border-[var(--border-strong)] text-xs font-semibold cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" /> Restore JSON
          </button>

          {!resetArmed ? (
            <button
              type="button"
              onClick={() => setResetArmed(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/12 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-semibold cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" /> Reset Progress
            </button>
          ) : (
            <div className="inline-flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setResetArmed(false);
                }}
                className="px-3 py-1.5 rounded-lg bg-rose-600 text-slate-50 text-xs font-bold cursor-pointer"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setResetArmed(false)}
                className="px-2.5 py-1.5 rounded-lg atlas-surface-alt text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
