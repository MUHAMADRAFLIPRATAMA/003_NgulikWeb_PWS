import { Badge, Button, Card } from './ui';
import { formatRupiah } from '../utils/format';

export default function ServiceCard({ service, canManage, onEdit, onDelete, onDetail }) {
  return (
    <Card className="flex h-full flex-col" hover>
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          <Badge tone="bg-gradient-to-r from-indigo-100 to-purple-100 text-indigo-800 border-indigo-200">
            {service.kategori}
          </Badge>
          <h2 className="mt-3 text-lg font-bold text-slate-900 line-clamp-2">{service.judul}</h2>
        </div>
      </div>

      <p className="mt-3 flex-1 text-sm leading-6 text-slate-600 line-clamp-3">{service.deskripsi}</p>

      <div className="mt-5 border-t border-slate-100 pt-4">
        <div className="flex items-baseline justify-between">
          <p className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            {formatRupiah(service.harga)}
          </p>
          <p className="text-sm text-slate-500 flex items-center gap-1">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {service.lama_hari} hari
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
        <Button variant="ghost" onClick={() => onDetail(service)} className="flex-1">
          Detail
        </Button>
        {canManage && (
          <>
            <Button variant="secondary" onClick={() => onEdit(service)}>
              Ubah
            </Button>
            <Button variant="danger" onClick={() => onDelete(service)}>
              Hapus
            </Button>
          </>
        )}
      </div>
    </Card>
  );
}
