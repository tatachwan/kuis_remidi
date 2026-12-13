import { useEffect, useMemo, useState } from 'react';
import { Download, RefreshCw, Search, Trash2 } from 'lucide-react';
import { formatScoreValue, MAX_SCORE, TOTAL_QUESTIONS } from '../data/questions';
import {
  deleteAttemptAsAdmin,
  fetchAllAttemptsForTeacher,
  QuizAttemptRecord,
} from '../lib/attemptService';

interface TeacherRecapViewProps {
  onAttemptResetForSelf?: () => void;
  currentUid: string;
}

export function TeacherRecapView({
  onAttemptResetForSelf,
  currentUid,
}: TeacherRecapViewProps) {
  const [attempts, setAttempts] = useState<QuizAttemptRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmDeleteUid, setConfirmDeleteUid] = useState<string | null>(null);
  const [deletingUid, setDeletingUid] = useState<string | null>(null);

  const loadAttempts = async () => {
    setLoading(true);
    try {
      const list = await fetchAllAttemptsForTeacher();
      setAttempts(list);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAttempts();
  }, []);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return attempts;
    return attempts.filter(
      (a) =>
        a.participantName.toLowerCase().includes(q) ||
        a.className.toLowerCase().includes(q) ||
        a.email.toLowerCase().includes(q),
    );
  }, [attempts, searchQuery]);

  const submittedAttempts = attempts.filter((a) => a.status === 'submitted');
  const avgScore =
    submittedAttempts.length > 0
      ? Math.round(
          (submittedAttempts.reduce((acc, a) => acc + (a.score ?? 0), 0) /
            submittedAttempts.length) *
            10,
        ) / 10
      : 0;
  const highestScore =
    submittedAttempts.length > 0
      ? Math.max(...submittedAttempts.map((a) => a.score ?? 0))
      : 0;

  const handleExportCsv = () => {
    const header = [
      'Nama Peserta',
      'Kelas',
      'Email',
      'Status',
      'Benar',
      'Total Soal',
      'Nilai (Maks 78)',
      'Waktu Selesai',
    ];
    const rows = filtered.map((a) => {
      const submittedAt = a.submittedAt?.toDate
        ? a.submittedAt.toDate().toISOString()
        : '';
      return [
        `"${a.participantName.replace(/"/g, '""')}"`,
        `"${a.className.replace(/"/g, '""')}"`,
        `"${a.email.replace(/"/g, '""')}"`,
        a.status === 'submitted' ? 'Selesai' : 'Sedang Mengerjakan',
        String(a.correctCount ?? 0),
        String(TOTAL_QUESTIONS),
        String(a.score ?? 0),
        submittedAt,
      ].join(',');
    });
    const csv = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'rekap-kuis-informatika-kelas-10.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleDeleteAttempt = async (uid: string) => {
    setDeletingUid(uid);
    try {
      await deleteAttemptAsAdmin(uid);
      setAttempts((prev) => prev.filter((item) => item.uid !== uid));
      if (uid === currentUid && onAttemptResetForSelf) {
        onAttemptResetForSelf();
      }
      setConfirmDeleteUid(null);
    } finally {
      setDeletingUid(null);
    }
  };

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Panel Pengajar <span aria-hidden="true">·</span> Informatika Kelas 10
          </p>
          <h1 className="text-2xl font-bold text-slate-900 mt-1">
            Rekapitulasi Hasil Peserta
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => void loadAttempts()}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Muat Ulang
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-sky-700 rounded-lg hover:bg-sky-800 disabled:opacity-50 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Unduh CSV
          </button>
        </div>
      </div>

      {/* Summary Metrics */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Total Peserta</p>
          <p className="text-2xl font-bold text-slate-900 tabular-nums mt-1">{attempts.length}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Sudah Mengumpulkan</p>
          <p className="text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {submittedAttempts.length}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Rata-Rata Nilai (/{MAX_SCORE})</p>
          <p className="text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {formatScoreValue(avgScore)}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Nilai Tertinggi</p>
          <p className="text-2xl font-bold text-emerald-700 tabular-nums mt-1">
            {formatScoreValue(highestScore)}
          </p>
        </div>
      </section>

      {/* Search & Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama peserta, kelas, atau email..."
              className="w-full pl-9 pr-3.5 py-2 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-600"
            />
          </div>
          <p className="text-xs text-slate-500 tabular-nums">
            Menampilkan {filtered.length} dari {attempts.length} peserta
          </p>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">Memuat data peserta...</div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Belum ada data peserta yang sesuai.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Nama Peserta</th>
                  <th className="py-3 px-4">Kelas</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Benar</th>
                  <th className="py-3 px-4 text-right">Nilai (/{MAX_SCORE})</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filtered.map((row) => {
                  const isSubmitted = row.status === 'submitted';
                  return (
                    <tr key={row.uid} className="hover:bg-slate-50/60">
                      <td className="py-3.5 px-4">
                        <p className="font-medium text-slate-900">{row.participantName}</p>
                        <p className="text-xs text-slate-500">{row.email}</p>
                      </td>
                      <td className="py-3.5 px-4 text-slate-700">{row.className}</td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`text-xs font-medium ${
                            isSubmitted ? 'text-emerald-700' : 'text-amber-700'
                          }`}
                        >
                          {isSubmitted ? 'Selesai' : 'Sedang Mengerjakan'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right tabular-nums text-slate-700">
                        {isSubmitted ? `${row.correctCount ?? 0}/${TOTAL_QUESTIONS}` : '—'}
                      </td>
                      <td className="py-3.5 px-4 text-right tabular-nums font-semibold text-slate-900">
                        {isSubmitted ? formatScoreValue(row.score ?? 0) : '—'}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {confirmDeleteUid === row.uid ? (
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              disabled={deletingUid === row.uid}
                              onClick={() => void handleDeleteAttempt(row.uid)}
                              className="px-2.5 py-1 text-xs font-semibold text-white bg-rose-600 rounded hover:bg-rose-700"
                            >
                              {deletingUid === row.uid ? 'Menghapus...' : 'Konfirmasi'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteUid(null)}
                              className="px-2.5 py-1 text-xs text-slate-600 hover:text-slate-900"
                            >
                              Batal
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteUid(row.uid)}
                            title="Reset kesempatan peserta"
                            className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-rose-700 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Reset
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
