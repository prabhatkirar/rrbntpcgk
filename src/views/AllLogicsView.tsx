import React, { useMemo, useState } from 'react';
import { Clock, Search, ArrowRight } from 'lucide-react';
import type {
  SubjectId,
  SubjectMeta,
  TopicMeta,
  VisualVaultTopic,
} from '../types/gk';
import { RichFactText } from '../components/RichFactText';

interface Props {
  subjects: SubjectMeta[];
  topics: TopicMeta[];
  visualVault: Record<string, VisualVaultTopic>;
  onOpenTopicVisuals: (topicId: string) => void;
}

export const AllLogicsView: React.FC<Props> = ({
  subjects,
  topics,
  visualVault,
  onOpenTopicVisuals,
}) => {
  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState<'all' | SubjectId>('all');

  const items = useMemo(() => {
    const out: {
      id: string;
      subjectId: SubjectId;
      topicId: string;
      topicTitle: string;
      marker: string;
      title: string;
      fact: string;
    }[] = [];

    const tMap = new Map(topics.map((t) => [t.id, t]));
    for (const topic of topics) {
      const vault = visualVault[topic.id];
      if (!vault) continue;
      for (const tl of vault.timelineFacts) {
        out.push({
          id: tl.id,
          subjectId: topic.subjectId,
          topicId: topic.id,
          topicTitle: tMap.get(topic.id)?.titleEn || '',
          marker: tl.marker,
          title: tl.title,
          fact: tl.fact,
        });
      }
    }

    return out.filter((item) => {
      if (subjectFilter !== 'all' && item.subjectId !== subjectFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return (
          item.marker.toLowerCase().includes(q) ||
          item.title.toLowerCase().includes(q) ||
          item.fact.toLowerCase().includes(q) ||
          item.topicTitle.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [topics, visualVault, subjectFilter, search]);

  const subjMap = useMemo(() => new Map(subjects.map((s) => [s.id, s])), [subjects]);

  return (
    <div className="stage-enter space-y-5">
      <section className="atlas-surface rounded-2xl p-4 sm:p-5 space-y-4 sticky top-16 z-20">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display font-bold text-lg sm:text-xl flex items-center gap-2">
              <Clock className="w-5 h-5 text-[var(--accent-primary)]" />
              Master Timelines, Articles &amp; Science Rules Vault ({items.length})
            </h2>
            <p className="text-xs text-[var(--ink-muted)]">
              Search key historical years, constitutional articles, scientific laws, and core facts across all 8 subjects
            </p>
          </div>

          <div className="relative sm:w-72">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search (e.g., 1930, Art 32, pH, RBI)..."
              className="w-full pl-9 pr-3 py-2 rounded-xl atlas-surface-alt text-xs focus:outline-none focus:border-[var(--accent-primary)]"
            />
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => setSubjectFilter('all')}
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
              onClick={() => setSubjectFilter(s.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                subjectFilter === s.id ? 'accent-btn' : 'atlas-surface-alt'
              }`}
            >
              {s.nameEn}
            </button>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
        {items.map((item) => {
          const s = subjMap.get(item.subjectId);
          return (
            <article
              key={item.id}
              className="paper-flashcard rounded-xl p-4 flex flex-col justify-between gap-2.5"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-mono-num font-extrabold px-2 py-0.5 rounded bg-slate-800 text-amber-300">
                    {item.marker}
                  </span>
                  <span className="font-bold truncate" style={{ color: s?.accentLight }}>
                    {s?.nameEn}
                  </span>
                </div>
                <h3 className="font-hindi font-bold text-sm text-slate-950">{item.title}</h3>
                <div className="font-hindi-scaled-sm text-slate-800">
                  <RichFactText text={item.fact} />
                </div>
              </div>

              <div className="pt-2 border-t border-slate-300/70 flex items-center justify-between text-[11px]">
                <span className="text-slate-600 font-medium truncate max-w-[190px]">
                  {item.topicTitle}
                </span>
                <button
                  type="button"
                  onClick={() => onOpenTopicVisuals(item.topicId)}
                  className="inline-flex items-center gap-1 font-bold text-[var(--accent-primary)] hover:underline cursor-pointer shrink-0"
                >
                  Open PPT <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
};
