import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  initializeFirestore,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Firestore,
  type Unsubscribe,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type {
  ConfidenceEntry,
  DailyActivityRecord,
  MockHistoryEntry,
  QuestionAttempt,
  UserProgress,
} from '../types/gk';

const app = initializeApp(firebaseConfig);
function createFirestoreInstance(): Firestore {
  try {
    return initializeFirestore(
      app,
      {
        experimentalForceLongPolling: true,
        ignoreUndefinedProperties: true,
      },
      firebaseConfig.firestoreDatabaseId
    );
  } catch {
    return getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }
}
export const db = createFirestoreInstance();
export const auth = getAuth(app);

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<void> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return;
  }
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

export function createEmptyProgress(): UserProgress {
  return {
    attempts: {},
    bookmarks: {},
    round1Done: {},
    round2Done: {},
    completedTopics: {},
    rapidSetsCompleted: {},
    rapidCursorByTopic: {},
    rapidResume: null,
    mockSeenByTopic: {},
    mockHistory: [],
    visualDecksDone: {},
    mindMapsDone: {},
    diagramsDone: {},
    confidenceQueue: {},
    dailyActivity: {},
    highRoiOrder: true,
    customAiSolutions: {},
    customAiDiagnostics: {},
    visualsExploredIds: [],
    visualConfidenceById: {},
    visualBookmarks: [],
    visualNotesById: {},
    visualQuizScores: {},
    updatedAt: 0,
  };
}

export function getStorageKey(uid: string | null): string {
  return uid ? `gk_progress_${uid}` : 'gk_progress_guest';
}

export function loadLocalProgress(uid: string | null): UserProgress {
  try {
    const raw = localStorage.getItem(getStorageKey(uid));
    if (!raw) return createEmptyProgress();
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return { ...createEmptyProgress(), ...parsed };
  } catch {
    return createEmptyProgress();
  }
}

