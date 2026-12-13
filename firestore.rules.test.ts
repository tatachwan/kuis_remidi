/**
 * Firestore Security Rules Test Specification (Dirty Dozen Adversarial Suite)
 * Verifies that all 12 attack vectors defined in security_spec.md are denied.
 */
export interface RuleTestCase {
  id: string;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

const VALID_ANSWERS = Array.from({ length: 20 }, () => 0);

export const DIRTY_DOZEN_TESTS: RuleTestCase[] = [
  {
    id: 'DD-01',
    name: 'Unauthenticated Create',
    operation: 'create',
    path: '/attempts/user1',
    auth: null,
    payload: {
      uid: 'user1',
      participantName: 'Budi Santoso',
      className: 'X-A',
      email: 'budi@school.id',
      status: 'in_progress',
      answers: VALID_ANSWERS,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-02',
    name: 'UID Path Spoofing',
    operation: 'create',
    path: '/attempts/user2',
    auth: { uid: 'user1', email: 'budi@school.id', email_verified: true },
    payload: {
      uid: 'user2',
      participantName: 'Budi Santoso',
      className: 'X-A',
      email: 'budi@school.id',
      status: 'in_progress',
      answers: VALID_ANSWERS,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-03',
    name: 'Mismatched UID Field',
    operation: 'create',
    path: '/attempts/user1',
    auth: { uid: 'user1', email: 'budi@school.id', email_verified: true },
    payload: {
      uid: 'user2',
      participantName: 'Budi Santoso',
      className: 'X-A',
      email: 'budi@school.id',
      status: 'in_progress',
      answers: VALID_ANSWERS,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-04',
    name: 'Email Spoofing',
    operation: 'create',
    path: '/attempts/user1',
    auth: { uid: 'user1', email: 'budi@school.id', email_verified: true },
    payload: {
      uid: 'user1',
      participantName: 'Budi Santoso',
      className: 'X-A',
      email: 'guru@school.id',
      status: 'in_progress',
      answers: VALID_ANSWERS,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-05',
    name: 'Unverified Email Write',
    operation: 'create',
    path: '/attempts/user1',
    auth: { uid: 'user1', email: 'budi@school.id', email_verified: false },
    payload: {
      uid: 'user1',
      participantName: 'Budi Santoso',
      className: 'X-A',
      email: 'budi@school.id',
      status: 'in_progress',
      answers: VALID_ANSWERS,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-06',
    name: 'Ghost Shadow Field Injection',
    operation: 'create',
    path: '/attempts/user1',
    auth: { uid: 'user1', email: 'budi@school.id', email_verified: true },
    payload: {
      uid: 'user1',
      participantName: 'Budi Santoso',
      className: 'X-A',
      email: 'budi@school.id',
      status: 'in_progress',
      answers: VALID_ANSWERS,
      isAdmin: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-07',
    name: 'Pre-Submitted Create Shortcut',
    operation: 'create',
    path: '/attempts/user1',
    auth: { uid: 'user1', email: 'budi@school.id', email_verified: true },
    payload: {
      uid: 'user1',
      participantName: 'Budi Santoso',
      className: 'X-A',
      email: 'budi@school.id',
      status: 'submitted',
      answers: VALID_ANSWERS,
      correctCount: 20,
      score: 78,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-08',
    name: 'Client-Forged Backdated Timestamp',
    operation: 'create',
    path: '/attempts/user1',
    auth: { uid: 'user1', email: 'budi@school.id', email_verified: true },
    payload: {
      uid: 'user1',
      participantName: 'Budi Santoso',
      className: 'X-A',
      email: 'budi@school.id',
      status: 'in_progress',
      answers: VALID_ANSWERS,
      startedAt: '2020-01-01T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-09',
    name: 'Re-Attempt After Terminal Lock',
    operation: 'update',
    path: '/attempts/user1',
    auth: { uid: 'user1', email: 'budi@school.id', email_verified: true },
    payload: {
      status: 'in_progress',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-10',
    name: 'Score Inflation Above 78',
    operation: 'update',
    path: '/attempts/user1',
    auth: { uid: 'user1', email: 'budi@school.id', email_verified: true },
    payload: {
      status: 'submitted',
      correctCount: 25,
      score: 100,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-11',
    name: 'Topic Score Sum Mismatch',
    operation: 'update',
    path: '/attempts/user1',
    auth: { uid: 'user1', email: 'budi@school.id', email_verified: true },
    payload: {
      status: 'submitted',
      correctCount: 20,
      score: 78,
      topicScores: { computational: 1, scrapingConcept: 1, scrapingModules: 1 },
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-12',
    name: 'Cross-Student PII Access',
    operation: 'get',
    path: '/attempts/user2',
    auth: { uid: 'user1', email: 'budi@school.id', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
];
