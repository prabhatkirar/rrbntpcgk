import fs from 'node:fs';
import path from 'node:path';
import { SUBJECTS, TOPICS } from './gkCatalog';
import type { RawMockSpec } from './mock2026/types';
import { BANK_HISTORY } from './mock2026/bankHistory';
import { BANK_POLITY } from './mock2026/bankPolity';
import { BANK_GEO } from './mock2026/bankGeo';
import { BANK_BIO } from './mock2026/bankBio';
import { BANK_PHYS_CHEM } from './mock2026/bankPhysChem';
import { BANK_ECO_COMP } from './mock2026/bankEcoComp';
import { BANK_STATIC_GK } from './mock2026/bankStaticGk';
import { BANK_CURRENT_AFFAIRS } from './mock2026/bankCurrentAffairs';
import type {
  GkQuestion,
  GkQuestionsPayload,
  GkSolution,
  SubjectId,
  TopicMeta,
} from '../src/types/gk';

const ROOT = process.cwd();
const PYQ_PATH = path.join(ROOT, 'public/data/gk_questions.json');
const MOCK_DATASET_OUT = path.join(ROOT, 'public/data/mock_2026_dataset.json');
const MOCK_SOLUTIONS_OUT = path.join(ROOT, 'public/data/mock_2026_solutions.json');

const OFFICIAL_SET_COUNT = 11;
const BLUEPRINT: Record<SubjectId, number> = {
  history: 5,
  polity: 7,
  geography: 5,
  biology: 2,
  physics_chem: 3,
  economy_comp: 4,
  static_gk: 7,
  current_affairs: 7,
};

const SUBJECT_ORDER: SubjectId[] = [
  'history',
  'polity',
  'geography',
  'biology',
  'physics_chem',
  'economy_comp',
  'static_gk',
  'current_affairs',
];

const STOP_WORDS = new Set([
  'निम्नलिखित',
  'में',
  'से',
  'किस',
  'किसने',
  'किसको',
  'किसका',
  'किसकी',
  'किसके',
  'किसे',
  'कौन',
  'सा',
  'सी',
  'से',
  'क्या',
  'कब',
  'कहाँ',
  'कहां',
  'के',
  'का',
  'की',
  'को',
  'पर',
  'और',
  'या',
  'है',
  'हैं',
  'था',
  'थी',
  'थे',
  'होता',
  'होती',
  'होते',
  'दिया',
  'गया',
  'गई',
  'किया',
  'जाता',
  'जाती',
  'स्थित',
  'संबंधित',
  'लिए',
  'द्वारा',
  'एक',
  'यह',
  'वह',
  'अंतर्गत',
  'तहत',
  'रूप',
  'मुख्य',
  'प्रमुख',
  'भारत',
  'भारतीय',
  'which',
  'what',
  'where',
  'when',
  'who',
  'the',
  'of',
  'in',
  'and',
  'to',
  'is',
  'are',
  'for',
  'with',
  'from',
]);

function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/[?"'“”‘’.,:;!()[\]{}<>/\\|—–\-।]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getContentWords(text: string): Set<string> {
  const tokens = normalizeText(text)
    .split(' ')
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w));
  return new Set(tokens);
}

function getChar3Grams(text: string): Set<string> {
  const compact = normalizeText(text).replace(/\s+/g, '');
  const grams = new Set<string>();
  if (compact.length < 3) {
    if (compact.length > 0) grams.add(compact);
    return grams;
  }
  for (let i = 0; i <= compact.length - 3; i++) {
    grams.add(compact.slice(i, i + 3));
  }
  return grams;
}

function jaccard(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let inter = 0;
  const [small, large] = a.size <= b.size ? [a, b] : [b, a];
  for (const item of small) {
    if (large.has(item)) inter++;
  }
  return inter / (a.size + b.size - inter);
}

interface SimilarityHit {
  mockTopicId: string;
  mockQuestion: string;
  mockAnswer: string;
  targetId: string;
  targetQuestion: string;
  targetAnswer: string;
  wordSim: number;
  gramSim: number;
  sameAnswer: boolean;
}

function pickSubBlockIndex(topic: TopicMeta, indexInTopic: number, totalInTopic: number): number {
  const count = topic.subBlocks.length || 1;
  return Math.min(count - 1, Math.floor((indexInTopic * count) / Math.max(1, totalInTopic)));
}

