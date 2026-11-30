import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  auth,
  createEmptyProgress,
  loadLocalProgress,
  mergeUserProgress,
  saveLocalProgress,
  saveRemoteProgress,
  signInWithGooglePopup,
  signOutAccount,
  subscribeAuth,
  subscribeRemoteProgress,
  syncPrivateProfile,
} from './lib/firebase';
import { fetchWithCacheJson, prewarmOfflineAssets } from './lib/offlineCache';
import { usePWAInstall, useOnlineStatus } from './hooks/usePWAInstall';
import { getTodayKey, useStudyTimer } from './hooks/useStudyTimer';
import type {
  DailyActivityEvent,
  DailyActivityRecord,
  GkQuestion,
  GkQuestionsPayload,
  GkSolution,
  MockHistoryEntry,
  UserProgress,
  VisualVaultTopic,
  WorkspaceTab,
} from './types/gk';
import { ErrorBoundary } from './components/ErrorBoundary';
import { TopBar } from './components/TopBar';
import { OfflineIndicator } from './components/OfflineIndicator';
import { SourcePdfsModal } from './components/SourcePdfsModal';
import { GlobalOmnibox } from './components/GlobalOmnibox';
import { MobileBottomNav } from './components/MobileBottomNav';
import {
  applyAccentPreset,
  applyFontScale,
  loadAccentPreset,
  loadFontScale,
  type AccentPreset,
  type FontScalePreset,
} from './lib/studyPreferences';
import { IndexTrackerView } from './views/IndexTrackerView';
import { VisualVaultView } from './views/VisualVaultView';
import { RevisionVaultView } from './views/RevisionVaultView';
import { TopicPracticeView } from './views/TopicPracticeView';
import { RapidPracticeView } from './views/RapidPracticeView';
import { TopicMockView } from './views/TopicMockView';
import { ConceptDiagnosticsView } from './views/ConceptDiagnosticsView';
import { AllLogicsView } from './views/AllLogicsView';
import { SolutionsBankView } from './views/SolutionsBankView';
import { DailyActivityView } from './views/DailyActivityView';

const VisualGalleryView = React.lazy(() =>
  import('./views/VisualGalleryView').then((m) => ({ default: m.VisualGalleryView }))
);

function ensureDailyRecord(
  dailyMap: Record<string, DailyActivityRecord>,
  dateKey: string
): DailyActivityRecord {
  return (
    dailyMap[dateKey] || {
      date: dateKey,
      activeSeconds: 0,
      questionsSolved: 0,
      correctCount: 0,
      wrongCount: 0,
      rapidSetsDone: 0,
      mocksDone: 0,
      visualSlidesViewed: 0,
      revisionCardsCleared: 0,
      geminiDoubts: 0,
      topicsTouched: [],
      events: [],
    }
  );
}

function appendDailyEvent(
  prev: UserProgress,
  dateKey: string,
  event: Omit<DailyActivityEvent, 'id' | 'ts'>,
  counters?: Partial<
    Pick<
      DailyActivityRecord,
      | 'questionsSolved'
      | 'correctCount'
      | 'wrongCount'
      | 'rapidSetsDone'
      | 'mocksDone'
      | 'visualSlidesViewed'
      | 'revisionCardsCleared'
      | 'geminiDoubts'
    >
  >
): Record<string, DailyActivityRecord> {
  const cur = ensureDailyRecord(prev.dailyActivity, dateKey);
  const now = Date.now();
  const nextTopics =
    event.topicId && !cur.topicsTouched.includes(event.topicId)
      ? [...cur.topicsTouched, event.topicId]
      : cur.topicsTouched;

  const newEvent: DailyActivityEvent = {
    id: `ev_${now}_${Math.random().toString(36).slice(2, 7)}`,
    ts: now,
    ...event,
  };

  return {
    ...prev.dailyActivity,
    [dateKey]: {
      ...cur,
      questionsSolved: cur.questionsSolved + (counters?.questionsSolved || 0),
      correctCount: cur.correctCount + (counters?.correctCount || 0),
      wrongCount: cur.wrongCount + (counters?.wrongCount || 0),
      rapidSetsDone: cur.rapidSetsDone + (counters?.rapidSetsDone || 0),
      mocksDone: cur.mocksDone + (counters?.mocksDone || 0),
      visualSlidesViewed: cur.visualSlidesViewed + (counters?.visualSlidesViewed || 0),
      revisionCardsCleared: cur.revisionCardsCleared + (counters?.revisionCardsCleared || 0),
      geminiDoubts: cur.geminiDoubts + (counters?.geminiDoubts || 0),
      topicsTouched: nextTopics,
      firstActiveAt: cur.firstActiveAt || now,
      lastActiveAt: now,
      events: [newEvent, ...cur.events].slice(0, 120),
    },
  };
}

