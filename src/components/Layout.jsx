import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getRoleHome } from './ProtectedRoute';

function navClass({ isActive }) {
  return `rounded-xl px-4 py-2 text-sm font-semibold transition-all ${
    isActive 
      ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md' 
      : 'text-slate-600 hover:bg-slate-100 hover:text-indigo-700'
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
      <header className="sticky top-0 z-50 border-b border-slate-200/60 bg-white/80 backdrop-blur-lg shadow-sm">
        <div className="relative mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 text-white font-bold text-lg shadow-md">
              N
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              Ngulik
            </span>
          </Link>

          <button
            type="button"
            className="rounded-xl p-2 text-slate-600 transition hover:bg-slate-100 md:hidden"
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
            className={`${menuOpen ? 'flex' : 'hidden'} absolute inset-x-4 top-full z-40 max-h-[calc(100vh-5rem)] flex-col gap-2 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-4 shadow-xl md:static md:flex md:max-h-none md:flex-row md:flex-wrap md:items-center md:gap-2 md:border-0 md:bg-transparent md:p-0 md:shadow-none md:overflow-visible`}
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
                <div className="md:mx-2 my-2 md:my-0 h-px md:h-auto md:w-px bg-slate-200" />
                <NavLink to={getRoleHome(user.role)} className={navClass}>
                  Dashboard
                </NavLink>
                <span className="px-4 py-2 text-sm font-medium text-slate-500">
                  {user.nama}
                </span>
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
                <div className="md:mx-2 my-2 md:my-0 h-px md:h-auto md:w-px bg-slate-200" />
                <NavLink to="/login" className={navClass}>Masuk</NavLink>
                <Link to="/register" className="btn-primary w-full text-center md:w-auto">Daftar</Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200/60 bg-white/50 backdrop-blur-sm py-6 text-center text-sm text-slate-500">
        <p className="font-medium">Ngulik — Marketplace Jasa IT oleh Mahasiswa</p>
        <p className="mt-1 text-xs">© 2024 Ngulik. All rights reserved.</p>
      </footer>
    </div>
  );
}
