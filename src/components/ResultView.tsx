import { useState } from 'react';
import { CheckCircle2, Lock, MinusCircle, XCircle } from 'lucide-react';
import {
  calculateQuizResult,
  formatScoreValue,
  MAX_SCORE,
  QUIZ_QUESTIONS,
  TOPIC_META,
  TopicKey,
  TOTAL_QUESTIONS,
} from '../data/questions';
import { QuizAttemptRecord } from '../lib/attemptService';

interface ResultViewProps {
  attempt: QuizAttemptRecord;
}

type ReviewFilter = 'all' | 'correct' | 'incorrect';
const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;
const TOPIC_KEYS: TopicKey[] = ['computational', 'scrapingConcept', 'scrapingModules'];

export function ResultView({ attempt }: ResultViewProps) {
  const [filter, setFilter] = useState<ReviewFilter>('all');

  const computed = calculateQuizResult(attempt.answers || []);
  const finalScore = typeof attempt.score === 'number' ? attempt.score : computed.score;
  const finalCorrect =
    typeof attempt.correctCount === 'number' ? attempt.correctCount : computed.correctCount;
  const topicScores = attempt.topicScores || computed.topicScores;
  const accuracyPct = Math.round((finalCorrect / TOTAL_QUESTIONS) * 100);

  const submittedTimeText = attempt.submittedAt?.toDate
    ? new Intl.DateTimeFormat('id-ID', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(attempt.submittedAt.toDate())
    : 'Baru saja';

  const filteredQuestions = QUIZ_QUESTIONS.filter((q, idx) => {
    const selected = attempt.answers?.[idx] ?? -1;
    const isCorrect = selected === q.correctIndex;
    if (filter === 'correct') return isCorrect;
    if (filter === 'incorrect') return !isCorrect;
    return true;
  });

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      {/* Locked Attempt Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <Lock className="w-5 h-5 text-slate-700 shrink-0 mt-0.5" />
          <div>
            <h1 className="text-base font-semibold text-slate-900">
              Kuis Telah Diselesaikan (Kesempatan 1/1 Terpakai)
            </h1>
            <p className="text-sm text-slate-600 mt-0.5">
              Jawaban Anda telah dikunci permanen. Akun ini tidak dapat mengulang pengerjaan kuis.
            </p>
          </div>
        </div>
        <span className="text-xs font-medium text-slate-500 tabular-nums">
          Dikumpulkan: {submittedTimeText}
        </span>
      </div>

      {/* Score & Breakdown Overview */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-2">
            <p className="text-xs font-medium text-slate-500">
              {attempt.participantName} <span aria-hidden="true">·</span> {attempt.className}
            </p>
            <div className="flex items-baseline gap-2 tabular-nums">
              <span className="text-5xl font-bold tracking-tight text-slate-900">
                {formatScoreValue(finalScore)}
              </span>
              <span className="text-lg font-medium text-slate-500">/ {MAX_SCORE}</span>
            </div>
            <p className="text-sm text-slate-600">
              Nilai akhir dihitung dari{' '}
              <strong className="font-semibold text-slate-900 tabular-nums">
                {finalCorrect} jawaban benar
              </strong>{' '}
              dari {TOTAL_QUESTIONS} soal ({accuracyPct}% akurasi).
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100 text-sm tabular-nums">
            <div>
              <p className="text-xs text-slate-500">Benar</p>
              <p className="text-lg font-bold text-emerald-700">{finalCorrect} soal</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Salah / Kosong</p>
              <p className="text-lg font-bold text-rose-700">
                {TOTAL_QUESTIONS - finalCorrect} soal
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Capaian per Topik Materi</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Rincian ketuntasan pada tiga domain Informatika Kelas 10.
            </p>
          </div>

          <div className="space-y-5">
            {TOPIC_KEYS.map((key) => {
              const meta = TOPIC_META[key];
              const correct = topicScores[key] ?? 0;
              const pct = Math.round((correct / meta.totalQuestions) * 100);
              return (
                <div key={key} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-slate-900">{meta.label}</span>
                    <span className="text-slate-600 tabular-nums">
                      <strong className="text-slate-900">{correct}</strong> / {meta.totalQuestions} benar ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-sky-700 rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Answer Key & Explanations */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Pembahasan Lengkap 20 Soal</h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Tinjau kembali jawaban Anda beserta penjelasan konsep untuk setiap nomor.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                filter === 'all'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Semua ({TOTAL_QUESTIONS})
            </button>
            <button
              type="button"
              onClick={() => setFilter('correct')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                filter === 'correct'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Benar ({finalCorrect})
            </button>
            <button
              type="button"
              onClick={() => setFilter('incorrect')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                filter === 'incorrect'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Salah ({TOTAL_QUESTIONS - finalCorrect})
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {filteredQuestions.map((q) => {
            const qIndex = q.id - 1;
            const userChoice = attempt.answers?.[qIndex] ?? -1;
            const isCorrect = userChoice === q.correctIndex;
            const isUnanswered = userChoice < 0 || userChoice > 3;

            return (
              <article
                key={q.id}
                className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <p className="text-xs font-medium text-slate-500 tabular-nums">
                    Soal {q.id} <span aria-hidden="true">·</span> {q.topicLabel}
                  </p>
                  {isCorrect ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="w-4 h-4" />
                      Benar (+3,9)
                    </span>
                  ) : isUnanswered ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                      <MinusCircle className="w-4 h-4" />
                      Tidak Dijawab (0)
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700">
                      <XCircle className="w-4 h-4" />
                      Salah (0)
                    </span>
                  )}
                </div>

                <h3 className="text-base font-medium text-slate-900 leading-relaxed">
                  {q.question}
                </h3>

                {q.codeSnippet && (
                  <pre className="p-3.5 rounded-lg bg-slate-900 text-slate-100 text-xs font-mono overflow-x-auto leading-relaxed">
                    <code>{q.codeSnippet.code}</code>
                  </pre>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm">
                  {q.options.map((opt, idx) => {
                    const isAnswerKey = idx === q.correctIndex;
                    const isUserPick = idx === userChoice;

                    let boxStyle = 'border-slate-200 bg-slate-50/50 text-slate-600';
                    if (isAnswerKey) {
                      boxStyle = 'border-emerald-300 bg-emerald-50/70 text-emerald-950 font-medium';
                    } else if (isUserPick && !isAnswerKey) {
                      boxStyle = 'border-rose-300 bg-rose-50/70 text-rose-950';
                    }

                    return (
                      <div key={idx} className={`p-3 rounded-lg border flex items-start gap-2.5 ${boxStyle}`}>
                        <span className="font-mono text-xs font-semibold pt-0.5 shrink-0">
                          {OPTION_LETTERS[idx]}.
                        </span>
                        <span className="flex-1 leading-relaxed">{opt}</span>
                        {isAnswerKey && (
                          <span className="text-[11px] font-semibold text-emerald-700 shrink-0">
                            Kunci
                          </span>
                        )}
                        {isUserPick && !isAnswerKey && (
                          <span className="text-[11px] font-semibold text-rose-700 shrink-0">
                            Pilihan Anda
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                <p className="text-sm text-slate-600 bg-slate-50 border border-slate-200 rounded-lg p-3.5 leading-relaxed">
                  <strong className="text-slate-900 font-semibold">Pembahasan: </strong>
                  {q.explanation}
                </p>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}
