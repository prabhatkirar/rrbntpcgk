import React, { useMemo, useState } from 'react';
import { Library, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import type {
  GkQuestion,
  GkSolution,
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
  questions: GkQuestion[];
  solutions: Record<string, GkSolution>;
  progress: UserProgress;
  fontScale: FontScalePreset;
  onChangeFontScale: (s: FontScalePreset) => void;
  onAttempt: (q: GkQuestion, selectedIndex: number) => void;
  onClearAttempt: (qId: string) => void;
  onToggleBookmark: (qId: string) => void;
  onRateConfidence: (qId: string, topicId: string, rating: '1d' | '3d' | '7d') => void;
  onSaveCustomSolution: (qId: string, sol: GkSolution) => void;
  onLogGeminiDoubt: (topicId: string, label: string) => void;
}

const PAGE_SIZE = 25;

export const SolutionsBankView: React.FC<Props> = ({
  subjects,
  topics,
  questions,
  solutions,
  progress,
  fontScale,
  onChangeFontScale,
  onAttempt,
  onClearAttempt,
  onToggleBookmark,
  onRateConfidence,
  onSaveCustomSolution,
  onLogGeminiDoubt,
}) => {
  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState<'all' | SubjectId>('all');
  const [yearFilter, setYearFilter] = useState<'all' | '2025' | '2024'>('all');
  const [page, setPage] = useState(1);

  const topicMap = useMemo(() => new Map(topics.map((t) => [t.id, t])), [topics]);

  const filtered = useMemo(() => {
    const qLower = search.trim().toLowerCase();
    return questions.filter((q) => {
      if (subjectFilter !== 'all' && q.subjectId !== subjectFilter) return false;
      if (yearFilter !== 'all' && q.examYear !== yearFilter) return false;
      if (qLower) {
        const sol = progress.customAiSolutions[q.id] || solutions[q.id];
        const blob = `${q.question} ${q.options.map((o) => o.text).join(' ')} ${
          sol?.memoryHook || ''
        } ${sol?.connectedRule || ''}`.toLowerCase();
        return blob.includes(qLower);
      }
      return true;
    });
  }, [questions, solutions, progress.customAiSolutions, subjectFilter, yearFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageQs = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div className="stage-enter space-y-5">
      <section className="atlas-surface rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h2 className="font-display font-bold text-lg sm:text-xl flex items-center gap-2">
              <Library className="w-5 h-5 text-[var(--accent-primary)]" />
              Complete 3,560 PYQ &amp; 4-Fact Solutions Bank ({filtered.length.toLocaleString()} results)
            </h2>
            <p className="text-xs text-[var(--ink-muted)]">
              Search across all 89 official shifts, 4 options, and verified memory hooks
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:w-72">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search keywords (e.g., Razia, Chandrayaan, Art 32)..."
                className="w-full pl-9 pr-3 py-2 rounded-xl atlas-surface-alt text-xs focus:outline-none focus:border-[var(--accent-primary)]"
              />
            </div>

            <FontScaleControl scale={fontScale} onChange={onChangeFontScale} />

            {(['all', '2025', '2024'] as const).map((y) => (
              <button
                key={y}
                type="button"
                onClick={() => {
                  setYearFilter(y);
                  setPage(1);
                }}
                className={`px-3 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                  yearFilter === y ? 'accent-btn' : 'atlas-surface-alt'
                }`}
              >
                {y === 'all' ? 'All Years' : y}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => {
              setSubjectFilter('all');
              setPage(1);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
              subjectFilter === 'all' ? 'accent-btn' : 'atlas-surface-alt'
            }`}
          >
            All Subjects
          </button>
          {subjects.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setSubjectFilter(s.id);
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                subjectFilter === s.id ? 'accent-btn' : 'atlas-surface-alt'
              }`}
            >
              {s.nameEn}
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        {pageQs.map((q, idx) => (
          <QuestionCard
            key={q.id}
            question={q}
            displayIndex={(safePage - 1) * PAGE_SIZE + idx + 1}
            topicTitle={topicMap.get(q.topicId)?.titleEn || 'GK/GS'}
            attempt={progress.attempts[q.id]}
            solution={progress.customAiSolutions[q.id] || solutions[q.id]}
            isBookmarked={Boolean(progress.bookmarks[q.id])}
            confidence={progress.confidenceQueue[q.id]}
            showAnswerImmediately
            onAttempt={onAttempt}
            onClearAttempt={onClearAttempt}
            onToggleBookmark={onToggleBookmark}
            onRateConfidence={onRateConfidence}
            onSaveCustomSolution={onSaveCustomSolution}
            onLogGeminiDoubt={onLogGeminiDoubt}
          />
        ))}
      </section>

      {totalPages > 1 && (
        <div className="atlas-surface rounded-xl px-4 py-3 flex items-center justify-between">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => {
              setPage((p) => Math.max(1, p - 1));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg atlas-surface-alt text-xs font-bold disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" /> Previous
          </button>
          <span className="font-mono-num text-xs font-bold">
            Page {safePage} / {totalPages}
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
            Next <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
