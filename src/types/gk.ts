export type SubjectId =
  | 'history'
  | 'polity'
  | 'geography'
  | 'biology'
  | 'physics_chem'
  | 'economy_comp'
  | 'static_gk'
  | 'current_affairs';

export interface SubjectMeta {
  id: SubjectId;
  nameHi: string;
  nameEn: string;
  tagline: string;
  accentLight: string;
  accentDark: string;
  bgTintLight: string;
  bgTintDark: string;
  borderLight: string;
  borderDark: string;
  roiRank: number;
}

export interface TopicMeta {
  id: string;
  subjectId: SubjectId;
  order: number;
  roiPriority: number;
  titleHi: string;
  titleEn: string;
  storyArc: string;
  subBlocks: {
    order: number;
    title: string;
    primerSummary: string;
  }[];
  wikiQueries: string[];
}

export interface GkOption {
  text: string;
  images?: string[];
}

export interface GkQuestion {
  id: string;
  examYear: '2024' | '2025' | '2026';
  date: string;
  shiftTime: string;
  setNum: number;
  qNum: number;
  setLabel: string;
  sourcePage: number;
  subjectId: SubjectId;
  topicId: string;
  subBlockOrder: number;
  subBlockTitle: string;
  primerSummary: string;
  question: string;
  questionImages: string[];
  options: GkOption[];
  answerIndex: number;
  answerLetter: 'A' | 'B' | 'C' | 'D';
  repeatCount: number;
  repeatedShifts: string[];
  visualRefId: string;
  isMarathiSource?: boolean;
  isExpected2026?: boolean;
  weightageBadge?: string;
  sisterFactHint?: string;
}

export interface GkSolution {
  id: string;
  verifiedFact: boolean;
  memoryHook: string;
  storyBreakdown: string;
  whyNotOthers: [string, string, string, string];
  connectedRule: string;
}

export interface MindMapLeaf {
  id: string;
  emoji: string;
  hook: string;
  detail: string;
  wikiQuery?: string;
  subBlockOrder?: number;
}

export interface MindMapBranch {
  id: string;
  title: string;
  emoji: string;
  color: string;
  summary: string;
  wikiQuery?: string;
  leaves: MindMapLeaf[];
}

export type SlideLayoutType =
  | 'hero'
  | 'timeline'
  | 'comparison'
  | 'anatomy'
  | 'mnemonic'
  | 'trap'
  | 'blueprint'
  | 'pyramid';

export type SlideArchetype =
  | 'blueprint'
  | 'master_table'
  | 'visual_pins'
  | 'timeline'
  | 'contrast_twins'
  | 'pyramid'
  | 'mnemonic'
  | 'exam_trap';

export interface PptSlide {
  id: string;
  layout: SlideLayoutType;
  archetype?: SlideArchetype;
  title: string;
  subtitle?: string;
  badge?: string;
  sourceRef?: string;
  infographicBlocks?: { label: string; value: string; note?: string }[];
  blueprintStats?: { label: string; value: string; note?: string }[];
  bullets?: { trigger: string; fact: string; revealMask?: boolean }[];
  timelineSteps?: { yearOrStep: string; label: string; note: string }[];
  compareCols?: {
    leftTitle: string;
    rightTitle: string;
    rows: { label: string; left: string; right: string; revealMask?: boolean }[];
  };
  pyramidLevels?: { level: string; title: string; detail: string; color?: string }[];
  pinCallouts?: { num: number; x: number; y: number; label: string; fact: string }[];
  liveMcqs?: { q: string; options: string[]; answerIndex: number; tip: string }[];
  wikiQuery?: string;
  diagramId?: string;
  mnemonicBox?: { code: string; expanded: string[] };
  trapPairs?: { confusedA: string; factA: string; confusedB: string; factB: string }[];
}

export interface HotspotPin {
  id: string;
  num: number;
  x: number; // 0..100 percent in viewBox 800x460
  y: number;
  label: string;
  fact: string;
}

export interface VisualDiagramSpec {
  id: string;
  title: string;
  subtitle: string;
  svgTemplate:
    | 'heart'
    | 'brain'
    | 'cell'
    | 'india_rivers'
    | 'atmosphere'
    | 'parliament'
    | 'rights_matrix'
    | 'optics_lenses'
    | 'periodic_trends'
    | 'freedom_timeline'
    | 'indus_sites'
    | 'solar_system';
  pins: HotspotPin[];
}

export interface MicroTopicBullet {
  trigger: string;
  anchor: string;
}

export interface MicroTopicCard {
  id: string;
  order: number;
  title: string;
  bullets: MicroTopicBullet[];
  wikiQuery?: string;
  sourceRef?: string;
}

export interface TimelineFactItem {
  id: string;
  topicId: string;
  subjectId: SubjectId;
  marker: string;
  title: string;
  fact: string;
}

