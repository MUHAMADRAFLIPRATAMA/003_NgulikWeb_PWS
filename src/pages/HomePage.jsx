import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getRoleHome } from '../components/ProtectedRoute';

export default function HomePage() {
  const { user, isAuthenticated } = useAuth();

  return (
    <div className="space-y-10">
      <section className="rounded-lg bg-indigo-600 px-6 py-12 text-white sm:px-12">
        <p className="text-sm font-medium text-indigo-200">
          Marketplace jasa IT mahasiswa
        </p>
        <h1 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
          Temukan jasa IT yang tepat untuk kebutuhan Anda.
        </h1>
        <p className="mt-4 max-w-2xl text-base text-indigo-100">
          Ngulik menghubungkan klien dengan mahasiswa IT untuk jasa pengembangan web,
          aplikasi, dan solusi teknologi lainnya.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to={isAuthenticated ? getRoleHome(user.role) : '/register'}
            className="inline-flex items-center rounded-lg bg-white px-4 py-2 text-sm font-medium text-indigo-600 transition-colors hover:bg-indigo-50"
          >
            {isAuthenticated ? 'Buka dashboard' : 'Mulai sekarang'}
          </Link>
          {!isAuthenticated && (
            <Link
              to="/login"
              className="inline-flex items-center rounded-lg border border-indigo-400 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
            >
              Masuk
            </Link>
          )}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <div className="card card-hover">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100">
            <svg className="h-5 w-5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
          </div>
          <h2 className="font-semibold text-slate-900">Untuk klien</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Pesan jasa, pantau pesanan, setujui milestone, dan berikan ulasan.
          </p>
        </div>
        <div className="card card-hover">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100">
            <svg className="h-5 w-5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <h2 className="font-semibold text-slate-900">Untuk penyedia</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Kelola jasa dan portofolio, terima pesanan, serta kelola milestone.
          </p>
        </div>
        <div className="card card-hover">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100">
            <svg className="h-5 w-5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <h2 className="font-semibold text-slate-900">Untuk mahasiswa</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Tampilkan kemampuan Anda melalui jasa dan portofolio yang jelas.
          </p>
        </div>
      </section>
    </div>
  );
}
