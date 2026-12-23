import Button from './Button';

export default function Pagination({ page, totalPages, onPageChange, disabled = false }) {
  if (!totalPages || totalPages <= 1) return null;

  return (
    <nav className="mt-6 flex flex-wrap items-center justify-center gap-3" aria-label="Pagination">
      <Button
        variant="secondary"
        onClick={() => onPageChange(page - 1)}
        disabled={disabled || page <= 1}
      >
        Sebelumnya
      </Button>
      <span className="text-sm text-slate-600">
        Halaman <strong>{page}</strong> dari {totalPages}
      </span>
      <Button
        variant="secondary"
        onClick={() => onPageChange(page + 1)}
        disabled={disabled || page >= totalPages}
      >
        Berikutnya
      </Button>
    </nav>
  );
}