export interface VisualVaultTopic {
  topicId: string;
  mindMap: {
    centerTopic: string;
    centerEmoji: string;
    branches: MindMapBranch[];
  };
  pptDeck: PptSlide[];
  diagrams: VisualDiagramSpec[];
  microTopics: MicroTopicCard[];
  timelineFacts: TimelineFactItem[];
}

export interface GkDatasetMeta {
  generatedAt: string;
  totalQuestions: number;
  count2025: number;
  count2024: number;
  sets2025: number;
  sets2024: number;
  excluded: {
    id: string;
    examYear: string;
    setNum: number;
    qNum: number;
    sourcePage: number;
    reason: string;
    rawPreview?: string;
  }[];
  sourceBooks: {
    id: string;
    title: string;
    subtitle: string;
    filePath: string;
    shiftCount: number;
    year: string;
    role?: 'pyq' | 'book';
    pages?: number;
    sizeMB?: number;
    subject?: string;
  }[];
}

export interface GkQuestionsPayload {
  meta: GkDatasetMeta;
  subjects: SubjectMeta[];
  topics: TopicMeta[];
  questions: GkQuestion[];
}

export interface QuestionAttempt {
  questionId: string;
  topicId: string;
  subjectId: SubjectId;
  selectedIndex: number;
  correct: boolean;
  attemptCount: number;
  wrongCount: number;
  lastMode: 'practice' | 'rapid' | 'mock' | 'observatory';
  timeSpentSec?: number;
  updatedAt: number;
  lastWrongAt?: number;
}

export interface MockHistoryEntry {
  id: string;
  mode: 'chapter' | 'subject' | 'cbt1_official';
  scopeId: string;
  scopeTitle: string;
  totalQuestions: number;
  correctCount: number;
  wrongCount: number;
  unansweredCount: number;
  netScore: number;
  accuracyPct: number;
  durationSec: number;
  createdAt: number;
}

export interface ConfidenceEntry {
  itemId: string;
  kind: 'microtopic' | 'question';
  topicId: string;
  rating: '1d' | '3d' | '7d';
  updatedAt: number;
  dueAt: number;
}

export interface DailyActivityEvent {
  id: string;
  ts: number;
  mode: 'practice' | 'rapid' | 'mock' | 'visual' | 'revision' | 'gemini';
  topicId?: string;
  label: string;
  correct?: boolean;
}

export interface DailyActivityRecord {
  date: string; // YYYY-MM-DD
  activeSeconds: number;
  questionsSolved: number;
  correctCount: number;
  wrongCount: number;
  rapidSetsDone: number;
  mocksDone: number;
  visualSlidesViewed: number;
  revisionCardsCleared: number;
  geminiDoubts: number;
  topicsTouched: string[];
  firstActiveAt?: number;
  lastActiveAt?: number;
  events: DailyActivityEvent[];
}

export interface VisualBookmarkItem {
  id: string;
  folder: string;
  addedAt: number;
}

export interface VisualQuizScore {
  score: number;
  total: number;
  bestPct: number;
  lastPlayedAt: number;
}

export interface AttemptDiagnosticItem {
  questionId: string;
  microConcept: string;
  testedSkill: string;
  status: 'weak' | 'strong' | 'needs_review';
  diagnosis: string;
  rootCause: string;
  actionableFix: string;
}

export interface UserProgress {
  attempts: Record<string, QuestionAttempt>;
  bookmarks: Record<string, number>;
  round1Done: Record<string, boolean>;
  round2Done: Record<string, boolean>;
  completedTopics: Record<string, boolean>;
  rapidSetsCompleted: Record<string, number[]>;
  rapidCursorByTopic: Record<string, { setIndex: number; qIndex: number }>;
  rapidResume: { topicId: string; setIndex: number; qIndex: number } | null;
  mockSeenByTopic: Record<string, string[]>;
  mockHistory: MockHistoryEntry[];
  visualDecksDone: Record<string, boolean>;
  mindMapsDone: Record<string, boolean>;
  diagramsDone: Record<string, boolean>;
  confidenceQueue: Record<string, ConfidenceEntry>;
  dailyActivity: Record<string, DailyActivityRecord>;
  highRoiOrder: boolean;
  customAiSolutions: Record<string, GkSolution>;
  customAiDiagnostics: Record<
    string,
    {
      signature: string;
      generatedAt: number;
      confusions: { pair: string; fix: string; topicId?: string }[];
      diagnostics?: AttemptDiagnosticItem[];
    }
  >;
  visualsExploredIds: string[];
  visualConfidenceById: Record<string, ConfidenceEntry>;
  visualBookmarks: VisualBookmarkItem[];
  visualNotesById: Record<string, string>;
  visualQuizScores: Record<string, VisualQuizScore>;
  updatedAt: number;
}

export type WorkspaceTab =
  | 'learning_path'
  | 'visual_gallery'
  | 'visual_vault'
  | 'revision'
  | 'practice'
  | 'rapid_10'
  | 'cbt_mocks'
  | 'diagnostics'
  | 'timelines'
  | 'solutions_bank'
  | 'daily_log';

