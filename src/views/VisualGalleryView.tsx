import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Globe2,
  Map as MapIcon,
  Atom,
  Image as ImageIcon,
  Search,
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  Bookmark,
  Volume2,
  VolumeX,
  Eye,
  EyeOff,
  Sparkles,
  BrainCircuit,
  Presentation,
  Target,
  Download,
  Printer,
  Columns2,
  Clock,
  CheckCircle2,
  Zap,
  Send,
  X,
  StickyNote,
  Flame,
} from 'lucide-react';
import type {
  GkQuestion,
  GkSolution,
  SubjectId,
  SubjectMeta,
  TopicMeta,
  UserProgress,
  VisualQuizScore,
  WorkspaceTab,
} from '../types/gk';
import {
  HISTORY_ROUTES,
  INDIA_RIVER_SYSTEMS,
  INDIA_SPECIAL_LANDMARKS,
  MOUNTAIN_PASSES,
  VISUAL_ATLAS_CATALOG,
  type AtlasMediaType,
  type VisualAtlasItem,
} from '../data/visualAtlasCatalog';
import {
  downloadChapterVisualsOffline,
  isWikiMediaCached,
} from '../lib/offlineCache';
import { ThreeDGlobeCanvas, type GlobePin } from '../components/atlas/ThreeDGlobeCanvas';
import { RealTerrainMap } from '../components/atlas/RealTerrainMap';
import { ThreeDScienceStage } from '../components/atlas/ThreeDScienceStage';
import { WikimediaPlateViewer } from '../components/atlas/WikimediaPlateViewer';
import { RichFactText } from '../components/RichFactText';
import { ShortSolutionBlock, QuestionGeminiChat } from '../components/SolutionInlinePanel';

interface Props {
  subjects: SubjectMeta[];
  topics: TopicMeta[];
  selectedTopicId: string;
  onSelectTopic: (topicId: string) => void;
  questions: GkQuestion[];
  solutions?: Record<string, GkSolution>;
  progress: UserProgress;
  theme: 'light' | 'dark';
  onExploreVisual: (visualId: string, topicId: string, label: string) => void;
  onBookmarkVisual: (visualId: string, folder: string) => void;
  onRateVisualConfidence: (visualId: string, topicId: string, rating: '1d' | '3d' | '7d') => void;
  onSaveVisualNote: (visualId: string, note: string) => void;
  onSaveQuizScore: (quizKey: string, score: VisualQuizScore) => void;
  onAttemptPyq: (q: GkQuestion, selectedIndex: number) => void;
  onSaveCustomSolution?: (qId: string, sol: GkSolution) => void;
  onLogGeminiDoubt: (topicId: string, label: string) => void;
  onJumpToTopic: (topicId: string, tab: WorkspaceTab) => void;
}

const BOOKMARK_FOLDERS = [
  'Must-Revise',
  'Confusing Rivers & Passes',
  'UNESCO & History',
  '3D Science',
];

const CHALLENGE_POOL: { id: string; labelEn: string; lat: number; lng: number; hint: string }[] = [
  { id: 'ch_nathula', labelEn: 'Nathu La Pass (Sikkim)', lat: 27.386, lng: 88.831, hint: 'Sikkim-Tibet border in Eastern Himalayas' },
  { id: 'ch_rohtang', labelEn: 'Rohtang Pass / Atal Tunnel (HP)', lat: 32.372, lng: 77.246, hint: 'Connects Kullu to Lahaul-Spiti Valley' },
  { id: 'ch_kaziranga', labelEn: 'Kaziranga National Park (Assam)', lat: 26.577, lng: 93.171, hint: 'One-horned rhinoceros in Brahmaputra Valley' },
  { id: 'ch_lothal', labelEn: 'Lothal Dockyard (Harappa, Gujarat)', lat: 22.521, lng: 72.249, hint: 'Bhogava River near Gulf of Khambhat' },
  { id: 'ch_barren', labelEn: 'Barren Island Active Volcano', lat: 12.278, lng: 93.858, hint: 'East of Andaman Islands in Andaman Sea' },
  { id: 'ch_indira_pt', labelEn: 'Indira Point (Southernmost Point)', lat: 6.756, lng: 93.827, hint: 'Great Nicobar Island (6 deg 45 min N)' },
  { id: 'ch_hampi', labelEn: 'Hampi Monuments (Vijayanagara, Karnataka)', lat: 15.335, lng: 76.46, hint: 'Tungabhadra River banks, Karnataka' },
  { id: 'ch_chilika', labelEn: 'Chilika Lake (First Ramsar Site, Odisha)', lat: 19.72, lng: 85.32, hint: 'Odisha Coast, Bay of Bengal' },
];

