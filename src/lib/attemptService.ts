import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import { calculateQuizResult, TopicBreakdown, TOTAL_QUESTIONS } from '../data/questions';
import { db, handleFirestoreError, OperationType } from './firebase';

export type AttemptStatus = 'in_progress' | 'submitted';

export interface QuizAttemptRecord {
  uid: string;
  participantName: string;
  className: string;
  email: string;
  status: AttemptStatus;
  answers: number[];
  correctCount?: number;
  score?: number;
  topicScores?: TopicBreakdown;
  startedAt: Timestamp | null;
  submittedAt?: Timestamp | null;
}

export interface LocalDraft {
  answers: number[];
  flagged: number[];
  currentIndex: number;
}

const DRAFT_KEY_PREFIX = 'infokuis10_draft_';

export function sanitizeAnswers(raw: number[]): number[] {
  return Array.from({ length: TOTAL_QUESTIONS }, (_, i) => {
    const val = raw[i];
    return Number.isInteger(val) && val >= 0 && val <= 3 ? val : -1;
  });
}

export function saveLocalDraft(uid: string, draft: LocalDraft): void {
  try {
    localStorage.setItem(`${DRAFT_KEY_PREFIX}${uid}`, JSON.stringify(draft));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadLocalDraft(uid: string): LocalDraft | null {
  try {
    const raw = localStorage.getItem(`${DRAFT_KEY_PREFIX}${uid}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed?.answers)) return null;
    return {
      answers: sanitizeAnswers(parsed.answers),
      flagged: Array.isArray(parsed.flagged)
        ? parsed.flagged.filter((n: unknown) => typeof n === 'number' && n >= 0 && n < TOTAL_QUESTIONS)
        : [],
      currentIndex:
        typeof parsed.currentIndex === 'number' &&
        parsed.currentIndex >= 0 &&
        parsed.currentIndex < TOTAL_QUESTIONS
          ? parsed.currentIndex
          : 0,
    };
  } catch {
    return null;
  }
}

export function clearLocalDraft(uid: string): void {
  try {
    localStorage.removeItem(`${DRAFT_KEY_PREFIX}${uid}`);
  } catch {
    // Ignore storage errors
  }
}

export async function fetchMyAttempt(uid: string): Promise<QuizAttemptRecord | null> {
  const path = `attempts/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'attempts', uid));
    if (!snap.exists()) return null;
    return snap.data() as QuizAttemptRecord;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function startQuizAttempt(params: {
  uid: string;
  participantName: string;
  className: string;
  email: string;
}): Promise<QuizAttemptRecord> {
  const cleanName = params.participantName.trim().slice(0, 100);
  const cleanClass = params.className.trim().slice(0, 30);
  const cleanEmail = params.email.trim().slice(0, 120);
  const initialAnswers = Array.from({ length: TOTAL_QUESTIONS }, () => -1);
  const path = `attempts/${params.uid}`;

  const payload = {
    uid: params.uid,
    participantName: cleanName,
    className: cleanClass,
    email: cleanEmail,
    status: 'in_progress' as const,
    answers: initialAnswers,
    startedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'attempts', params.uid), payload);
    const created = await getDoc(doc(db, 'attempts', params.uid));
    return (created.exists()
      ? (created.data() as QuizAttemptRecord)
      : { ...payload, startedAt: null }) as QuizAttemptRecord;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function submitQuizAttempt(params: {
  uid: string;
  rawAnswers: number[];
}): Promise<QuizAttemptRecord> {
  const answers = sanitizeAnswers(params.rawAnswers);
  const result = calculateQuizResult(answers);
  const path = `attempts/${params.uid}`;

  try {
    await updateDoc(doc(db, 'attempts', params.uid), {
      status: 'submitted',
      answers,
      correctCount: result.correctCount,
      score: result.score,
      topicScores: result.topicScores,
      submittedAt: serverTimestamp(),
    });
    clearLocalDraft(params.uid);
    const updated = await getDoc(doc(db, 'attempts', params.uid));
    return updated.data() as QuizAttemptRecord;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchAllAttemptsForTeacher(): Promise<QuizAttemptRecord[]> {
  const path = 'attempts';
  try {
    const q = query(collection(db, path), orderBy('startedAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as QuizAttemptRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function deleteAttemptAsAdmin(uid: string): Promise<void> {
  const path = `attempts/${uid}`;
  try {
    await deleteDoc(doc(db, 'attempts', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
