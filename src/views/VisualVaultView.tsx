import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BrainCircuit,
  Presentation,
  MapPin,
  Image as ImageIcon,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Play,
  Pause,
  SkipForward,
  EyeOff,
  Eye,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  Printer,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  BookOpenCheck,
  ExternalLink,
  X,
} from 'lucide-react';
import type {
  GkQuestion,
  MindMapBranch,
  MindMapLeaf,
  PptSlide,
  SubjectMeta,
  TopicMeta,
  UserProgress,
  VisualVaultTopic,
} from '../types/gk';
import { fetchWikiMediaCached, type WikiMediaResult } from '../lib/offlineCache';
import { SvgHotspotDiagram } from '../components/SvgHotspotDiagram';
import { CanvasMindMap } from '../components/CanvasMindMap';
import { RichFactText } from '../components/RichFactText';
import { FontScaleControl, SubjectIconCapsule } from '../lib/subjectIcons';
import type { FontScalePreset } from '../lib/studyPreferences';

interface Props {
  subjects: SubjectMeta[];
  topics: TopicMeta[];
  selectedTopicId: string;
  onSelectTopic: (topicId: string) => void;
  visualVault: Record<string, VisualVaultTopic>;
  questions: GkQuestion[];
  progress: UserProgress;
  fontScale: FontScalePreset;
  onChangeFontScale: (s: FontScalePreset) => void;
  onMarkDeckDone: (topicId: string) => void;
  onMarkMindMapDone: (topicId: string) => void;
  onMarkDiagramDone: (diagramId: string) => void;
  onLogVisualSlide: (topicId: string, label: string) => void;
  onSolveTopicPyqs: (topicId: string, subBlockOrder?: number) => void;
}

type VaultSubTab = 'mindmap' | 'ppt' | 'diagrams' | 'wiki_gallery';