function main() {
  const allRaw: RawMockSpec[] = [
    ...BANK_HISTORY,
    ...BANK_POLITY,
    ...BANK_GEO,
    ...BANK_BIO,
    ...BANK_PHYS_CHEM,
    ...BANK_ECO_COMP,
    ...BANK_STATIC_GK,
    ...BANK_CURRENT_AFFAIRS,
  ];

  console.log(`Loaded raw mock specs: ${allRaw.length}`);

  const topicMap = new Map<string, TopicMeta>(TOPICS.map((t) => [t.id, t]));

  // 1. Validate every topic exists, options are 4 distinct items, and all 42 topics have >= 10 Qs
  const byTopic = new Map<string, RawMockSpec[]>();
  for (const t of TOPICS) byTopic.set(t.id, []);

  for (let idx = 0; idx < allRaw.length; idx++) {
    const spec = allRaw[idx];
    const t = topicMap.get(spec.topicId);
    if (!t) {
      throw new Error(`Unknown topicId "${spec.topicId}" at raw index ${idx}`);
    }
    if (!spec.options || spec.options.length !== 4) {
      throw new Error(`Question "${spec.question}" does not have 4 options`);
    }
    const normOpts = spec.options.map((o) => normalizeText(o));
    if (new Set(normOpts).size < 4) {
      throw new Error(`Duplicate option text in question "${spec.question}" (${spec.topicId})`);
    }
    if (spec.answerIndex < 0 || spec.answerIndex > 3) {
      throw new Error(`Invalid answerIndex in "${spec.question}"`);
    }
    if (!spec.whyNotOthers || spec.whyNotOthers.length !== 4) {
      throw new Error(`Invalid whyNotOthers in "${spec.question}"`);
    }
    byTopic.get(spec.topicId)!.push(spec);
  }

  const underMinTopics: string[] = [];
  for (const t of TOPICS) {
    const count = byTopic.get(t.id)?.length ?? 0;
    if (count < 10) {
      underMinTopics.push(`${t.id} (${count})`);
    }
  }
  if (underMinTopics.length > 0) {
    throw new Error(`Topics below minimum 10 questions: ${underMinTopics.join(', ')}`);
  }
  console.log(`All ${TOPICS.length} topics verified (>= 10 questions per topic).`);

  // 2. Load existing 3,560 PYQs for strict Cross-Mode Similarity & Dedup Guard
  const pyqRaw = JSON.parse(fs.readFileSync(PYQ_PATH, 'utf8')) as GkQuestionsPayload;
  const pyqIndexed = pyqRaw.questions.map((q) => {
    const ansText = q.options[q.answerIndex]?.text ?? '';
    return {
      id: q.id,
      question: q.question,
      normQuestion: normalizeText(q.question),
      normAnswer: normalizeText(ansText),
      answerText: ansText,
      words: getContentWords(q.question),
      grams: getChar3Grams(q.question),
    };
  });

  const pyqHits: SimilarityHit[] = [];
  const internalHits: SimilarityHit[] = [];

  const mockIndexed = allRaw.map((spec, idx) => {
    const ansText = spec.options[spec.answerIndex];
    return {
      idx,
      spec,
      normQuestion: normalizeText(spec.question),
      normAnswer: normalizeText(ansText),
      answerText: ansText,
      words: getContentWords(spec.question),
      grams: getChar3Grams(spec.question),
    };
  });

  // Check against 3,560 PYQs
  for (const m of mockIndexed) {
    for (const p of pyqIndexed) {
      if (m.normQuestion === p.normQuestion) {
        pyqHits.push({
          mockTopicId: m.spec.topicId,
          mockQuestion: m.spec.question,
          mockAnswer: m.answerText,
          targetId: p.id,
          targetQuestion: p.question,
          targetAnswer: p.answerText,
          wordSim: 1,
          gramSim: 1,
          sameAnswer: m.normAnswer === p.normAnswer,
        });
        continue;
      }
      const wordSim = jaccard(m.words, p.words);
      if (wordSim < 0.45) continue;
      const gramSim = jaccard(m.grams, p.grams);
      const sameAnswer =
        m.normAnswer.length > 1 &&
        p.normAnswer.length > 1 &&
        (m.normAnswer === p.normAnswer ||
          (m.normAnswer.length > 4 && p.normAnswer.includes(m.normAnswer)) ||
          (p.normAnswer.length > 4 && m.normAnswer.includes(p.normAnswer)));

      if (gramSim > 0.62 || (wordSim > 0.62 && sameAnswer)) {
        pyqHits.push({
          mockTopicId: m.spec.topicId,
          mockQuestion: m.spec.question,
          mockAnswer: m.answerText,
          targetId: p.id,
          targetQuestion: p.question,
          targetAnswer: p.answerText,
          wordSim,
          gramSim,
          sameAnswer,
        });
      }
    }
  }

  // Check internal duplicates within the 522 mock bank
  for (let i = 0; i < mockIndexed.length; i++) {
    const a = mockIndexed[i];
    for (let j = i + 1; j < mockIndexed.length; j++) {
      const b = mockIndexed[j];
      if (a.normQuestion === b.normQuestion) {
        internalHits.push({
          mockTopicId: a.spec.topicId,
          mockQuestion: a.spec.question,
          mockAnswer: a.answerText,
          targetId: `mock#${j}(${b.spec.topicId})`,
          targetQuestion: b.spec.question,
          targetAnswer: b.answerText,
          wordSim: 1,
          gramSim: 1,
          sameAnswer: a.normAnswer === b.normAnswer,
        });
        continue;
      }
      const wordSim = jaccard(a.words, b.words);
      if (wordSim < 0.5) continue;
      const gramSim = jaccard(a.grams, b.grams);
      const sameAnswer = a.normAnswer === b.normAnswer;
      if (gramSim > 0.65 || (wordSim > 0.65 && sameAnswer)) {
        internalHits.push({
          mockTopicId: a.spec.topicId,
          mockQuestion: a.spec.question,
          mockAnswer: a.answerText,
          targetId: `mock#${j}(${b.spec.topicId})`,
          targetQuestion: b.spec.question,
          targetAnswer: b.answerText,
          wordSim,
          gramSim,
          sameAnswer,
        });
      }
    }
  }

  if (pyqHits.length > 0 || internalHits.length > 0) {
    console.error(`\nDEDUP GUARD FAILED!`);
    console.error(`PYQ overlap hits: ${pyqHits.length}`);
    for (const h of pyqHits.slice(0, 25)) {
      console.error(
        `  [PYQ ${h.targetId}] (${h.mockTopicId}) word=${h.wordSim.toFixed(2)} gram=${h.gramSim.toFixed(2)} sameAns=${h.sameAnswer}\n` +
          `    MOCK: ${h.mockQuestion} -> ${h.mockAnswer}\n` +
          `    PYQ : ${h.targetQuestion} -> ${h.targetAnswer}`
      );
    }
    console.error(`Internal mock overlap hits: ${internalHits.length}`);
    for (const h of internalHits.slice(0, 25)) {
      console.error(
        `  [INT ${h.targetId}] (${h.mockTopicId}) word=${h.wordSim.toFixed(2)} gram=${h.gramSim.toFixed(2)} sameAns=${h.sameAnswer}\n` +
          `    A: ${h.mockQuestion} -> ${h.mockAnswer}\n` +
          `    B: ${h.targetQuestion} -> ${h.targetAnswer}`
      );
    }
    process.exit(1);
  }
  console.log(`Dedup Guard PASSED: 0% overlap with ${pyqIndexed.length} PYQs and 0 internal duplicates.`);

  // 3. Round-robin interleave topics inside each subject so Official Sets #1..#11 are maximally diverse
  const subjectQueues = new Map<SubjectId, RawMockSpec[]>();
  for (const subj of SUBJECT_ORDER) {
    const subjTopics = TOPICS.filter((t) => t.subjectId === subj);
    const interleaved: RawMockSpec[] = [];
    const maxLen = Math.max(...subjTopics.map((t) => byTopic.get(t.id)!.length));
    for (let row = 0; row < maxLen; row++) {
      for (const t of subjTopics) {
        const list = byTopic.get(t.id)!;
        if (row < list.length) {
          interleaved.push(list[row]);
        }
      }
    }
    subjectQueues.set(subj, interleaved);
  }

  // Verify blueprint capacity
  for (const subj of SUBJECT_ORDER) {
    const needed = BLUEPRINT[subj] * OFFICIAL_SET_COUNT;
    const have = subjectQueues.get(subj)!.length;
    if (have < needed) {
      throw new Error(`Subject ${subj} needs ${needed} Qs for ${OFFICIAL_SET_COUNT} sets, has ${have}`);
    }
  }

  interface AssignedItem {
    spec: RawMockSpec;
    setNum: number;
    qNum: number;
  }
  const assigned: AssignedItem[] = [];
  const cursors = new Map<SubjectId, number>(SUBJECT_ORDER.map((s) => [s, 0]));

  // Build 11 Official 40-Q CBT-1 Mock Sets
  for (let setNum = 1; setNum <= OFFICIAL_SET_COUNT; setNum++) {
    let qNum = 1;
    for (const subj of SUBJECT_ORDER) {
      const quota = BLUEPRINT[subj];
      const queue = subjectQueues.get(subj)!;
      const cur = cursors.get(subj)!;
      for (let k = 0; k < quota; k++) {
        assigned.push({
          spec: queue[cur + k],
          setNum,
          qNum: qNum++,
        });
      }
      cursors.set(subj, cur + quota);
    }
  }

  // Remaining questions go into setNum = 0 (Chapter Pool)
  let poolQNum = 1;
  for (const subj of SUBJECT_ORDER) {
    const queue = subjectQueues.get(subj)!;
    const cur = cursors.get(subj)!;
    for (let i = cur; i < queue.length; i++) {
      assigned.push({
        spec: queue[i],
        setNum: 0,
        qNum: poolQNum++,
      });
    }
  }

  // Track position inside each topic for deterministic subBlock assignment
  const topicTotalCounts = new Map<string, number>();
  for (const [tid, list] of byTopic.entries()) {
    topicTotalCounts.set(tid, list.length);
  }
  const topicCursor = new Map<string, number>();

  const questions: GkQuestion[] = [];
  const solutions: Record<string, GkSolution> = {};
  const letters: ('A' | 'B' | 'C' | 'D')[] = ['A', 'B', 'C', 'D'];

  for (let idx = 0; idx < assigned.length; idx++) {
    const item = assigned[idx];
    const spec = item.spec;
    const topic = topicMap.get(spec.topicId)!;
    const posInTopic = topicCursor.get(topic.id) ?? 0;
    topicCursor.set(topic.id, posInTopic + 1);
    const totalInTopic = topicTotalCounts.get(topic.id) ?? 1;
    const sbIdx = pickSubBlockIndex(topic, posInTopic, totalInTopic);
    const sb = topic.subBlocks[sbIdx] ?? topic.subBlocks[0];

    const id = `mock2026-${String(idx + 1).padStart(4, '0')}`;
    const q: GkQuestion = {
      id,
      examYear: '2026',
      date: item.setNum > 0 ? `CBT-1 Blueprint Set #${item.setNum}` : '2026 Expected Pool',
      shiftTime: item.setNum > 0 ? '40-Q Official Weightage' : 'Chapter Mastery Bank',
      setNum: item.setNum,
      qNum: item.qNum,
      setLabel:
        item.setNum > 0
          ? `2026 Expected Mock Set #${item.setNum}`
          : '2026 Expected Chapter Bank',
      sourcePage: 0,
      subjectId: topic.subjectId,
      topicId: topic.id,
      subBlockOrder: sb?.order ?? 1,
      subBlockTitle: sb?.title ?? topic.titleHi,
      primerSummary: sb?.primerSummary ?? topic.storyArc,
      question: spec.question,
      questionImages: [],
      options: spec.options.map((text) => ({ text })),
      answerIndex: spec.answerIndex,
      answerLetter: letters[spec.answerIndex],
      repeatCount: 1,
      repeatedShifts: [],
      visualRefId: '',
      isExpected2026: true,
      weightageBadge: 'Expected 2026 · Weightage Match',
      sisterFactHint: spec.sisterFactHint,
    };

    questions.push(q);
    solutions[id] = {
      id,
      verifiedFact: true,
      memoryHook: spec.memoryHook,
      storyBreakdown: spec.storyBreakdown,
      whyNotOthers: spec.whyNotOthers,
      connectedRule: spec.connectedRule,
    };
  }

  const payload: GkQuestionsPayload = {
    meta: {
      generatedAt: new Date().toISOString(),
      totalQuestions: questions.length,
      count2025: 0,
      count2024: 0,
      sets2025: OFFICIAL_SET_COUNT,
      sets2024: 0,
      excluded: [],
      sourceBooks: [],
    },
    subjects: SUBJECTS,
    topics: TOPICS,
    questions,
  };

  fs.writeFileSync(MOCK_DATASET_OUT, JSON.stringify(payload));
  fs.writeFileSync(MOCK_SOLUTIONS_OUT, JSON.stringify(solutions));

  console.log(`Successfully wrote ${questions.length} questions to ${MOCK_DATASET_OUT}`);
  console.log(`Official 40-Q sets: ${OFFICIAL_SET_COUNT} (${OFFICIAL_SET_COUNT * 40} Qs)`);
  console.log(`Additional chapter-pool Qs: ${questions.length - OFFICIAL_SET_COUNT * 40}`);
  console.log(`Solutions written to ${MOCK_SOLUTIONS_OUT} (${Object.keys(solutions).length} entries)`);
}

main();