function StudioApp() {
  const [dataset, setDataset] = useState<GkQuestionsPayload | null>(null);
  const [mockQuestions, setMockQuestions] = useState<GkQuestion[]>([]);
  const [solutions, setSolutions] = useState<Record<string, GkSolution>>({});
  const [visualVault, setVisualVault] = useState<Record<string, VisualVaultTopic>>({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [prewarmed, setPrewarmed] = useState(false);

  const [activeTab, setActiveTab] = useState<WorkspaceTab>('learning_path');
  const [selectedTopicId, setSelectedTopicId] = useState<string>('hist_indus_vedic');
  const [practiceSubBlock, setPracticeSubBlock] = useState<number | null>(null);
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const [omniboxOpen, setOmniboxOpen] = useState(false);

  // Theme state synced with <html class="dark"> and localStorage('gk_theme_v1')
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof document !== 'undefined') {
      return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
    }
    return 'dark';
  });

  const [accentPreset, setAccentPreset] = useState<AccentPreset>(() => loadAccentPreset());
  const [fontScale, setFontScale] = useState<FontScalePreset>(() => loadFontScale());

  useEffect(() => {
    applyAccentPreset(accentPreset);
  }, [accentPreset]);

  useEffect(() => {
    applyFontScale(fontScale);
  }, [fontScale]);

  // Global Ctrl+K / Cmd+K Quick-Jump Shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOmniboxOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      document.documentElement.classList.toggle('dark', next === 'dark');
      try {
        localStorage.setItem('gk_theme_v1', next);
      } catch {
        // ignore
      }
      return next;
    });
  };

  // Auth & Progress state
  const [user, setUser] = useState<User | null>(null);
  const [progress, setProgress] = useState<UserProgress>(() => loadLocalProgress(null));
  const [syncState, setSyncState] = useState<'idle' | 'syncing' | 'synced' | 'offline' | 'error'>('idle');
  const currentUidRef = useRef<string | null>(null);
  const saveTimerRef = useRef<number | null>(null);

  const isOnline = useOnlineStatus();
  const { isInstallable, isInstalled, install } = usePWAInstall();

  // Load 3 datasets cleanly
  useEffect(() => {
    let active = true;
    Promise.all([
      fetchWithCacheJson<GkQuestionsPayload>('/data/gk_questions.json'),
      fetchWithCacheJson<Record<string, GkSolution>>('/data/gk_solutions.json'),
      fetchWithCacheJson<Record<string, VisualVaultTopic>>('/data/gk_visual_vault.json'),
      fetchWithCacheJson<GkQuestionsPayload>('/data/mock_2026_dataset.json').catch(() => null),
      fetchWithCacheJson<Record<string, GkSolution>>('/data/mock_2026_solutions.json').catch(
        () => ({} as Record<string, GkSolution>)
      ),
    ])
      .then(([qData, sData, vData, mockData, mockSolData]) => {
        if (!active) return;
        setDataset(qData);
        setMockQuestions(mockData?.questions || []);
        setSolutions({ ...sData, ...(mockSolData || {}) });
        setVisualVault(vData);
        if (qData.topics.length > 0) {
          setSelectedTopicId((cur) =>
            qData.topics.some((t) => t.id === cur) ? cur : qData.topics[0].id
          );
        }
        setLoading(false);
        prewarmOfflineAssets([
          '/data/gk_questions.json',
          '/data/gk_solutions.json',
          '/data/gk_visual_vault.json',
          '/data/mock_2026_dataset.json',
          '/data/mock_2026_solutions.json',
          '/data/visual_catalog.json',
          '/atlas/maplibre-gl-worker.js',
        ]);
        setPrewarmed(true);
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(err instanceof Error ? err.message : 'Failed to load GK datasets');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Auth & Firestore subscription with strict per-UID isolation (zero A->B leakage)
  useEffect(() => {
    let unsubRemote: (() => void) | null = null;
    const unsubAuth = subscribeAuth((nextUser) => {
      if (unsubRemote) {
        unsubRemote();
        unsubRemote = null;
      }

      if (!nextUser) {
        currentUidRef.current = null;
        setUser(null);
        setProgress(loadLocalProgress(null));
        setSyncState(isOnline ? 'idle' : 'offline');
        return;
      }

      currentUidRef.current = nextUser.uid;
      setUser(nextUser);

      // Load strictly this UID's local store; only merge guest store if guest has activity & UID store is brand new
      const uidLocal = loadLocalProgress(nextUser.uid);
      const guestLocal = loadLocalProgress(null);
      const hasGuestActivity =
        Object.keys(guestLocal.attempts).length > 0 ||
        Object.keys(guestLocal.dailyActivity).length > 0;
      const hasUidActivity =
        Object.keys(uidLocal.attempts).length > 0 ||
        Object.keys(uidLocal.dailyActivity).length > 0;

      const initialUserProgress =
        !hasUidActivity && hasGuestActivity
          ? mergeUserProgress(uidLocal, guestLocal)
          : uidLocal;

      setProgress(initialUserProgress);
      saveLocalProgress(nextUser.uid, initialUserProgress);

      if (hasGuestActivity && !hasUidActivity) {
        saveLocalProgress(null, createEmptyProgress());
      }

      void syncPrivateProfile(nextUser).catch(() => {});

      setSyncState('syncing');
      unsubRemote = subscribeRemoteProgress(nextUser, (remote, exists) => {
        if (!exists || !remote) {
          void saveRemoteProgress(nextUser, initialUserProgress)
            .then(() => setSyncState('synced'))
            .catch(() => setSyncState('error'));
          return;
        }
        setProgress((prev) => {
          const merged = mergeUserProgress(prev, remote);
          saveLocalProgress(nextUser.uid, merged);
          return merged;
        });
        setSyncState('synced');
      });
    });

    return () => {
      unsubAuth();
      if (unsubRemote) unsubRemote();
    };
  }, []);

  // Persist local + debounced Firestore push
  const mutateProgress = useCallback(
    (updater: (prev: UserProgress) => UserProgress) => {
      setProgress((prev) => {
        const next: UserProgress = {
          ...updater(prev),
          updatedAt: Date.now(),
        };
        const uid = currentUidRef.current;
        saveLocalProgress(uid, next);

        const activeUser = auth.currentUser;
        if (activeUser && uid === activeUser.uid) {
          if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
          saveTimerRef.current = window.setTimeout(() => {
            if (!navigator.onLine) {
              setSyncState('offline');
              return;
            }
            setSyncState('syncing');
            void saveRemoteProgress(activeUser, next)
              .then(() => setSyncState('synced'))
              .catch(() => setSyncState('error'));
          }, 900);
        }
        return next;
      });
    },
    []
  );

  // Automatic 1-second active study timer
  const todayKey = getTodayKey();
  const baseSecondsToday = progress.dailyActivity[todayKey]?.activeSeconds || 0;

  const handleFlushSeconds = useCallback(
    (deltaSeconds: number, dateKey: string) => {
      mutateProgress((prev) => {
        const cur = ensureDailyRecord(prev.dailyActivity, dateKey);
        const now = Date.now();
        return {
          ...prev,
          dailyActivity: {
            ...prev.dailyActivity,
            [dateKey]: {
              ...cur,
              activeSeconds: cur.activeSeconds + deltaSeconds,
              firstActiveAt: cur.firstActiveAt || now,
              lastActiveAt: now,
            },
          },
        };
      });
    },
    [mutateProgress]
  );

  const { liveSecondsToday } = useStudyTimer({
    baseSecondsToday,
    onFlushSeconds: handleFlushSeconds,
  });

  // Shared Question Attempt handler
  const recordAttempt = useCallback(
    (
      q: GkQuestion,
      selectedIndex: number,
      mode: 'practice' | 'rapid' | 'mock' | 'observatory',
      timeSpentSec?: number
    ) => {
      const correct = selectedIndex === q.answerIndex;
      const now = Date.now();
      const dKey = getTodayKey();
      mutateProgress((prev) => {
        const old = prev.attempts[q.id];
        return {
          ...prev,
          attempts: {
            ...prev.attempts,
            [q.id]: {
              questionId: q.id,
              topicId: q.topicId,
              subjectId: q.subjectId,
              selectedIndex,
              correct,
              attemptCount: (old?.attemptCount || 0) + 1,
              wrongCount: (old?.wrongCount || 0) + (correct ? 0 : 1),
              lastMode: mode,
              timeSpentSec: timeSpentSec ?? old?.timeSpentSec,
              updatedAt: now,
              lastWrongAt: correct ? old?.lastWrongAt : now,
            },
          },
          dailyActivity: appendDailyEvent(
            prev,
            dKey,
            {
              mode: mode === 'observatory' ? 'practice' : mode,
              topicId: q.topicId,
              label: `PYQ #${q.qNum} (${q.examYear} Set ${q.setNum})`,
              correct,
            },
            {
              questionsSolved: 1,
              correctCount: correct ? 1 : 0,
              wrongCount: correct ? 0 : 1,
            }
          ),
        };
      });
    },
    [mutateProgress]
  );

  const handleClearAttempt = useCallback(
    (qId: string) => {
      mutateProgress((prev) => {
        const nextAttempts = { ...prev.attempts };
        delete nextAttempts[qId];
        return { ...prev, attempts: nextAttempts };
      });
    },
    [mutateProgress]
  );

  const handleClearTopicAttempts = useCallback(
    (topicId: string) => {
      mutateProgress((prev) => {
        const nextAttempts: typeof prev.attempts = {};
        for (const [qid, att] of Object.entries(prev.attempts)) {
          if (att.topicId !== topicId) nextAttempts[qid] = att;
        }
        return { ...prev, attempts: nextAttempts };
      });
    },
    [mutateProgress]
  );

  const handleToggleBookmark = useCallback(
    (qId: string) => {
      mutateProgress((prev) => {
        const next = { ...prev.bookmarks };
        if (next[qId]) delete next[qId];
        else next[qId] = Date.now();
        return { ...prev, bookmarks: next };
      });
    },
    [mutateProgress]
  );

  const handleRateConfidence = useCallback(
    (
      itemId: string,
      topicId: string,
      rating: '1d' | '3d' | '7d',
      kind: 'microtopic' | 'question' = 'question'
    ) => {
      const days = rating === '1d' ? 1 : rating === '3d' ? 3 : 7;
      const now = Date.now();
      const dKey = getTodayKey();
      mutateProgress((prev) => ({
        ...prev,
        confidenceQueue: {
          ...prev.confidenceQueue,
          [itemId]: {
            itemId,
            kind,
            topicId,
            rating,
            updatedAt: now,
            dueAt: now + days * 24 * 60 * 60 * 1000,
          },
        },
        dailyActivity: appendDailyEvent(
          prev,
          dKey,
          { mode: 'revision', topicId, label: `Spaced Review (${rating})` },
          { revisionCardsCleared: 1 }
        ),
      }));
    },
    [mutateProgress]
  );

  const handleSaveCustomSolution = useCallback(
    (qId: string, sol: GkSolution) => {
      mutateProgress((prev) => ({
        ...prev,
        customAiSolutions: {
          ...prev.customAiSolutions,
          [qId]: sol,
        },
      }));
    },
    [mutateProgress]
  );

  const handleLogGeminiDoubt = useCallback(
    (topicId: string, label: string) => {
      const dKey = getTodayKey();
      mutateProgress((prev) => ({
        ...prev,
        dailyActivity: appendDailyEvent(
          prev,
          dKey,
          { mode: 'gemini', topicId, label },
          { geminiDoubts: 1 }
        ),
      }));
    },
    [mutateProgress]
  );

  useEffect(() => {
    const onGeminiAsked = (ev: Event) => {
      const detail = (ev as CustomEvent<{ topicId?: string; questionId?: string; label?: string }>)
        .detail;
      if (!detail) return;
      handleLogGeminiDoubt(
        detail.topicId || 'general',
        detail.label || `AI Doubt: ${detail.questionId || ''}`
      );
    };
    window.addEventListener('gk-gemini-asked', onGeminiAsked);
    return () => window.removeEventListener('gk-gemini-asked', onGeminiAsked);
  }, [handleLogGeminiDoubt]);

  const handleJumpToTopic = useCallback(
    (topicId: string, tab: WorkspaceTab, subBlockOrder?: number) => {
      setSelectedTopicId(topicId);
      setPracticeSubBlock(subBlockOrder ?? null);
      setActiveTab(tab);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const dueRevisionCount = useMemo(() => {
    const now = Date.now();
    return Object.values(progress.confidenceQueue).filter(
      (c) => c.dueAt <= now + 60 * 60 * 1000
    ).length;
  }, [progress.confidenceQueue]);

  if (loading) {
    return (
      <div className="min-h-screen max-w-[1440px] mx-auto px-3 sm:px-5 py-6 space-y-5">
        {/* Shimmering Hero Skeleton */}
        <div className="atlas-surface rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-3">
            <img
              src="/pwa-192x192.png"
              alt="NTPC GK 26"
              className="w-10 h-10 rounded-xl ring-1 ring-[var(--border-strong)]"
            />
            <div className="space-y-1.5">
              <div className="h-4 w-48 rounded-md skeleton-shimmer" />
              <div className="h-3 w-72 rounded-md skeleton-shimmer" />
            </div>
          </div>
          <div className="h-20 w-full rounded-xl skeleton-shimmer" />
        </div>

        {/* 4 Telemetry Card Skeletons */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="atlas-surface rounded-xl p-4 space-y-2">
              <div className="h-3 w-24 rounded skeleton-shimmer" />
              <div className="h-7 w-20 rounded skeleton-shimmer" />
              <div className="h-1.5 w-full rounded skeleton-shimmer" />
            </div>
          ))}
        </div>

        {/* 6 Chapter Card Skeletons */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="atlas-surface rounded-xl p-4 space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg skeleton-shimmer" />
                <div className="h-3 w-32 rounded skeleton-shimmer" />
              </div>
              <div className="h-4 w-5/6 rounded skeleton-shimmer" />
              <div className="h-3 w-full rounded skeleton-shimmer" />
              <div className="grid grid-cols-4 gap-1.5 pt-1">
                {[0, 1, 2, 3].map((j) => (
                  <div key={j} className="h-7 rounded-lg skeleton-shimmer" />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (loadError || !dataset) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="atlas-surface max-w-md w-full rounded-2xl p-6 space-y-3 text-center">
          <h2 className="font-display font-bold text-lg text-rose-500">
            Dataset Load Error
          </h2>
          <p className="text-xs text-[var(--ink-secondary)]">{loadError}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <OfflineIndicator isOnline={isOnline} prewarmed={prewarmed} />

      <TopBar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          setPracticeSubBlock(null);
        }}
        theme={theme}
        onToggleTheme={toggleTheme}
        accentPreset={accentPreset}
        onSelectAccentPreset={setAccentPreset}
        onOpenSearch={() => setOmniboxOpen(true)}
        user={user}
        syncState={syncState}
        onSignIn={(switchAcc) => void signInWithGooglePopup(switchAcc).catch(() => {})}
        onSignOut={() => void signOutAccount()}
        onOpenSources={() => setSourcesOpen(true)}
        canInstallPwa={isInstallable}
        isInstalledPwa={isInstalled}
        onInstallPwa={() => void install()}
        dueRevisionCount={dueRevisionCount}
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-3 sm:px-5 py-5 pb-20 lg:pb-6">
        {activeTab === 'learning_path' && (
          <IndexTrackerView
            meta={dataset.meta}
            subjects={dataset.subjects}
            topics={dataset.topics}
            questions={dataset.questions}
            solutions={solutions}
            progress={progress}
            onToggleHighRoi={() =>
              mutateProgress((p) => ({ ...p, highRoiOrder: !p.highRoiOrder }))
            }
            onToggleRound1={(tid) =>
              mutateProgress((p) => ({
                ...p,
                round1Done: { ...p.round1Done, [tid]: !p.round1Done[tid] },
              }))
            }
            onToggleRound2={(tid) =>
              mutateProgress((p) => ({
                ...p,
                round2Done: { ...p.round2Done, [tid]: !p.round2Done[tid] },
              }))
            }
            onJumpToTopic={(tid, tab) => handleJumpToTopic(tid, tab)}
            onResumeRapid={() => {
              if (progress.rapidResume) {
                setSelectedTopicId(progress.rapidResume.topicId);
                setActiveTab('rapid_10');
              }
            }}
            onAttemptQuick={(q, idx) => recordAttempt(q, idx, 'observatory')}
            onToggleBookmark={handleToggleBookmark}
            onRateConfidence={(qId, tid, r) =>
              handleRateConfidence(qId, tid, r, 'question')
            }
            onSaveCustomSolution={handleSaveCustomSolution}
            onImportProgress={(imported) =>
              mutateProgress((p) =>
                mergeUserProgress(p, { ...createEmptyProgress(), ...imported })
              )
            }
            onResetProgress={() => mutateProgress(() => createEmptyProgress())}
          />
        )}

        {activeTab === 'visual_gallery' && (
          <React.Suspense
            fallback={
              <div className="atlas-surface rounded-2xl p-8 text-center text-xs text-[var(--ink-secondary)]">
                Loading 3D Earth Globe, Terrain Maps &amp; Science Lab...
              </div>
            }
          >
            <VisualGalleryView
              subjects={dataset.subjects}
              topics={dataset.topics}
              selectedTopicId={selectedTopicId}
              onSelectTopic={setSelectedTopicId}
              questions={dataset.questions}
              solutions={solutions}
              progress={progress}
              theme={theme}
              onExploreVisual={(visualId, tid, label) => {
                const dKey = getTodayKey();
                mutateProgress((p) => {
                  const already = (p.visualsExploredIds || []).includes(visualId);
                  return {
                    ...p,
                    visualsExploredIds: already
                      ? p.visualsExploredIds
                      : [...(p.visualsExploredIds || []), visualId],
                    dailyActivity: already
                      ? p.dailyActivity
                      : appendDailyEvent(
                          p,
                          dKey,
                          { mode: 'visual', topicId: tid, label: `Atlas: ${label}` },
                          { visualSlidesViewed: 1 }
                        ),
                  };
                });
              }}
              onBookmarkVisual={(visualId, folder) =>
                mutateProgress((p) => {
                  const cur = p.visualBookmarks || [];
                  const exists = cur.some((b) => b.id === visualId);
                  return {
                    ...p,
                    visualBookmarks: exists
                      ? cur.filter((b) => b.id !== visualId)
                      : [...cur, { id: visualId, folder, addedAt: Date.now() }],
                  };
                })
              }
              onRateVisualConfidence={(visualId, tid, rating) => {
                const days = rating === '1d' ? 1 : rating === '3d' ? 3 : 7;
                const now = Date.now();
                const dKey = getTodayKey();
                const entry = {
                  itemId: visualId,
                  kind: 'microtopic' as const,
                  topicId: tid,
                  rating,
                  updatedAt: now,
                  dueAt: now + days * 24 * 60 * 60 * 1000,
                };
                mutateProgress((p) => ({
                  ...p,
                  visualConfidenceById: {
                    ...(p.visualConfidenceById || {}),
                    [visualId]: entry,
                  },
                  confidenceQueue: {
                    ...p.confidenceQueue,
                    [visualId]: entry,
                  },
                  dailyActivity: appendDailyEvent(
                    p,
                    dKey,
                    { mode: 'revision', topicId: tid, label: `Atlas Spaced Review (${rating})` },
                    { revisionCardsCleared: 1 }
                  ),
                }));
              }}
              onSaveVisualNote={(visualId, note) =>
                mutateProgress((p) => ({
                  ...p,
                  visualNotesById: {
                    ...(p.visualNotesById || {}),
                    [visualId]: note,
                  },
                }))
              }
              onSaveQuizScore={(quizKey, scoreObj) =>
                mutateProgress((p) => ({
                  ...p,
                  visualQuizScores: {
                    ...(p.visualQuizScores || {}),
                    [quizKey]: scoreObj,
                  },
                }))
              }
              onAttemptPyq={(q, idx) => recordAttempt(q, idx, 'observatory')}
              onSaveCustomSolution={handleSaveCustomSolution}
              onLogGeminiDoubt={handleLogGeminiDoubt}
              onJumpToTopic={(tid, tab) => handleJumpToTopic(tid, tab)}
            />
          </React.Suspense>
        )}

        {activeTab === 'visual_vault' && (
          <VisualVaultView
            subjects={dataset.subjects}
            topics={dataset.topics}
            selectedTopicId={selectedTopicId}
            onSelectTopic={setSelectedTopicId}
            visualVault={visualVault}
            questions={dataset.questions}
            progress={progress}
            fontScale={fontScale}
            onChangeFontScale={setFontScale}
            onMarkDeckDone={(tid) =>
              mutateProgress((p) => ({
                ...p,
                visualDecksDone: { ...p.visualDecksDone, [tid]: true },
              }))
            }
            onMarkMindMapDone={(tid) =>
              mutateProgress((p) => ({
                ...p,
                mindMapsDone: { ...p.mindMapsDone, [tid]: true },
              }))
            }
            onMarkDiagramDone={(did) =>
              mutateProgress((p) => ({
                ...p,
                diagramsDone: { ...p.diagramsDone, [did]: true },
              }))
            }
            onLogVisualSlide={(tid, label) => {
              const dKey = getTodayKey();
              mutateProgress((p) => ({
                ...p,
                dailyActivity: appendDailyEvent(
                  p,
                  dKey,
                  { mode: 'visual', topicId: tid, label },
                  { visualSlidesViewed: 1 }
                ),
              }));
            }}
            onSolveTopicPyqs={(tid, subOrder) =>
              handleJumpToTopic(tid, 'practice', subOrder)
            }
          />
        )}

        {activeTab === 'revision' && (
          <RevisionVaultView
            subjects={dataset.subjects}
            topics={dataset.topics}
            selectedTopicId={selectedTopicId}
            onSelectTopic={setSelectedTopicId}
            visualVault={visualVault}
            questions={dataset.questions}
            solutions={solutions}
            progress={progress}
            fontScale={fontScale}
            onChangeFontScale={setFontScale}
            onAttemptPyq={(q, idx) => recordAttempt(q, idx, 'practice')}
            onSaveCustomSolution={handleSaveCustomSolution}
            onRateConfidence={(itemId, tid, rating, kind) =>
              handleRateConfidence(itemId, tid, rating, kind || 'microtopic')
            }
            onJumpToTopic={(tid, tab) => handleJumpToTopic(tid, tab)}
          />
        )}

        {activeTab === 'practice' && (
          <TopicPracticeView
            subjects={dataset.subjects}
            topics={dataset.topics}
            selectedTopicId={selectedTopicId}
            onSelectTopic={(tid) => {
              setSelectedTopicId(tid);
              setPracticeSubBlock(null);
            }}
            initialSubBlockFilter={practiceSubBlock}
            questions={dataset.questions}
            solutions={solutions}
            progress={progress}
            fontScale={fontScale}
            onChangeFontScale={setFontScale}
            onAttempt={(q, idx) => recordAttempt(q, idx, 'practice')}
            onClearAttempt={handleClearAttempt}
            onClearTopicAttempts={handleClearTopicAttempts}
            onToggleBookmark={handleToggleBookmark}
            onRateConfidence={(qId, tid, r) =>
              handleRateConfidence(qId, tid, r, 'question')
            }
            onSaveCustomSolution={handleSaveCustomSolution}
            onLogGeminiDoubt={handleLogGeminiDoubt}
            onJumpToTopic={(tid, tab) => handleJumpToTopic(tid, tab)}
          />
        )}

        {activeTab === 'rapid_10' && (
          <RapidPracticeView
            subjects={dataset.subjects}
            topics={dataset.topics}
            selectedTopicId={selectedTopicId}
            onSelectTopic={setSelectedTopicId}
            questions={dataset.questions}
            solutions={solutions}
            progress={progress}
            fontScale={fontScale}
            onChangeFontScale={setFontScale}
            onAttempt={(q, idx, sec) => recordAttempt(q, idx, 'rapid', sec)}
            onUpdateCursor={(tid, setIndex, qIndex) =>
              mutateProgress((p) => ({
                ...p,
                rapidCursorByTopic: {
                  ...p.rapidCursorByTopic,
                  [tid]: { setIndex, qIndex },
                },
                rapidResume: { topicId: tid, setIndex, qIndex },
              }))
            }
            onCompleteRapidSet={(tid, setIndex) => {
              const dKey = getTodayKey();
              mutateProgress((p) => {
                const existing = p.rapidSetsCompleted[tid] || [];
                const nextSets = existing.includes(setIndex)
                  ? existing
                  : [...existing, setIndex].sort((a, b) => a - b);
                return {
                  ...p,
                  rapidSetsCompleted: { ...p.rapidSetsCompleted, [tid]: nextSets },
                  dailyActivity: appendDailyEvent(
                    p,
                    dKey,
                    { mode: 'rapid', topicId: tid, label: `Rapid 10 Set #${setIndex + 1} Completed` },
                    { rapidSetsDone: 1 }
                  ),
                };
              });
            }}
            onToggleBookmark={handleToggleBookmark}
            onRateConfidence={(qId, tid, r) =>
              handleRateConfidence(qId, tid, r, 'question')
            }
            onSaveCustomSolution={handleSaveCustomSolution}
            onLogGeminiDoubt={handleLogGeminiDoubt}
          />
        )}

        {activeTab === 'cbt_mocks' && (
          <TopicMockView
            subjects={dataset.subjects}
            topics={dataset.topics}
            selectedTopicId={selectedTopicId}
            onSelectTopic={setSelectedTopicId}
            questions={mockQuestions}
            solutions={solutions}
            progress={progress}
            fontScale={fontScale}
            onChangeFontScale={setFontScale}
            onRecordMockCompletion={(
              entry: MockHistoryEntry,
              ansMap: Record<string, number>,
              mockQs: GkQuestion[],
              timeByQ: Record<string, number>,
              seenScopeKey?: string
            ) => {
              const dKey = getTodayKey();
              const now = Date.now();
              mutateProgress((p) => {
                const nextAttempts = { ...p.attempts };
                let solvedInMock = 0;
                let correctInMock = 0;
                let wrongInMock = 0;
                for (const q of mockQs) {
                  const picked = ansMap[q.id];
                  if (picked === undefined) continue;
                  solvedInMock++;
                  const isOk = picked === q.answerIndex;
                  if (isOk) correctInMock++;
                  else wrongInMock++;
                  const prevA = nextAttempts[q.id];
                  nextAttempts[q.id] = {
                    questionId: q.id,
                    topicId: q.topicId,
                    subjectId: q.subjectId,
                    selectedIndex: picked,
                    correct: isOk,
                    attemptCount: (prevA?.attemptCount || 0) + 1,
                    wrongCount: (prevA?.wrongCount || 0) + (isOk ? 0 : 1),
                    lastMode: 'mock',
                    timeSpentSec: timeByQ[q.id] ?? prevA?.timeSpentSec,
                    updatedAt: now,
                    lastWrongAt: isOk ? prevA?.lastWrongAt : now,
                  };
                }

                const nextSeen = { ...p.mockSeenByTopic };
                if (seenScopeKey) {
                  const curIds = new Set(nextSeen[seenScopeKey] || []);
                  for (const q of mockQs) curIds.add(q.id);
                  nextSeen[seenScopeKey] = Array.from(curIds);
                }

                return {
                  ...p,
                  attempts: nextAttempts,
                  mockSeenByTopic: nextSeen,
                  mockHistory: [entry, ...p.mockHistory].slice(0, 60),
                  dailyActivity: appendDailyEvent(
                    p,
                    dKey,
                    {
                      mode: 'mock',
                      label: `${entry.scopeTitle} · Score: ${entry.netScore}/${entry.totalQuestions}`,
                    },
                    {
                      mocksDone: 1,
                      questionsSolved: solvedInMock,
                      correctCount: correctInMock,
                      wrongCount: wrongInMock,
                    }
                  ),
                };
              });
            }}
            onResetSeenPool={(scopeKey) =>
              mutateProgress((p) => {
                const next = { ...p.mockSeenByTopic };
                delete next[scopeKey];
                return { ...p, mockSeenByTopic: next };
              })
            }
            onAttemptReview={(q, idx) => recordAttempt(q, idx, 'mock')}
            onClearAttempt={handleClearAttempt}
            onToggleBookmark={handleToggleBookmark}
            onRateConfidence={(qId, tid, r) =>
              handleRateConfidence(qId, tid, r, 'question')
            }
            onSaveCustomSolution={handleSaveCustomSolution}
            onLogGeminiDoubt={handleLogGeminiDoubt}
          />
        )}

        {activeTab === 'diagnostics' && (
          <ConceptDiagnosticsView
            subjects={dataset.subjects}
            topics={dataset.topics}
            questions={dataset.questions}
            solutions={solutions}
            progress={progress}
            onSaveAiDiagnostic={(signature, confusions, diagnostics) =>
              mutateProgress((p) => ({
                ...p,
                customAiDiagnostics: {
                  ...p.customAiDiagnostics,
                  [signature]: {
                    signature,
                    generatedAt: Date.now(),
                    confusions,
                    ...(diagnostics ? { diagnostics } : {}),
                  },
                },
              }))
            }
            onDrillTopicWrong={(tid) => handleJumpToTopic(tid, 'practice')}
            onLogGeminiDoubt={handleLogGeminiDoubt}
            onToggleBookmark={handleToggleBookmark}
            onRateConfidence={(qId, tid, r) =>
              handleRateConfidence(qId, tid, r, 'question')
            }
            onSaveCustomSolution={handleSaveCustomSolution}
          />
        )}

        {activeTab === 'timelines' && (
          <AllLogicsView
            subjects={dataset.subjects}
            topics={dataset.topics}
            visualVault={visualVault}
            onOpenTopicVisuals={(tid) => handleJumpToTopic(tid, 'visual_vault')}
          />
        )}

        {activeTab === 'solutions_bank' && (
          <SolutionsBankView
            subjects={dataset.subjects}
            topics={dataset.topics}
            questions={dataset.questions}
            solutions={solutions}
            progress={progress}
            fontScale={fontScale}
            onChangeFontScale={setFontScale}
            onAttempt={(q, idx) => recordAttempt(q, idx, 'practice')}
            onClearAttempt={handleClearAttempt}
            onToggleBookmark={handleToggleBookmark}
            onRateConfidence={(qId, tid, r) =>
              handleRateConfidence(qId, tid, r, 'question')
            }
            onSaveCustomSolution={handleSaveCustomSolution}
            onLogGeminiDoubt={handleLogGeminiDoubt}
          />
        )}

        {activeTab === 'daily_log' && (
          <DailyActivityView
            progress={progress}
            liveTodaySeconds={liveSecondsToday}
            topics={dataset.topics}
          />
        )}
      </main>

      <SourcePdfsModal
        open={sourcesOpen}
        onClose={() => setSourcesOpen(false)}
        meta={dataset.meta}
      />

      <GlobalOmnibox
        open={omniboxOpen}
        onClose={() => setOmniboxOpen(false)}
        topics={dataset.topics}
        questions={dataset.questions}
        visualVault={visualVault}
        onNavigate={(topicId, tab, opts) => {
          handleJumpToTopic(topicId, tab, opts?.subBlockOrder);
          if (opts?.questionId) {
            window.setTimeout(() => {
              document.getElementById(`q-${opts.questionId}`)?.scrollIntoView({
                behavior: 'smooth',
                block: 'center',
              });
            }, 180);
          }
        }}
      />

      <MobileBottomNav
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          setPracticeSubBlock(null);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        dueRevisionCount={dueRevisionCount}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StudioApp />
    </ErrorBoundary>
  );
}
