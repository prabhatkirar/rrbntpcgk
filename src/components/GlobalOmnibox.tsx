import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  X,
  BookOpenCheck,
  Presentation,
  Globe2,
  Layers,
  Compass,
  ArrowRight,
} from 'lucide-react';
import type {
  GkQuestion,
  TopicMeta,
  VisualVaultTopic,
  WorkspaceTab,
} from '../types/gk';
import { fetchVisualCatalogCached, type VisualCatalogRecord } from '../lib/offlineCache';
import { SubjectIconCapsule } from '../lib/subjectIcons';

interface Props {
  open: boolean;
  onClose: () => void;
  topics: TopicMeta[];
  questions: GkQuestion[];
  visualVault: Record<string, VisualVaultTopic>;
  onNavigate: (
    topicId: string,
    tab: WorkspaceTab,
    options?: { questionId?: string; subBlockOrder?: number }
  ) => void;
}

export const GlobalOmnibox: React.FC<Props> = ({
  open,
  onClose,
  topics,
  questions,
  visualVault,
  onNavigate,
}) => {
  const [query, setQuery] = useState('');
  const [catalogList, setCatalogList] = useState<VisualCatalogRecord[]>([]);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    window.setTimeout(() => inputRef.current?.focus(), 40);
    if (catalogList.length === 0) {
      void fetchVisualCatalogCached().then((map) => {
        const seen = new Set<string>();
        const list: VisualCatalogRecord[] = [];
        for (const v of Object.values(map)) {
          if (v?.visualId && !seen.has(v.visualId)) {
            seen.add(v.visualId);
            list.push(v);
          }
        }
        setCatalogList(list);
      });
    }
  }, [open, catalogList.length]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const topicMap = useMemo(() => new Map(topics.map((t) => [t.id, t])), [topics]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return {
        chapters: topics.slice(0, 6),
        slides: [] as { topic: TopicMeta; slideTitle: string; slideBadge?: string }[],
        microTopics: [] as { topic: TopicMeta; title: string; order: number }[],
        visuals: [] as VisualCatalogRecord[],
        pyqs: [] as GkQuestion[],
      };
    }

    const chapters = topics
      .filter(
        (t) =>
          t.titleHi.toLowerCase().includes(q) ||
          t.titleEn.toLowerCase().includes(q) ||
          t.storyArc.toLowerCase().includes(q)
      )
      .slice(0, 6);

    const slides: { topic: TopicMeta; slideTitle: string; slideBadge?: string }[] = [];
    const microTopics: { topic: TopicMeta; title: string; order: number }[] = [];
    for (const t of topics) {
      const vault = visualVault[t.id];
      if (!vault) continue;
      for (const s of vault.pptDeck) {
        if (
          s.title.toLowerCase().includes(q) ||
          (s.subtitle || '').toLowerCase().includes(q) ||
          (s.badge || '').toLowerCase().includes(q)
        ) {
          slides.push({ topic: t, slideTitle: s.title, slideBadge: s.badge });
          if (slides.length >= 6) break;
        }
      }
      for (const mt of vault.microTopics) {
        if (
          mt.title.toLowerCase().includes(q) ||
          mt.bullets.some(
            (b) =>
              b.trigger.toLowerCase().includes(q) ||
              b.anchor.toLowerCase().includes(q)
          )
        ) {
          microTopics.push({ topic: t, title: mt.title, order: mt.order });
          if (microTopics.length >= 6) break;
        }
      }
      if (slides.length >= 6 && microTopics.length >= 6) break;
    }

    const visuals = catalogList
      .filter(
        (v) =>
          v.title.toLowerCase().includes(q) ||
          v.query.toLowerCase().includes(q) ||
          (v.summaryHi || '').toLowerCase().includes(q)
      )
      .slice(0, 6);

    const pyqs: GkQuestion[] = [];
    for (const item of questions) {
      if (
        item.question.toLowerCase().includes(q) ||
        item.options.some((o) => o.text.toLowerCase().includes(q)) ||
        item.setLabel.toLowerCase().includes(q)
      ) {
        pyqs.push(item);
        if (pyqs.length >= 10) break;
      }
    }

    return { chapters, slides, microTopics, visuals, pyqs };
  }, [query, topics, visualVault, catalogList, questions]);

  if (!open) return null;

  const hasQuery = query.trim().length > 0;
  const totalHits =
    results.chapters.length +
    results.slides.length +
    results.microTopics.length +
    results.visuals.length +
    results.pyqs.length;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 flex items-start justify-center p-3 sm:p-6 pt-12 sm:pt-16"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Global Quick Jump Search"
    >
      <div
        className="atlas-surface w-full max-w-2xl rounded-2xl border border-[var(--border-strong)] shadow-2xl overflow-hidden flex flex-col max-h-[82vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-[var(--border-subtle)]">
          <Search className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search chapters, 3,560 PYQs, PPT slides, 3D Atlas, or micro-topics (e.g. Article 32, Maurya, Cell, RBI)..."
            className="flex-1 bg-transparent text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
          />
          <span className="hidden sm:inline font-mono-num text-[10px] px-1.5 py-0.5 rounded atlas-surface-alt text-[var(--ink-muted)]">
            ESC
          </span>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-rose-500/15 text-[var(--ink-muted)] cursor-pointer"
            aria-label="Close Search"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results Feed */}
        <div className="overflow-y-auto p-3 sm:p-4 space-y-4">
          {!hasQuery && (
            <div className="text-[11px] text-[var(--ink-muted)] px-1">
              Quick Jump — pick a chapter below or search in English or Hindi:
            </div>
          )}

          {hasQuery && totalHits === 0 && (
            <div className="py-10 text-center text-xs text-[var(--ink-muted)]">
              No matches found for &ldquo;{query}&rdquo; — try a shorter keyword or topic name.
            </div>
          )}

          {results.chapters.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--accent-primary)] px-1 flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5" />
                Chapters ({results.chapters.length})
              </div>
              {results.chapters.map((t) => (
                <div
                  key={t.id}
                  className="atlas-surface-alt rounded-xl px-3 py-2 flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <SubjectIconCapsule subjectId={t.subjectId} topicId={t.id} size="sm" />
                    <div className="min-w-0">
                      <div className="font-display font-bold text-xs sm:text-sm truncate">
                        {t.titleEn}
                      </div>
                      <div className="text-[10px] text-[var(--ink-muted)] truncate">
                        ROI Priority #{t.roiPriority} · {t.storyArc}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        onNavigate(t.id, 'visual_vault');
                        onClose();
                      }}
                      className="px-2 py-1 rounded-lg accent-soft-badge text-[11px] font-bold cursor-pointer"
                    >
                      PPT
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onNavigate(t.id, 'practice');
                        onClose();
                      }}
                      className="px-2 py-1 rounded-lg accent-btn text-[11px] font-bold cursor-pointer"
                    >
                      PYQ
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {results.microTopics.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--accent-primary)] px-1 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" />
                Micro-Topic Revision ({results.microTopics.length})
              </div>
              {results.microTopics.map((mt, idx) => (
                <button
                  key={`${mt.topic.id}_${mt.order}_${idx}`}
                  type="button"
                  onClick={() => {
                    onNavigate(mt.topic.id, 'revision');
                    onClose();
                  }}
                  className="w-full text-left atlas-surface-alt rounded-xl px-3 py-2 flex items-center justify-between gap-2 hover:border-[var(--accent-primary)] cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-xs truncate">{mt.title}</div>
                    <div className="text-[10px] text-[var(--ink-muted)] truncate">
                      {mt.topic.titleEn} · Micro-Topic #{mt.order}
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" />
                </button>
              ))}
            </div>
          )}

          {results.slides.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--accent-primary)] px-1 flex items-center gap-1.5">
                <Presentation className="w-3.5 h-3.5" />
                Infographic PPT Slides ({results.slides.length})
              </div>
              {results.slides.map((sl, idx) => (
                <button
                  key={`${sl.topic.id}_sl_${idx}`}
                  type="button"
                  onClick={() => {
                    onNavigate(sl.topic.id, 'visual_vault');
                    onClose();
                  }}
                  className="w-full text-left atlas-surface-alt rounded-xl px-3 py-2 flex items-center justify-between gap-2 hover:border-[var(--accent-primary)] cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-xs truncate">
                      {sl.slideTitle}
                    </div>
                    <div className="text-[10px] text-[var(--ink-muted)] truncate">
                      {sl.topic.titleEn} {sl.slideBadge ? `· ${sl.slideBadge}` : ''}
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" />
                </button>
              ))}
            </div>
          )}

          {results.visuals.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--accent-primary)] px-1 flex items-center gap-1.5">
                <Globe2 className="w-3.5 h-3.5" />
                Visual Gallery ({results.visuals.length} Matches)
              </div>
              {results.visuals.map((v) => (
                <button
                  key={v.visualId}
                  type="button"
                  onClick={() => {
                    onNavigate(v.topicId || topics[0]?.id || 'hist_indus_vedic', 'visual_gallery');
                    onClose();
                  }}
                  className="w-full text-left atlas-surface-alt rounded-xl px-3 py-2 flex items-center justify-between gap-2 hover:border-[var(--accent-primary)] cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="font-display font-semibold text-xs truncate">{v.title}</div>
                    <div className="text-[10px] text-[var(--ink-muted)] truncate">
                      {v.summaryEn || v.query}
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" />
                </button>
              ))}
            </div>
          )}

          {results.pyqs.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--accent-primary)] px-1 flex items-center gap-1.5">
                <BookOpenCheck className="w-3.5 h-3.5" />
                PYQ Matches ({results.pyqs.length})
              </div>
              {results.pyqs.map((item) => {
                const t = topicMap.get(item.topicId);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onNavigate(item.topicId, 'practice', {
                        questionId: item.id,
                        subBlockOrder: item.subBlockOrder,
                      });
                      onClose();
                    }}
                    className="w-full text-left atlas-surface-alt rounded-xl px-3 py-2 flex items-center justify-between gap-2 hover:border-[var(--accent-primary)] cursor-pointer"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="font-hindi font-semibold text-xs line-clamp-1">
                        {item.question}
                      </div>
                      <div className="text-[10px] text-[var(--ink-muted)] flex items-center gap-1.5">
                        <span className="font-mono-num font-bold text-[var(--accent-primary)]">
                          {item.setLabel}
                        </span>
                        <span>·</span>
                        <span className="truncate">{t?.titleEn || item.topicId}</span>
                      </div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" />
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
