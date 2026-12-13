import { useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ActiveSection, Header } from './components/Header';
import { LandingView } from './components/LandingView';
import { QuizStage } from './components/QuizStage';
import { ResultView } from './components/ResultView';
import { TeacherRecapView } from './components/TeacherRecapView';
import {
  fetchMyAttempt,
  QuizAttemptRecord,
  startQuizAttempt,
  submitQuizAttempt,
} from './lib/attemptService';
import {
  ADMIN_EMAIL,
  auth,
  signInWithGoogle,
  signOutAccount,
  testConnection,
} from './lib/firebase';

function QuizAppContent() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [attempt, setAttempt] = useState<QuizAttemptRecord | null>(null);
  const [attemptLoading, setAttemptLoading] = useState(false);
  const [starting, setStarting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [isQuizStageOpen, setIsQuizStageOpen] = useState(false);
  const [activeView, setActiveView] = useState<'student' | 'teacher'>('student');
  const [authError, setAuthError] = useState<string | null>(null);
  const [fatalError, setFatalError] = useState<Error | null>(null);

  if (fatalError) {
    throw fatalError;
  }

  const isAdmin = Boolean(
    user && user.emailVerified && user.email === ADMIN_EMAIL,
  );

  useEffect(() => {
    void testConnection();
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthError(null);

      if (!nextUser) {
        setAttempt(null);
        setIsQuizStageOpen(false);
        setActiveView('student');
        setAuthReady(true);
        return;
      }

      setAttemptLoading(true);
      try {
        const existing = await fetchMyAttempt(nextUser.uid);
        setAttempt(existing);
        if (existing?.status === 'in_progress') {
          setIsQuizStageOpen(true);
        } else {
          setIsQuizStageOpen(false);
        }
      } catch (err) {
        setFatalError(err instanceof Error ? err : new Error(String(err)));
      } finally {
        setAttemptLoading(false);
        setAuthReady(true);
      }
    });

    return unsubscribe;
  }, []);

  const handleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Gagal masuk dengan akun Google.';
      if (message.includes('popup-closed-by-user')) {
        setAuthError('Jendela login Google ditutup sebelum selesai.');
      } else {
        setAuthError('Tidak dapat masuk dengan Google. Pastikan pop-up diizinkan browser.');
      }
    }
  };

  const handleSignOut = async () => {
    await signOutAccount();
    setAttempt(null);
    setIsQuizStageOpen(false);
    setActiveView('student');
  };

  const handleStartQuiz = async (participantName: string, className: string) => {
    if (!user?.email) return;
    setStarting(true);
    try {
      const created = await startQuizAttempt({
        uid: user.uid,
        participantName,
        className,
        email: user.email,
      });
      setAttempt(created);
      setIsQuizStageOpen(true);
      setActiveView('student');
    } catch (err) {
      setFatalError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setStarting(false);
    }
  };

  const handleSubmitQuiz = async (answers: number[]) => {
    if (!user) return;
    setSubmitting(true);
    try {
      const submitted = await submitQuizAttempt({
        uid: user.uid,
        rawAnswers: answers,
      });
      setAttempt(submitted);
      setIsQuizStageOpen(false);
    } catch (err) {
      setFatalError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setSubmitting(false);
    }
  };

  const handleNavigateSection = (section: ActiveSection) => {
    if (section === 'rekap' && isAdmin) {
      setActiveView('teacher');
      return;
    }

    setActiveView('student');
    if (section === 'kisi-kisi' || section === 'penilaian' || section === 'beranda') {
      setTimeout(() => {
        const el = document.getElementById(section);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }, 40);
    }
  };

  const isQuizActive = Boolean(
    activeView === 'student' &&
      attempt &&
      attempt.status === 'in_progress' &&
      isQuizStageOpen,
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <Header
        user={user}
        isAdmin={isAdmin}
        isQuizActive={isQuizActive}
        activeView={activeView}
        onNavigateSection={handleNavigateSection}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
      />

      <div className="flex-1">
        {!authReady || attemptLoading ? (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-20 text-center text-sm text-slate-500">
            Memuat sesi kuis Informatika Kelas 10...
          </div>
        ) : activeView === 'teacher' && isAdmin && user ? (
          <TeacherRecapView
            currentUid={user.uid}
            onAttemptResetForSelf={() => {
              setAttempt(null);
              setIsQuizStageOpen(false);
            }}
          />
        ) : attempt?.status === 'submitted' ? (
          <ResultView attempt={attempt} />
        ) : isQuizActive && attempt ? (
          <QuizStage
            attempt={attempt}
            submitting={submitting}
            onSubmitQuiz={handleSubmitQuiz}
          />
        ) : (
          <LandingView
            user={user}
            attempt={attempt}
            authLoading={!authReady || attemptLoading}
            starting={starting}
            authError={authError}
            onSignIn={handleSignIn}
            onStartQuiz={handleStartQuiz}
            onResumeQuiz={() => setIsQuizStageOpen(true)}
          />
        )}
      </div>

      <footer className="border-t border-slate-200 bg-white mt-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>InfoKuis X · Evaluasi Informatika Kelas 10</span>
          <span>20 Soal · Nilai Maksimal 78 · Pengerjaan Satu Kali</span>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <QuizAppContent />
    </ErrorBoundary>
  );
}