export const VisualGalleryView: React.FC<Props> = ({
  subjects,
  topics,
  selectedTopicId,
  onSelectTopic,
  questions,
  solutions = {},
  progress,
  theme,
  onExploreVisual,
  onBookmarkVisual,
  onRateVisualConfidence,
  onSaveVisualNote,
  onSaveQuizScore,
  onAttemptPyq,
  onSaveCustomSolution,
  onLogGeminiDoubt,
  onJumpToTopic,
}) => {
  // Omnibox & Faceted Filters
  const [searchText, setSearchText] = useState('');
  const [subjectFilter, setSubjectFilter] = useState<SubjectId | 'all'>('all');
  const [mediaFilter, setMediaFilter] = useState<AtlasMediaType | 'all'>('all');
  const [folderFilter, setFolderFilter] = useState<string>('all');
  const [onlyHighYield, setOnlyHighYield] = useState(false);
  const [expandedPyqId, setExpandedPyqId] = useState<string | null>(null);

  // Active Item & Stage Switcher
  const [activeId, setActiveId] = useState<string>(VISUAL_ATLAS_CATALOG[0].id);
  const [stageOverride, setStageOverride] = useState<'default' | '3d_globe' | 'terrain_map' | 'plate'>('default');
  const [compareMode, setCompareMode] = useState(false);
  const [compareId, setCompareId] = useState<string>(VISUAL_ATLAS_CATALOG[1].id);
  const [historySliderYear, setHistorySliderYear] = useState<number>(1947);

  // Guided Tour & Audio
  const [tourPlaying, setTourPlaying] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  // Active Recall & Quiz modes
  const [blurFacts, setBlurFacts] = useState(false);
  const [unblurredIdx, setUnblurredIdx] = useState<Record<number, boolean>>({});
  const [pictureQuizMode, setPictureQuizMode] = useState(false);

  // Spot-on-Globe / Map Reverse Challenge
  const [challengeOpen, setChallengeOpen] = useState(false);
  const [challengeIdx, setChallengeIdx] = useState(0);
  const [challengeScore, setChallengeScore] = useState(0);
  const [challengeAttempts, setChallengeAttempts] = useState(0);
  const [lastGuessResult, setLastGuessResult] = useState<{
    distKm: number;
    pts: number;
    label: string;
  } | null>(null);

  // 5-Q Visual Sprint Modal
  const [sprintOpen, setSprintOpen] = useState(false);
  const [sprintIdx, setSprintIdx] = useState(0);
  const [sprintAnswers, setSprintAnswers] = useState<Record<string, number>>({});

  // Live Gemini Visual Tutor Drawer
  const [tutorOpen, setTutorOpen] = useState(false);
  const [tutorInput, setTutorInput] = useState('');
  const [tutorReply, setTutorReply] = useState('');
  const [tutorLoading, setTutorLoading] = useState(false);

  // Offline Chapter Visuals Cache State
  const [cachingChapter, setCachingChapter] = useState(false);
  const [cacheProgress, setCacheProgress] = useState('');
  const [offlineReady, setOfflineReady] = useState(false);

  // Bookmark folder dropdown & Sticky note draft
  const [bookmarkFolder, setBookmarkFolder] = useState(BOOKMARK_FOLDERS[0]);
  const [noteDraft, setNoteDraft] = useState('');

  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const filteredItems = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return VISUAL_ATLAS_CATALOG.filter((item) => {
      if (subjectFilter !== 'all' && item.subjectId !== subjectFilter) return false;
      if (mediaFilter !== 'all' && item.mediaType !== mediaFilter) return false;
      if (onlyHighYield && !item.examHighYield) return false;
      if (folderFilter !== 'all') {
        const bm = progress.visualBookmarks.find((b) => b.id === item.id);
        if (!bm || bm.folder !== folderFilter) return false;
      }
      if (q) {
        const hay = [
          item.titleHi,
          item.titleEn,
          item.subtitleHi,
          item.eraOrRegion,
          item.memoryTrick,
          ...item.pyqKeywords,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [searchText, subjectFilter, mediaFilter, onlyHighYield, folderFilter, progress.visualBookmarks]);

  const activeItem = useMemo(
    () =>
      VISUAL_ATLAS_CATALOG.find((i) => i.id === activeId) ||
      filteredItems[0] ||
      VISUAL_ATLAS_CATALOG[0],
    [activeId, filteredItems]
  );

  const compareItem = useMemo(
    () => VISUAL_ATLAS_CATALOG.find((i) => i.id === compareId) || VISUAL_ATLAS_CATALOG[1],
    [compareId]
  );

  const activeSubject = useMemo(
    () => subjects.find((s) => s.id === activeItem.subjectId),
    [subjects, activeItem]
  );

  const activeTopic = useMemo(
    () => topics.find((t) => t.id === activeItem.topicId),
    [topics, activeItem]
  );

  // Auto-sync chapter selection & exploration log on active item switch
  useEffect(() => {
    setStageOverride('default');
    setUnblurredIdx({});
    setNoteDraft(progress.visualNotesById?.[activeItem.id] || '');
    onExploreVisual(activeItem.id, activeItem.topicId, activeItem.titleEn);
    if (activeItem.topicId !== selectedTopicId) {
      onSelectTopic(activeItem.topicId);
    }
    void isWikiMediaCached(activeItem.wikiQuery, 'hi').then(setOfflineReady);
  }, [activeItem.id]);

  // Guided Auto-Tour Cycle
  useEffect(() => {
    if (!tourPlaying || filteredItems.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveId((cur) => {
        const idx = filteredItems.findIndex((x) => x.id === cur);
        const next = filteredItems[(idx + 1) % filteredItems.length];
        return next.id;
      });
    }, 6500);
    return () => window.clearInterval(timer);
  }, [tourPlaying, filteredItems]);

  // Keyboard shortcuts: Left/Right, M (blur), / (search)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.key === '/') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'm' || e.key === 'M') {
        setBlurFacts((v) => !v);
        setUnblurredIdx({});
      } else if (e.key === 'ArrowRight') {
        const idx = filteredItems.findIndex((x) => x.id === activeItem.id);
        if (idx >= 0 && idx < filteredItems.length - 1) {
          setActiveId(filteredItems[idx + 1].id);
        }
      } else if (e.key === 'ArrowLeft') {
        const idx = filteredItems.findIndex((x) => x.id === activeItem.id);
        if (idx > 0) {
          setActiveId(filteredItems[idx - 1].id);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [filteredItems, activeItem.id]);

  // Connected PYQs for this visual item
  const connectedPyqs = useMemo(() => {
    const byTopic = questions.filter((q) => q.topicId === activeItem.topicId);
    const kws = activeItem.pyqKeywords.map((k) => k.toLowerCase());
    const scored = byTopic
      .map((q) => {
        const txt = `${q.question} ${q.options.map((o) => o.text).join(' ')}`.toLowerCase();
        const hits = kws.reduce((acc, k) => (txt.includes(k) ? acc + 1 : acc), 0);
        return { q, score: hits * 10 + q.repeatCount };
      })
      .sort((a, b) => b.score - a.score);
    return scored.slice(0, 8).map((s) => s.q);
  }, [questions, activeItem]);

  const sprintQuestions = useMemo(() => connectedPyqs.slice(0, 5), [connectedPyqs]);

  // Web Speech Narration
  const handleToggleSpeak = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const text = [
      activeItem.titleHi,
      activeItem.subtitleHi,
      `याद रखने की ट्रिक: ${activeItem.memoryTrick}`,
      ...activeItem.facts.map((f) => `${f.trigger}: ${f.detail}`),
    ]
      .join('. ')
      .replace(/\*\*/g, '')
      .replace(/\[\[|\]\]/g, '');
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'hi-IN';
    utter.rate = 0.96;
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
    setSpeaking(true);
  };

  // Spot-on-Globe / Map Guess Handler
  const activeChallengeTarget = challengeOpen
    ? CHALLENGE_POOL[challengeIdx % CHALLENGE_POOL.length]
    : null;

  const handleChallengeGuess = (_lat: number, _lng: number, distKm: number) => {
    if (!activeChallengeTarget) return;
    const pts = distKm <= 250 ? 100 : distKm <= 550 ? 75 : distKm <= 1000 ? 40 : 10;
    const nextScore = challengeScore + pts;
    const nextAttempts = challengeAttempts + 1;
    setChallengeScore(nextScore);
    setChallengeAttempts(nextAttempts);
    setLastGuessResult({
      distKm: Math.round(distKm),
      pts,
      label: activeChallengeTarget.labelEn,
    });
    const bestPct = Math.round((nextScore / (nextAttempts * 100)) * 100);
    onSaveQuizScore('geo_spot_challenge', {
      score: nextScore,
      total: nextAttempts * 100,
      bestPct: Math.max(progress.visualQuizScores?.geo_spot_challenge?.bestPct || 0, bestPct),
      lastPlayedAt: Date.now(),
    });
  };

  // Live Gemini Visual Tutor SSE streaming
  const askGeminiVisualTutor = async (customPrompt?: string, mode = 'visual_deep') => {
    setTutorOpen(true);
    setTutorLoading(true);
    setTutorReply('');
    onLogGeminiDoubt(activeItem.topicId, `Atlas Tutor: ${activeItem.titleEn}`);

    const visualContext = [
      `Region/Era: ${activeItem.eraOrRegion}`,
      `Memory Trick: ${activeItem.memoryTrick}`,
      ...activeItem.facts.map((f) => `- ${f.trigger}: ${f.detail}`),
    ].join('\n');

    try {
      const res = await fetch('/api/gemini/visual-tutor-stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          visualTitle: `${activeItem.titleHi} (${activeItem.titleEn})`,
          visualContext,
          mode,
          userMessage: customPrompt || tutorInput || undefined,
        }),
      });
      if (!res.body) throw new Error('No response stream');
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buf = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        const lines = buf.split('\n\n');
        buf = lines.pop() || '';
        for (const block of lines) {
          const dataLine = block.replace(/^data:\s*/, '').trim();
          if (!dataLine) continue;
          try {
            const parsed = JSON.parse(dataLine) as {
              chunk?: string;
              done?: boolean;
              error?: string;
            };
            if (parsed.chunk) setTutorReply((r) => r + parsed.chunk);
            if (parsed.error) setTutorReply((r) => r + `\nError: ${parsed.error}`);
          } catch {
            // ignore partial line
          }
        }
      }
    } catch (err) {
      setTutorReply(
        err instanceof Error
          ? `Gemini Visual Tutor offline/error: ${err.message}`
          : 'Gemini Tutor is unavailable right now.'
      );
    } finally {
      setTutorLoading(false);
    }
  };

  // Offline Chapter Visuals Pre-Download
  const handleDownloadChapterOffline = async () => {
    setCachingChapter(true);
    setCacheProgress('Preparing...');
    const queries = [
      activeItem.wikiQuery,
      activeItem.secondaryWikiQuery || '',
      ...(activeTopic?.wikiQueries || []),
      ...INDIA_SPECIAL_LANDMARKS.filter((l) => l.layer === activeItem.mapLayer).map((l) => l.wikiQuery),
    ].filter(Boolean);
    const saved = await downloadChapterVisualsOffline(queries, 'hi', (done, total) => {
      setCacheProgress(`${done}/${total}`);
    });
    setCachingChapter(false);
    setCacheProgress(`${saved} cached`);
    setOfflineReady(true);
  };

  // Determine effective renderer mode for the center stage
  const resolvedStage: 'globe' | 'map' | 'science3d' | 'plate' = useMemo(() => {
    if (stageOverride === '3d_globe') return 'globe';
    if (stageOverride === 'terrain_map') return 'map';
    if (stageOverride === 'plate') return 'plate';
    if (activeItem.mediaType === '3d_globe') return 'globe';
    if (activeItem.mediaType === '3d_science') return 'science3d';
    if (activeItem.mediaType === 'terrain_map' || activeItem.mediaType === 'history_map') {
      return 'map';
    }
    return 'plate';
  }, [stageOverride, activeItem.mediaType]);

  const globePins = useMemo<GlobePin[]>(() => {
    const base: GlobePin[] = [];
    if (activeItem.coords) {
      base.push({
        id: activeItem.id,
        labelHi: activeItem.titleEn,
        labelEn: activeItem.titleEn,
        lat: activeItem.coords.lat,
        lng: activeItem.coords.lng,
        color: '#22D3EE',
        detailHi: activeItem.facts[0]?.detail || activeItem.subtitleHi,
        wikiQuery: activeItem.wikiQuery,
      });
    }
    for (const lm of INDIA_SPECIAL_LANDMARKS) {
      base.push({
        id: lm.id,
        labelHi: lm.nameEn,
        labelEn: lm.nameEn,
        lat: lm.lat,
        lng: lm.lng,
        color: '#F59E0B',
        detailHi: lm.detailHi,
        wikiQuery: lm.wikiQuery,
      });
    }
    return base;
  }, [activeItem]);

  const existingBookmark = progress.visualBookmarks.find((b) => b.id === activeItem.id);
  const exploredCount = progress.visualsExploredIds?.length || 0;

  return (
    <div className="stage-enter space-y-5">
      {/* ==================== TOP HEADER, STATS & OMNIBOX SEARCH ==================== */}
      <section className="no-print atlas-surface rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-primary)]">
              3D GLOBE, REAL TERRAIN MAPS &amp; VISUAL ATLAS · {exploredCount}/{VISUAL_ATLAS_CATALOG.length} EXPLORED
            </div>
            <h1 className="font-display font-extrabold text-lg sm:text-2xl tracking-tight">
              3D Earth Globe, Real Terrain Maps &amp; Interactive Visual Atlas
            </h1>
          </div>

          {/* Global Studio Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setTourPlaying((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer whitespace-nowrap ${
                tourPlaying
                  ? 'bg-emerald-600 text-slate-50'
                  : 'accent-btn'
              }`}
            >
              {tourPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {tourPlaying ? 'Stop Tour' : 'Guided Auto-Tour'}
            </button>

            <button
              type="button"
              onClick={() => {
                setChallengeOpen((v) => !v);
                setLastGuessResult(null);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer whitespace-nowrap ${
                challengeOpen
                  ? 'bg-rose-600 text-slate-50 border-rose-600'
                  : 'atlas-surface-alt border-[var(--border-strong)] hover:border-rose-500/60'
              }`}
            >
              <Target className="w-4 h-4" />
              Map/Globe Challenge
            </button>

            <button
              type="button"
              onClick={() => setCompareMode((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer whitespace-nowrap ${
                compareMode
                  ? 'accent-btn border-transparent'
                  : 'atlas-surface-alt border-[var(--border-subtle)]'
              }`}
            >
              <Columns2 className="w-4 h-4" />
              Dual Compare
            </button>

            <button
              type="button"
              onClick={() => void handleDownloadChapterOffline()}
              disabled={cachingChapter}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl atlas-surface-alt border border-[var(--border-subtle)] text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              {offlineReady ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              ) : (
                <Download className="w-4 h-4 text-[var(--accent-primary)]" />
              )}
              {cachingChapter
                ? `Saving: ${cacheProgress}`
                : offlineReady
                  ? 'Offline Ready'
                  : 'Save Offline Pack'}
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl atlas-surface-alt text-xs font-semibold cursor-pointer whitespace-nowrap"
              title="Print A4 study poster"
            >
              <Printer className="w-4 h-4" />
              Print
            </button>
          </div>
        </div>

        {/* Omnibox Search & Multi-Faceted Filters */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
          <div className="md:col-span-4 relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search: pass, river, 1857, DNA, Taj Mahal... (Press /)"
              className="w-full pl-9 pr-3 py-2 rounded-xl atlas-surface-alt border border-[var(--border-strong)] text-xs"
            />
          </div>

          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value as SubjectId | 'all')}
            aria-label="Filter by Subject"
            className="md:col-span-2 px-3 py-2 rounded-xl atlas-surface-alt border border-[var(--border-subtle)] text-xs font-semibold"
          >
            <option value="all">All 8 Subjects</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nameEn}
              </option>
            ))}
          </select>

          <select
            value={mediaFilter}
            onChange={(e) => setMediaFilter(e.target.value as AtlasMediaType | 'all')}
            aria-label="Filter by Visual Engine"
            className="md:col-span-2 px-3 py-2 rounded-xl atlas-surface-alt border border-[var(--border-subtle)] text-xs font-semibold"
          >
            <option value="all">All Media (3D/Map/Plate)</option>
            <option value="3d_globe">3D Earth Globe</option>
            <option value="terrain_map">2D Terrain Map</option>
            <option value="history_map">History Map</option>
            <option value="3d_science">3D Science Model</option>
            <option value="wikimedia_plate">Wikimedia Plate</option>
          </select>

          <select
            value={folderFilter}
            onChange={(e) => setFolderFilter(e.target.value)}
            aria-label="Filter by Bookmark Folder"
            className="md:col-span-2 px-3 py-2 rounded-xl atlas-surface-alt border border-[var(--border-subtle)] text-xs font-semibold"
          >
            <option value="all">All Collections ({progress.visualBookmarks.length})</option>
            {BOOKMARK_FOLDERS.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setOnlyHighYield((v) => !v)}
            className={`md:col-span-2 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
              onlyHighYield
                ? 'bg-amber-500/20 border-amber-500/50 text-amber-800 dark:text-amber-300'
                : 'atlas-surface-alt border-[var(--border-subtle)]'
            }`}
          >
            <Flame className="w-3.5 h-3.5 text-amber-500" />
            High-Yield Only
          </button>
        </div>

        {/* Atlas Filmstrip Selector */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-1">
          {filteredItems.map((item) => {
            const active = item.id === activeItem.id;
            const visited = progress.visualsExploredIds.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveId(item.id)}
                className={`px-3 py-2 rounded-xl text-left min-w-[205px] max-w-[230px] shrink-0 border transition-all cursor-pointer ${
                  active
                    ? 'accent-soft-badge border-[var(--accent-primary)] shadow-sm'
                    : 'atlas-surface-alt border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                }`}
              >
                <div className="flex items-center justify-between gap-1 text-[10px] font-bold uppercase text-[var(--accent-primary)]">
                  <span>{item.mediaType.replace('_', ' ')}</span>
                  {visited && <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0" />}
                </div>
                <div className="font-display font-bold text-xs truncate mt-0.5">{item.titleEn}</div>
                <div className="text-[10px] text-[var(--ink-muted)] truncate">{item.eraOrRegion}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* ==================== SPOT-ON-GLOBE / MAP REVERSE CHALLENGE BAR ==================== */}
      {challengeOpen && activeChallengeTarget && (
        <section className="no-print atlas-surface rounded-2xl p-4 border border-rose-500/45 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="text-xs font-bold uppercase text-rose-600 dark:text-rose-400">
              SPOT-ON-MAP / GLOBE REVERSE CHALLENGE · Score: {challengeScore}/{challengeAttempts * 100 || 100}
            </div>
            <div className="font-display font-bold text-sm sm:text-base">
              Click on the Globe or Map to pinpoint: <span className="text-[var(--accent-primary)]">{activeChallengeTarget.labelEn}</span>
            </div>
            <div className="text-xs text-[var(--ink-muted)]">Hint: {activeChallengeTarget.hint}</div>
            {lastGuessResult && (
              <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400 pt-1">
                Last Guess ({lastGuessResult.label}): {lastGuessResult.distKm} km from actual location · +{lastGuessResult.pts} pts
              </div>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setChallengeIdx((i) => i + 1);
                setLastGuessResult(null);
              }}
              className="px-3.5 py-2 rounded-xl bg-rose-600 text-slate-50 text-xs font-bold cursor-pointer"
            >
              Next Target -&gt;
            </button>
            <button
              type="button"
              onClick={() => setChallengeOpen(false)}
              className="p-2 rounded-xl atlas-surface-alt cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      {/* ==================== HISTORY TIME-SLIDER WHEN IN HISTORY MODE ==================== */}
      {(activeItem.mediaType === 'history_map' || activeItem.subjectId === 'history') && (
        <section className="no-print atlas-surface rounded-2xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-bold shrink-0">
            <Clock className="w-4 h-4 text-amber-500" />
            <span>Historical Time Slider (3000 BCE -&gt; 1947 CE):</span>
            <span className="font-mono-num text-[var(--accent-primary)]">
              {historySliderYear < 0 ? `${Math.abs(historySliderYear)} BCE` : `${historySliderYear} CE`}
            </span>
          </div>
          <div className="flex-1 flex items-center gap-3">
            <input
              type="range"
              min={-2600}
              max={1947}
              step={50}
              value={historySliderYear}
              onChange={(e) => setHistorySliderYear(Number(e.target.value))}
              aria-label="Historical Timeline Slider"
              className="flex-1 accent-amber-500 cursor-pointer"
            />
            <div className="hidden md:flex items-center gap-1.5 text-[11px]">
              {HISTORY_ROUTES.map((hr) => (
                <button
                  key={hr.id}
                  type="button"
                  onClick={() => setHistorySliderYear(hr.yearNumeric)}
                  className="px-2 py-1 rounded-lg atlas-surface-alt hover:border-[var(--accent-primary)] border border-[var(--border-subtle)] cursor-pointer whitespace-nowrap"
                >
                  {hr.eraLabel}
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ==================== MAIN SPLIT STAGE: LEFT REAL ENGINE + RIGHT MEMORY DECK ==================== */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* LEFT STAGE (8 Cols) */}
        <section className="xl:col-span-8 atlas-surface rounded-2xl p-4 sm:p-5 space-y-4">
          {/* Item Header + Stage Engine Switcher */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-[var(--border-subtle)]">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: activeSubject?.accentLight }}>
                {activeSubject?.nameEn} · {activeItem.eraOrRegion}
              </div>
              <h2 className={`font-display font-extrabold text-base sm:text-xl mt-0.5 ${pictureQuizMode ? 'blur-sm select-none' : ''}`}>
                {activeItem.titleEn}
              </h2>
              <p className="font-hindi text-xs text-[var(--ink-secondary)]">{activeItem.subtitleHi}</p>
            </div>

            <div className="no-print flex flex-wrap items-center gap-1 shrink-0">
              {activeItem.mediaType !== '3d_science' && (
                <>
                  <button
                    type="button"
                    onClick={() => setStageOverride('3d_globe')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                      resolvedStage === 'globe' ? 'accent-btn' : 'atlas-surface-alt'
                    }`}
                  >
                    <Globe2 className="w-3.5 h-3.5" /> 3D Globe
                  </button>
                  <button
                    type="button"
                    onClick={() => setStageOverride('terrain_map')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                      resolvedStage === 'map' ? 'accent-btn' : 'atlas-surface-alt'
                    }`}
                  >
                    <MapIcon className="w-3.5 h-3.5" /> 2D Map
                  </button>
                </>
              )}
              {activeItem.mediaType === '3d_science' && (
                <button
                  type="button"
                  onClick={() => setStageOverride('default')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                    resolvedStage === 'science3d' ? 'accent-btn' : 'atlas-surface-alt'
                  }`}
                >
                  <Atom className="w-3.5 h-3.5" /> 3D Model
                </button>
              )}
              <button
                type="button"
                onClick={() => setStageOverride('plate')}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  resolvedStage === 'plate' ? 'accent-btn' : 'atlas-surface-alt'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" /> Wikimedia Plate
              </button>
            </div>
          </div>

          {/* Primary Stage OR Dual-Screen Compare Mode */}
          {compareMode ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[var(--accent-primary)]">
                  Side-by-Side Compare: {activeItem.titleEn} vs
                </span>
                <select
                  value={compareItem.id}
                  onChange={(e) => setCompareId(e.target.value)}
                  aria-label="Select second visual to compare"
                  className="px-3 py-1.5 rounded-lg atlas-surface-alt border border-[var(--border-strong)] text-xs"
                >
                  {VISUAL_ATLAS_CATALOG.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.titleEn}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="atlas-surface-alt rounded-xl p-3 space-y-2 border border-[var(--border-strong)]">
                  <div className="font-display font-bold text-xs text-[var(--accent-primary)]">
                    A. {activeItem.titleEn}
                  </div>
                  <WikimediaPlateViewer
                    visualId={activeItem.id}
                    wikiQuery={activeItem.wikiQuery}
                    titleHi={activeItem.titleEn}
                  />
                  <div className="paper-flashcard rounded-lg p-2.5 font-hindi text-xs">
                    <RichFactText text={activeItem.memoryTrick} />
                  </div>
                </div>
                <div className="atlas-surface-alt rounded-xl p-3 space-y-2 border border-amber-500/35">
                  <div className="font-display font-bold text-xs text-amber-600 dark:text-amber-300">
                    B. {compareItem.titleEn}
                  </div>
                  <WikimediaPlateViewer
                    visualId={compareItem.id}
                    wikiQuery={compareItem.wikiQuery}
                    titleHi={compareItem.titleEn}
                  />
                  <div className="paper-flashcard rounded-lg p-2.5 font-hindi text-xs">
                    <RichFactText text={compareItem.memoryTrick} />
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <>
              {resolvedStage === 'globe' && (
                <ThreeDGlobeCanvas
                  theme={theme}
                  focusCoords={activeItem.coords}
                  pins={globePins}
                  challengeTarget={activeChallengeTarget}
                  onChallengeGuess={handleChallengeGuess}
                  onSwitchTo2D={() => setStageOverride('terrain_map')}
                />
              )}

              {resolvedStage === 'map' && (
                <RealTerrainMap
                  theme={theme}
                  activeLayerPreset={activeItem.mapLayer || 'india_frontiers'}
                  focusCoords={activeItem.coords}
                  yearFilter={activeItem.mediaType === 'history_map' ? historySliderYear : null}
                  challengeTarget={activeChallengeTarget}
                  onChallengeGuess={handleChallengeGuess}
                  onSwitchTo3D={() => setStageOverride('3d_globe')}
                />
              )}

              {resolvedStage === 'science3d' && activeItem.scienceSceneId && (
                <ThreeDScienceStage
                  sceneId={activeItem.scienceSceneId}
                  theme={theme}
                />
              )}

              {resolvedStage === 'plate' && (
                <WikimediaPlateViewer
                  visualId={activeItem.id}
                  secondaryVisualId={`${activeItem.id}_secondary`}
                  wikiQuery={activeItem.wikiQuery}
                  secondaryWikiQuery={activeItem.secondaryWikiQuery}
                  titleHi={activeItem.titleEn}
                  quizBlur={pictureQuizMode}
                />
              )}
            </>
          )}

          {/* Extra Reference Matrix for Rivers or Mountain Passes when relevant */}
          {activeItem.mapLayer === 'india_rivers_dams' && (
            <div className="atlas-surface-alt rounded-xl p-3 space-y-2">
              <div className="text-xs font-bold text-[var(--accent-primary)]">
                Major Indian Rivers — Origin, Dams &amp; Tributaries (Quick Reference Matrix)
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {INDIA_RIVER_SYSTEMS.slice(0, 6).map((r) => (
                  <div key={r.id} className="paper-flashcard rounded-lg p-2.5 text-xs space-y-1">
                    <div className="font-display font-bold text-slate-950">
                      {r.nameEn} ({r.lengthKm} km)
                    </div>
                    <div className="font-hindi text-[11px] text-slate-700">
                      Origin: {r.origin} · Dams: {r.majorDams.slice(0, 2).join(', ')}
                    </div>
                    <div className="font-hindi text-[11px] text-slate-800">
                      <RichFactText text={r.examTrick} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeItem.mapLayer === 'himalaya_passes' && (
            <div className="atlas-surface-alt rounded-xl p-3 space-y-2">
              <div className="text-xs font-bold text-amber-600 dark:text-amber-300">
                30+ Mountain Passes Reference Matrix (State + Elevation + Connects)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-56 overflow-y-auto pr-1">
                {MOUNTAIN_PASSES.map((p) => (
                  <div key={p.id} className="paper-flashcard rounded-lg p-2 text-[11px] space-y-0.5">
                    <div className="font-display font-bold text-slate-950 flex justify-between">
                      <span>{p.nameEn}</span>
                      <span className="font-mono-num text-amber-700">{p.elevationM}m</span>
                    </div>
                    <div className="text-slate-600">{p.stateOrUt} · {p.connects}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Prev / Next Navigation Footer */}
          <div className="no-print flex items-center justify-between pt-2 border-t border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={() => {
                const idx = filteredItems.findIndex((x) => x.id === activeItem.id);
                if (idx > 0) setActiveId(filteredItems[idx - 1].id);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl atlas-surface-alt text-xs font-bold cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" /> Previous Visual
            </button>

            <span className="text-xs text-[var(--ink-muted)] hidden sm:inline">
              Shortcuts: Left / Right Switch · M Blur Test · / Search
            </span>

            <button
              type="button"
              onClick={() => {
                const idx = filteredItems.findIndex((x) => x.id === activeItem.id);
                if (idx >= 0 && idx < filteredItems.length - 1) {
                  setActiveId(filteredItems[idx + 1].id);
                }
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl accent-btn text-xs font-bold cursor-pointer"
            >
              Next Visual <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </section>

        {/* RIGHT STAGE: MEMORY DECK, BLUR RECALL, TWINS, BOOKMARKS, SPACED REVIEW & GEMINI TUTOR (4 Cols) */}
        <aside className="xl:col-span-4 space-y-4">
          {/* 1. Golden Memory Hook & Audio/Recall Controls */}
          <div className="atlas-surface rounded-2xl p-4 space-y-3">
            <div className="no-print flex flex-wrap items-center justify-between gap-1.5">
              <button
                type="button"
                onClick={handleToggleSpeak}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  speaking ? 'bg-emerald-600 text-slate-50' : 'atlas-surface-alt'
                }`}
              >
                {speaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                {speaking ? 'Stop Audio' : 'Listen (Hindi TTS)'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setBlurFacts((v) => !v);
                  setUnblurredIdx({});
                }}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  blurFacts
                    ? 'bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/40'
                    : 'atlas-surface-alt'
                }`}
              >
                {blurFacts ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                {blurFacts ? 'Blur On (M)' : 'Active Recall'}
              </button>

              <button
                type="button"
                onClick={() => setPictureQuizMode((v) => !v)}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  pictureQuizMode ? 'accent-btn' : 'atlas-surface-alt'
                }`}
              >
                Picture Quiz
              </button>
            </div>

            {/* Golden Memory Trick Banner */}
            <div className="rounded-xl bg-amber-500/14 border border-amber-500/40 p-3.5 space-y-1">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                GOLDEN MEMORY HOOK
              </div>
              <div className="font-hindi text-xs sm:text-sm text-[var(--ink-primary)] leading-relaxed">
                <RichFactText text={activeItem.memoryTrick} />
              </div>
            </div>

            {/* Exam Fact Sheet (Click-to-Unblur in Active Recall mode) */}
            <div className="space-y-2">
              {activeItem.facts.map((f, i) => {
                const isBlurred = blurFacts && !unblurredIdx[i];
                return (
                  <div
                    key={i}
                    onClick={() =>
                      blurFacts && setUnblurredIdx((p) => ({ ...p, [i]: true }))
                    }
                    className="paper-flashcard rounded-xl p-3 space-y-1 cursor-pointer"
                  >
                    <div className="font-hindi font-bold text-xs text-[var(--accent-primary)]">
                      {f.trigger}
                    </div>
                    <div
                      className={`font-hindi text-xs text-slate-800 leading-relaxed transition-all ${
                        isBlurred ? 'blur-sm select-none' : ''
                      }`}
                    >
                      <RichFactText text={f.detail} />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Confusing Twin Side-by-Side Comparison */}
            {activeItem.twinComparison && (
              <div className="rounded-xl border border-rose-500/35 bg-rose-500/8 p-3 space-y-2">
                <div className="text-[11px] font-bold uppercase text-rose-700 dark:text-rose-300">
                  Confusing Twins ({activeItem.twinComparison.twinTitle})
                </div>
                <div className="grid grid-cols-2 gap-2 text-[11px] font-hindi">
                  <div className="paper-flashcard rounded-lg p-2">
                    <div className="font-bold text-slate-950">{activeItem.twinComparison.leftLabel}</div>
                    <div className="text-slate-700 mt-0.5">{activeItem.twinComparison.leftFact}</div>
                  </div>
                  <div className="paper-flashcard rounded-lg p-2">
                    <div className="font-bold text-slate-950">{activeItem.twinComparison.rightLabel}</div>
                    <div className="text-slate-700 mt-0.5">{activeItem.twinComparison.rightFact}</div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 2. Live Gemini Visual Tutor */}
          <div className="no-print atlas-surface rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 font-display font-bold text-xs sm:text-sm text-[var(--accent-primary)]">
                <Sparkles className="w-4 h-4" />
                Gemini Visual Tutor (Live AI)
              </div>
              <button
                type="button"
                onClick={() => void askGeminiVisualTutor('इस विज़ुअल के 4 सबसे महत्वपूर्ण RRB NTPC परीक्षा तथ्य व एक मेमोरी ट्रिक बताएं।')}
                className="px-2.5 py-1 rounded-lg accent-btn text-[11px] font-bold cursor-pointer"
              >
                Ask Quick Summary
              </button>
            </div>

            <div className="flex gap-1.5">
              <input
                type="text"
                value={tutorInput}
                onChange={(e) => setTutorInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && tutorInput.trim()) {
                    void askGeminiVisualTutor(tutorInput);
                  }
                }}
                placeholder="Ask any doubt on this map or 3D model..."
                className="flex-1 px-3 py-1.5 rounded-lg atlas-surface-alt border border-[var(--border-subtle)] text-xs"
              />
              <button
                type="button"
                disabled={tutorLoading}
                onClick={() => void askGeminiVisualTutor()}
                className="px-3 py-1.5 rounded-lg accent-btn text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>

            {tutorOpen && (
              <div className="paper-flashcard rounded-xl p-3 text-xs font-hindi text-slate-800 max-h-56 overflow-y-auto whitespace-pre-wrap">
                {tutorLoading && !tutorReply ? (
                  'Generating visual tutor summary...'
                ) : (
                  <RichFactText text={tutorReply} />
                )}
              </div>
            )}
          </div>

          {/* 3. Bookmark Collection, Spaced Repetition (1d/3d/7d), Sticky Note & Studio Cross-Links */}
          <div className="no-print atlas-surface rounded-2xl p-4 space-y-3">
            {/* Bookmark Collection */}
            <div className="flex items-center gap-2">
              <select
                value={existingBookmark?.folder || bookmarkFolder}
                onChange={(e) => setBookmarkFolder(e.target.value)}
                aria-label="Bookmark collection folder"
                className="flex-1 px-2.5 py-1.5 rounded-lg atlas-surface-alt border border-[var(--border-subtle)] text-xs font-semibold"
              >
                {BOOKMARK_FOLDERS.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() =>
                  onBookmarkVisual(activeItem.id, existingBookmark?.folder || bookmarkFolder)
                }
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  existingBookmark
                    ? 'bg-amber-500 text-slate-950'
                    : 'atlas-surface-alt border border-[var(--border-strong)]'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                {existingBookmark ? 'Saved' : 'Save to Folder'}
              </button>
            </div>

            {/* 1d / 3d / 7d Spaced Repetition */}
            <div className="flex items-center justify-between gap-2 pt-1">
              <span className="text-[11px] font-bold text-[var(--ink-secondary)]">
                Spaced Review:
              </span>
              <div className="flex items-center gap-1.5">
                {(['1d', '3d', '7d'] as const).map((r) => {
                  const active = progress.visualConfidenceById?.[activeItem.id]?.rating === r;
                  return (
                    <button
                      key={r}
                      type="button"
                      onClick={() => onRateVisualConfidence(activeItem.id, activeItem.topicId, r)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                        active
                          ? 'bg-emerald-600 text-slate-50'
                          : 'atlas-surface-alt border border-[var(--border-subtle)]'
                      }`}
                    >
                      {r === '1d' ? '1d Hard' : r === '3d' ? '3d' : '7d Mastered'}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Personal Sticky Note */}
            <div className="space-y-1.5 pt-1 border-t border-[var(--border-subtle)]">
              <div className="flex items-center justify-between text-[11px] font-bold text-[var(--ink-secondary)]">
                <span className="inline-flex items-center gap-1">
                  <StickyNote className="w-3.5 h-3.5 text-amber-500" />
                  Personal Sticky Note
                </span>
                <button
                  type="button"
                  onClick={() => onSaveVisualNote(activeItem.id, noteDraft)}
                  className="text-[var(--accent-primary)] hover:underline cursor-pointer"
                >
                  Save Note
                </button>
              </div>
              <textarea
                rows={2}
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                onBlur={() => onSaveVisualNote(activeItem.id, noteDraft)}
                placeholder="Write your personal trick or note here (auto-saved)..."
                className="w-full px-2.5 py-1.5 rounded-lg atlas-surface-alt border border-[var(--border-subtle)] text-xs font-hindi resize-none"
              />
            </div>

            {/* Cross-links to Mind-Map, PPT & Full Practice */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => onJumpToTopic(activeItem.topicId, 'visual_vault')}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl atlas-surface-alt border border-[var(--border-subtle)] hover:border-[var(--accent-primary)] text-xs font-bold cursor-pointer"
              >
                <BrainCircuit className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                Mind-Map &amp; PPT
              </button>
              <button
                type="button"
                onClick={() => onJumpToTopic(activeItem.topicId, 'practice')}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl accent-btn text-xs font-bold cursor-pointer"
              >
                <Presentation className="w-3.5 h-3.5" />
                Chapter PYQs
              </button>
            </div>
          </div>
        </aside>
      </div>

      {/* ==================== CONNECTED PYQS STRIP & 5-Q RAPID VISUAL SPRINT ==================== */}
      <section className="no-print atlas-surface rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-bold uppercase text-[var(--accent-primary)]">
              Linked to 3,560 Official PYQs ({activeTopic?.titleEn})
            </div>
            <h3 className="font-display font-bold text-sm sm:text-base">
              Top Linked PYQs ({connectedPyqs.length})
            </h3>
          </div>

          {sprintQuestions.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setSprintIdx(0);
                setSprintAnswers({});
                setSprintOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl accent-btn text-xs font-bold shadow cursor-pointer"
            >
              <Zap className="w-4 h-4" />
              Play 5-Q Visual Sprint
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {connectedPyqs.slice(0, 4).map((q) => {
            const att = progress.attempts[q.id];
            const isExpanded = expandedPyqId === q.id;
            return (
              <div
                key={q.id}
                className="paper-flashcard rounded-xl p-3 text-left space-y-2 flex flex-col justify-between"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] font-mono-num text-slate-500">
                    <span>{q.setLabel}</span>
                    {att && (
                      <span className={att.correct ? 'text-emerald-700 font-bold' : 'text-rose-700 font-bold'}>
                        {att.correct ? 'Correct' : 'Review'}
                      </span>
                    )}
                  </div>
                  <div className="font-hindi text-xs font-semibold text-slate-900 line-clamp-3">
                    {q.question}
                  </div>
                  <div className="text-[11px] font-bold text-[var(--accent-primary)]">
                    Answer ({q.answerLetter}): {q.options[q.answerIndex]?.text}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-300/70">
                  <button
                    type="button"
                    onClick={() => setExpandedPyqId(isExpanded ? null : q.id)}
                    className="text-[11px] font-bold text-[var(--accent-primary)] hover:underline cursor-pointer"
                  >
                    {isExpanded ? 'Hide Solution' : '4-Fact & AI'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSprintIdx(0);
                      setSprintAnswers({});
                      setSprintOpen(true);
                    }}
                    className="text-[11px] font-bold text-[var(--accent-primary)] hover:underline cursor-pointer"
                  >
                    Sprint -&gt;
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {expandedPyqId &&
          (() => {
            const selQ = connectedPyqs.find((q) => q.id === expandedPyqId);
            if (!selQ) return null;
            const selSol = progress.customAiSolutions[selQ.id] || solutions[selQ.id];
            return (
              <div className="paper-flashcard rounded-xl p-4 space-y-3 border border-[var(--border-strong)]">
                <div className="flex items-start justify-between gap-2">
                  <div className="font-hindi font-bold text-sm text-slate-950">
                    {selQ.question}
                  </div>
                  <button
                    type="button"
                    onClick={() => setExpandedPyqId(null)}
                    className="text-xs font-bold text-slate-600 cursor-pointer shrink-0"
                  >
                    Close
                  </button>
                </div>
                <ShortSolutionBlock
                  question={selQ}
                  solution={selSol}
                  topicTitle={activeTopic?.titleEn || ''}
                  onSaveCustomSolution={onSaveCustomSolution}
                />
                <QuestionGeminiChat
                  question={selQ}
                  topicTitle={activeTopic?.titleEn || ''}
                  onSaveCustomSolution={onSaveCustomSolution}
                />
              </div>
            );
          })()}
      </section>

      {/* ==================== 5-Q VISUAL SPRINT INLINE MODAL ==================== */}
      {sprintOpen && sprintQuestions[sprintIdx] && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 flex items-center justify-center p-4 overflow-y-auto">
          <div className="atlas-surface max-w-2xl w-full rounded-2xl p-5 space-y-4 border border-[var(--border-strong)] shadow-2xl my-auto max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <span className="font-mono-num text-xs font-bold text-[var(--accent-primary)]">
                5-Q Visual Sprint · Q {sprintIdx + 1}/{sprintQuestions.length}
              </span>
              <button
                type="button"
                onClick={() => setSprintOpen(false)}
                className="p-1.5 rounded-lg atlas-surface-alt cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {(() => {
              const q = sprintQuestions[sprintIdx];
              const picked = sprintAnswers[q.id];
              const answered = picked !== undefined;
              const qSol = progress.customAiSolutions[q.id] || solutions[q.id];
              return (
                <div className="space-y-3">
                  <div className="paper-flashcard rounded-xl p-4 font-hindi font-bold text-sm text-slate-950">
                    {q.question}
                  </div>

                  <div className="space-y-2">
                    {q.options.map((opt, idx) => {
                      const isCorrect = idx === q.answerIndex;
                      const isPicked = picked === idx;
                      let cls = 'atlas-surface-alt border-[var(--border-subtle)]';
                      if (answered) {
                        if (isCorrect) cls = 'bg-emerald-600/20 border-emerald-500 text-emerald-800 dark:text-emerald-200';
                        else if (isPicked) cls = 'bg-rose-600/20 border-rose-500 text-rose-800 dark:text-rose-200';
                      }
                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={answered}
                          onClick={() => {
                            setSprintAnswers((p) => ({ ...p, [q.id]: idx }));
                            onAttemptPyq(q, idx);
                          }}
                          className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-hindi font-semibold cursor-pointer ${cls}`}
                        >
                          {['A', 'B', 'C', 'D'][idx]}. {opt.text}
                        </button>
                      );
                    })}
                  </div>

                  {answered && (
                    <div className="space-y-2.5 pt-1">
                      <ShortSolutionBlock
                        question={q}
                        solution={qSol}
                        topicTitle={activeTopic?.titleEn || ''}
                        onSaveCustomSolution={onSaveCustomSolution}
                        compact
                      />
                      <QuestionGeminiChat
                        question={q}
                        topicTitle={activeTopic?.titleEn || ''}
                        onSaveCustomSolution={onSaveCustomSolution}
                      />
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2">
                    <button
                      type="button"
                      disabled={sprintIdx === 0}
                      onClick={() => setSprintIdx((i) => Math.max(0, i - 1))}
                      className="px-3 py-1.5 rounded-lg atlas-surface-alt text-xs font-bold disabled:opacity-40 cursor-pointer"
                    >
                      Previous
                    </button>
                    {sprintIdx < sprintQuestions.length - 1 ? (
                      <button
                        type="button"
                        onClick={() => setSprintIdx((i) => i + 1)}
                        className="px-4 py-1.5 rounded-lg accent-btn text-xs font-bold cursor-pointer"
                      >
                        Next Question -&gt;
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setSprintOpen(false)}
                        className="px-4 py-1.5 rounded-lg bg-emerald-600 text-slate-50 text-xs font-bold cursor-pointer"
                      >
                        Finish Sprint
                      </button>
                    )}
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
};
