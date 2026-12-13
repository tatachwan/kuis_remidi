import { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { ArrowRight, BookOpen, CheckSquare, Lock, ShieldCheck } from 'lucide-react';
import { MAX_SCORE, POINTS_PER_QUESTION, TOPIC_META, TopicKey, TOTAL_QUESTIONS } from '../data/questions';
import { QuizAttemptRecord } from '../lib/attemptService';

interface LandingViewProps {
  user: User | null;
  attempt: QuizAttemptRecord | null;
  authLoading: boolean;
  starting: boolean;
  authError: string | null;
  onSignIn: () => void;
  onStartQuiz: (participantName: string, className: string) => Promise<void>;
  onResumeQuiz: () => void;
}

const TOPIC_KEYS: TopicKey[] = ['computational', 'scrapingConcept', 'scrapingModules'];

export function LandingView({
  user,
  attempt,
  authLoading,
  starting,
  authError,
  onSignIn,
  onStartQuiz,
  onResumeQuiz,
}: LandingViewProps) {
  const [participantName, setParticipantName] = useState(user?.displayName || '');
  const [className, setClassName] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    if (user?.displayName && !participantName) {
      setParticipantName(user.displayName);
    }
  }, [user?.displayName, participantName]);

  const handleSubmitStart = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedName = participantName.trim();
    const trimmedClass = className.trim();

    if (trimmedName.length < 2) {
      setFormError('Masukkan nama lengkap minimal 2 karakter.');
      return;
    }
    if (trimmedClass.length < 1) {
      setFormError('Masukkan kelas Anda, misalnya X-A atau X-RPL-1.');
      return;
    }
    if (!agreed) {
      setFormError('Centang pernyataan aturan pengerjaan satu kali sebelum memulai.');
      return;
    }

    await onStartQuiz(trimmedName, trimmedClass);
  };

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-16">
      {/* Asymmetric 2-Column Hero Split */}
      <section id="beranda" className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between space-y-8">
          <div className="space-y-4">
            <p className="text-xs font-medium text-slate-500">
              Informatika Kelas 10 <span aria-hidden="true">·</span> {TOTAL_QUESTIONS} Soal Pilihan Ganda{' '}
              <span aria-hidden="true">·</span> Nilai Maksimal {MAX_SCORE}
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-tight text-slate-900 leading-[1.15] [text-wrap:balance]">
              Evaluasi Berpikir Komputasional &amp; Web Scraping
            </h1>
            <p className="text-base text-slate-600 leading-relaxed max-w-2xl">
              Uji pemahaman Anda mengenai empat pilar berpikir komputasional, pemecahan masalah kritis, alur
              kerja ekstraksi HTML, etika <code className="font-mono text-sm text-slate-800">robots.txt</code>
              , serta modul Python dasar untuk web scraping. Setiap akun peserta hanya dapat mengerjakan kuis
              ini <strong className="font-semibold text-slate-900">satu kali</strong>.
            </p>
          </div>

          {/* Auth & Start Card */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-7">
            {authLoading ? (
              <div className="py-6 text-sm text-slate-500">Memeriksa status akun peserta...</div>
            ) : !user ? (
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <Lock className="w-5 h-5 text-sky-700 shrink-0 mt-0.5" />
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">
                      Masuk untuk Mengakses Kuis (1x Kesempatan)
                    </h2>
                    <p className="text-sm text-slate-600 mt-1">
                      Akun Google digunakan untuk mencatat identitas peserta dan mengunci hasil kuis agar tidak
                      dapat diulang.
                    </p>
                  </div>
                </div>
                {authError && (
                  <p role="alert" className="text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3.5 py-2.5">
                    {authError}
                  </p>
                )}
                <button
                  type="button"
                  onClick={onSignIn}
                  className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 text-sm font-semibold text-white bg-sky-700 rounded-lg hover:bg-sky-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2"
                >
                  Masuk dengan Akun Google
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ) : attempt && attempt.status === 'in_progress' ? (
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <BookOpen className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">
                      Sesi Kuis Masih Berlangsung
                    </h2>
                    <p className="text-sm text-slate-600 mt-1">
                      Peserta <span className="font-medium text-slate-900">{attempt.participantName}</span> (
                      {attempt.className}) telah memulai pengerjaan dan belum mengumpulkan jawaban akhir.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onResumeQuiz}
                  className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 text-sm font-semibold text-white bg-sky-700 rounded-lg hover:bg-sky-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2"
                >
                  Lanjutkan Pengerjaan Kuis
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitStart} className="space-y-4">
                <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-3">
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">Identitas Peserta</h2>
                    <p className="text-xs text-slate-500 mt-0.5">{user.email}</p>
                  </div>
                  <span className="text-xs font-medium text-emerald-700 inline-flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" />
                    Akun Terverifikasi
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="participant-name"
                      className="block text-xs font-medium text-slate-700 mb-1.5"
                    >
                      Nama Lengkap
                    </label>
                    <input
                      id="participant-name"
                      type="text"
                      required
                      maxLength={100}
                      value={participantName}
                      onChange={(e) => setParticipantName(e.target.value)}
                      placeholder="Contoh: Nadia Putri Pratama"
                      className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-600 focus:border-sky-600"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="participant-class"
                      className="block text-xs font-medium text-slate-700 mb-1.5"
                    >
                      Kelas
                    </label>
                    <input
                      id="participant-class"
                      type="text"
                      required
                      maxLength={30}
                      value={className}
                      onChange={(e) => setClassName(e.target.value)}
                      placeholder="Contoh: X-A / X-RPL-1"
                      className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-600 focus:border-sky-600"
                    />
                  </div>
                </div>

                <label className="flex items-start gap-2.5 cursor-pointer select-none pt-1">
                  <input
                    type="checkbox"
                    checked={agreed}
                    onChange={(e) => setAgreed(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded border-slate-300 text-sky-700 focus:ring-sky-600"
                  />
                  <span className="text-xs text-slate-600 leading-relaxed">
                    Saya memahami bahwa kuis berjumlah 20 soal ini hanya dapat dikerjakan satu kali dan skor
                    maksimal adalah 78.
                  </span>
                </label>

                {formError && (
                  <p role="alert" className="text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3.5 py-2">
                    {formError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={starting}
                  className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 text-sm font-semibold text-white bg-sky-700 rounded-lg hover:bg-sky-800 disabled:opacity-60 disabled:cursor-not-allowed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2"
                >
                  {starting ? 'Menyiapkan Sesi Kuis...' : 'Mulai Kuis Sekarang'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Right Column: Editorial Informatics Visual */}
        <div className="lg:col-span-5 flex">
          <div className="w-full bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
            {!imageFailed ? (
              <img
                src="/src/assets/images/hero_informatics_quiz_1797167101839.jpg"
                alt="Diagram alur berpikir komputasional, struktur pohon DOM HTML, dan tabel ekstraksi data web scraping"
                referrerPolicy="no-referrer"
                onError={() => setImageFailed(true)}
                className="w-full h-64 sm:h-80 lg:h-full object-cover"
              />
            ) : (
              <div className="w-full h-64 sm:h-80 lg:h-full bg-slate-100 flex flex-col items-center justify-center p-8 text-center">
                <CheckSquare className="w-10 h-10 text-sky-700 mb-3" />
                <p className="text-sm font-semibold text-slate-800">
                  Berpikir Komputasional &amp; Ekstraksi Data Web
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  20 Soal Terstruktur · Informatika Kelas X
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Full-Width Specification Strip */}
      <section
        aria-label="Ringkasan spesifikasi kuis"
        className="grid grid-cols-2 lg:grid-cols-4 gap-4 border-y border-slate-200 py-6"
      >
        <div>
          <p className="text-2xl font-bold text-slate-900 tabular-nums">{TOTAL_QUESTIONS} Soal</p>
          <p className="text-xs text-slate-500 mt-1">Pilihan ganda 4 opsi (A–D)</p>
        </div>
        <div>
          <p className="text-2xl font-bold text-slate-900 tabular-nums">{MAX_SCORE} Poin</p>
          <p className="text-xs text-slate-500 mt-1">
            Nilai maksimal ({String(POINTS_PER_QUESTION).replace('.', ',')} poin per soal)
          </p>
        </div>
        <div>
          <p className="text-2xl font-bold text-slate-900 tabular-nums">1 Kali</p>
          <p className="text-xs text-slate-500 mt-1">Batas pengerjaan per peserta</p>
        </div>
        <div>
          <p className="text-2xl font-bold text-slate-900 tabular-nums">3 Topik</p>
          <p className="text-xs text-slate-500 mt-1">Berpikir Komputasional &amp; Scraping</p>
        </div>
      </section>

      {/* Kisi-Kisi Materi */}
      <section id="kisi-kisi" className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Kisi-Kisi Materi Informatika Kelas 10
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Distribusi 20 soal disusun proporsional untuk mengukur pemahaman konseptual dan penerapan teknis.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TOPIC_KEYS.map((key, index) => {
            const topic = TOPIC_META[key];
            return (
              <article
                key={key}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2.5">
                  <p className="text-xs font-medium text-slate-500 tabular-nums">
                    0{index + 1} <span aria-hidden="true">·</span> {topic.totalQuestions} Soal
                  </p>
                  <h3 className="text-lg font-semibold text-slate-900">{topic.label}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{topic.description}</p>
                </div>
                <p className="text-xs text-slate-500 border-t border-slate-100 pt-3 tabular-nums">
                  Bobot kontribusi maksimal:{' '}
                  {String(Math.round(topic.totalQuestions * POINTS_PER_QUESTION * 10) / 10).replace('.', ',')}{' '}
                  poin
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Aturan Penilaian */}
      <section id="penilaian" className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Aturan Pengerjaan &amp; Skema Nilai Maksimal 78
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Pastikan koneksi internet stabil sebelum menekan tombol mulai.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-slate-600">
          <div className="space-y-1.5">
            <h3 className="font-semibold text-slate-900">01. Kesempatan Mengerjakan Satu Kali</h3>
            <p className="leading-relaxed">
              Sistem mencatat sesi berdasarkan akun Google terverifikasi. Setelah tombol kumpulkan ditekan,
              hasil tersimpan permanen dan kuis tidak dapat dibuka ulang untuk dikerjakan kembali.
            </p>
          </div>
          <div className="space-y-1.5">
            <h3 className="font-semibold text-slate-900">02. Perhitungan Nilai (Maksimal 78)</h3>
            <p className="leading-relaxed">
              Setiap jawaban benar bernilai <span className="font-mono text-slate-900">3,9</span> poin. Jika
              seluruh 20 soal dijawab benar, peserta memperoleh nilai sempurna{' '}
              <span className="font-mono text-slate-900">78</span>. Jawaban salah atau kosong bernilai 0.
            </p>
          </div>
          <div className="space-y-1.5">
            <h3 className="font-semibold text-slate-900">03. Navigasi &amp; Penanda Ragu-Ragu</h3>
            <p className="leading-relaxed">
              Peserta bebas berpindah nomor soal dari 1 hingga 20 dan menandai soal yang masih ragu sebelum
              melakukan pengumpulan akhir.
            </p>
          </div>
          <div className="space-y-1.5">
            <h3 className="font-semibold text-slate-900">04. Pembahasan Otomatis</h3>
            <p className="leading-relaxed">
              Sesaat setelah jawaban dikumpulkan, skor akhir, rincian capaian per topik, serta kunci dan
              pembahasan seluruh 20 soal langsung ditampilkan.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