export const VisualVaultView: React.FC<Props> = ({
  subjects,
  topics,
  selectedTopicId,
  onSelectTopic,
  visualVault,
  questions,
  progress,
  fontScale,
  onChangeFontScale,
  onMarkDeckDone,
  onMarkMindMapDone,
  onMarkDiagramDone,
  onLogVisualSlide,
  onSolveTopicPyqs,
}) => {
  const [subTab, setSubTab] = useState<VaultSubTab>('mindmap');

  // Mind-Map Studio states
  const [zoom, setZoom] = useState(1);
  const [focusedBranchId, setFocusedBranchId] = useState<string | null>(null);
  const [mindQuizMode, setMindQuizMode] = useState(false);
  const [revealedLeafIds, setRevealedLeafIds] = useState<Record<string, boolean>>({});
  const [teacherStep, setTeacherStep] = useState<number>(999); // 999 = show all
  const [teacherPlaying, setTeacherPlaying] = useState(false);
  const [inspectedNode, setInspectedNode] = useState<{
    title: string;
    detail: string;
    wikiQuery?: string;
    subBlockOrder?: number;
  } | null>(null);
  const [inspectorWiki, setInspectorWiki] = useState<WikiMediaResult | null>(null);

  // PPT Presenter states
  const [slideIdx, setSlideIdx] = useState(0);
  const [blurRecall, setBlurRecall] = useState(false);
  const [unblurredItems, setUnblurredItems] = useState<Record<string, boolean>>({});
  const [liveMcqPicks, setLiveMcqPicks] = useState<Record<string, number>>({});
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const pptStageRef = useRef<HTMLDivElement | null>(null);

  // Diagram state
  const [diagramIdx, setDiagramIdx] = useState(0);

  // Wiki Gallery states
  const [wikiItems, setWikiItems] = useState<WikiMediaResult[]>([]);
  const [wikiLoading, setWikiLoading] = useState(false);
  const [pictureQuiz, setPictureQuiz] = useState(false);
  const [revealedWiki, setRevealedWiki] = useState<Record<string, boolean>>({});
  const [lightboxItem, setLightboxItem] = useState<WikiMediaResult | null>(null);

  const topic = useMemo(
    () => topics.find((t) => t.id === selectedTopicId) || topics[0],
    [topics, selectedTopicId]
  );
  const subject = useMemo(
    () => subjects.find((s) => s.id === topic?.subjectId),
    [subjects, topic]
  );
  const vault = topic ? visualVault[topic.id] : undefined;

  // Reset per-topic states cleanly on chapter change
  useEffect(() => {
    setFocusedBranchId(null);
    setRevealedLeafIds({});
    setTeacherStep(999);
    setTeacherPlaying(false);
    setInspectedNode(null);
    setSlideIdx(0);
    setUnblurredItems({});
    setLiveMcqPicks({});
    setDiagramIdx(0);
    setRevealedWiki({});
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
    }
  }, [topic?.id]);

  // Step-by-step Teacher Draw playback
  useEffect(() => {
    if (!teacherPlaying || !vault) return;
    const totalBranches = vault.mindMap.branches.length;
    if (teacherStep >= totalBranches) {
      setTeacherPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setTeacherStep((s) => s + 1);
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [teacherPlaying, teacherStep, vault]);

  // Inspector Wikimedia fetch
  useEffect(() => {
    if (!inspectedNode?.wikiQuery) {
      setInspectorWiki(null);
      return;
    }
    let active = true;
    void fetchWikiMediaCached(inspectedNode.wikiQuery, 'hi').then((res) => {
      if (active) setInspectorWiki(res);
    });
    return () => {
      active = false;
    };
  }, [inspectedNode]);

  // Wiki Gallery preload for selected chapter
  useEffect(() => {
    if (subTab !== 'wiki_gallery' || !topic) return;
    let active = true;
    setWikiLoading(true);
    Promise.all(
      topic.wikiQueries.map((q) => fetchWikiMediaCached(q, 'hi'))
    ).then((results) => {
      if (!active) return;
      setWikiItems(results.filter((r): r is WikiMediaResult => Boolean(r)));
      setWikiLoading(false);
    });
    return () => {
      active = false;
    };
  }, [subTab, topic]);

  // Keyboard navigation in PPT Presenter
  useEffect(() => {
    if (subTab !== 'ppt' || !vault) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) {
        return;
      }
      if (e.key === 'ArrowRight') {
        setSlideIdx((i) => Math.min(vault.pptDeck.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        setSlideIdx((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [subTab, vault]);

  const activeSlide: PptSlide | undefined = vault?.pptDeck[slideIdx];
  const [slideWiki, setSlideWiki] = useState<WikiMediaResult | null>(null);

  useEffect(() => {
    if (subTab !== 'ppt' || !activeSlide?.wikiQuery) {
      setSlideWiki(null);
      return;
    }
    let active = true;
    void fetchWikiMediaCached(activeSlide.wikiQuery, 'hi').then((res) => {
      if (active) setSlideWiki(res);
    });
    return () => {
      active = false;
    };
  }, [subTab, activeSlide]);

  const handleToggleSpeak = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !activeSlide) {
      return;
    }
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const parts: string[] = [activeSlide.title, activeSlide.subtitle || ''];
    if (activeSlide.bullets) {
      for (const b of activeSlide.bullets) {
        parts.push(`${b.trigger}: ${b.fact}`);
      }
    }
    if (activeSlide.timelineSteps) {
      for (const st of activeSlide.timelineSteps) {
        parts.push(`${st.yearOrStep}, ${st.label}: ${st.note}`);
      }
    }
    if (activeSlide.blueprintStats) {
      for (const st of activeSlide.blueprintStats) {
        parts.push(`${st.label}: ${st.value}`);
      }
    }
    if (activeSlide.pyramidLevels) {
      for (const pl of activeSlide.pyramidLevels) {
        parts.push(`${pl.title}: ${pl.detail}`);
      }
    }
    if (activeSlide.pinCallouts) {
      for (const pc of activeSlide.pinCallouts) {
        parts.push(`${pc.num}: ${pc.label} — ${pc.fact}`);
      }
    }
    if (activeSlide.mnemonicBox) {
      parts.push(activeSlide.mnemonicBox.code);
      parts.push(...activeSlide.mnemonicBox.expanded);
    }
    const utter = new SpeechSynthesisUtterance(
      parts.join('. ').replace(/\*\*/g, '').replace(/\[\[|\]\]/g, '')
    );
    utter.lang = 'hi-IN';
    utter.rate = 0.96;
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
    setSpeaking(true);
  };

  const handleToggleFullscreen = () => {
    if (!pptStageRef.current) return;
    if (!document.fullscreenElement) {
      void pptStageRef.current.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      void document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  const chapterQuestions = useMemo(
    () => questions.filter((q) => q.topicId === topic?.id),
    [questions, topic]
  );

  if (!topic || !vault) {
    return null;
  }

  return (
    <div className="stage-enter space-y-5">
      {/* Chapter Selector & Top Sub-Tab Strip */}
      <section className="no-print atlas-surface rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <SubjectIconCapsule subjectId={topic.subjectId} topicId={topic.id} size="lg" />
            <div className="space-y-0.5">
              <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: subject?.accentLight }}>
                {subject?.nameEn} · VISUAL MEMORY VAULT
              </div>
              <h2 className="font-display font-bold text-lg sm:text-xl">
                {topic.titleEn}
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={topic.id}
              onChange={(e) => onSelectTopic(e.target.value)}
              aria-label="Select Chapter"
              className="px-3 py-2 rounded-xl atlas-surface-alt border border-[var(--border-strong)] text-xs font-semibold max-w-full sm:max-w-[270px]"
            >
              {subjects.map((s) => (
                <optgroup key={s.id} label={s.nameEn}>
                  {topics
                    .filter((t) => t.subjectId === s.id)
                    .map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.order}. {t.titleEn}
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>

            <FontScaleControl scale={fontScale} onChange={onChangeFontScale} />

            <button
              type="button"
              onClick={() => onSolveTopicPyqs(topic.id)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl accent-btn text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookOpenCheck className="w-4 h-4" />
              Solve {chapterQuestions.length} Chapter PYQs
            </button>
          </div>
        </div>

        {/* 4 Studio Sub-Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-1">
          {[
            { id: 'mindmap', label: 'A. Mind-Map Studio', icon: BrainCircuit },
            { id: 'ppt', label: `B. Infographic PPT (${vault.pptDeck.length} Slides)`, icon: Presentation },
            { id: 'diagrams', label: `C. Interactive Diagrams (${vault.diagrams.length})`, icon: MapPin },
            { id: 'wiki_gallery', label: 'D. Wikimedia Gallery & Quiz', icon: ImageIcon },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubTab(tab.id as VaultSubTab)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer border transition-colors ${
                  active
                    ? 'accent-btn border-transparent'
                    : 'atlas-surface-alt border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* ==================== SUB-TAB A: MIND-MAP STUDIO ==================== */}
      {subTab === 'mindmap' && (
        <section className="space-y-4">
          {/* Mind-Map Controls */}
          <div className="no-print atlas-surface rounded-xl p-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.75, +(z - 0.1).toFixed(2)))}
                className="p-2 rounded-lg atlas-surface-alt cursor-pointer"
                title="Zoom Out"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="font-mono-num text-xs font-bold px-1.5">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(1.4, +(z + 0.1).toFixed(2)))}
                className="p-2 rounded-lg atlas-surface-alt cursor-pointer"
                title="Zoom In"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setZoom(1);
                  setFocusedBranchId(null);
                  setTeacherStep(999);
                  setTeacherPlaying(false);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg atlas-surface-alt text-xs font-semibold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>

              {/* Step-by-Step Teacher Draw */}
              <button
                type="button"
                onClick={() => {
                  if (teacherPlaying) {
                    setTeacherPlaying(false);
                  } else {
                    if (teacherStep >= vault.mindMap.branches.length) setTeacherStep(1);
                    setTeacherPlaying(true);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg accent-btn text-xs font-bold cursor-pointer"
              >
                {teacherPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {teacherPlaying ? 'Pause Draw' : 'Step-by-Step Draw'}
              </button>
              {teacherStep < vault.mindMap.branches.length && (
                <button
                  type="button"
                  onClick={() => setTeacherStep((s) => s + 1)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg atlas-surface-alt text-xs font-semibold cursor-pointer"
                >
                  <SkipForward className="w-3.5 h-3.5" /> Next Step
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setMindQuizMode((v) => !v);
                  setRevealedLeafIds({});
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                  mindQuizMode
                    ? 'bg-amber-500/20 border-amber-500/50 text-amber-800 dark:text-amber-300'
                    : 'atlas-surface-alt border-[var(--border-subtle)]'
                }`}
              >
                {mindQuizMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                {mindQuizMode ? 'Quiz Mode Active' : 'Hide Leaves Quiz'}
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg atlas-surface-alt text-xs font-semibold cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" /> Print
              </button>

              <button
                type="button"
                onClick={() => onMarkMindMapDone(topic.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  progress.mindMapsDone[topic.id]
                    ? 'bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/40'
                    : 'bg-emerald-600 text-slate-50 hover:bg-emerald-700'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {progress.mindMapsDone[topic.id] ? 'Mind-Map Mastered' : 'Mark Completed'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
            {/* HTML5 Canvas Connector + Interactive Card Mind-Map (Zero SVG) */}
            <CanvasMindMap
              topic={topic}
              subject={subject}
              centerTopic={vault.mindMap.centerTopic}
              centerEmoji={vault.mindMap.centerEmoji}
              branches={vault.mindMap.branches}
              zoom={zoom}
              focusedBranchId={focusedBranchId}
              onFocusBranch={setFocusedBranchId}
              teacherStep={teacherStep}
              mindQuizMode={mindQuizMode}
              revealedLeafIds={revealedLeafIds}
              onRevealLeaf={(leafId) =>
                setRevealedLeafIds((p) => ({ ...p, [leafId]: true }))
              }
              onInspectNode={(node) => setInspectedNode(node)}
            />

            {/* Right Node Inspector Drawer */}
            <aside className="no-print xl:col-span-4 atlas-surface rounded-2xl p-4 space-y-3 sticky top-20">
              <div className="text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                Node Inspector &amp; Wikimedia Reference
              </div>

              {inspectedNode ? (
                <div className="space-y-3">
                  <div className="paper-flashcard rounded-xl p-3.5 space-y-1.5">
                    <h4 className="font-bold text-sm text-slate-950">
                      {inspectedNode.title}
                    </h4>
                    <div className="font-hindi text-xs text-slate-800 leading-relaxed">
                      <RichFactText text={inspectedNode.detail} />
                    </div>
                  </div>

                  {inspectorWiki?.thumbnailUrl && (
                    <div className="rounded-xl overflow-hidden border border-[var(--border-subtle)] bg-slate-900">
                      <img
                        src={inspectorWiki.thumbnailUrl}
                        alt={inspectorWiki.title}
                        className="w-full h-44 object-cover"
                      />
                      <div className="p-2.5 text-[11px] text-slate-200 space-y-1">
                        <div className="font-bold">{inspectorWiki.title}</div>
                        <p className="line-clamp-3 text-slate-300">
                          {inspectorWiki.summary}
                        </p>
                      </div>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => onSolveTopicPyqs(topic.id, inspectedNode.subBlockOrder)}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl accent-btn text-xs font-bold cursor-pointer"
                  >
                    <BookOpenCheck className="w-4 h-4" />
                    Solve Linked PYQs →
                  </button>
                </div>
              ) : (
                <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                  Click any branch or leaf node to inspect its detailed reference notes, Wikimedia visual, and direct PYQ drill.
                </p>
              )}
            </aside>
          </div>
        </section>
      )}

      {/* ==================== SUB-TAB B: INFOGRAPHIC PPT PRESENTER ==================== */}
      {subTab === 'ppt' && activeSlide && (
        <section
          ref={pptStageRef}
          className={`space-y-4 ${isFullscreen ? 'bg-[var(--bg-canvas)] p-6 overflow-y-auto' : ''}`}
        >
          {/* Presenter Toolbar */}
          <div className="no-print atlas-surface rounded-xl p-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <SubjectIconCapsule subjectId={topic.subjectId} topicId={topic.id} size="sm" />
              <span className="font-mono-num text-xs font-bold px-2.5 py-1 rounded-lg accent-soft-badge">
                Slide {slideIdx + 1} / {vault.pptDeck.length}
              </span>
              <span className="text-xs font-semibold text-[var(--ink-muted)] uppercase">
                {activeSlide.layout}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setBlurRecall((v) => !v);
                  setUnblurredItems({});
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                  blurRecall
                    ? 'bg-amber-500/20 border-amber-500/50 text-amber-800 dark:text-amber-300'
                    : 'atlas-surface-alt border-[var(--border-subtle)]'
                }`}
              >
                {blurRecall ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                {blurRecall ? 'Active Recall Blur On' : 'Blur-to-Reveal'}
              </button>

              <button
                type="button"
                onClick={handleToggleSpeak}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                  speaking
                    ? 'bg-emerald-600 text-slate-50 border-emerald-600'
                    : 'atlas-surface-alt border-[var(--border-subtle)]'
                }`}
              >
                {speaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                {speaking ? 'Stop Audio' : 'Listen (Hindi TTS)'}
              </button>

              <button
                type="button"
                onClick={handleToggleFullscreen}
                className="p-2 rounded-lg atlas-surface-alt cursor-pointer"
                title="Fullscreen"
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="p-2 rounded-lg atlas-surface-alt cursor-pointer"
                title="Print Handout"
              >
                <Printer className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onMarkDeckDone(topic.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  progress.visualDecksDone[topic.id]
                    ? 'bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/40'
                    : 'bg-emerald-600 text-slate-50 hover:bg-emerald-700'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {progress.visualDecksDone[topic.id] ? 'Deck Revised' : 'Mark Completed'}
              </button>
            </div>
          </div>

          {/* 16:9 Slide Stage */}
          <div className="atlas-surface rounded-2xl p-5 sm:p-8 min-h-[380px] flex flex-col justify-between gap-6 border border-[var(--border-strong)]">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                {activeSlide.badge && (
                  <div className="text-[11px] font-bold uppercase tracking-widest text-[var(--accent-primary)]">
                    {activeSlide.badge}
                  </div>
                )}
                {activeSlide.sourceRef && (
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/14 border border-amber-500/35 text-[11px] font-bold text-amber-800 dark:text-amber-300">
                    Source: {activeSlide.sourceRef}
                  </div>
                )}
              </div>
              <div>
                <h3 className="font-display font-extrabold text-xl sm:text-2xl leading-snug">
                  {activeSlide.title}
                </h3>
                {activeSlide.subtitle && (
                  <p className="font-hindi text-sm text-[var(--ink-secondary)] mt-1">
                    {activeSlide.subtitle}
                  </p>
                )}
              </div>

              {/* Archetype 1: CHAPTER BLUEPRINT & WEIGHTAGE */}
              {activeSlide.layout === 'blueprint' && (
                <div className="space-y-4 pt-1">
                  {activeSlide.blueprintStats && activeSlide.blueprintStats.length > 0 && (
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                      {activeSlide.blueprintStats.map((stat, i) => (
                        <div
                          key={i}
                          className="paper-flashcard rounded-xl p-3.5 border border-slate-300 space-y-1"
                        >
                          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                            {stat.label}
                          </div>
                          <div className="font-display font-extrabold text-lg text-slate-950">
                            {stat.value}
                          </div>
                          {stat.note && (
                            <div className="font-hindi text-[11px] text-slate-700">{stat.note}</div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                  {activeSlide.bullets && activeSlide.bullets.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      {activeSlide.bullets.map((b, i) => (
                        <div key={i} className="paper-flashcard rounded-xl p-3 space-y-0.5">
                          <div className="font-hindi font-bold text-xs text-[var(--accent-primary)]">
                            {b.trigger}
                          </div>
                          <div className="font-hindi-scaled-sm text-slate-800">
                            <RichFactText text={b.fact} />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Archetype 6: HIERARCHY / PYRAMID VISUAL CARD */}
              {activeSlide.layout === 'pyramid' && activeSlide.pyramidLevels && (
                <div className="space-y-2.5 pt-1 max-w-3xl mx-auto">
                  {activeSlide.pyramidLevels.map((lvl, i) => {
                    const k = `${activeSlide.id}_pyr_${i}`;
                    const isBlurred = blurRecall && !unblurredItems[k];
                    const widthPct = Math.min(100, 62 + i * 9);
                    return (
                      <div
                        key={k}
                        onClick={() =>
                          blurRecall && setUnblurredItems((p) => ({ ...p, [k]: true }))
                        }
                        style={{ width: `${widthPct}%` }}
                        className="mx-auto paper-flashcard rounded-xl px-4 py-3 border border-rose-500/30 cursor-pointer transition-all hover:border-rose-500"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono-num text-[11px] font-bold px-2 py-0.5 rounded bg-rose-600/12 text-rose-800">
                            {lvl.level}
                          </span>
                          <span className="font-hindi font-extrabold text-xs sm:text-sm text-slate-950">
                            {lvl.title}
                          </span>
                        </div>
                        <div
                          className={`font-hindi text-xs text-slate-800 mt-1 transition-all ${
                            isBlurred ? 'blur-sm select-none' : ''
                          }`}
                        >
                          <RichFactText text={lvl.detail} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Archetype 3 & Hero: NATIVE INFOGRAPHIC PLATE + HD PHOTO + PIN CALLOUTS */}
              {activeSlide.layout === 'hero' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start pt-2">
                  <div
                    className={`${
                      (activeSlide.infographicBlocks && activeSlide.infographicBlocks.length > 0) ||
                      slideWiki?.thumbnailUrl
                        ? 'lg:col-span-7'
                        : 'lg:col-span-12'
                    } space-y-2.5`}
                  >
                    {activeSlide.bullets?.map((b, i) => {
                      const k = `${activeSlide.id}_b_${i}`;
                      const isBlurred = blurRecall && !unblurredItems[k];
                      return (
                        <div
                          key={k}
                          onClick={() =>
                            blurRecall && setUnblurredItems((p) => ({ ...p, [k]: true }))
                          }
                          className="paper-flashcard rounded-xl p-3.5 space-y-1 cursor-pointer"
                        >
                          <div className="font-hindi font-bold text-xs sm:text-sm text-[var(--accent-primary)]">
                            {b.trigger}
                          </div>
                          <div
                            className={`font-hindi-scaled-sm text-slate-800 transition-all ${
                              isBlurred ? 'blur-sm select-none' : ''
                            }`}
                          >
                            <RichFactText text={b.fact} />
                          </div>
                        </div>
                      );
                    })}
                    {activeSlide.pinCallouts && activeSlide.pinCallouts.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                        {activeSlide.pinCallouts.map((pc, i) => {
                          const k = `${activeSlide.id}_pin_${i}`;
                          const isBlurred = blurRecall && !unblurredItems[k];
                          return (
                            <div
                              key={k}
                              onClick={() =>
                                blurRecall && setUnblurredItems((p) => ({ ...p, [k]: true }))
                              }
                              className="paper-flashcard rounded-xl p-2.5 space-y-0.5 cursor-pointer border border-slate-300"
                            >
                              <div className="flex items-center gap-1.5 font-hindi font-bold text-xs text-slate-950">
                                <span className="w-5 h-5 rounded accent-btn font-mono-num text-[10px] flex items-center justify-center shrink-0">
                                  {pc.num}
                                </span>
                                <span>{pc.label}</span>
                              </div>
                              <div
                                className={`font-hindi text-[11px] text-slate-700 transition-all ${
                                  isBlurred ? 'blur-sm select-none' : ''
                                }`}
                              >
                                <RichFactText text={pc.fact} />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                  {((activeSlide.infographicBlocks && activeSlide.infographicBlocks.length > 0) ||
                    slideWiki?.thumbnailUrl) && (
                    <div className="lg:col-span-5 space-y-3">
                      {slideWiki?.thumbnailUrl && (
                        <div className="rounded-xl overflow-hidden border border-[var(--border-strong)] bg-slate-950">
                          <img
                            src={slideWiki.thumbnailUrl}
                            alt={activeSlide.title}
                            className="w-full max-h-60 object-cover bg-slate-950"
                            referrerPolicy="no-referrer"
                          />
                          <div className="p-2.5 text-[11px] text-slate-300 flex items-center justify-between gap-2">
                            <span>
                              {slideWiki.title || activeSlide.title} · Wikimedia HD
                            </span>
                          </div>
                        </div>
                      )}
                      {activeSlide.infographicBlocks && activeSlide.infographicBlocks.length > 0 && (
                        <div className="rounded-xl border border-[var(--border-strong)] atlas-surface-alt p-3.5 space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                              Reference Infographic
                            </span>
                            {activeSlide.sourceRef && (
                              <span className="text-[10px] font-semibold text-amber-700 dark:text-amber-300 truncate max-w-[180px]">
                                {activeSlide.sourceRef}
                              </span>
                            )}
                          </div>
                          <div className="space-y-2">
                            {activeSlide.infographicBlocks.map((blk, bi) => {
                              const bk = `${activeSlide.id}_inf_${bi}`;
                              const isBlurred = blurRecall && !unblurredItems[bk];
                              return (
                                <div
                                  key={bk}
                                  onClick={() =>
                                    blurRecall && setUnblurredItems((p) => ({ ...p, [bk]: true }))
                                  }
                                  className="paper-flashcard rounded-lg p-2.5 border border-slate-300 cursor-pointer space-y-0.5"
                                >
                                  <div className="text-[11px] font-hindi font-bold text-slate-950">
                                    {blk.label}
                                  </div>
                                  <div
                                    className={`text-xs font-hindi font-extrabold text-[var(--accent-primary)] transition-all ${
                                      isBlurred ? 'blur-sm select-none' : ''
                                    }`}
                                  >
                                    {blk.value}
                                  </div>
                                  {blk.note && (
                                    <div className="text-[11px] font-hindi text-slate-700">
                                      <RichFactText text={blk.note} />
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Archetype 4: CHRONOLOGICAL DOMINO TIMELINE */}
              {activeSlide.layout === 'timeline' && activeSlide.timelineSteps && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 pt-2">
                  {activeSlide.timelineSteps.map((step, i) => {
                    const k = `${activeSlide.id}_tl_${i}`;
                    const isBlurred = blurRecall && !unblurredItems[k];
                    return (
                      <div
                        key={k}
                        onClick={() =>
                          blurRecall && setUnblurredItems((p) => ({ ...p, [k]: true }))
                        }
                        className="paper-flashcard rounded-xl p-4 space-y-2 cursor-pointer border border-amber-500/35"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono-num text-xs font-extrabold text-amber-700">
                            {step.yearOrStep}
                          </span>
                          <span className="font-mono-num text-[10px] font-bold text-slate-500">
                            #{i + 1}
                          </span>
                        </div>
                        <div className="font-hindi font-bold text-sm text-slate-950">
                          {step.label}
                        </div>
                        <div
                          className={`font-hindi text-xs text-slate-700 leading-relaxed transition-all ${
                            isBlurred ? 'blur-sm select-none' : ''
                          }`}
                        >
                          <RichFactText text={step.note} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Archetype 3 (Canvas/Map/Plate): ANATOMY / DIAGRAM */}
              {activeSlide.layout === 'anatomy' && activeSlide.diagramId && (
                <div>
                  {vault.diagrams
                    .filter((d) => d.id === activeSlide.diagramId)
                    .map((d) => (
                      <SvgHotspotDiagram key={d.id} diagram={d} />
                    ))}
                </div>
              )}

              {/* Archetype 2: INTERACTIVE BOOK MASTER TABLE MATRIX (per-cell blur recall) */}
              {activeSlide.layout === 'comparison' && activeSlide.compareCols && (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs sm:text-sm border-collapse paper-flashcard rounded-xl overflow-hidden">
                    <thead>
                      <tr className="bg-slate-800 text-slate-50">
                        <th className="p-3 text-left">Parameter</th>
                        <th className="p-3 text-left">{activeSlide.compareCols.leftTitle}</th>
                        <th className="p-3 text-left">{activeSlide.compareCols.rightTitle}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activeSlide.compareCols.rows.map((r, i) => {
                        const kl = `${activeSlide.id}_cmp_l_${i}`;
                        const kr = `${activeSlide.id}_cmp_r_${i}`;
                        const blurLeft = blurRecall && r.revealMask && !unblurredItems[kl];
                        const blurRight = blurRecall && r.revealMask && !unblurredItems[kr];
                        return (
                          <tr key={i} className="border-t border-slate-300">
                            <td className="p-3 font-hindi font-bold text-slate-900">{r.label}</td>
                            <td
                              onClick={() =>
                                blurRecall && setUnblurredItems((p) => ({ ...p, [kl]: true }))
                              }
                              className={`p-3 font-hindi text-slate-800 cursor-pointer transition-all ${
                                blurLeft ? 'blur-sm select-none' : ''
                              }`}
                            >
                              <RichFactText text={r.left} />
                            </td>
                            <td
                              onClick={() =>
                                blurRecall && setUnblurredItems((p) => ({ ...p, [kr]: true }))
                              }
                              className={`p-3 font-hindi text-slate-800 cursor-pointer transition-all ${
                                blurRight ? 'blur-sm select-none' : ''
                              }`}
                            >
                              <RichFactText text={r.right} />
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Archetype 7: SUPER-MNEMONIC & STORY HOOK */}
              {activeSlide.layout === 'mnemonic' && activeSlide.mnemonicBox && (
                <div className="space-y-3">
                  <div className="rounded-xl bg-amber-500/15 border border-amber-500/40 p-4 font-hindi font-extrabold text-base text-amber-900 dark:text-amber-200">
                    {activeSlide.mnemonicBox.code}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {activeSlide.mnemonicBox.expanded.map((line, i) => {
                      const k = `${activeSlide.id}_mn_${i}`;
                      const isBlurred = blurRecall && !unblurredItems[k];
                      return (
                        <div
                          key={k}
                          onClick={() =>
                            blurRecall && setUnblurredItems((p) => ({ ...p, [k]: true }))
                          }
                          className={`paper-flashcard rounded-xl p-3 font-hindi text-xs sm:text-sm cursor-pointer transition-all ${
                            isBlurred ? 'blur-sm select-none' : ''
                          }`}
                        >
                          <RichFactText text={line} />
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Archetype 5 & 8: CONFUSING TWINS (ROSE VS GOLD) & EXAM TRAP + LIVE 3-MCQ CHECK */}
              {activeSlide.layout === 'trap' && (
                <div className="space-y-4">
                  {activeSlide.trapPairs && activeSlide.trapPairs.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      {activeSlide.trapPairs.map((tp, i) => (
                        <React.Fragment key={i}>
                          <div className="rounded-xl bg-rose-500/10 border border-rose-500/35 p-4 space-y-1.5">
                            <div className="font-hindi font-bold text-xs text-rose-700 dark:text-rose-300">
                              {tp.confusedA}
                            </div>
                            <div className="font-hindi text-xs sm:text-sm leading-relaxed">
                              <RichFactText text={tp.factA} />
                            </div>
                          </div>
                          <div className="rounded-xl bg-amber-500/12 border border-amber-500/40 p-4 space-y-1.5">
                            <div className="font-hindi font-bold text-xs text-amber-800 dark:text-amber-300">
                              {tp.confusedB}
                            </div>
                            <div className="font-hindi text-xs sm:text-sm leading-relaxed">
                              <RichFactText text={tp.factB} />
                            </div>
                          </div>
                        </React.Fragment>
                      ))}
                    </div>
                  )}

                  {activeSlide.liveMcqs && activeSlide.liveMcqs.length > 0 && (
                    <div className="space-y-2.5 pt-2 border-t border-[var(--border-subtle)]">
                      <div className="text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                        Live PYQ Quick Check ({activeSlide.liveMcqs.length} Questions)
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {activeSlide.liveMcqs.map((mcq, mIdx) => {
                          const key = `${activeSlide.id}_mcq_${mIdx}`;
                          const picked = liveMcqPicks[key];
                          const answered = picked !== undefined;
                          return (
                            <div key={key} className="paper-flashcard rounded-xl p-3 space-y-2">
                              <div className="font-hindi font-bold text-xs text-slate-950">
                                {mIdx + 1}. {mcq.q}
                              </div>
                              <div className="space-y-1">
                                {mcq.options.map((opt, oIdx) => {
                                  const isRight = oIdx === mcq.answerIndex;
                                  const isPicked = picked === oIdx;
                                  return (
                                    <button
                                      key={oIdx}
                                      type="button"
                                      onClick={() =>
                                        setLiveMcqPicks((p) => ({ ...p, [key]: oIdx }))
                                      }
                                      className={`w-full text-left px-2 py-1 rounded text-[11px] font-hindi border cursor-pointer ${
                                        answered
                                          ? isRight
                                            ? 'bg-emerald-100 border-emerald-500 text-emerald-950 font-bold'
                                            : isPicked
                                              ? 'bg-rose-100 border-rose-500 text-rose-950'
                                              : 'bg-slate-200/40 border-slate-300 text-slate-600'
                                          : 'bg-slate-200/60 border-slate-300 hover:bg-rose-100/60'
                                      }`}
                                    >
                                      {['A', 'B', 'C', 'D'][oIdx]}. {opt}
                                    </button>
                                  );
                                })}
                              </div>
                              {answered && mcq.tip && (
                                <div className="text-[11px] font-hindi text-emerald-800 bg-emerald-500/10 rounded p-1.5">
                                  {mcq.tip}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Slide Prev / Next Controls */}
            <div className="no-print flex items-center justify-between pt-3 border-t border-[var(--border-subtle)]">
              <button
                type="button"
                disabled={slideIdx === 0}
                onClick={() => {
                  const next = Math.max(0, slideIdx - 1);
                  setSlideIdx(next);
                  onLogVisualSlide(topic.id, `${topic.titleEn} · Slide ${next + 1}`);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl atlas-surface-alt text-xs font-bold disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" /> Previous Slide
              </button>

              <span className="text-xs text-[var(--ink-muted)] hidden sm:inline">
                Use keyboard arrows (← / →) to switch slides
              </span>

              <button
                type="button"
                disabled={slideIdx >= vault.pptDeck.length - 1}
                onClick={() => {
                  const next = Math.min(vault.pptDeck.length - 1, slideIdx + 1);
                  setSlideIdx(next);
                  onLogVisualSlide(topic.id, `${topic.titleEn} · Slide ${next + 1}`);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl accent-btn text-xs font-bold disabled:opacity-40 cursor-pointer"
              >
                Next Slide <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Bottom Thumbnail Filmstrip */}
          <div className="no-print flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {vault.pptDeck.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setSlideIdx(idx);
                  onLogVisualSlide(topic.id, `${topic.titleEn} · Slide ${idx + 1}`);
                }}
                className={`px-3 py-2 rounded-xl text-left min-w-[165px] max-w-[185px] shrink-0 border transition-colors cursor-pointer ${
                  idx === slideIdx
                    ? 'accent-soft-badge font-bold'
                    : 'atlas-surface-alt border-[var(--border-subtle)] opacity-80 hover:opacity-100'
                }`}
              >
                <div className="font-mono-num text-[10px] uppercase text-[var(--accent-primary)]">
                  #{idx + 1} · {s.layout}
                </div>
                <div className="text-xs font-semibold truncate mt-0.5">{s.title}</div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* ==================== SUB-TAB C: INTERACTIVE HOTSPOT DIAGRAMS ==================== */}
      {subTab === 'diagrams' && (
        <section className="space-y-4">
          {vault.diagrams.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {vault.diagrams.map((d, i) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDiagramIdx(i)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                    i === diagramIdx ? 'accent-btn' : 'atlas-surface-alt'
                  }`}
                >
                  Diagram {i + 1}: {d.title}
                </button>
              ))}
            </div>
          )}

          {vault.diagrams[diagramIdx] && (
            <SvgHotspotDiagram
              diagram={vault.diagrams[diagramIdx]}
              isStudied={Boolean(progress.diagramsDone[vault.diagrams[diagramIdx].id])}
              onMarkStudied={onMarkDiagramDone}
            />
          )}
        </section>
      )}

      {/* ==================== SUB-TAB D: WIKIPEDIA GALLERY & PICTURE QUIZ ==================== */}
      {subTab === 'wiki_gallery' && (
        <section className="space-y-4">
          <div className="atlas-surface rounded-xl p-3 flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-semibold text-[var(--ink-secondary)]">
              Verified reference images from Wikipedia / Wikimedia Commons (cached offline after first load)
            </div>
            <button
              type="button"
              onClick={() => {
                setPictureQuiz((v) => !v);
                setRevealedWiki({});
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                pictureQuiz
                  ? 'bg-amber-500/20 border-amber-500/50 text-amber-800 dark:text-amber-300'
                  : 'atlas-surface-alt border-[var(--border-subtle)]'
              }`}
            >
              {pictureQuiz ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {pictureQuiz ? 'Picture Quiz Active' : 'Picture Quiz Mode'}
            </button>
          </div>

          {wikiLoading ? (
            <div className="atlas-surface rounded-2xl p-8 text-center text-sm text-[var(--ink-muted)]">
              Loading Wikimedia Commons visuals...
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {wikiItems.map((item) => {
                const hidden = pictureQuiz && !revealedWiki[item.query];
                return (
                  <article
                    key={item.query}
                    className="atlas-surface rounded-2xl overflow-hidden flex flex-col justify-between"
                  >
                    {item.thumbnailUrl ? (
                      <button
                        type="button"
                        onClick={() => setLightboxItem(item)}
                        className="w-full h-48 bg-slate-900 overflow-hidden cursor-pointer"
                      >
                        <img
                          src={item.thumbnailUrl}
                          alt={hidden ? 'Picture Quiz' : item.title}
                          className="w-full h-full object-cover hover:scale-105 transition-transform"
                        />
                      </button>
                    ) : (
                      <div className="h-32 bg-slate-800/40 flex items-center justify-center text-xs text-[var(--ink-muted)]">
                        Text summary available (image unavailable)
                      </div>
                    )}

                    <div className="p-4 space-y-2">
                      {hidden ? (
                        <button
                          type="button"
                          onClick={() =>
                            setRevealedWiki((p) => ({ ...p, [item.query]: true }))
                          }
                          className="w-full px-3 py-2 rounded-lg bg-amber-500/20 border border-amber-500/40 text-xs font-bold text-amber-800 dark:text-amber-200 cursor-pointer"
                        >
                          Identify: Click to reveal answer
                        </button>
                      ) : (
                        <>
                          <h4 className="font-display font-bold text-sm">{item.title}</h4>
                          <p className="font-hindi text-xs text-[var(--ink-secondary)] line-clamp-3">
                            {item.summary}
                          </p>
                          <div className="flex items-center justify-between pt-2 text-[11px]">
                            <span className="text-[var(--ink-muted)]">{item.attribution}</span>
                            {item.pageUrl && (
                              <a
                                href={item.pageUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-[var(--accent-primary)] font-semibold hover:underline"
                              >
                                Wiki <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Strip: PYQs from this chapter */}
          <div className="atlas-surface rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs">
              <strong>{chapterQuestions.length} official PYQs linked to this visual chapter</strong> are ready in Practice mode.
            </div>
            <button
              type="button"
              onClick={() => onSolveTopicPyqs(topic.id)}
              className="px-4 py-2 rounded-xl accent-btn text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
            >
              Start Practice →
            </button>
          </div>
        </section>
      )}

      {/* Lightbox Modal */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/85 flex items-center justify-center p-4"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="atlas-surface max-w-2xl w-full rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border-subtle)]">
              <h4 className="font-bold text-sm">{lightboxItem.title}</h4>
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                className="p-1 rounded hover:bg-slate-500/15 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {lightboxItem.thumbnailUrl && (
              <img
                src={lightboxItem.thumbnailUrl}
                alt={lightboxItem.title}
                className="w-full max-h-[60vh] object-contain bg-slate-950"
              />
            )}
            <div className="p-4 text-xs font-hindi text-[var(--ink-secondary)]">
              {lightboxItem.summary}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
