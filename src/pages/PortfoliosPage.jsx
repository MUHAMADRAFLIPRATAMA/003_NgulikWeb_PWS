import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  createPortfolio,
  deletePortfolio,
  getPortfolios,
  getPortfolio,
  updatePortfolio
} from '../api/portfolios';
import {
  Button,
  Card,
  ConfirmDialog,
  Modal,
  Pagination,
  SearchBar,
  Toast
} from '../components/ui';
import PortfolioCard from '../components/PortfolioCard';
import PortfolioFormModal from '../components/PortfolioFormModal';

const PAGE_SIZE = 6;

export default function PortfoliosPage() {
  const { user, isAuthenticated } = useAuth();
  const [portfolios, setPortfolios] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 0
  });
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);
  const [modal, setModal] = useState({ open: false, portfolio: null });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [detail, setDetail] = useState(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');

  const loadPortfolios = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const data = await getPortfolios({ search, page, limit: PAGE_SIZE });
      setPortfolios(Array.isArray(data.data) ? data.data : []);
      setPagination(data.pagination || {
        page,
        limit: PAGE_SIZE,
        total: 0,
        totalPages: 0
      });
    } catch (requestError) {
      setError(requestError.message || 'Daftar portofolio gagal dimuat.');
    } finally {
      setLoading(false);
    }
  }, [search, page]);

  useEffect(() => {
    loadPortfolios();
  }, [loadPortfolios]);

  const closeToast = useCallback(() => setToast(null), []);

  function handleSearch(value) {
    setSearch(value);
    setPage(1);
  }

  function handlePageChange(nextPage) {
    setPage(nextPage);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function openCreateModal() {
    setModal({ open: true, portfolio: null });
  }

  function openEditModal(portfolio) {
    setModal({ open: true, portfolio });
  }

  async function openDetail(portfolio) {
    setDetail(portfolio);
    setDetailOpen(true);
    setDetailLoading(true);
    setDetailError('');

    try {
      const data = await getPortfolio(portfolio.id);
      setDetail(data.data || data);
    } catch (requestError) {
      setDetailError(requestError.message || 'Detail portofolio gagal dimuat.');
    } finally {
      setDetailLoading(false);
    }
  }

  function closeDetail() {
    setDetailOpen(false);
    setDetail(null);
    setDetailError('');
  }

  async function handleSave(payload) {
    setSaving(true);

    try {
      if (modal.portfolio) {
        await updatePortfolio(modal.portfolio.id, payload);
      } else {
        await createPortfolio(payload);
      }

      const wasEditing = Boolean(modal.portfolio);
      setModal({ open: false, portfolio: null });
      setToast({
        type: 'success',
        message: wasEditing ? 'Portofolio berhasil diperbarui.' : 'Portofolio berhasil ditambahkan.'
      });
      await loadPortfolios();
    } catch (requestError) {
      setToast({
        type: 'error',
        message: requestError.message || 'Portofolio gagal disimpan.'
      });
      throw requestError;
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);

    try {
      await deletePortfolio(deleteTarget.id);
      setDeleteTarget(null);
      setToast({ type: 'success', message: 'Portofolio berhasil dihapus.' });
      await loadPortfolios();
    } catch (requestError) {
      setToast({
        type: 'error',
        message: requestError.message || 'Portofolio gagal dihapus.'
      });
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <Toast message={toast?.message} type={toast?.type} onClose={closeToast} />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Portofolio</h1>
          <p className="mt-2 text-sm text-slate-600">
            Lihat karya mahasiswa IT atau kelola portofolio Anda.
          </p>
        </div>
        {isAuthenticated && user.role === 'penyedia' && (
          <Button onClick={openCreateModal}>Tambah portofolio</Button>
        )}
      </div>

      <Card>
        <SearchBar value={search} onChange={handleSearch} placeholder="Cari judul portofolio..." />
      </Card>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700" role="alert">
          <p>{error}</p>
          <Button variant="ghost" className="mt-2 px-0" onClick={loadPortfolios}>Coba lagi</Button>
        </div>
      )}

      {loading && <p className="text-sm text-slate-500" role="status">Memuat portofolio...</p>}

      {!loading && !error && portfolios.length === 0 && (
        <Card className="text-center">
          <h2 className="font-semibold text-slate-900">Belum ada portofolio</h2>
          <p className="mt-2 text-sm text-slate-600">
            Coba ubah kata pencarian atau tambahkan portofolio baru.
          </p>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {portfolios.map((portfolio) => (
          <PortfolioCard
            key={portfolio.id}
            portfolio={portfolio}
            canManage={isAuthenticated
              && user.role === 'penyedia'
              && Number(portfolio.penyedia_id) === Number(user.id)}
            onEdit={openEditModal}
            onDelete={setDeleteTarget}
            onDetail={openDetail}
          />
        ))}
      </div>

      <Pagination
        page={pagination.page || page}
        totalPages={pagination.totalPages}
        onPageChange={handlePageChange}
        disabled={loading}
      />

      <PortfolioFormModal
        open={modal.open}
        portfolio={modal.portfolio}
        onClose={() => setModal({ open: false, portfolio: null })}
        onSave={handleSave}
        saving={saving}
      />

      <Modal open={detailOpen} onClose={closeDetail} title="Detail portofolio">
        {detailLoading && <p role="status">Memuat detail...</p>}
        {detailError && (
          <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">
            <p>{detailError}</p>
            {detail && (
              <Button variant="ghost" className="mt-2 px-0" onClick={() => openDetail(detail)}>
                Coba lagi
              </Button>
            )}
          </div>
        )}
        {!detailLoading && !detailError && detail && (
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900">{detail.judul}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{detail.deskripsi}</p>
            </div>
            <a
              href={detail.tautan}
              target="_blank"
              rel="noreferrer"
              className="inline-flex text-sm font-semibold text-indigo-700 hover:underline"
            >
              Buka tautan proyek
            </a>
            <div className="flex justify-end">
              <Button variant="secondary" onClick={closeDetail}>Tutup</Button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus portofolio"
        message={`Yakin ingin menghapus "${deleteTarget?.judul || ''}"?`}
        onClose={() => {
          if (!deleting) setDeleteTarget(null);
        }}
        onConfirm={handleDelete}
        loading={deleting}
      />
    </div>
  );
}
