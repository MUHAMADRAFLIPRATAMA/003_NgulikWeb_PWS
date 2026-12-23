import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getRoleHome } from '../components/ProtectedRoute';

export default function LoginPage() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(location.state?.message || '');

  function handleChange(event) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value
    }));
    setError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setNotice('');

    if (!form.email.trim() || !form.password) {
      setError('Email dan password wajib diisi.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Format email tidak valid.');
      return;
    }

    try {
      const data = await login({
        email: form.email.trim(),
        password: form.password
      });
      navigate(getRoleHome(data.user.role), { replace: true });
    } catch (requestError) {
      setError(requestError.message || 'Login gagal. Silakan coba lagi.');
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <div className="card">
        <div className="mb-6">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-indigo-600 text-white font-bold text-xl">
            N
          </div>
          <h1 className="text-2xl font-semibold text-slate-900">Masuk ke Ngulik</h1>
          <p className="mt-2 text-sm text-slate-600">
            Gunakan email dan password akun Anda.
          </p>
        </div>

        {notice && (
          <div className="mb-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700" role="status">
            {notice}
          </div>
        )}
        {error && (
          <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="email" className="label">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              className="input"
              value={form.email}
              onChange={handleChange}
              placeholder="nama@example.com"
              required
            />
          </div>
          <div>
            <label htmlFor="password" className="label">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              className="input"
              value={form.password}
              onChange={handleChange}
              placeholder="Password Anda"
              required
            />
          </div>
          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? 'Memproses...' : 'Masuk'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Belum punya akun?{' '}
          <Link to="/register" className="font-medium text-indigo-600 hover:text-indigo-700">
            Daftar di sini
          </Link>
        </p>
      </div>
    </div>
  );
}
