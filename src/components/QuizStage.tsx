import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flag,
  Lock,
  Send,
} from 'lucide-react';
import { MAX_SCORE, QUIZ_QUESTIONS, TOTAL_QUESTIONS } from '../data/questions';
import { loadLocalDraft, QuizAttemptRecord, saveLocalDraft } from '../lib/attemptService';

interface QuizStageProps {
  attempt: QuizAttemptRecord;
  submitting: boolean;
  onSubmitQuiz: (answers: number[]) => Promise<void>;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export function QuizStage({ attempt, submitting, onSubmitQuiz }: QuizStageProps) {
  const initialDraft = useMemo(() => loadLocalDraft(attempt.uid), [attempt.uid]);

  const [answers, setAnswers] = useState<number[]>(() => {
    if (initialDraft?.answers?.length === TOTAL_QUESTIONS) {
      return initialDraft.answers;
    }
    if (Array.isArray(attempt.answers) && attempt.answers.length === TOTAL_QUESTIONS) {
      return attempt.answers;
    }
    return Array.from({ length: TOTAL_QUESTIONS }, () => -1);
  });

  const [flagged, setFlagged] = useState<number[]>(() => initialDraft?.flagged ?? []);
  const [currentIndex, setCurrentIndex] = useState<number>(() => initialDraft?.currentIndex ?? 0);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const currentQuestion = QUIZ_QUESTIONS[currentIndex];
  const answeredCount = answers.filter((a) => a >= 0 && a <= 3).length;
  const unansweredCount = TOTAL_QUESTIONS - answeredCount;
  const isCurrentFlagged = flagged.includes(currentIndex);

  useEffect(() => {
    saveLocalDraft(attempt.uid, { answers, flagged, currentIndex });
  }, [attempt.uid, answers, flagged, currentIndex]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (confirmOpen || submitting) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setCurrentIndex((prev) => Math.min(TOTAL_QUESTIONS - 1, prev + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setCurrentIndex((prev) => Math.max(0, prev - 1));
      } else if (['1', '2', '3', '4'].includes(e.key)) {
        const optionIdx = Number(e.key) - 1;
        setAnswers((prev) => {
          const next = [...prev];
          next[currentIndex] = optionIdx;
          return next;
        });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [confirmOpen, submitting, currentIndex]);

  const handleSelectOption = (optionIndex: number) => {
    setAnswers((prev) => {
      const next = [...prev];
      next[currentIndex] = optionIndex;
      return next;
    });
  };

  const toggleFlag = () => {
    setFlagged((prev) =>
      prev.includes(currentIndex)
        ? prev.filter((idx) => idx !== currentIndex)
        : [...prev, currentIndex],
    );
  };

  const handleConfirmSubmit = async () => {
    await onSubmitQuiz(answers);
    setConfirmOpen(false);
  };

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Compact Session Context Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div className="space-y-0.5">
          <p className="text-xs font-medium text-slate-500">
            Peserta: <span className="text-slate-900 font-semibold">{attempt.participantName}</span>{' '}
            <span aria-hidden="true">·</span> {attempt.className}{' '}
            <span aria-hidden="true">·</span> Kesempatan Tunggal (1/1)
          </p>
          <h1 className="text-xl font-bold text-slate-900">
            Kuis Informatika Kelas 10
          </h1>
        </div>

        <div className="flex items-center gap-6 text-xs text-slate-600 tabular-nums">
          <span>
            Terjawab: <strong className="text-slate-900">{answeredCount}/{TOTAL_QUESTIONS}</strong>
          </span>
          <span>
            Skor Maksimal: <strong className="text-slate-900">{MAX_SCORE}</strong>
          </span>
        </div>
      </div>

      {/* Two-Zone Educational Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left/Main Zone (Question Stage) */}
        <section
          aria-label={`Soal nomor ${currentIndex + 1}`}
          className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <p className="text-xs font-medium text-slate-500 tabular-nums">
              Soal {currentIndex + 1} dari {TOTAL_QUESTIONS}{' '}
              <span aria-hidden="true">·</span>{' '}
              <span className="text-sky-700 font-semibold">{currentQuestion.topicLabel}</span>
            </p>
            {isCurrentFlagged && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700">
                <Flag className="w-3.5 h-3.5" />
                Ditandai Ragu-Ragu
              </span>
            )}
          </div>

          <div className="space-y-5">
            <h2 className="text-base sm:text-lg font-medium text-slate-900 leading-relaxed">
              {currentQuestion.question}
            </h2>

            {currentQuestion.codeSnippet && (
              <div className="rounded-lg overflow-hidden border border-slate-800 bg-slate-900">
                <div className="px-4 py-2 bg-slate-950/60 border-b border-slate-800 flex items-center justify-between">
                  <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">
                    {currentQuestion.codeSnippet.language}
                  </span>
                </div>
                <pre className="p-4 text-xs sm:text-sm font-mono text-slate-100 overflow-x-auto leading-relaxed">
                  <code>{currentQuestion.codeSnippet.code}</code>
                </pre>
              </div>
            )}

            {/* Answer Options */}
            <div role="radiogroup" aria-label="Pilihan jawaban" className="space-y-3 pt-1">
              {currentQuestion.options.map((optionText, optIdx) => {
                const isSelected = answers[currentIndex] === optIdx;
                return (
                  <button
                    key={optIdx}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => handleSelectOption(optIdx)}
                    className={`w-full text-left flex items-start gap-3.5 p-4 rounded-xl border transition-colors min-h-[52px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                      isSelected
                        ? 'border-sky-600 bg-sky-50/70 text-slate-900'
                        : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-semibold shrink-0 tabular-nums transition-colors ${
                        isSelected
                          ? 'bg-sky-700 text-white'
                          : 'bg-slate-100 text-slate-700 border border-slate-200'
                      }`}
                    >
                      {OPTION_LETTERS[optIdx]}
                    </span>
                    <span className="text-sm sm:text-[15px] leading-relaxed pt-0.5 flex-1">
                      {optionText}
                    </span>
                    {isSelected && (
                      <CheckCircle2
                        aria-hidden="true"
                        className="w-5 h-5 text-sky-700 shrink-0 mt-1"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Question Footer Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
              >
                <ChevronLeft className="w-4 h-4" />
                Sebelumnya
              </button>

              <button
                type="button"
                onClick={toggleFlag}
                className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  isCurrentFlagged
                    ? 'bg-amber-50 border-amber-300 text-amber-800 hover:bg-amber-100/70'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Flag className="w-4 h-4" />
                {isCurrentFlagged ? 'Hapus Tanda' : 'Ragu-Ragu'}
              </button>
            </div>

            {currentIndex < TOTAL_QUESTIONS - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentIndex((prev) => Math.min(TOTAL_QUESTIONS - 1, prev + 1))}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
              >
                Berikutnya
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-sky-700 rounded-lg hover:bg-sky-800 transition-colors whitespace-nowrap shrink-0"
              >
                <Send className="w-4 h-4" />
                Tinjau &amp; Kumpulkan
              </button>
            )}
          </div>
        </section>

        {/* Right Zone (20-Question Navigator & Submission Deck) */}
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-6 lg:sticky lg:top-24">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-900">Navigasi Nomor Soal</span>
              <span className="text-slate-500 tabular-nums">
                {answeredCount} / {TOTAL_QUESTIONS} Terjawab
              </span>
            </div>
            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-sky-700 transition-transform duration-200 origin-left"
                style={{ transform: `scaleX(${answeredCount / TOTAL_QUESTIONS})` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-5 gap-2" role="navigation" aria-label="Nomor soal 1 sampai 20">
            {QUIZ_QUESTIONS.map((q, idx) => {
              const isCurrent = idx === currentIndex;
              const isAnswered = answers[idx] >= 0 && answers[idx] <= 3;
              const isFlagged = flagged.includes(idx);

              let cellClass =
                'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100';
              if (isCurrent) {
                cellClass = 'bg-slate-900 text-white border-slate-900';
              } else if (isFlagged) {
                cellClass = 'bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100';
              } else if (isAnswered) {
                cellClass = 'bg-sky-50 text-sky-800 border-sky-300 hover:bg-sky-100';
              }

              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`Soal ${idx + 1}${isAnswered ? ', terjawab' : ', belum terjawab'}${
                    isFlagged ? ', ditandai ragu-ragu' : ''
                  }`}
                  className={`h-10 rounded-lg border text-xs font-semibold tabular-nums flex items-center justify-center relative transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${cellClass}`}
                >
                  {idx + 1}
                  {isFlagged && (
                    <span
                      aria-hidden="true"
                      className="sr-only"
                    >
                      Ragu
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Dual-coded legend (never hue-only) */}
          <div className="grid grid-cols-2 gap-y-2 gap-x-3 text-xs text-slate-600 border-t border-slate-100 pt-4">
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 rounded bg-slate-900 inline-block shrink-0" />
              <span>Aktif</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 rounded bg-sky-50 border border-sky-300 inline-block shrink-0" />
              <span>Terjawab</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 rounded bg-amber-50 border border-amber-300 inline-block shrink-0" />
              <span>Ragu-Ragu</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 rounded bg-slate-50 border border-slate-200 inline-block shrink-0" />
              <span>Belum Dijawab</span>
            </div>
          </div>

          <div className="space-y-3 border-t border-slate-100 pt-4">
            <p className="text-xs text-slate-500 leading-relaxed">
              Tip: Gunakan tombol angka <span className="font-mono text-slate-700">1–4</span> untuk
              memilih opsi dan panah kiri/kanan untuk berpindah soal.
            </p>
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-sky-700 rounded-lg hover:bg-sky-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2"
            >
              <Send className="w-4 h-4" />
              Kumpulkan Jawaban
            </button>
          </div>
        </aside>
      </div>

      {/* Confirmation Modal */}
      {confirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-submit-title"
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="flex items-start gap-3">
              <Lock className="w-5 h-5 text-sky-700 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h2 id="confirm-submit-title" className="text-lg font-bold text-slate-900">
                  Konfirmasi Pengumpulan Kuis
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Setelah dikumpulkan, nilai Anda langsung dihitung dan kuis ini terkunci permanen
                  (kesempatan satu kali).
                </p>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2 text-sm tabular-nums">
              <div className="flex items-center justify-between">
                <span className="text-slate-600">Soal terjawab</span>
                <span className="font-semibold text-slate-900">{answeredCount} dari {TOTAL_QUESTIONS}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600">Belum terjawab</span>
                <span className={`font-semibold ${unansweredCount > 0 ? 'text-amber-700' : 'text-slate-900'}`}>
                  {unansweredCount} soal
                </span>
              </div>
              {flagged.length > 0 && (
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Masih ditandai ragu-ragu</span>
                  <span className="font-semibold text-amber-700">{flagged.length} soal</span>
                </div>
              )}
            </div>

            {unansweredCount > 0 && (
              <div className="flex items-start gap-2.5 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-3">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Masih ada {unansweredCount} soal belum dijawab. Soal kosong tidak mendapatkan poin.
                </span>
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setConfirmOpen(false)}
                className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
              >
                Periksa Kembali
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleConfirmSubmit}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-sky-700 rounded-lg hover:bg-sky-800 disabled:opacity-60 transition-colors"
              >
                {submitting ? 'Menyimpan Nilai...' : 'Ya, Kumpulkan Sekarang'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
