import React, { useMemo, useState } from 'react';
import {
  CalendarClock,
  Flame,
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
  Clock,
  BarChart2,
} from 'lucide-react';
import type { DailyActivityEvent, TopicMeta, UserProgress } from '../types/gk';
import { DailyGoalCountdown } from '../components/DailyGoalCountdown';

interface Props {
  progress: UserProgress;
  liveTodaySeconds: number;
  topics: TopicMeta[];
}

function formatDateShift(dateStr: string, deltaDays: number): string {
  const dt = new Date(`${dateStr}T00:00:00`);
  dt.setDate(dt.getDate() + deltaDays);
  return dt.toISOString().slice(0, 10);
}

export const DailyActivityView: React.FC<Props> = ({
  progress,
  liveTodaySeconds,
  topics,
}) => {
  const todayStr = new Date().toISOString().slice(0, 10);
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [chartMetric, setChartMetric] = useState<'time' | 'questions'>('time');
  const [eventFilter, setEventFilter] = useState<'all' | DailyActivityEvent['mode']>('all');
  const [copied, setCopied] = useState(false);

  const topicMap = useMemo(() => new Map(topics.map((t) => [t.id, t])), [topics]);

  // 14-day series ending today
  const last14Days = useMemo(() => {
    const arr: {
      date: string;
      shortLabel: string;
      minutes: number;
      questions: number;
    }[] = [];
    for (let offset = -13; offset <= 0; offset++) {
      const d = formatDateShift(todayStr, offset);
      const rec = progress.dailyActivity[d];
      const sec = d === todayStr ? Math.max(rec?.activeSeconds || 0, liveTodaySeconds) : rec?.activeSeconds || 0;
      arr.push({
        date: d,
        shortLabel: d.slice(5),
        minutes: Math.round(sec / 60),
        questions: rec?.questionsSolved || 0,
      });
    }
    return arr;
  }, [progress.dailyActivity, todayStr, liveTodaySeconds]);

  // Study streak calculation
  const streakDays = useMemo(() => {
    let streak = 0;
    for (let i = 0; i < 60; i++) {
      const d = formatDateShift(todayStr, -i);
      const rec = progress.dailyActivity[d];
      const active =
        d === todayStr
          ? Math.max(rec?.activeSeconds || 0, liveTodaySeconds) > 30 || (rec?.questionsSolved || 0) > 0
          : (rec?.activeSeconds || 0) > 30 || (rec?.questionsSolved || 0) > 0;
      if (active) streak++;
      else if (i > 0) break;
    }
    return streak;
  }, [progress.dailyActivity, todayStr, liveTodaySeconds]);

  const activeRecord = progress.dailyActivity[selectedDate];
  const displaySeconds =
    selectedDate === todayStr
      ? Math.max(activeRecord?.activeSeconds || 0, liveTodaySeconds)
      : activeRecord?.activeSeconds || 0;

  const hh = Math.floor(displaySeconds / 3600);
  const mm = Math.floor((displaySeconds % 3600) / 60);
  const ss = displaySeconds % 60;

  const maxChartVal = Math.max(
    1,
    ...last14Days.map((d) => (chartMetric === 'time' ? d.minutes : d.questions))
  );

  const events = useMemo(() => {
    const list = activeRecord?.events || [];
    if (eventFilter === 'all') return list;
    return list.filter((e) => e.mode === eventFilter);
  }, [activeRecord, eventFilter]);

  const modeCounts = useMemo(() => {
    const counts = {
      practice: 0,
      rapid: 0,
      mock: 0,
      visual: 0,
      revision: 0,
      gemini: 0,
    };
    for (const ev of activeRecord?.events || []) {
      counts[ev.mode] = (counts[ev.mode] || 0) + 1;
    }
    return counts;
  }, [activeRecord]);

  const handleCopySummary = async () => {
    const lines = [
      `RRB NTPC UG 2026 — Daily Study Report (${selectedDate})`,
      `Active Study Time: ${hh > 0 ? `${hh}h ` : ''}${mm}m ${ss}s`,
      `Questions Solved: ${activeRecord?.questionsSolved || 0} (Correct: ${activeRecord?.correctCount || 0}, Wrong: ${activeRecord?.wrongCount || 0})`,
      `Rapid Sets: ${activeRecord?.rapidSetsDone || 0} | Mocks: ${activeRecord?.mocksDone || 0} | Visual Slides: ${activeRecord?.visualSlidesViewed || 0}`,
      `Streak: ${streakDays} days`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard blocked cleanly
    }
  };

  return (
    <div className="stage-enter space-y-5">
      {/* Top KPI + Date Navigator */}
      <section className="atlas-surface rounded-2xl p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h2 className="font-display font-bold text-lg sm:text-xl flex items-center gap-2">
              <CalendarClock className="w-5 h-5 text-[var(--accent-primary)]" />
              Daily Study Activity &amp; Streak Log
            </h2>
            <p className="text-xs text-[var(--ink-muted)]">
              Tracks active browsing time only (90s inactivity auto-pause) with chronological mode events
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1 atlas-surface-alt rounded-xl p-1">
              <button
                type="button"
                onClick={() => setSelectedDate((d) => formatDateShift(d, -1))}
                className="p-1.5 rounded-lg hover:bg-slate-500/15 cursor-pointer"
                aria-label="Previous day"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="font-mono-num text-xs font-bold px-2">{selectedDate}</span>
              <button
                type="button"
                disabled={selectedDate >= todayStr}
                onClick={() => setSelectedDate((d) => formatDateShift(d, 1))}
                className="p-1.5 rounded-lg hover:bg-slate-500/15 disabled:opacity-40 cursor-pointer"
                aria-label="Next day"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {selectedDate !== todayStr && (
              <button
                type="button"
                onClick={() => setSelectedDate(todayStr)}
                className="px-3 py-1.5 rounded-xl atlas-surface-alt text-xs font-bold cursor-pointer"
              >
                Today
              </button>
            )}

            <button
              type="button"
              onClick={handleCopySummary}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl accent-btn text-xs font-bold cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy Daily Summary'}
            </button>
          </div>
        </div>

        <DailyGoalCountdown todayRecord={activeRecord} />

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="atlas-surface-alt rounded-xl p-3.5">
            <div className="text-[11px] text-[var(--ink-muted)] flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> Active Time ({selectedDate === todayStr ? 'Live' : selectedDate})
            </div>
            <div className="font-mono-num text-2xl font-extrabold mt-1 text-[var(--accent-primary)]">
              {hh > 0 ? `${hh}h ` : ''}
              {mm.toString().padStart(2, '0')}m {ss.toString().padStart(2, '0')}s
            </div>
          </div>

          <div className="atlas-surface-alt rounded-xl p-3.5">
            <div className="text-[11px] text-[var(--ink-muted)]">Questions Solved</div>
            <div className="font-mono-num text-2xl font-extrabold mt-1">
              {activeRecord?.questionsSolved || 0}
            </div>
            <div className="text-[11px] font-mono-num text-[var(--ink-muted)]">
              {activeRecord?.correctCount || 0} Correct · {activeRecord?.wrongCount || 0} Wrong
            </div>
          </div>

          <div className="atlas-surface-alt rounded-xl p-3.5">
            <div className="text-[11px] text-[var(--ink-muted)] flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-amber-500" /> Study Streak
            </div>
            <div className="font-mono-num text-2xl font-extrabold mt-1 text-amber-600 dark:text-amber-400">
              {streakDays} days
            </div>
          </div>

          <div className="atlas-surface-alt rounded-xl p-3.5">
            <div className="text-[11px] text-[var(--ink-muted)]">Visual / Rapid / Mock</div>
            <div className="font-mono-num text-sm font-bold mt-2">
              {activeRecord?.visualSlidesViewed || 0} slides · {activeRecord?.rapidSetsDone || 0} sets ·{' '}
              {activeRecord?.mocksDone || 0} mocks
            </div>
          </div>
        </div>
      </section>

      {/* 14-Day Interactive Bar Chart + Mode Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <section className="lg:col-span-8 atlas-surface rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display font-bold text-sm flex items-center gap-2">
              <BarChart2 className="w-4 h-4 text-[var(--accent-primary)]" />
              14-Day Activity Chart
            </h3>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setChartMetric('time')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                  chartMetric === 'time' ? 'accent-btn' : 'atlas-surface-alt'
                }`}
              >
                Time (min)
              </button>
              <button
                type="button"
                onClick={() => setChartMetric('questions')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                  chartMetric === 'questions' ? 'accent-btn' : 'atlas-surface-alt'
                }`}
              >
                Questions
              </button>
            </div>
          </div>

          <div className="grid grid-cols-14 gap-1.5 items-end h-40 pt-4">
            {last14Days.map((day) => {
              const val = chartMetric === 'time' ? day.minutes : day.questions;
              const hPct = val > 0 ? Math.max(8, Math.round((val / maxChartVal) * 100)) : 4;
              const isSelected = day.date === selectedDate;
              return (
                <button
                  key={day.date}
                  type="button"
                  onClick={() => setSelectedDate(day.date)}
                  title={`${day.date}: ${day.minutes}m · ${day.questions} Qs`}
                  className="flex flex-col items-center gap-1 h-full justify-end cursor-pointer group"
                >
                  <span className="font-mono-num text-[10px] text-[var(--ink-muted)] opacity-0 group-hover:opacity-100">
                    {val}
                  </span>
                  <div
                    className={`w-full rounded-t-md transition-all ${
                      isSelected
                        ? 'bg-amber-500'
                        : val > 0
                        ? 'bg-[var(--accent-primary)]/80 group-hover:bg-[var(--accent-primary)]'
                        : 'bg-slate-400/20'
                    }`}
                    style={{ height: `${hPct}%` }}
                  />
                  <span className="font-mono-num text-[9px] text-[var(--ink-muted)]">
                    {day.shortLabel.slice(3)}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-4 atlas-surface rounded-2xl p-5 space-y-3">
          <h3 className="font-display font-bold text-sm">Mode Distribution ({selectedDate})</h3>
          {[
            { id: 'practice', label: 'Chapter Practice', count: modeCounts.practice, color: '#E11D48' },
            { id: 'rapid', label: 'Rapid 10 Sets', count: modeCounts.rapid, color: '#D97706' },
            { id: 'mock', label: 'CBT Mock Tests', count: modeCounts.mock, color: '#059669' },
            { id: 'visual', label: 'Visual Slides', count: modeCounts.visual, color: '#E11D48' },
            { id: 'revision', label: 'Revision Cards', count: modeCounts.revision, color: '#0891B2' },
            { id: 'gemini', label: 'AI Tutor Doubts', count: modeCounts.gemini, color: '#BE185D' },
          ].map((m) => {
            const maxMode = Math.max(1, ...Object.values(modeCounts));
            return (
              <div key={m.id} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-medium">{m.label}</span>
                  <span className="font-mono-num font-bold">{m.count}</span>
                </div>
                <div className="h-2 rounded bg-slate-400/20 overflow-hidden">
                  <div
                    className="h-full rounded"
                    style={{
                      width: `${m.count > 0 ? Math.max(6, Math.round((m.count / maxMode) * 100)) : 0}%`,
                      backgroundColor: m.color,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </section>
      </div>

      {/* Filterable Chronological Event Timeline */}
      <section className="atlas-surface rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display font-bold text-sm">
            Chronological Activity Log ({events.length})
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {(['all', 'practice', 'rapid', 'mock', 'visual', 'revision', 'gemini'] as const).map(
              (f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setEventFilter(f)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold uppercase cursor-pointer ${
                    eventFilter === f ? 'accent-btn' : 'atlas-surface-alt'
                  }`}
                >
                  {f === 'all' ? 'All' : f}
                </button>
              )
            )}
          </div>
        </div>

        {events.length === 0 ? (
          <p className="text-xs text-[var(--ink-muted)] py-4 text-center">
            No study events recorded for this date and filter.
          </p>
        ) : (
          <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
            {events.map((ev) => {
              const tTitle = ev.topicId ? topicMap.get(ev.topicId)?.titleEn : undefined;
              const timeStr = new Date(ev.ts).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              });
              return (
                <div
                  key={ev.id}
                  className="atlas-surface-alt rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono-num text-[11px] text-[var(--ink-muted)] shrink-0">
                      {timeStr}
                    </span>
                    <span className="font-mono-num uppercase text-[10px] font-bold px-1.5 py-0.5 rounded accent-soft-badge shrink-0">
                      {ev.mode}
                    </span>
                    <span className="truncate">
                      {ev.label}
                      {tTitle ? ` · ${tTitle}` : ''}
                    </span>
                  </div>
                  {ev.correct !== undefined && (
                    <span
                      className={`font-mono-num font-bold shrink-0 ${
                        ev.correct
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {ev.correct ? 'Correct' : 'Wrong'}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