export function saveLocalProgress(uid: string | null, progress: UserProgress): void {
  try {
    localStorage.setItem(getStorageKey(uid), JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

function unionNumArrays(a: number[] = [], b: number[] = []): number[] {
  return Array.from(new Set([...a, ...b])).sort((x, y) => x - y);
}

function unionStrArrays(a: string[] = [], b: string[] = []): string[] {
  return Array.from(new Set([...a, ...b]));
}

function mergeDailyRecord(
  a?: DailyActivityRecord,
  b?: DailyActivityRecord
): DailyActivityRecord | undefined {
  if (!a) return b;
  if (!b) return a;
  const eventMap = new Map<string, DailyActivityRecord['events'][number]>();
  for (const ev of [...(a.events || []), ...(b.events || [])]) {
    eventMap.set(ev.id, ev);
  }
  const events = Array.from(eventMap.values())
    .sort((x, y) => y.ts - x.ts)
    .slice(0, 120);

  return {
    date: a.date,
    activeSeconds: Math.max(a.activeSeconds || 0, b.activeSeconds || 0),
    questionsSolved: Math.max(a.questionsSolved || 0, b.questionsSolved || 0),
    correctCount: Math.max(a.correctCount || 0, b.correctCount || 0),
    wrongCount: Math.max(a.wrongCount || 0, b.wrongCount || 0),
    rapidSetsDone: Math.max(a.rapidSetsDone || 0, b.rapidSetsDone || 0),
    mocksDone: Math.max(a.mocksDone || 0, b.mocksDone || 0),
    visualSlidesViewed: Math.max(a.visualSlidesViewed || 0, b.visualSlidesViewed || 0),
    revisionCardsCleared: Math.max(a.revisionCardsCleared || 0, b.revisionCardsCleared || 0),
    geminiDoubts: Math.max(a.geminiDoubts || 0, b.geminiDoubts || 0),
    topicsTouched: unionStrArrays(a.topicsTouched, b.topicsTouched),
    firstActiveAt:
      a.firstActiveAt && b.firstActiveAt
        ? Math.min(a.firstActiveAt, b.firstActiveAt)
        : a.firstActiveAt || b.firstActiveAt,
    lastActiveAt:
      a.lastActiveAt && b.lastActiveAt
        ? Math.max(a.lastActiveAt, b.lastActiveAt)
        : a.lastActiveAt || b.lastActiveAt,
    events,
  };
}

export function mergeUserProgress(local: UserProgress, remote: UserProgress): UserProgress {
  const attempts: Record<string, QuestionAttempt> = { ...local.attempts };
  for (const [qid, rAtt] of Object.entries(remote.attempts || {})) {
    const lAtt = attempts[qid];
    if (!lAtt) {
      attempts[qid] = rAtt;
    } else {
      const winner = (rAtt.updatedAt || 0) >= (lAtt.updatedAt || 0) ? rAtt : lAtt;
      attempts[qid] = {
        ...winner,
        attemptCount: Math.max(lAtt.attemptCount || 0, rAtt.attemptCount || 0),
        wrongCount: Math.max(lAtt.wrongCount || 0, rAtt.wrongCount || 0),
        lastWrongAt:
          lAtt.lastWrongAt && rAtt.lastWrongAt
            ? Math.max(lAtt.lastWrongAt, rAtt.lastWrongAt)
            : lAtt.lastWrongAt || rAtt.lastWrongAt,
      };
    }
  }

  const rapidSetsCompleted: Record<string, number[]> = { ...local.rapidSetsCompleted };
  for (const [tid, sets] of Object.entries(remote.rapidSetsCompleted || {})) {
    rapidSetsCompleted[tid] = unionNumArrays(rapidSetsCompleted[tid], sets);
  }

  const mockSeenByTopic: Record<string, string[]> = { ...local.mockSeenByTopic };
  for (const [tid, ids] of Object.entries(remote.mockSeenByTopic || {})) {
    mockSeenByTopic[tid] = unionStrArrays(mockSeenByTopic[tid], ids);
  }

  const mockMap = new Map<string, MockHistoryEntry>();
  for (const m of [...(local.mockHistory || []), ...(remote.mockHistory || [])]) {
    mockMap.set(m.id, m);
  }
  const mockHistory = Array.from(mockMap.values())
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 60);

  const confidenceQueue: Record<string, ConfidenceEntry> = { ...local.confidenceQueue };
  for (const [id, c] of Object.entries(remote.confidenceQueue || {})) {
    const prev = confidenceQueue[id];
    if (!prev || (c.updatedAt || 0) >= (prev.updatedAt || 0)) {
      confidenceQueue[id] = c;
    }
  }

  const dailyActivity: Record<string, DailyActivityRecord> = { ...local.dailyActivity };
  for (const [date, rec] of Object.entries(remote.dailyActivity || {})) {
    const merged = mergeDailyRecord(dailyActivity[date], rec);
    if (merged) dailyActivity[date] = merged;
  }

  const bookmarks = { ...local.bookmarks };
  for (const [k, v] of Object.entries(remote.bookmarks || {})) {
    bookmarks[k] = Math.max(bookmarks[k] || 0, v);
  }

  const mergeBoolMap = (a: Record<string, boolean>, b: Record<string, boolean>) => {
    const out = { ...a };
    for (const [k, v] of Object.entries(b || {})) {
      if (v) out[k] = true;
    }
    return out;
  };

  const visualConfidenceById: Record<string, ConfidenceEntry> = {
    ...(local.visualConfidenceById || {}),
  };
  for (const [id, c] of Object.entries(remote.visualConfidenceById || {})) {
    const prev = visualConfidenceById[id];
    if (!prev || (c.updatedAt || 0) >= (prev.updatedAt || 0)) {
      visualConfidenceById[id] = c;
    }
  }

  const bookmarkMap = new Map<string, { id: string; folder: string; addedAt: number }>();
  for (const b of [...(local.visualBookmarks || []), ...(remote.visualBookmarks || [])]) {
    const prev = bookmarkMap.get(b.id);
    if (!prev || b.addedAt >= prev.addedAt) bookmarkMap.set(b.id, b);
  }

  const visualQuizScores: UserProgress['visualQuizScores'] = {
    ...(local.visualQuizScores || {}),
  };
  for (const [k, s] of Object.entries(remote.visualQuizScores || {})) {
    const prev = visualQuizScores[k];
    if (!prev || s.bestPct > prev.bestPct || s.lastPlayedAt >= prev.lastPlayedAt) {
      visualQuizScores[k] = {
        score: Math.max(prev?.score || 0, s.score || 0),
        total: s.total || prev?.total || 0,
        bestPct: Math.max(prev?.bestPct || 0, s.bestPct || 0),
        lastPlayedAt: Math.max(prev?.lastPlayedAt || 0, s.lastPlayedAt || 0),
      };
    }
  }

  return {
    attempts,
    bookmarks,
    round1Done: mergeBoolMap(local.round1Done, remote.round1Done),
    round2Done: mergeBoolMap(local.round2Done, remote.round2Done),
    completedTopics: mergeBoolMap(local.completedTopics, remote.completedTopics),
    rapidSetsCompleted,
    rapidCursorByTopic:
      (remote.updatedAt || 0) > (local.updatedAt || 0)
        ? { ...local.rapidCursorByTopic, ...remote.rapidCursorByTopic }
        : { ...remote.rapidCursorByTopic, ...local.rapidCursorByTopic },
    rapidResume:
      (remote.updatedAt || 0) > (local.updatedAt || 0)
        ? remote.rapidResume ?? local.rapidResume
        : local.rapidResume ?? remote.rapidResume,
    mockSeenByTopic,
    mockHistory,
    visualDecksDone: mergeBoolMap(local.visualDecksDone, remote.visualDecksDone),
    mindMapsDone: mergeBoolMap(local.mindMapsDone, remote.mindMapsDone),
    diagramsDone: mergeBoolMap(local.diagramsDone, remote.diagramsDone),
    confidenceQueue,
    dailyActivity,
    highRoiOrder: (remote.updatedAt || 0) > (local.updatedAt || 0) ? remote.highRoiOrder : local.highRoiOrder,
    customAiSolutions: { ...local.customAiSolutions, ...remote.customAiSolutions },
    customAiDiagnostics: { ...local.customAiDiagnostics, ...remote.customAiDiagnostics },
    visualsExploredIds: unionStrArrays(local.visualsExploredIds, remote.visualsExploredIds),
    visualConfidenceById,
    visualBookmarks: Array.from(bookmarkMap.values()),
    visualNotesById:
      (remote.updatedAt || 0) > (local.updatedAt || 0)
        ? { ...(local.visualNotesById || {}), ...(remote.visualNotesById || {}) }
        : { ...(remote.visualNotesById || {}), ...(local.visualNotesById || {}) },
    visualQuizScores,
    updatedAt: Math.max(local.updatedAt || 0, remote.updatedAt || 0),
  };
}

export async function signInWithGooglePopup(switchAccount = false): Promise<User | null> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({
    prompt: switchAccount ? 'select_account' : 'select_account',
  });
  const res = await signInWithPopup(auth, provider);
  return res.user;
}

export async function signOutAccount(): Promise<void> {
  await signOut(auth);
}

export function subscribeAuth(cb: (user: User | null) => void): Unsubscribe {
  return onAuthStateChanged(auth, cb);
}

export async function syncPrivateProfile(user: User): Promise<void> {
  const path = `users/${user.uid}/profile/private`;
  const ref = doc(db, 'users', user.uid, 'profile', 'private');
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        uid: user.uid,
        email: (user.email || '').slice(0, 254),
        displayName: (user.displayName || 'Aspirant').slice(0, 120),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        email: (user.email || '').slice(0, 254),
        displayName: (user.displayName || 'Aspirant').slice(0, 120),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function saveRemoteProgress(
  user: User,
  progress: UserProgress
): Promise<void> {
  const path = `users/${user.uid}/study/state`;
  const ref = doc(db, 'users', user.uid, 'study', 'state');
  const progressPayload = {
    attempts: progress.attempts,
    bookmarks: progress.bookmarks,
    round1Done: progress.round1Done,
    round2Done: progress.round2Done,
    completedTopics: progress.completedTopics,
    rapidSetsCompleted: progress.rapidSetsCompleted,
    rapidCursorByTopic: progress.rapidCursorByTopic,
    rapidResume: progress.rapidResume,
    mockSeenByTopic: progress.mockSeenByTopic,
    mockHistory: progress.mockHistory.slice(0, 60),
    visualDecksDone: progress.visualDecksDone,
    mindMapsDone: progress.mindMapsDone,
    diagramsDone: progress.diagramsDone,
    confidenceQueue: progress.confidenceQueue,
    dailyActivity: progress.dailyActivity,
    customAiSolutions: Object.fromEntries(
      Object.entries(progress.customAiSolutions || {}).slice(0, 100)
    ),
    customAiDiagnostics: Object.fromEntries(
      Object.entries(progress.customAiDiagnostics || {}).slice(0, 20)
    ),
    visualsExploredIds: (progress.visualsExploredIds || []).slice(-400),
    visualConfidenceById: progress.visualConfidenceById || {},
    visualBookmarks: (progress.visualBookmarks || []).slice(0, 200),
    visualNotesById: Object.fromEntries(
      Object.entries(progress.visualNotesById || {}).slice(0, 150)
    ),
    visualQuizScores: progress.visualQuizScores || {},
  };

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        ownerId: user.uid,
        schemaVersion: 1,
        highRoiOrder: Boolean(progress.highRoiOrder),
        updatedAtMs: progress.updatedAt || Date.now(),
        progressPayload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        schemaVersion: 1,
        highRoiOrder: Boolean(progress.highRoiOrder),
        updatedAtMs: progress.updatedAt || Date.now(),
        progressPayload,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export function subscribeRemoteProgress(
  user: User,
  onData: (remote: UserProgress | null, exists: boolean) => void
): Unsubscribe {
  const path = `users/${user.uid}/study/state`;
  return onSnapshot(
    doc(db, 'users', user.uid, 'study', 'state'),
    (snap) => {
      if (!snap.exists()) {
        onData(null, false);
        return;
      }
      const d = snap.data() as {
        highRoiOrder?: boolean;
        updatedAtMs?: number;
        progressPayload?: Partial<UserProgress>;
      };
      const merged: UserProgress = {
        ...createEmptyProgress(),
        ...(d.progressPayload || {}),
        highRoiOrder: d.highRoiOrder ?? true,
        updatedAt: d.updatedAtMs || 0,
      };
      onData(merged, true);
    },
    (err) => {
      handleFirestoreError(err, OperationType.GET, path);
    }
  );
}
