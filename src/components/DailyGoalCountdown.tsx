import React, { useState } from 'react';
import { Calendar, Settings2, Target, Check } from 'lucide-react';
import type { DailyActivityRecord } from '../types/gk';
import {
  computeDaysLeft,
  loadExamGoals,
  saveExamGoals,
  type ExamGoalSettings,
} from '../lib/studyPreferences';

interface Props {
  todayRecord?: DailyActivityRecord;
  compact?: boolean;
}

export const DailyGoalCountdown: React.FC<Props> = ({ todayRecord, compact = false }) => {
  const [goals, setGoals] = useState<ExamGoalSettings>(() => loadExamGoals());
  const [editing, setEditing] = useState(false);

  const solvedToday = todayRecord?.questionsSolved || 0;
  const rapidToday = todayRecord?.rapidSetsDone || 0;
  const revisionToday = todayRecord?.revisionCardsCleared || 0;

  const pyqRatio = Math.min(1, solvedToday / Math.max(1, goals.dailyPyqTarget));
  const rapidRatio = Math.min(1, rapidToday / Math.max(1, goals.dailyRapidTarget));
  const revRatio = Math.min(1, revisionToday / Math.max(1, goals.dailyRevisionTarget));

  const overallPct = Math.round(((pyqRatio * 0.6 + rapidRatio * 0.2 + revRatio * 0.2) * 100));
  const daysLeft = computeDaysLeft(goals.examDate);

  const updateField = <K extends keyof ExamGoalSettings>(key: K, val: ExamGoalSettings[K]) => {
    const next = { ...goals, [key]: val };
    setGoals(next);
    saveExamGoals(next);
  };

  return (
    <div className="atlas-surface rounded-xl p-3.5 sm:p-4 space-y-3 border border-[var(--border-subtle)]">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          {/* Pure CSS Conic-Gradient Goal Ring (Zero SVG) */}
          <div
            className="w-12 h-12 rounded-full flex items-center justify-center shrink-0"
            style={{
              background: `conic-gradient(var(--accent-primary) ${overallPct * 3.6}deg, var(--bg-surface-alt) 0deg)`,
            }}
            aria-label={`Daily Goal ${overallPct}%`}
          >
            <div className="w-9 h-9 rounded-full bg-[var(--bg-surface)] flex items-center justify-center font-mono-num text-[11px] font-extrabold text-[var(--accent-primary)]">
              {overallPct}%
            </div>
          </div>

          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--ink-muted)] flex items-center gap-1">
              <Target className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
              Daily Goal Ring · NTPC UG 2026
            </div>
            <div className="font-mono-num text-xs sm:text-sm font-bold text-[var(--ink-primary)]">
              {solvedToday}/{goals.dailyPyqTarget} PYQ · {rapidToday}/{goals.dailyRapidTarget} Rapid ·{' '}
              {revisionToday}/{goals.dailyRevisionTarget} Rev
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="text-right">
            <div className="text-[10px] font-semibold text-[var(--ink-muted)] flex items-center justify-end gap-1">
              <Calendar className="w-3 h-3" /> Exam Countdown
            </div>
            <div className="font-mono-num text-sm sm:text-base font-extrabold text-[var(--accent-gold)]">
              {daysLeft} days left
            </div>
          </div>

          <button
            type="button"
            onClick={() => setEditing((v) => !v)}
            className="p-2 rounded-lg atlas-surface-alt hover:border-[var(--accent-primary)] text-[var(--ink-secondary)] cursor-pointer"
            title="Edit daily targets & exam date"
          >
            {editing ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Settings2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {!compact && (
        <div className="grid grid-cols-3 gap-2 text-[11px] font-mono-num">
          <div className="atlas-surface-alt rounded-lg px-2.5 py-1.5">
            <div className="text-[var(--ink-muted)]">PYQs</div>
            <div className="font-bold">
              {solvedToday} / {goals.dailyPyqTarget}
            </div>
          </div>
          <div className="atlas-surface-alt rounded-lg px-2.5 py-1.5">
            <div className="text-[var(--ink-muted)]">Rapid Sets</div>
            <div className="font-bold">
              {rapidToday} / {goals.dailyRapidTarget}
            </div>
          </div>
          <div className="atlas-surface-alt rounded-lg px-2.5 py-1.5">
            <div className="text-[var(--ink-muted)]">Revision</div>
            <div className="font-bold">
              {revisionToday} / {goals.dailyRevisionTarget}
            </div>
          </div>
        </div>
      )}

      {editing && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-[var(--border-subtle)] text-xs">
          <label className="space-y-1">
            <span className="text-[10px] font-semibold text-[var(--ink-muted)]">Target Exam Date</span>
            <input
              type="date"
              value={goals.examDate}
              onChange={(e) => updateField('examDate', e.target.value)}
              className="w-full px-2 py-1 rounded-lg atlas-surface-alt border border-[var(--border-subtle)] font-mono-num text-xs"
            />
          </label>
          <label className="space-y-1">
            <span className="text-[10px] font-semibold text-[var(--ink-muted)]">Daily PYQ Target</span>
            <input
              type="number"
              min={5}
              max={300}
              value={goals.dailyPyqTarget}
              onChange={(e) => updateField('dailyPyqTarget', Math.max(5, Number(e.target.value) || 50))}
              className="w-full px-2 py-1 rounded-lg atlas-surface-alt border border-[var(--border-subtle)] font-mono-num text-xs"
            />
          </label>
          <label className="space-y-1">
            <span className="text-[10px] font-semibold text-[var(--ink-muted)]">Rapid Sets / Day</span>
            <input
              type="number"
              min={1}
              max={20}
              value={goals.dailyRapidTarget}
              onChange={(e) => updateField('dailyRapidTarget', Math.max(1, Number(e.target.value) || 1))}
              className="w-full px-2 py-1 rounded-lg atlas-surface-alt border border-[var(--border-subtle)] font-mono-num text-xs"
            />
          </label>
          <label className="space-y-1">
            <span className="text-[10px] font-semibold text-[var(--ink-muted)]">Revision Cards / Day</span>
            <input
              type="number"
              min={5}
              max={100}
              value={goals.dailyRevisionTarget}
              onChange={(e) => updateField('dailyRevisionTarget', Math.max(5, Number(e.target.value) || 15))}
              className="w-full px-2 py-1 rounded-lg atlas-surface-alt border border-[var(--border-subtle)] font-mono-num text-xs"
            />
          </label>
        </div>
      )}
    </div>
  );
};
