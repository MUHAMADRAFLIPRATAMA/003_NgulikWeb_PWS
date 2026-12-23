import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProviderDashboardPage() {
  const { user } = useAuth();

  return (
    <div className="card">
      <p className="text-sm font-semibold text-indigo-600">Dashboard penyedia</p>
      <h1 className="mt-2 text-2xl font-bold text-slate-900">Halo, {user.nama}!</h1>
      <p className="mt-3 text-slate-600">
        Halaman jasa, portofolio, pesanan masuk, dan milestone akan dilengkapi pada tahap berikutnya.
      </p>
      <Link to="/" className="btn-secondary mt-6">Kembali ke beranda</Link>
    </div>
  );
}
