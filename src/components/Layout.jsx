import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getRoleHome } from './ProtectedRoute';
import ChatWidget from './ChatWidget';

function navClass({ isActive }) {
  return `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
    isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
  }`;
}

export default function Layout() {
  const { user, isAuthenticated, logout, loading } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-slate-200 bg-white">
        <div className="relative mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white font-bold">
              N
            </div>
            <span className="text-xl font-semibold text-slate-900">Ngulik</span>
          </Link>

          <button
            type="button"
            className="rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100 md:hidden"
            aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={menuOpen}
            aria-controls="navigasi-utama"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              {menuOpen ? (
                <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
              ) : (
                <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" />
              )}
            </svg>
          </button>

          <nav
            id="navigasi-utama"
            className={`${menuOpen ? 'flex' : 'hidden'} absolute inset-x-4 top-full z-40 max-h-[calc(100vh-5rem)] flex-col gap-2 overflow-y-auto rounded-lg border border-slate-200 bg-white p-3 shadow-lg md:static md:flex md:max-h-none md:flex-row md:flex-wrap md:items-center md:gap-2 md:border-0 md:bg-transparent md:p-0 md:shadow-none md:overflow-visible`}
            aria-label="Navigasi utama"
            onClick={() => setMenuOpen(false)}
          >
            <NavLink to="/" className={navClass}>Beranda</NavLink>
            <NavLink to="/jasa" className={navClass}>Jasa</NavLink>
            <NavLink to="/portofolio" className={navClass}>Portofolio</NavLink>
            {isAuthenticated && <NavLink to="/pesanan" className={navClass}>Pesanan</NavLink>}
            {isAuthenticated && <NavLink to="/milestone" className={navClass}>Milestone</NavLink>}
            {isAuthenticated && user.role === 'klien' && (
              <NavLink to="/ulasan" className={navClass}>Ulasan</NavLink>
            )}
            {isAuthenticated ? (
              <>
                <NavLink to={getRoleHome(user.role)} className={navClass}>
                  Dashboard
                </NavLink>
                <span className="px-3 text-sm text-slate-500">{user.nama}</span>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loading}
                  className="btn-secondary w-full md:w-auto"
                >
                  {loading ? 'Memproses...' : 'Keluar'}
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className={navClass}>Masuk</NavLink>
                <Link to="/register" className="btn-primary w-full text-center md:w-auto">Daftar</Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-white py-4 text-center text-sm text-slate-500">
        Ngulik — marketplace jasa IT oleh mahasiswa
      </footer>

      <ChatWidget />
    </div>
  );
}
