const statusTones = {
  menunggu: 'bg-amber-100 text-amber-800',
  diterima: 'bg-blue-100 text-blue-800',
  dikerjakan: 'bg-indigo-100 text-indigo-800',
  selesai: 'bg-emerald-100 text-emerald-800',
  dibatalkan: 'bg-red-100 text-red-800',
  belum: 'bg-slate-100 text-slate-700',
  diajukan: 'bg-blue-100 text-blue-800',
  revisi: 'bg-amber-100 text-amber-800',
  disetujui: 'bg-emerald-100 text-emerald-800'
};

export default function Badge({ children, tone }) {
  const key = String(children).toLowerCase();
  const color = tone || statusTones[key] || 'bg-slate-100 text-slate-700';

  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${color}`}>
      {children}
    </span>
  );
}
