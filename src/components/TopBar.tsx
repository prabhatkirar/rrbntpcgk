import React, { useState, useRef, useEffect } from 'react';
import {
  Compass,
  Globe2,
  BrainCircuit,
  Layers,
  BookOpenCheck,
  Zap,
  MonitorCheck,
  Activity,
  Clock,
  Library,
  CalendarClock,
  Sun,
  Moon,
  Download,
  BookMarked,
  LogIn,
  LogOut,
  RefreshCw,
  CheckCircle2,
  WifiOff,
  ChevronDown,
  Search,
  Palette,
  Check,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type { WorkspaceTab } from '../types/gk';
import { ACCENT_PRESETS, type AccentPreset } from '../lib/studyPreferences';

interface Props {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  accentPreset: AccentPreset;
  onSelectAccentPreset: (preset: AccentPreset) => void;
  onOpenSearch: () => void;
  user: User | null;
  syncState: 'idle' | 'syncing' | 'synced' | 'offline' | 'error';
  onSignIn: (switchAccount?: boolean) => void;
  onSignOut: () => void;
  onOpenSources: () => void;
  canInstallPwa: boolean;
  isInstalledPwa: boolean;
  onInstallPwa: () => void;
  dueRevisionCount: number;
}

export const STUDIO_TABS: {
  id: WorkspaceTab;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'learning_path', label: 'Roadmap', shortLabel: 'Roadmap', icon: Compass },
  { id: 'visual_gallery', label: '3D Atlas', shortLabel: '3D Atlas', icon: Globe2 },
  { id: 'visual_vault', label: 'Visual Vault', shortLabel: 'Vault', icon: BrainCircuit },
  { id: 'revision', label: 'Revision', shortLabel: 'Revision', icon: Layers },
  { id: 'practice', label: 'Practice', shortLabel: 'Practice', icon: BookOpenCheck },
  { id: 'rapid_10', label: 'Rapid 10', shortLabel: 'Rapid 10', icon: Zap },
  { id: 'cbt_mocks', label: 'CBT Mocks', shortLabel: 'Mocks', icon: MonitorCheck },
  { id: 'diagnostics', label: 'Diagnostics', shortLabel: 'Radar', icon: Activity },
  { id: 'timelines', label: 'Timelines', shortLabel: 'Timelines', icon: Clock },
  { id: 'solutions_bank', label: 'Solutions', shortLabel: 'Solutions', icon: Library },
  { id: 'daily_log', label: 'Daily Log', shortLabel: 'Daily Log', icon: CalendarClock },
];

