import React, { useMemo, useState } from 'react';
import {
  Activity,
  Sparkles,
  Loader2,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import type {
  AttemptDiagnosticItem,
  GkQuestion,
  GkSolution,
  SubjectMeta,
  TopicMeta,
  UserProgress,
} from '../types/gk';
import { RichFactText } from '../components/RichFactText';
import { SolutionInlinePanel } from '../components/SolutionInlinePanel';

interface Props {
  subjects: SubjectMeta[];
  topics: TopicMeta[];
  questions: GkQuestion[];
  solutions?: Record<string, GkSolution>;
  progress: UserProgress;
  onSaveAiDiagnostic: (
    signature: string,
    confusions: { pair: string; fix: string; topicId?: string }[],
    diagnostics?: AttemptDiagnosticItem[]
  ) => void;
  onDrillTopicWrong: (topicId: string) => void;
  onLogGeminiDoubt: (topicId: string, label: string) => void;
  onToggleBookmark?: (qId: string) => void;
  onRateConfidence?: (qId: string, topicId: string, rating: '1d' | '3d' | '7d') => void;
  onSaveCustomSolution?: (qId: string, sol: GkSolution) => void;
}

export const ConceptDiagnosticsView: React.FC<Props> = ({
  subjects,
  topics,
  questions,
  solutions = {},
  progress,
  onSaveAiDiagnostic,
  onDrillTopicWrong,
  onLogGeminiDoubt,
  onToggleBookmark,
  onRateConfidence,
  onSaveCustomSolution,
}) => {
  const [subTab, setSubTab] = useState<'radar' | 'questions' | 'chapters'>('radar');
  const [sortBy, setSortBy] = useState<'severity' | 'wrong' | 'rate'>('severity');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [expandedWrongIds, setExpandedWrongIds] = useState<Record<string, boolean>>({});

  const qMap = useMemo(() => new Map(questions.map((q) => [q.id, q])), [questions]);
  const topicMap = useMemo(() => new Map(topics.map((t) => [t.id, t])), [topics]);
  const subjMap = useMemo(() => new Map(subjects.map((s) => [s.id, s])), [subjects]);

  const wrongAttempts = useMemo(() => {
    return Object.values(progress.attempts)
      .filter((a) => !a.correct || a.wrongCount > 0)
      .sort((a, b) => (b.wrongCount || 1) - (a.wrongCount || 1));
  }, [progress.attempts]);

  const signature = useMemo(() => {
    return wrongAttempts
      .slice(0, 20)
      .map((a) => `${a.questionId}:${a.wrongCount}`)
      .join('|');
  }, [wrongAttempts]);

  const cachedAi = signature ? progress.customAiDiagnostics[signature] : undefined;

  // Micro-Concept Radar aggregation (by topicId + subBlockOrder)
  const microRadar = useMemo(() => {
    const map = new Map<
      string,
      {
        key: string;
        topicId: string;
        subBlockTitle: string;
        attempts: number;
        wrongHits: number;
      }
    >();
    for (const att of Object.values(progress.attempts)) {
      const q = qMap.get(att.questionId);
      if (!q) continue;
      const key = `${q.topicId}::${q.subBlockOrder}`;
      const row = map.get(key) || {
        key,
        topicId: q.topicId,
        subBlockTitle: q.subBlockTitle,
        attempts: 0,
        wrongHits: 0,
      };
      row.attempts++;
      if (!att.correct) row.wrongHits += Math.max(1, att.wrongCount || 1);
      map.set(key, row);
    }

    return Array.from(map.values())
      .filter((r) => r.wrongHits > 0)
      .map((r) => {
        const errorRate = Math.round((r.wrongHits / Math.max(1, r.attempts)) * 100);
        const severity = r.wrongHits * 10 + errorRate;
        return { ...r, errorRate, severity };
      })
      .sort((a, b) => {
        if (sortBy === 'wrong') return b.wrongHits - a.wrongHits;
        if (sortBy === 'rate') return b.errorRate - a.errorRate;
        return b.severity - a.severity;
      });
  }, [progress.attempts, qMap, sortBy]);

  // Chapter Health aggregation
  const chapterHealth = useMemo(() => {
    return topics
      .map((t) => {
        const qs = questions.filter((q) => q.topicId === t.id);
        let solved = 0;
        let correct = 0;
        for (const q of qs) {
          const att = progress.attempts[q.id];
          if (att) {
            solved++;
            if (att.correct) correct++;
          }
        }
        const acc = solved > 0 ? Math.round((correct / solved) * 100) : 0;
        return { topic: t, total: qs.length, solved, correct, acc };
      })
      .filter((r) => r.solved > 0)
      .sort((a, b) => a.acc - b.acc);
  }, [topics, questions, progress.attempts]);

  const handleAnalyzeWrongWithAi = async () => {
    if (wrongAttempts.length === 0) return;
    setAiLoading(true);
    setAiError('');
    try {
      const payload = wrongAttempts.slice(0, 12).map((att) => {
        const q = qMap.get(att.questionId);
        return {
          questionId: att.questionId,
          topicId: att.topicId,
          question: q?.question || '',
          pickedOption: q?.options[att.selectedIndex]?.text || '',
          correctOption: q ? q.options[q.answerIndex]?.text : '',
          wrongCount: att.wrongCount,
        };
      });
      const res = await fetch('/api/gemini/analyze-attempts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ attempts: payload, wrongItems: payload }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'AI diagnosis failed');
      onSaveAiDiagnostic(signature, data.confusions || [], data.diagnostics || []);
      onLogGeminiDoubt('diagnostics', 'AI Batch Confusion & Micro-Concept Radar');
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'AI analysis error');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="stage-enter space-y-5">
      {/* Header + AI Diagnostics Trigger */}
      <section className="atlas-surface rounded-2xl p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h2 className="font-display font-bold text-lg sm:text-xl flex items-center gap-2">
              <Activity className="w-5 h-5 text-rose-500" />
              Weakness &amp; Confusion Radar (Concept Diagnostics)
            </h2>
            <p className="text-xs text-[var(--ink-muted)]">
              Pinpoint recurring errors, micro-concept gaps, and chapter-level accuracy
            </p>
          </div>

          <button
            type="button"
            disabled={aiLoading || wrongAttempts.length === 0}
            onClick={handleAnalyzeWrongWithAi}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl accent-btn text-xs font-bold disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
          >
            {aiLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            Detect Confused Pairs with Gemini AI
          </button>
        </div>

        {aiError && (
          <div className="text-xs text-rose-600 dark:text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg px-3 py-2">
            {aiError}
          </div>
        )}

        {cachedAi && (cachedAi.confusions.length > 0 || (cachedAi.diagnostics?.length || 0) > 0) && (
          <div className="space-y-3 pt-1">
            {cachedAi.confusions.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {cachedAi.confusions.map((c, idx) => (
                  <div
                    key={idx}
                    className="paper-flashcard rounded-xl p-3.5 space-y-1.5 border border-[var(--border-strong)]"
                  >
                    <div className="text-xs font-bold text-[var(--accent-primary)] flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      {c.pair}
                    </div>
                    <div className="font-hindi text-xs text-slate-800">
                      <RichFactText text={c.fix} />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {cachedAi.diagnostics && cachedAi.diagnostics.length > 0 && (
              <div className="space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                  Micro-Concept Diagnostics Cards ({cachedAi.diagnostics.length})
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {cachedAi.diagnostics.map((d, idx) => (
                    <div
                      key={`${d.questionId}_${idx}`}
                      className="paper-flashcard rounded-xl p-3.5 space-y-1.5 border border-slate-300"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-hindi font-bold text-slate-950">
                          {d.microConcept}
                        </span>
                        <span
                          className={`font-mono-num text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${
                            d.status === 'strong'
                              ? 'bg-emerald-100 text-emerald-800'
                              : d.status === 'needs_review'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {d.testedSkill} · {d.status}
                        </span>
                      </div>
                      <p className="font-hindi text-xs text-slate-800">
                        <RichFactText text={d.diagnosis} />
                      </p>
                      <div className="font-hindi text-[11px] text-slate-600">
                        <strong>Root Cause:</strong> <RichFactText text={d.rootCause} />
                      </div>
                      <div className="rounded-lg bg-emerald-100/75 border border-emerald-300 px-2.5 py-1.5 font-hindi text-xs text-emerald-950">
                        <strong>Fix:</strong> <RichFactText text={d.actionableFix} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Sub-Tab Selector */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border-subtle)]">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'radar', label: `Micro-Concept Radar (${microRadar.length})` },
              { id: 'questions', label: `Wrong Questions Audit (${wrongAttempts.length})` },
              { id: 'chapters', label: `Chapter Health (${chapterHealth.length})` },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id as 'radar' | 'questions' | 'chapters')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  subTab === t.id ? 'accent-btn' : 'atlas-surface-alt'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {subTab === 'radar' && (
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-[var(--ink-muted)]">Sort:</span>
              {(['severity', 'wrong', 'rate'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSortBy(s)}
                  className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                    sortBy === s ? 'accent-soft-badge' : 'atlas-surface-alt'
                  }`}
                >
                  {s === 'severity' ? 'Severity' : s === 'wrong' ? 'Wrong Count' : 'Error %'}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {wrongAttempts.length === 0 ? (
        <section className="atlas-surface rounded-2xl p-8 text-center space-y-2">
          <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
          <h3 className="font-display font-bold text-base">
            No wrong attempts recorded yet!
          </h3>
          <p className="text-xs text-[var(--ink-secondary)]">
            As you solve questions in Practice, Rapid 10, or CBT Mocks, weak micro-concepts will automatically appear here.
          </p>
        </section>
      ) : (
        <>
          {subTab === 'radar' && (
            <section className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {microRadar.map((row) => {
                const t = topicMap.get(row.topicId);
                return (
                  <article
                    key={row.key}
                    className="atlas-surface rounded-xl p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="text-[11px] font-bold text-[var(--accent-primary)]">
                        {t?.titleEn}
                      </div>
                      <h4 className="font-display font-bold text-sm">{row.subBlockTitle}</h4>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)] text-xs font-mono-num">
                      <span>
                        Wrong: <strong className="text-rose-500">{row.wrongHits}</strong> / {row.attempts} ({row.errorRate}%)
                      </span>
                      <button
                        type="button"
                        onClick={() => onDrillTopicWrong(row.topicId)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg accent-btn font-sans font-bold cursor-pointer"
                      >
                        Drill <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </section>
          )}

          {subTab === 'questions' && (
            <section className="space-y-3">
              {wrongAttempts.slice(0, 40).map((att) => {
                const q = qMap.get(att.questionId);
                if (!q) return null;
                const t = topicMap.get(q.topicId);
                const isOpen = Boolean(expandedWrongIds[q.id]);
                const qSol = progress.customAiSolutions[q.id] || solutions[q.id];
                return (
                  <div
                    key={q.id}
                    className="paper-flashcard rounded-xl p-4 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-num text-slate-600">
                      <span>{t?.titleEn} · {q.setLabel}</span>
                      <span className="font-bold text-rose-700">
                        Wrong Attempts: {att.wrongCount}x
                      </span>
                    </div>
                    <p className="font-hindi font-bold text-sm text-slate-950">{q.question}</p>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-hindi pt-1">
                      <span className="text-emerald-800 font-bold">
                        Correct Answer ({q.answerLetter}): {q.options[q.answerIndex]?.text}
                      </span>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedWrongIds((p) => ({ ...p, [q.id]: !p[q.id] }))
                          }
                          className="inline-flex items-center gap-1 text-[var(--accent-primary)] font-bold hover:underline cursor-pointer"
                        >
                          {isOpen ? (
                            <>
                              <ChevronUp className="w-3.5 h-3.5" /> Hide Solution
                            </>
                          ) : (
                            <>
                              <ChevronDown className="w-3.5 h-3.5" /> 4-Fact Solution &amp; AI Tutor
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDrillTopicWrong(q.topicId)}
                          className="text-[var(--accent-primary)] font-bold hover:underline cursor-pointer"
                        >
                          Open Chapter -&gt;
                        </button>
                      </div>
                    </div>

                    {isOpen && (
                      <SolutionInlinePanel
                        question={q}
                        solution={qSol}
                        topicTitle={t?.titleEn || ''}
                        isBookmarked={Boolean(progress.bookmarks[q.id])}
                        confidence={progress.confidenceQueue[q.id]}
                        hasAttempt={Boolean(att)}
                        onToggleBookmark={onToggleBookmark}
                        onRateConfidence={onRateConfidence}
                        onSaveCustomSolution={onSaveCustomSolution}
                      />
                    )}
                  </div>
                );
              })}
            </section>
          )}

          {subTab === 'chapters' && (
            <section className="atlas-surface rounded-2xl p-4 overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] text-[var(--ink-muted)]">
                    <th className="py-2 px-2">Chapter</th>
                    <th className="py-2 px-2">Subject</th>
                    <th className="py-2 px-2">Attempts</th>
                    <th className="py-2 px-2">Accuracy</th>
                    <th className="py-2 px-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {chapterHealth.map((row) => (
                    <tr key={row.topic.id} className="border-b border-[var(--border-subtle)]/60">
                      <td className="py-2.5 px-2 font-display font-semibold">{row.topic.titleEn}</td>
                      <td className="py-2.5 px-2">{subjMap.get(row.topic.subjectId)?.nameEn}</td>
                      <td className="py-2.5 px-2 font-mono-num">{row.solved} / {row.total}</td>
                      <td className="py-2.5 px-2 font-mono-num font-bold">{row.acc}%</td>
                      <td className="py-2.5 px-2 text-right">
                        <button
                          type="button"
                          onClick={() => onDrillTopicWrong(row.topic.id)}
                          className="px-2.5 py-1 rounded accent-btn font-semibold cursor-pointer"
                        >
                          Practice
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}
        </>
      )}
    </div>
  );
};
