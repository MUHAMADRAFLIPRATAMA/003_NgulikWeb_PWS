import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    nama: '',
    email: '',
    password: '',
    role: 'klien'
  });
  const [error, setError] = useState('');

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

    if (!form.nama.trim() || !form.email.trim() || !form.password || !form.role) {
      setError('Semua field wajib diisi.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Format email tidak valid.');
      return;
    }

    if (form.password.length < 8) {
      setError('Password minimal 8 karakter.');
      return;
    }

    try {
      const data = await register({
        nama: form.nama.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role
      });
      navigate('/login', {
        replace: true,
        state: { message: data.message }
      });
    } catch (requestError) {
      setError(requestError.message || 'Registrasi gagal. Silakan coba lagi.');
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <div className="card">
        <div className="mb-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-600 text-white font-bold text-2xl shadow-lg mb-4">
            N
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Buat Akun Baru</h1>
          <p className="mt-2 text-sm text-slate-600">
            Bergabung dengan komunitas Ngulik
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-700" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div>
            <label htmlFor="nama" className="label">Nama Lengkap</label>
            <input
              id="nama"
              name="nama"
              type="text"
              autoComplete="name"
              className="input"
              value={form.nama}
              onChange={handleChange}
              placeholder="Nama lengkap Anda"
              required
            />
          </div>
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
              autoComplete="new-password"
              className="input"
              value={form.password}
              onChange={handleChange}
              placeholder="Minimal 8 karakter"
              minLength={8}
              required
            />
          </div>
          <div>
            <label htmlFor="role" className="label">Saya adalah</label>
            <select
              id="role"
              name="role"
              className="input"
              value={form.role}
              onChange={handleChange}
              required
            >
              <option value="klien">Klien — Saya ingin memesan jasa</option>
              <option value="penyedia">Penyedia — Saya ingin menawarkan jasa</option>
            </select>
          </div>
          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? 'Memproses...' : 'Daftar Sekarang'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Sudah punya akun?{' '}
          <Link to="/login" className="font-semibold text-indigo-600 hover:text-indigo-700">
            Masuk di sini
          </Link>
        </p>
      </div>
    </div>
  );
}
