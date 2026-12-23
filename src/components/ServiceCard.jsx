import { Badge, Button, Card } from './ui';
import { formatRupiah } from '../utils/format';

export default function ServiceCard({ service, canManage, onEdit, onDelete, onDetail }) {
  return (
    <Card className="flex h-full flex-col" hover>
      <div className="flex items-start justify-between gap-3">
        <div>
          <Badge tone="bg-indigo-50 text-indigo-700 border-indigo-200">{service.kategori}</Badge>
          <h2 className="mt-3 text-lg font-semibold text-slate-900">{service.judul}</h2>
        </div>
      </div>

      <p className="mt-3 flex-1 text-sm leading-6 text-slate-600">{service.deskripsi}</p>

      <div className="mt-5 border-t border-slate-100 pt-4">
        <p className="text-lg font-semibold text-indigo-600">{formatRupiah(service.harga)}</p>
        <p className="mt-1 text-sm text-slate-500">Estimasi {service.lama_hari} hari</p>
      </div>

      <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
        <Button variant="ghost" onClick={() => onDetail(service)}>Detail</Button>
        {canManage && (
          <>
            <Button variant="secondary" onClick={() => onEdit(service)}>Ubah</Button>
            <Button variant="danger" onClick={() => onDelete(service)}>Hapus</Button>
          </>
        )}
      </div>
    </Card>
  );
}
