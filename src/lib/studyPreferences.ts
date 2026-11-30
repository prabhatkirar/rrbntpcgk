export type AccentPreset = 'rose' | 'gold' | 'emerald' | 'sepia';
export type FontScalePreset = 'sm' | 'md' | 'lg';

export interface AccentPresetOption {
  id: AccentPreset;
  label: string;
  labelHi: string;
  swatch: string;
  secondarySwatch: string;
}

export const ACCENT_PRESETS: AccentPresetOption[] = [
  {
    id: 'rose',
    label: 'Rose-Gold Studio',
    labelHi: 'Rose-Gold Studio',
    swatch: '#EC4899',
    secondarySwatch: '#F59E0B',
  },
  {
    id: 'gold',
    label: 'Champagne Amber',
    labelHi: 'Champagne Amber',
    swatch: '#F59E0B',
    secondarySwatch: '#D97706',
  },
  {
    id: 'emerald',
    label: 'Emerald Slate',
    labelHi: 'Emerald Slate',
    swatch: '#10B981',
    secondarySwatch: '#0EA5E9',
  },
  {
    id: 'sepia',
    label: 'Warm Editorial',
    labelHi: 'Warm Editorial',
    swatch: '#EA580C',
    secondarySwatch: '#B45309',
  },
];

export const FONT_SCALE_VALUES: Record<FontScalePreset, string> = {
  sm: '0.94',
  md: '1',
  lg: '1.14',
};

export interface ExamGoalSettings {
  examDate: string; // YYYY-MM-DD
  dailyPyqTarget: number;
  dailyRapidTarget: number;
  dailyRevisionTarget: number;
}

const DEFAULT_GOALS: ExamGoalSettings = {
  examDate: '2026-06-15',
  dailyPyqTarget: 50,
  dailyRapidTarget: 1,
  dailyRevisionTarget: 15,
};

export function loadAccentPreset(): AccentPreset {
  try {
    const raw = localStorage.getItem('gk_accent_preset_v1') as AccentPreset | null;
    if (raw && ACCENT_PRESETS.some((p) => p.id === raw)) return raw;
  } catch {
    // ignore
  }
  return 'rose';
}

export function applyAccentPreset(preset: AccentPreset): void {
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-accent', preset);
  }
  try {
    localStorage.setItem('gk_accent_preset_v1', preset);
  } catch {
    // ignore
  }
}

export function loadFontScale(): FontScalePreset {
  try {
    const raw = localStorage.getItem('gk_font_scale_v1') as FontScalePreset | null;
    if (raw === 'sm' || raw === 'md' || raw === 'lg') return raw;
  } catch {
    // ignore
  }
  return 'md';
}

export function applyFontScale(scale: FontScalePreset): void {
  if (typeof document !== 'undefined') {
    document.documentElement.style.setProperty('--hindi-font-scale', FONT_SCALE_VALUES[scale]);
  }
  try {
    localStorage.setItem('gk_font_scale_v1', scale);
  } catch {
    // ignore
  }
}

export function loadExamGoals(): ExamGoalSettings {
  try {
    const raw = localStorage.getItem('gk_exam_goals_v1');
    if (!raw) return DEFAULT_GOALS;
    const parsed = JSON.parse(raw) as Partial<ExamGoalSettings>;
    return {
      examDate: parsed.examDate || DEFAULT_GOALS.examDate,
      dailyPyqTarget: Math.max(5, Math.min(300, Number(parsed.dailyPyqTarget) || DEFAULT_GOALS.dailyPyqTarget)),
      dailyRapidTarget: Math.max(1, Math.min(20, Number(parsed.dailyRapidTarget) || DEFAULT_GOALS.dailyRapidTarget)),
      dailyRevisionTarget: Math.max(5, Math.min(100, Number(parsed.dailyRevisionTarget) || DEFAULT_GOALS.dailyRevisionTarget)),
    };
  } catch {
    return DEFAULT_GOALS;
  }
}

export function saveExamGoals(goals: ExamGoalSettings): void {
  try {
    localStorage.setItem('gk_exam_goals_v1', JSON.stringify(goals));
  } catch {
    // ignore
  }
}

export function computeDaysLeft(examDateStr: string): number {
  const target = new Date(`${examDateStr}T00:00:00`).getTime();
  if (Number.isNaN(target)) return 0;
  const now = new Date();
  const todayMid = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  return Math.max(0, Math.round((target - todayMid) / (1000 * 60 * 60 * 24)));
}
