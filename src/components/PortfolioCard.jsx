import { Button, Card } from './ui';

export default function PortfolioCard({ portfolio, canManage, onEdit, onDelete, onDetail }) {
  return (
    <Card className="flex h-full flex-col" hover>
      <div>
        <h2 className="text-lg font-bold text-slate-900 line-clamp-2">{portfolio.judul}</h2>
        <p className="mt-3 flex-1 text-sm leading-6 text-slate-600 line-clamp-3">{portfolio.deskripsi}</p>
      </div>

      {portfolio.tautan && (
        <div className="mt-4">
          <a
            href={portfolio.tautan}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
            Lihat proyek
          </a>
        </div>
      )}

      <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
        <Button variant="ghost" onClick={() => onDetail(portfolio)} className="flex-1">
          Detail
        </Button>
        {canManage && (
          <>
            <Button variant="secondary" onClick={() => onEdit(portfolio)}>
              Ubah
            </Button>
            <Button variant="danger" onClick={() => onDelete(portfolio)}>
              Hapus
            </Button>
          </>
        )}
      </div>
    </Card>
  );
}
