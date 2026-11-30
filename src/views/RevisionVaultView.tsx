import React, { useMemo, useState } from 'react';
import {
  Layers,
  EyeOff,
  Eye,
  Volume2,
  VolumeX,
  BrainCircuit,
  Presentation,
  BookOpenCheck,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import type {
  GkQuestion,
  GkSolution,
  SubjectMeta,
  TopicMeta,
  UserProgress,
  VisualVaultTopic,
  WorkspaceTab,
} from '../types/gk';
import { RichFactText } from '../components/RichFactText';
import { ShortSolutionBlock, QuestionGeminiChat } from '../components/SolutionInlinePanel';
import { FontScaleControl, SubjectIconCapsule } from '../lib/subjectIcons';
import type { FontScalePreset } from '../lib/studyPreferences';

interface Props {
  subjects: SubjectMeta[];
  topics: TopicMeta[];
  selectedTopicId: string;
  onSelectTopic: (topicId: string) => void;
  visualVault: Record<string, VisualVaultTopic>;
  questions?: GkQuestion[];
  solutions?: Record<string, GkSolution>;
  progress: UserProgress;
  fontScale: FontScalePreset;
  onChangeFontScale: (s: FontScalePreset) => void;
  onAttemptPyq?: (q: GkQuestion, selectedIndex: number) => void;
  onSaveCustomSolution?: (qId: string, sol: GkSolution) => void;
  onRateConfidence: (
    itemId: string,
    topicId: string,
    rating: '1d' | '3d' | '7d',
    kind?: 'microtopic' | 'question'
  ) => void;
  onJumpToTopic: (topicId: string, tab: WorkspaceTab) => void;
}

export const RevisionVaultView: React.FC<Props> = ({
  subjects,
  topics,
  selectedTopicId,
  onSelectTopic,
  visualVault,
  questions = [],
  solutions = {},
  progress,
  fontScale,
  onChangeFontScale,
  onAttemptPyq,
  onSaveCustomSolution,
  onRateConfidence,
  onJumpToTopic,
}) => {
  const [mode, setMode] = useState<'chapter' | 'due_today'>('chapter');
  const [blurAnchors, setBlurAnchors] = useState(false);
  const [unblurredKeys, setUnblurredKeys] = useState<Record<string, boolean>>({});
  const [speakingCardId, setSpeakingCardId] = useState<string | null>(null);
  const [openDrillId, setOpenDrillId] = useState<string | null>(null);
  const [drillPicks, setDrillPicks] = useState<Record<string, number>>({});

  const now = Date.now();

  const qMap = useMemo(() => new Map(questions.map((q) => [q.id, q])), [questions]);

  const dueEntries = useMemo(() => {
    return Object.values(progress.confidenceQueue)
      .filter((c) => c.dueAt <= now + 60 * 60 * 1000)
      .sort((a, b) => a.dueAt - b.dueAt);
  }, [progress.confidenceQueue, now]);

  const topic = useMemo(
    () => topics.find((t) => t.id === selectedTopicId) || topics[0],
    [topics, selectedTopicId]
  );
  const vault = topic ? visualVault[topic.id] : undefined;

  const speakCard = (cardId: string, title: string, bullets: { trigger: string; anchor: string }[]) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speakingCardId === cardId) {
      window.speechSynthesis.cancel();
      setSpeakingCardId(null);
      return;
    }
    const text = [
      title,
      ...bullets.map((b) => `${b.trigger}: ${b.anchor}`),
    ]
      .join('. ')
      .replace(/\*\*/g, '');
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'hi-IN';
    utter.rate = 0.96;
    utter.onend = () => setSpeakingCardId(null);
    utter.onerror = () => setSpeakingCardId(null);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
    setSpeakingCardId(cardId);
  };

  const microCardMap = useMemo(() => {
    const map = new Map<string, { topic: TopicMeta; title: string; bullets: { trigger: string; anchor: string }[] }>();
    for (const t of topics) {
      const v = visualVault[t.id];
      if (!v) continue;
      for (const mt of v.microTopics) {
        map.set(mt.id, { topic: t, title: mt.title, bullets: mt.bullets });
      }
    }
    return map;
  }, [topics, visualVault]);

  return (
    <div className="stage-enter space-y-5">
      {/* Header & Controls */}
      <section className="atlas-surface rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            {topic && (
              <SubjectIconCapsule subjectId={topic.subjectId} topicId={topic.id} size="lg" />
            )}
            <div>
              <h2 className="font-display font-bold text-lg sm:text-xl flex items-center gap-2">
                <Layers className="w-5 h-5 text-[var(--accent-primary)]" />
                Revision Vault — Keyword to Anchor Flashcards
              </h2>
              <p className="text-xs text-[var(--ink-muted)]">
                High-yield exam bullets, Blur Active-Recall, and 1d / 3d / 7d Spaced Repetition queue
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <FontScaleControl scale={fontScale} onChange={onChangeFontScale} />

            <button
              type="button"
              onClick={() => setMode('chapter')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                mode === 'chapter' ? 'accent-btn' : 'atlas-surface-alt'
              }`}
            >
              Chapter Cards
            </button>
            <button
              type="button"
              onClick={() => setMode('due_today')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                mode === 'due_today' ? 'bg-amber-600 text-slate-50' : 'atlas-surface-alt'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              Due Today ({dueEntries.length})
            </button>

            <button
              type="button"
              onClick={() => {
                setBlurAnchors((v) => !v);
                setUnblurredKeys({});
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                blurAnchors
                  ? 'bg-amber-500/20 border-amber-500/50 text-amber-800 dark:text-amber-300'
                  : 'atlas-surface-alt border-[var(--border-subtle)]'
              }`}
            >
              {blurAnchors ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {blurAnchors ? 'Right Side Blurred (Active Recall)' : 'Blur Right Side'}
            </button>
          </div>
        </div>

        {mode === 'chapter' && topic && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <select
              value={topic.id}
              onChange={(e) => onSelectTopic(e.target.value)}
              aria-label="Select revision chapter"
              className="px-3 py-2 rounded-xl atlas-surface-alt border border-[var(--border-strong)] text-xs font-semibold max-w-full sm:max-w-[340px]"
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

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onJumpToTopic(topic.id, 'visual_vault')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg atlas-surface-alt text-xs font-bold cursor-pointer"
              >
                <BrainCircuit className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                Mind-Map
              </button>
              <button
                type="button"
                onClick={() => onJumpToTopic(topic.id, 'visual_vault')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg atlas-surface-alt text-xs font-bold cursor-pointer"
              >
                <Presentation className="w-3.5 h-3.5 text-amber-500" />
                PPT Deck
              </button>
              <button
                type="button"
                onClick={() => onJumpToTopic(topic.id, 'practice')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg accent-btn text-xs font-bold cursor-pointer"
              >
                <BookOpenCheck className="w-3.5 h-3.5" />
                PYQ Practice
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Cards Grid */}
      {mode === 'chapter' && vault && (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {vault.microTopics.map((mt) => {
            const conf = progress.confidenceQueue[mt.id];
            const isSpeaking = speakingCardId === mt.id;
            const linkedQ =
              questions.find(
                (q) => q.topicId === topic.id && q.subBlockOrder === mt.order
              ) || questions.find((q) => q.topicId === topic.id);
            const drillOpen = openDrillId === mt.id;
            const pickedIdx = linkedQ
              ? drillPicks[linkedQ.id] ?? progress.attempts[linkedQ.id]?.selectedIndex
              : undefined;
            const linkedSol = linkedQ
              ? progress.customAiSolutions[linkedQ.id] || solutions[linkedQ.id]
              : undefined;

            return (
              <article
                key={mt.id}
                className="paper-flashcard rounded-2xl p-4 sm:p-5 space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5">
                      <SubjectIconCapsule subjectId={topic.subjectId} topicId={topic.id} size="sm" />
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono-num text-[11px] font-bold text-rose-700">
                            MICRO-TOPIC #{mt.order}
                          </span>
                          {mt.sourceRef && (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-900 border border-amber-500/30">
                              Source: {mt.sourceRef}
                            </span>
                          )}
                        </div>
                        <h3 className="font-display font-bold text-base text-slate-950">
                          {mt.title}
                        </h3>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakCard(mt.id, mt.title, mt.bullets)}
                      className={`p-2 rounded-lg border cursor-pointer ${
                        isSpeaking
                          ? 'bg-emerald-600 text-slate-50 border-emerald-700'
                          : 'bg-slate-200/70 border-slate-300 text-slate-700'
                      }`}
                      title="Listen (Hindi TTS)"
                    >
                      {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                    </button>
                  </div>

                  <div className="space-y-2">
                    {mt.bullets.map((b, i) => {
                      const bKey = `${mt.id}_${i}`;
                      const blurred = blurAnchors && !unblurredKeys[bKey];
                      return (
                        <div
                          key={bKey}
                          onClick={() =>
                            blurAnchors && setUnblurredKeys((p) => ({ ...p, [bKey]: true }))
                          }
                          className="rounded-xl bg-slate-200/60 border border-slate-300/80 px-3 py-2 font-hindi-scaled-sm flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-2 cursor-pointer"
                        >
                          <span className="font-bold text-rose-900 shrink-0">
                            {b.trigger} →
                          </span>
                          <span
                            className={`text-slate-800 transition-all ${
                              blurred ? 'blur-sm select-none' : ''
                            }`}
                          >
                            <RichFactText text={b.anchor} />
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Linked PYQ Micro-Drill Strip */}
                {linkedQ && (
                  <div className="pt-2 border-t border-slate-300/70 space-y-2">
                    <button
                      type="button"
                      onClick={() => setOpenDrillId(drillOpen ? null : mt.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--accent-primary)] hover:underline cursor-pointer"
                    >
                      <BookOpenCheck className="w-3.5 h-3.5" />
                      {drillOpen
                        ? 'Hide Linked PYQ Drill'
                        : `Linked PYQ Practice & AI Solution (${linkedQ.setLabel})`}
                    </button>

                    {drillOpen && (
                      <div className="rounded-xl bg-slate-100/85 border border-slate-300 p-3 space-y-2.5">
                        <div className="font-hindi font-bold text-xs sm:text-sm text-slate-950">
                          {linkedQ.question}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                          {linkedQ.options.map((opt, idx) => {
                            const answered = pickedIdx !== undefined;
                            const isCorrect = idx === linkedQ.answerIndex;
                            const isPicked = pickedIdx === idx;
                            return (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => {
                                  setDrillPicks((p) => ({ ...p, [linkedQ.id]: idx }));
                                  onAttemptPyq?.(linkedQ, idx);
                                }}
                                className={`text-left px-2.5 py-1.5 rounded-lg border text-xs font-hindi cursor-pointer ${
                                  answered
                                    ? isCorrect
                                      ? 'bg-emerald-100 border-emerald-500 text-emerald-950 font-semibold'
                                      : isPicked
                                      ? 'bg-rose-100 border-rose-500 text-rose-950'
                                      : 'bg-slate-200/40 border-slate-300 text-slate-600'
                                    : 'bg-slate-200/60 border-slate-300 hover:bg-rose-100/60'
                                }`}
                              >
                                <strong className="font-mono-num mr-1">
                                  {['A', 'B', 'C', 'D'][idx]}.
                                </strong>
                                {opt.text}
                              </button>
                            );
                          })}
                        </div>
                        {pickedIdx !== undefined && (
                          <div className="space-y-2 pt-1">
                            <ShortSolutionBlock
                              question={linkedQ}
                              solution={linkedSol}
                              topicTitle={topic.titleEn}
                              onSaveCustomSolution={onSaveCustomSolution}
                              compact
                            />
                            <QuestionGeminiChat
                              question={linkedQ}
                              topicTitle={topic.titleEn}
                              onSaveCustomSolution={onSaveCustomSolution}
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Confidence Rating Footer */}
                <div className="pt-2 border-t border-slate-300/70 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-slate-600">
                    Memory Confidence:
                  </span>
                  <div className="flex items-center gap-1.5">
                    {(['1d', '3d', '7d'] as const).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => onRateConfidence(mt.id, topic.id, r, 'microtopic')}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-bold border cursor-pointer ${
                          conf?.rating === r
                            ? 'accent-btn border-transparent'
                            : 'bg-slate-200/70 border-slate-300 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {r === '1d' ? '1d Hard' : r === '3d' ? '3d Good' : '7d Mastered'}
                      </button>
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Due Today Queue */}
      {mode === 'due_today' && (
        <section className="space-y-3">
          {dueEntries.length === 0 ? (
            <div className="atlas-surface rounded-2xl p-8 text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
              <h3 className="font-display font-bold text-base">
                No revisions due today
              </h3>
              <p className="text-xs text-[var(--ink-secondary)]">
                Rate any PYQ or flashcard as 1d / 3d / 7d during study to schedule timed spaced-repetition reviews here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {dueEntries.map((entry) => {
                const mt = microCardMap.get(entry.itemId);
                const linkedQ =
                  entry.kind === 'question'
                    ? qMap.get(entry.itemId)
                    : questions.find((q) => q.topicId === entry.topicId);
                const linkedSol = linkedQ
                  ? progress.customAiSolutions[linkedQ.id] || solutions[linkedQ.id]
                  : undefined;
                const dueDrillOpen = openDrillId === `due_${entry.itemId}`;
                const pickedIdx = linkedQ
                  ? drillPicks[linkedQ.id] ?? progress.attempts[linkedQ.id]?.selectedIndex
                  : undefined;

                return (
                  <div
                    key={entry.itemId}
                    className="paper-flashcard rounded-2xl p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-amber-800">
                        DUE ({entry.rating}) · {mt?.topic.titleEn || entry.topicId}
                      </span>
                      <button
                        type="button"
                        onClick={() => onJumpToTopic(entry.topicId, 'practice')}
                        className="font-bold text-[var(--accent-primary)] hover:underline cursor-pointer"
                      >
                        Open PYQs →
                      </button>
                    </div>
                    {mt ? (
                      <>
                        <h4 className="font-display font-bold text-sm">{mt.title}</h4>
                        <div className="space-y-1.5">
                          {mt.bullets.slice(0, 3).map((b, i) => (
                            <div key={i} className="text-xs font-hindi text-slate-800">
                              <strong>{b.trigger}:</strong> <RichFactText text={b.anchor} />
                            </div>
                          ))}
                        </div>
                      </>
                    ) : linkedQ ? (
                      <div className="text-xs font-hindi font-semibold text-slate-900">
                        {linkedQ.question}
                      </div>
                    ) : (
                      <div className="text-xs">
                        Question ID: <strong>{entry.itemId}</strong> — Ready for review.
                      </div>
                    )}

                    {linkedQ && (
                      <div className="pt-1 border-t border-slate-300/70 space-y-2">
                        <button
                          type="button"
                          onClick={() =>
                            setOpenDrillId(dueDrillOpen ? null : `due_${entry.itemId}`)
                          }
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--accent-primary)] hover:underline cursor-pointer"
                        >
                          <BookOpenCheck className="w-3.5 h-3.5" />
                          {dueDrillOpen
                            ? 'Hide Linked PYQ'
                            : 'Open Linked PYQ & AI Solution'}
                        </button>

                        {dueDrillOpen && (
                          <div className="rounded-xl bg-slate-100/85 border border-slate-300 p-3 space-y-2">
                            <div className="font-hindi font-bold text-xs text-slate-950">
                              {linkedQ.question}
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                              {linkedQ.options.map((opt, idx) => {
                                const answered = pickedIdx !== undefined;
                                const isCorrect = idx === linkedQ.answerIndex;
                                const isPicked = pickedIdx === idx;
                                return (
                                  <button
                                    key={idx}
                                    type="button"
                                    onClick={() => {
                                      setDrillPicks((p) => ({ ...p, [linkedQ.id]: idx }));
                                      onAttemptPyq?.(linkedQ, idx);
                                    }}
                                    className={`text-left px-2.5 py-1.5 rounded-lg border text-xs font-hindi cursor-pointer ${
                                      answered
                                        ? isCorrect
                                          ? 'bg-emerald-100 border-emerald-500 text-emerald-950 font-semibold'
                                          : isPicked
                                          ? 'bg-rose-100 border-rose-500 text-rose-950'
                                          : 'bg-slate-200/40 border-slate-300 text-slate-600'
                                        : 'bg-slate-200/60 border-slate-300 hover:bg-rose-100/60'
                                    }`}
                                  >
                                    <strong className="font-mono-num mr-1">
                                      {['A', 'B', 'C', 'D'][idx]}.
                                    </strong>
                                    {opt.text}
                                  </button>
                                );
                              })}
                            </div>
                            {pickedIdx !== undefined && (
                              <div className="space-y-2 pt-1">
                                <ShortSolutionBlock
                                  question={linkedQ}
                                  solution={linkedSol}
                                  topicTitle={mt?.topic.titleEn || ''}
                                  onSaveCustomSolution={onSaveCustomSolution}
                                  compact
                                />
                                <QuestionGeminiChat
                                  question={linkedQ}
                                  topicTitle={mt?.topic.titleEn || ''}
                                  onSaveCustomSolution={onSaveCustomSolution}
                                />
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    <div className="flex gap-1.5 pt-1">
                      {(['1d', '3d', '7d'] as const).map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() =>
                            onRateConfidence(entry.itemId, entry.topicId, r, entry.kind)
                          }
                          className="px-2.5 py-1 rounded bg-slate-200/80 border border-slate-300 text-[11px] font-bold hover:bg-rose-600 hover:text-slate-50 cursor-pointer"
                        >
                          Reset to {r}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
