import React, { useEffect, useState } from 'react';
import {
  ArrowUp,
  BookOpenCheck,
  Compass,
  Globe2,
  Layers,
  Zap,
} from 'lucide-react';
import type { WorkspaceTab } from '../types/gk';

interface Props {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  dueRevisionCount: number;
}

export const MobileBottomNav: React.FC<Props> = ({
  activeTab,
  onSelectTab,
  dueRevisionCount,
}) => {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setShowTop(window.scrollY > 380);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isRapidOrMock = activeTab === 'rapid_10' || activeTab === 'cbt_mocks';

  const navItems: {
    id: WorkspaceTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    active: boolean;
    onClick: () => void;
    badge?: number;
  }[] = [
    {
      id: 'learning_path',
      label: 'Roadmap',
      icon: Compass,
      active: activeTab === 'learning_path',
      onClick: () => onSelectTab('learning_path'),
    },
    {
      id: 'visual_gallery',
      label: 'Atlas',
      icon: Globe2,
      active: activeTab === 'visual_gallery' || activeTab === 'visual_vault',
      onClick: () =>
        onSelectTab(activeTab === 'visual_gallery' ? 'visual_vault' : 'visual_gallery'),
    },
    {
      id: 'revision',
      label: 'Revision',
      icon: Layers,
      active: activeTab === 'revision',
      onClick: () => onSelectTab('revision'),
      badge: dueRevisionCount,
    },
    {
      id: 'practice',
      label: 'Practice',
      icon: BookOpenCheck,
      active: activeTab === 'practice',
      onClick: () => onSelectTab('practice'),
    },
    {
      id: 'rapid_10',
      label: activeTab === 'cbt_mocks' ? 'CBT Mocks' : 'Rapid/Mock',
      icon: Zap,
      active: isRapidOrMock,
      onClick: () => onSelectTab(activeTab === 'rapid_10' ? 'cbt_mocks' : 'rapid_10'),
    },
  ];

  return (
    <>
      {/* Floating Scroll-to-Top Button */}
      {showTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Scroll to top"
          title="Back to top"
          className="no-print fixed bottom-18 lg:bottom-6 right-4 z-40 w-10 h-10 rounded-full accent-btn shadow-lg flex items-center justify-center cursor-pointer"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      )}

      {/* Thumb-Friendly Mobile Bottom Navigation Bar (top 5 modes) */}
      <nav
        aria-label="Mobile bottom quick navigation"
        className="no-print lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]"
      >
        <div className="grid grid-cols-5 h-14 max-w-xl mx-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={item.onClick}
                className={`relative flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold cursor-pointer transition-colors ${
                  item.active
                    ? 'text-[var(--accent-primary)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <span
                  className={`p-1 rounded-lg transition-colors ${
                    item.active ? 'bg-[var(--accent-soft)]' : ''
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </span>
                <span className="truncate max-w-[64px]">{item.label}</span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="absolute top-1 right-2.5 min-w-[15px] h-[15px] px-1 rounded-full bg-amber-500 text-slate-950 font-mono-num text-[9px] font-bold flex items-center justify-center">
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
