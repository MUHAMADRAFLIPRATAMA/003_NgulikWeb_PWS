import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getRoleHome } from '../components/ProtectedRoute';

export default function HomePage() {
  const { user, isAuthenticated } = useAuth();

  return (
    <div className="space-y-12">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 px-6 py-16 text-white shadow-2xl sm:px-12">
        <div className="absolute inset-0 bg-grid-white/[0.05]" />
        <div className="relative">
          <p className="text-sm font-semibold uppercase tracking-wider text-indigo-200">
            Marketplace Jasa IT Mahasiswa
          </p>
          <h1 className="mt-4 max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">
            Temukan Jasa IT Terbaik untuk Kebutuhan Anda
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-indigo-100">
            Ngulik menghubungkan klien dengan mahasiswa IT berbakat untuk jasa pengembangan web,
            aplikasi, dan solusi teknologi inovatif.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              to={isAuthenticated ? getRoleHome(user.role) : '/register'}
              className="inline-flex items-center rounded-xl bg-white px-6 py-3 text-sm font-semibold text-indigo-700 shadow-lg transition-all hover:bg-indigo-50 hover:shadow-xl"
            >
              {isAuthenticated ? 'Buka Dashboard' : 'Mulai Sekarang'}
              <svg className="ml-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
            {!isAuthenticated && (
              <Link
                to="/login"
                className="inline-flex items-center rounded-xl border-2 border-white/30 px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-white/10"
              >
                Masuk
              </Link>
            )}
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-center text-3xl font-bold text-slate-900 mb-4">Bagaimana Ngulik Bekerja</h2>
        <p className="text-center text-slate-600 mb-10">Platform yang memudahkan kolaborasi antara klien dan penyedia jasa</p>
        <div className="grid gap-6 md:grid-cols-3">
          <div className="card-hover">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white mb-4">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-slate-900">Untuk Klien</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Pesan jasa, pantau progress pesanan, setujui milestone, dan berikan ulasan untuk penyedia jasa.
            </p>
          </div>
          <div className="card-hover">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 text-white mb-4">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-slate-900">Untuk Penyedia</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Kelola jasa dan portofolio Anda, terima pesanan dari klien, serta kelola milestone pengerjaan.
            </p>
          </div>
          <div className="card-hover">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-pink-500 to-rose-600 text-white mb-4">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-slate-900">Untuk Mahasiswa</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Tampilkan kemampuan Anda melalui jasa dan portofolio yang menarik serta bangun reputasi.
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-3xl bg-white/60 backdrop-blur-sm border border-slate-200 p-8 text-center">
        <h2 className="text-2xl font-bold text-slate-900">Siap Memulai?</h2>
        <p className="mt-3 text-slate-600">Bergabung dengan ribuan mahasiswa IT dan klien di Ngulik</p>
        <div className="mt-6 flex justify-center gap-4">
          <Link to="/jasa" className="btn-primary">
            Jelajahi Jasa
          </Link>
          <Link to="/portofolio" className="btn-secondary">
            Lihat Portofolio
          </Link>
        </div>
      </section>
    </div>
  );
}
