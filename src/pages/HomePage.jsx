import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getRoleHome } from '../components/ProtectedRoute';

export default function HomePage() {
  const { user, isAuthenticated } = useAuth();

  return (
    <div className="space-y-10">
      <section className="overflow-hidden rounded-3xl bg-indigo-700 px-6 py-12 text-white shadow-lg sm:px-12">
        <p className="text-sm font-semibold uppercase tracking-wide text-indigo-200">
          Marketplace jasa IT mahasiswa
        </p>
        <h1 className="mt-3 max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">
          Temukan jasa IT yang tepat untuk kebutuhan Anda.
        </h1>
        <p className="mt-4 max-w-2xl text-base text-indigo-100">
          Ngulik menghubungkan klien dengan mahasiswa IT untuk jasa pengembangan web,
          aplikasi, dan solusi teknologi lainnya.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to={isAuthenticated ? getRoleHome(user.role) : '/register'}
            className="inline-flex items-center rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-indigo-700 shadow-sm transition hover:bg-indigo-50"
          >
            {isAuthenticated ? 'Buka dashboard' : 'Mulai sekarang'}
          </Link>
          {!isAuthenticated && (
            <Link
              to="/login"
              className="inline-flex items-center rounded-lg border border-indigo-300 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-600"
            >
              Masuk
            </Link>
          )}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <div className="card">
          <h2 className="font-semibold text-slate-900">Untuk klien</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Pesan jasa, pantau pesanan, setujui milestone, dan berikan ulasan.
          </p>
        </div>
        <div className="card">
          <h2 className="font-semibold text-slate-900">Untuk penyedia</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Kelola jasa dan portofolio, terima pesanan, serta kelola milestone.
          </p>
        </div>
        <div className="card">
          <h2 className="font-semibold text-slate-900">Untuk mahasiswa</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Tampilkan kemampuan Anda melalui jasa dan portofolio yang jelas.
          </p>
        </div>
      </section>
    </div>
  );
}
