import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="card mx-auto max-w-lg text-center">
      <p className="text-5xl font-bold text-indigo-600">404</p>
      <h1 className="mt-3 text-xl font-semibold text-slate-900">Halaman tidak ditemukan</h1>
      <p className="mt-2 text-sm text-slate-600">
        Alamat yang Anda buka tidak tersedia di Ngulik.
      </p>
      <Link to="/" className="btn-primary mt-6">Kembali ke beranda</Link>
    </div>
  );
}
