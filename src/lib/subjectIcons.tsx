import React from 'react';
import {
  Atom,
  BookOpen,
  Cpu,
  Crown,
  Dna,
  FlaskConical,
  Globe2,
  HeartPulse,
  Landmark,
  Mountain,
  Music,
  Rocket,
  Scale,
  ScrollText,
  Trophy,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import type { SubjectId } from '../types/gk';
import type { FontScalePreset } from './studyPreferences';

export interface SubjectIconDNA {
  icon: LucideIcon;
  color: string;
  glow: string;
  bgTint: string;
  border: string;
}

const SUBJECT_ICON_MAP: Record<SubjectId, SubjectIconDNA> = {
  history: {
    icon: Crown,
    color: '#F43F5E',
    glow: 'rgba(244, 63, 94, 0.34)',
    bgTint: 'rgba(244, 63, 94, 0.14)',
    border: 'rgba(244, 63, 94, 0.35)',
  },
  polity: {
    icon: Landmark,
    color: '#60A5FA',
    glow: 'rgba(96, 165, 250, 0.34)',
    bgTint: 'rgba(59, 130, 246, 0.14)',
    border: 'rgba(96, 165, 250, 0.35)',
  },
  geography: {
    icon: Globe2,
    color: '#34D399',
    glow: 'rgba(52, 211, 153, 0.34)',
    bgTint: 'rgba(16, 185, 129, 0.14)',
    border: 'rgba(52, 211, 153, 0.35)',
  },
  biology: {
    icon: Dna,
    color: '#4ADE80',
    glow: 'rgba(74, 222, 128, 0.34)',
    bgTint: 'rgba(34, 197, 94, 0.14)',
    border: 'rgba(74, 222, 128, 0.35)',
  },
  physics_chem: {
    icon: Atom,
    color: '#A78BFA',
    glow: 'rgba(167, 139, 250, 0.34)',
    bgTint: 'rgba(139, 92, 246, 0.14)',
    border: 'rgba(167, 139, 250, 0.35)',
  },
  economy_comp: {
    icon: Cpu,
    color: '#22D3EE',
    glow: 'rgba(34, 211, 238, 0.34)',
    bgTint: 'rgba(6, 182, 212, 0.14)',
    border: 'rgba(34, 211, 238, 0.35)',
  },
  static_gk: {
    icon: Trophy,
    color: '#FBBF24',
    glow: 'rgba(251, 191, 36, 0.34)',
    bgTint: 'rgba(245, 158, 11, 0.14)',
    border: 'rgba(251, 191, 36, 0.35)',
  },
  current_affairs: {
    icon: Rocket,
    color: '#F472B6',
    glow: 'rgba(244, 114, 182, 0.34)',
    bgTint: 'rgba(236, 72, 153, 0.14)',
    border: 'rgba(244, 114, 182, 0.35)',
  },
};

export function getTopicIcon(subjectId: SubjectId, topicId?: string): LucideIcon {
  if (topicId) {
    if (topicId.startsWith('chem_')) return FlaskConical;
    if (topicId === 'phy_electricity_magnetism') return Zap;
    if (topicId === 'bio_circulatory_respiratory') return HeartPulse;
    if (topicId === 'pol_rights_dpsp' || topicId === 'pol_judiciary_bodies') return Scale;
    if (topicId === 'geo_india_physiography') return Mountain;
    if (topicId === 'stat_dance_music_fest') return Music;
    if (topicId === 'hist_indus_vedic' || topicId === 'hist_national_movement') return ScrollText;
    if (topicId.startsWith('eco_')) return BookOpen;
  }
  return SUBJECT_ICON_MAP[subjectId]?.icon || BookOpen;
}

export const SubjectIconCapsule: React.FC<{
  subjectId: SubjectId;
  topicId?: string;
  size?: 'sm' | 'md' | 'lg';
}> = ({ subjectId, topicId, size = 'md' }) => {
  const dna = SUBJECT_ICON_MAP[subjectId] || SUBJECT_ICON_MAP.static_gk;
  const Icon = getTopicIcon(subjectId, topicId);
  const dim =
    size === 'sm' ? 'w-7 h-7' : size === 'lg' ? 'w-10 h-10' : 'w-8 h-8';
  const iconDim =
    size === 'sm' ? 'w-3.5 h-3.5' : size === 'lg' ? 'w-5 h-5' : 'w-4 h-4';

  return (
    <span
      className={`glass-icon-capsule shrink-0 ${dim}`}
      style={{
        backgroundColor: dna.bgTint,
        border: `1px solid ${dna.border}`,
        color: dna.color,
      }}
      aria-hidden="true"
    >
      <Icon className={iconDim} />
    </span>
  );
};

export const FontScaleControl: React.FC<{
  scale: FontScalePreset;
  onChange: (next: FontScalePreset) => void;
}> = ({ scale, onChange }) => {
  const opts: { id: FontScalePreset; label: string }[] = [
    { id: 'sm', label: 'A-' },
    { id: 'md', label: 'A' },
    { id: 'lg', label: 'A+' },
  ];
  return (
    <div
      className="inline-flex items-center rounded-lg atlas-surface-alt border border-[var(--border-subtle)] p-0.5 shrink-0"
      role="group"
      aria-label="Adjust font size"
    >
      {opts.map((opt) => (
        <button
          key={opt.id}
          type="button"
          onClick={() => onChange(opt.id)}
          className={`px-2 py-1 rounded-md text-[11px] font-mono-num font-bold cursor-pointer transition-colors ${
            scale === opt.id
              ? 'accent-btn'
              : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
          }`}
          title={
            opt.id === 'sm'
              ? 'Compact font size'
              : opt.id === 'md'
              ? 'Default font size'
              : 'Large comfortable reading font'
          }
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
};
