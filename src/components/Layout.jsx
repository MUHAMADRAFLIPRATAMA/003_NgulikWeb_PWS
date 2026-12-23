import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getRoleHome } from './ProtectedRoute';

function navClass({ isActive }) {
  return `rounded-lg px-3 py-2 text-sm font-medium transition ${
    isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'
  }`;
}

export default function Layout() {
  const { user, isAuthenticated, logout, loading } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link to="/" className="text-xl font-bold tracking-tight text-indigo-700">
            Ngulik
          </Link>
          <nav className="flex flex-wrap items-center gap-2" aria-label="Navigasi utama">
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
                  Dashboard {user.role === 'klien' ? 'Klien' : 'Penyedia'}
                </NavLink>
                <span className="hidden text-sm text-slate-500 sm:inline">{user.nama}</span>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loading}
                  className="btn-secondary"
                >
                  {loading ? 'Memproses...' : 'Keluar'}
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className={navClass}>Masuk</NavLink>
                <Link to="/register" className="btn-primary">Daftar</Link>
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
    </div>
  );
}
