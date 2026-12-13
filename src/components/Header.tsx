import { User } from 'firebase/auth';
import { LogOut, UserCheck } from 'lucide-react';

export type ActiveSection = 'beranda' | 'kisi-kisi' | 'penilaian' | 'rekap';

interface HeaderProps {
  user: User | null;
  isAdmin: boolean;
  isQuizActive: boolean;
  activeView: 'student' | 'teacher';
  onNavigateSection: (section: ActiveSection) => void;
  onSignIn: () => void;
  onSignOut: () => void;
}

export function Header({
  user,
  isAdmin,
  isQuizActive,
  activeView,
  onNavigateSection,
  onSignIn,
  onSignOut,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onNavigateSection('beranda')}
          className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 hover:text-sky-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 rounded"
        >
          InfoKuis X
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label="Navigasi utama"
          className="flex items-center gap-4 md:gap-6 text-sm font-medium text-slate-600"
        >
          <button
            type="button"
            onClick={() => onNavigateSection('beranda')}
            className={`hidden md:inline-block whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 hover:underline underline-offset-4 ${
              activeView === 'student' ? 'text-slate-900' : ''
            }`}
          >
            Beranda
          </button>
          {!isQuizActive && (
            <>
              <button
                type="button"
                onClick={() => onNavigateSection('kisi-kisi')}
                className="hidden md:inline-block whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 hover:underline underline-offset-4"
              >
                Kisi-Kisi Materi
              </button>
              <button
                type="button"
                onClick={() => onNavigateSection('penilaian')}
                className="hidden md:inline-block whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 hover:underline underline-offset-4"
              >
                Aturan Penilaian
              </button>
            </>
          )}
          {isAdmin && (
            <button
              type="button"
              onClick={() => onNavigateSection('rekap')}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 hover:underline underline-offset-4 ${
                activeView === 'teacher' ? 'text-sky-700 font-semibold underline' : ''
              }`}
            >
              Rekap Guru
            </button>
          )}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          {user ? (
            <button
              type="button"
              onClick={onSignOut}
              title={`Masuk sebagai ${user.email || 'Peserta'}. Klik untuk keluar.`}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-700 bg-slate-100 border border-slate-200 rounded-lg hover:bg-slate-200/80 transition-colors whitespace-nowrap shrink-0 max-w-[200px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
            >
              <UserCheck className="w-3.5 h-3.5 text-sky-700 shrink-0" />
              <span className="truncate">{user.displayName || user.email || 'Peserta'}</span>
              <LogOut className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="px-4 py-2 text-xs font-semibold text-white bg-sky-700 rounded-lg hover:bg-sky-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2"
            >
              Masuk Google
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
