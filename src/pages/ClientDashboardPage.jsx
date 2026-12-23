import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const links = [
  { to: '/jasa', title: 'Jelajahi jasa', description: 'Cari jasa IT dan lihat portofolio penyedia.' },
  { to: '/pesanan', title: 'Pesanan saya', description: 'Buat pesanan, ubah catatan, dan pantau status.' },
  { to: '/milestone', title: 'Milestone', description: 'Setujui hasil atau minta revisi dari penyedia.' },
  { to: '/ulasan', title: 'Ulasan', description: 'Beri penilaian untuk pesanan yang selesai.' }
];

export default function ClientDashboardPage() {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <div className="card">
        <p className="text-sm font-semibold text-indigo-600">Dashboard klien</p>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">Halo, {user.nama}!</h1>
        <p className="mt-3 text-slate-600">
          Kelola kebutuhan jasa IT Anda dari satu tempat.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {links.map((link) => (
          <Link key={link.to} to={link.to} className="card block transition hover:border-indigo-300 hover:shadow-md">
            <h2 className="font-semibold text-slate-900">{link.title}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">{link.description}</p>
            <span className="mt-4 inline-flex text-sm font-semibold text-indigo-700">Buka halaman →</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
