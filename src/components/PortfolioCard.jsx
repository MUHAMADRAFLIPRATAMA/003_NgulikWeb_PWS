import { Button, Card } from './ui';

export default function PortfolioCard({ portfolio, canManage, onEdit, onDelete, onDetail }) {
  return (
    <Card className="flex h-full flex-col" hover>
      <div>
        <h2 className="text-lg font-semibold text-slate-900">{portfolio.judul}</h2>
        <p className="mt-3 flex-1 text-sm leading-6 text-slate-600">{portfolio.deskripsi}</p>
      </div>

      <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
        <Button variant="ghost" onClick={() => onDetail(portfolio)}>Lihat detail</Button>
        {canManage && (
          <>
            <Button variant="secondary" onClick={() => onEdit(portfolio)}>Ubah</Button>
            <Button variant="danger" onClick={() => onDelete(portfolio)}>Hapus</Button>
          </>
        )}
      </div>
    </Card>
  );
}