export const TopBar: React.FC<Props> = ({
  activeTab,
  onSelectTab,
  theme,
  onToggleTheme,
  accentPreset,
  onSelectAccentPreset,
  onOpenSearch,
  user,
  syncState,
  onSignIn,
  onSignOut,
  onOpenSources,
  canInstallPwa,
  isInstalledPwa,
  onInstallPwa,
  dueRevisionCount,
}) => {
  const [accountOpen, setAccountOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const paletteRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
      if (paletteRef.current && !paletteRef.current.contains(e.target as Node)) {
        setPaletteOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const currentAccent = ACCENT_PRESETS.find((p) => p.id === accentPreset) || ACCENT_PRESETS[0];

  return (
    <>
      <header className="no-print sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-5">
          <div className="h-12 lg:h-14 flex items-center justify-between gap-2 sm:gap-3">
            {/* Zone 1: Brand Wordmark + Custom Astrolabe Raster Emblem */}
            <button
              type="button"
              onClick={() => onSelectTab('learning_path')}
              className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer group"
            >
              <img
                src="/pwa-192x192.png"
                alt="RRB NTPC GK Studio"
                className="w-8 h-8 rounded-lg object-cover border border-[var(--border-subtle)]"
              />
              <div className="leading-tight">
                <div className="font-display font-bold text-xs sm:text-sm tracking-tight text-[var(--ink-primary)] group-hover:text-[var(--accent-primary)] transition-colors">
                  RRB NTPC UG 2026
                </div>
                <div className="text-[10px] font-medium text-[var(--ink-muted)] hidden xl:block">
                  Visual GK &amp; GS Mastery Studio
                </div>
              </div>
            </button>

            {/* Zone 2: Desktop Single-Line Horizontal Scrollable Tabs */}
            <nav
              aria-label="Primary studio workspaces"
              className="hidden lg:flex items-center gap-1 overflow-x-auto no-scrollbar min-w-0 py-1"
            >
              {STUDIO_TABS.map((t) => {
                const Icon = t.icon;
                const isActive = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onSelectTab(t.id)}
                    className={`relative inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer border ${
                      isActive
                        ? 'accent-soft-badge'
                        : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-surface-alt)] border-transparent'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{t.label}</span>
                    {t.id === 'revision' && dueRevisionCount > 0 && (
                      <span className="font-mono-num text-[10px] px-1 rounded bg-amber-500/20 text-amber-700 dark:text-amber-300">
                        {dueRevisionCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Zone 3: Action Controls (Ctrl+K Search, Install, Sources, Accent Preset, Light/Dark, Google Sync) */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={onOpenSearch}
                className="inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-lg text-xs font-semibold atlas-surface-alt hover:border-[var(--accent-primary)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] whitespace-nowrap shrink-0 cursor-pointer"
                title="Global Search (Ctrl+K)"
                aria-label="Global Search"
              >
                <Search className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                <span className="hidden sm:inline">Search</span>
                <kbd className="hidden xl:inline font-mono-num text-[10px] px-1 py-0.5 rounded bg-[var(--bg-surface)] text-[var(--ink-muted)] border border-[var(--border-subtle)]">
                  Ctrl+K
                </kbd>
              </button>

              {canInstallPwa && !isInstalledPwa && (
                <button
                  type="button"
                  onClick={onInstallPwa}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold accent-btn whitespace-nowrap shrink-0 cursor-pointer"
                  title="Install Offline App"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Install App</span>
                </button>
              )}

              <button
                type="button"
                onClick={onOpenSources}
                className="inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-lg text-xs font-semibold atlas-surface-alt hover:border-[var(--border-strong)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] whitespace-nowrap shrink-0 cursor-pointer"
                title="Source Books & Audit Inventory"
              >
                <BookMarked className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Sources</span>
              </button>

              {/* Accent Theme Switcher */}
              <div className="relative" ref={paletteRef}>
                <button
                  type="button"
                  onClick={() => setPaletteOpen((v) => !v)}
                  aria-label="Accent Theme Preset"
                  className="inline-flex items-center gap-1.5 p-2 sm:px-2.5 sm:py-1.5 rounded-lg atlas-surface-alt hover:border-[var(--border-strong)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] shrink-0 cursor-pointer"
                  title={`Theme Preset: ${currentAccent.label}`}
                >
                  <span
                    className="w-3 h-3 rounded-full border border-white/30 shrink-0"
                    style={{ backgroundColor: currentAccent.swatch }}
                  />
                  <Palette className="w-3.5 h-3.5 hidden sm:block" />
                </button>

                {paletteOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-xl atlas-surface shadow-xl border border-[var(--border-strong)] p-2 space-y-1 z-50">
                    <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                      Accent Theme
                    </div>
                    {ACCENT_PRESETS.map((preset) => {
                      const active = preset.id === accentPreset;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => {
                            onSelectAccentPreset(preset.id);
                            setPaletteOpen(false);
                          }}
                          className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                            active
                              ? 'accent-soft-badge'
                              : 'hover:bg-[var(--bg-surface-alt)] text-[var(--ink-primary)]'
                          }`}
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <span
                              className="w-3.5 h-3.5 rounded-full shrink-0 border border-black/20"
                              style={{
                                background: `linear-gradient(135deg, ${preset.swatch}, ${preset.secondarySwatch})`,
                              }}
                            />
                            <span className="truncate">{preset.label}</span>
                          </span>
                          {active && <Check className="w-3.5 h-3.5 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Light / Dark Toggle */}
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                className="p-2 rounded-lg atlas-surface-alt hover:border-[var(--border-strong)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] shrink-0 cursor-pointer"
                title={theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
              >
                {theme === 'dark' ? (
                  <Sun className="w-4 h-4 text-amber-400" />
                ) : (
                  <Moon className="w-4 h-4 text-[var(--accent-primary)]" />
                )}
              </button>

              {/* Account & Sync Dropdown */}
              <div className="relative" ref={menuRef}>
                {user ? (
                  <button
                    type="button"
                    onClick={() => setAccountOpen((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-lg atlas-surface-alt hover:border-[var(--border-strong)] text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {user.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt={user.displayName || 'User'}
                        className="w-5 h-5 rounded object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <span className="w-5 h-5 rounded accent-btn flex items-center justify-center text-[10px] font-bold">
                        {(user.displayName || user.email || 'U')[0].toUpperCase()}
                      </span>
                    )}
                    <span className="hidden sm:inline max-w-[90px] truncate">
                      {user.displayName?.split(' ')[0] || 'Account'}
                    </span>
                    {syncState === 'syncing' ? (
                      <RefreshCw className="w-3 h-3 animate-spin text-[var(--accent-primary)]" />
                    ) : syncState === 'offline' ? (
                      <WifiOff className="w-3 h-3 text-amber-500" />
                    ) : (
                      <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                    )}
                    <ChevronDown className="w-3 h-3 opacity-60" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onSignIn(false)}
                    className="inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-lg accent-soft-badge text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Google Sync</span>
                  </button>
                )}

                {accountOpen && user && (
                  <div className="absolute right-0 mt-2 w-60 rounded-xl atlas-surface shadow-xl border border-[var(--border-strong)] p-2 space-y-1 z-50">
                    <div className="px-2.5 py-2 border-b border-[var(--border-subtle)]">
                      <div className="text-xs font-bold truncate">
                        {user.displayName || 'Aspirant'}
                      </div>
                      <div className="text-[11px] text-[var(--ink-muted)] truncate">
                        {user.email}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setAccountOpen(false);
                        onSignIn(true);
                      }}
                      className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium hover:bg-[var(--bg-surface-alt)] text-left cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Switch Google Account
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAccountOpen(false);
                        onSignOut();
                      }}
                      className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-500/10 text-left cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Non-sticky Mobile/Tablet Quick Switcher for All 11 Workspaces */}
      <nav
        aria-label="All mobile workspaces"
        className="no-print lg:hidden border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar"
      >
        {STUDIO_TABS.map((t) => {
          const Icon = t.icon;
          const isActive = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onSelectTab(t.id)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer border ${
                isActive
                  ? 'accent-soft-badge'
                  : 'text-[var(--ink-secondary)] atlas-surface-alt'
              }`}
            >
              <Icon className="w-3 h-3 shrink-0" />
              <span>{t.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
