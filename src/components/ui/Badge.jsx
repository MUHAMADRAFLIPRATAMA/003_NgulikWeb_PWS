const statusTones = {
  menunggu: 'bg-amber-100 text-amber-800 border-amber-200',
  diterima: 'bg-blue-100 text-blue-800 border-blue-200',
  dikerjakan: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  selesai: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  dibatalkan: 'bg-red-100 text-red-800 border-red-200',
  belum: 'bg-slate-100 text-slate-700 border-slate-200',
  diajukan: 'bg-blue-100 text-blue-800 border-blue-200',
  revisi: 'bg-amber-100 text-amber-800 border-amber-200',
  disetujui: 'bg-emerald-100 text-emerald-800 border-emerald-200'
};

export default function Badge({ children, tone }) {
  const key = String(children).toLowerCase();
  const color = tone || statusTones[key] || 'bg-slate-100 text-slate-700 border-slate-200';

  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold capitalize border ${color}`}>
      {children}
    </span>
  );
}
