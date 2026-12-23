const statusTones = {
  menunggu: 'bg-amber-50 text-amber-700 border-amber-200',
  diterima: 'bg-blue-50 text-blue-700 border-blue-200',
  dikerjakan: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  selesai: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  dibatalkan: 'bg-red-50 text-red-700 border-red-200',
  belum: 'bg-slate-50 text-slate-700 border-slate-200',
  diajukan: 'bg-blue-50 text-blue-700 border-blue-200',
  revisi: 'bg-amber-50 text-amber-700 border-amber-200',
  disetujui: 'bg-emerald-50 text-emerald-700 border-emerald-200'
};

export default function Badge({ children, tone }) {
  const key = String(children).toLowerCase();
  const color = tone || statusTones[key] || 'bg-slate-50 text-slate-700 border-slate-200';

  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium border ${color}`}>
      {children}
    </span>
  );
}
