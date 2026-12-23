import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  createMilestone,
  deleteMilestone,
  getMilestone,
  getMilestones,
  updateMilestone
} from '../api/milestones';
import { getOrders } from '../api/orders';
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  Modal,
  Pagination,
  SearchBar,
  Toast
} from '../components/ui';
import MilestoneFormModal from '../components/MilestoneFormModal';
import { formatDate } from '../utils/format';

const PAGE_SIZE = 6;
const STATUS_OPTIONS = ['belum', 'diajukan', 'revisi', 'disetujui'];

function isProviderOwner(order, user) {
  const providerId = order.service?.penyedia_id ?? order.penyedia_id;
  return user.role === 'penyedia' && Number(providerId) === Number(user.id);
}

function isClientOwner(order, user) {
  return user.role === 'klien' && Number(order.klien_id) === Number(user.id);
}

export default function MilestonesPage() {
  const { user } = useAuth();
  const [milestones, setMilestones] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 0
  });
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);
  const [modal, setModal] = useState({ open: false, milestone: null });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [statusLoading, setStatusLoading] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');

  const loadMilestones = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const data = await getMilestones({ search, status, page, limit: PAGE_SIZE });
      setMilestones(Array.isArray(data.data) ? data.data : []);
      setPagination(data.pagination || {
        page,
        limit: PAGE_SIZE,
        total: 0,
        totalPages: 0
      });
    } catch (requestError) {
      setError(requestError.message || 'Daftar milestone gagal dimuat.');
    } finally {
      setLoading(false);
    }
  }, [search, status, page]);

  const loadOrders = useCallback(async () => {
    setLoadingOrders(true);

    try {
      const data = await getOrders({ page: 1, limit: 100 });
      setOrders(Array.isArray(data.data) ? data.data : []);
    } catch (requestError) {
      setToast({ type: 'error', message: requestError.message || 'Daftar pesanan gagal dimuat.' });
    } finally {
      setLoadingOrders(false);
    }
  }, []);

  useEffect(() => {
    loadMilestones();
  }, [loadMilestones]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const closeToast = useCallback(() => setToast(null), []);

  function handleSearch(value) {
    setSearch(value);
    setPage(1);
  }

  function handleStatusFilter(event) {
    setStatus(event.target.value);
    setPage(1);
  }

  function handlePageChange(nextPage) {
    setPage(nextPage);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function findOrder(milestone) {
    return orders.find((order) => Number(order.id) === Number(milestone.order_id));
  }

  function openCreateModal() {
    setModal({ open: true, milestone: null });
  }

  function openEditModal(milestone) {
    setModal({ open: true, milestone });
  }

  async function openDetail(milestone) {
    setDetail(milestone);
    setDetailOpen(true);
    setDetailLoading(true);
    setDetailError('');

    try {
      const data = await getMilestone(milestone.id);
      setDetail(data.data || data);
    } catch (requestError) {
      setDetailError(requestError.message || 'Detail milestone gagal dimuat.');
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
      if (modal.milestone) {
        await updateMilestone(modal.milestone.id, payload);
      } else {
        await createMilestone(payload);
      }

      const wasEditing = Boolean(modal.milestone);
      setModal({ open: false, milestone: null });
      setToast({
        type: 'success',
        message: wasEditing ? 'Milestone berhasil diperbarui.' : 'Milestone berhasil ditambahkan.'
      });
      await loadMilestones();
    } catch (requestError) {
      setToast({
        type: 'error',
        message: requestError.message || 'Milestone gagal disimpan.'
      });
      throw requestError;
    } finally {
      setSaving(false);
    }
  }

  async function handleStatusChange(milestone, nextStatus) {
    setStatusLoading(milestone.id);

    try {
      await updateMilestone(milestone.id, { status: nextStatus });
      setToast({ type: 'success', message: 'Status milestone berhasil diubah.' });
      await loadMilestones();
    } catch (requestError) {
      setToast({
        type: 'error',
        message: requestError.message || 'Status milestone gagal diubah.'
      });
    } finally {
      setStatusLoading(null);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);

    try {
      await deleteMilestone(deleteTarget.id);
      setDeleteTarget(null);
      setToast({ type: 'success', message: 'Milestone berhasil dihapus.' });
      await loadMilestones();
    } catch (requestError) {
      setToast({
        type: 'error',
        message: requestError.message || 'Milestone gagal dihapus.'
      });
    } finally {
      setDeleting(false);
    }
  }

  const manageableOrders = orders.filter((order) => (
    isProviderOwner(order, user) && !['selesai', 'dibatalkan'].includes(order.status)
  ));

  return (
    <div className="space-y-6">
      <Toast message={toast?.message} type={toast?.type} onClose={closeToast} />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Milestone</h1>
          <p className="mt-2 text-sm text-slate-600">
            Kelola tahapan pengerjaan, ajukan hasil, dan berikan persetujuan.
          </p>
        </div>
        {user.role === 'penyedia' && <Button onClick={openCreateModal}>Tambah milestone</Button>}
      </div>

      <Card className="grid gap-4 md:grid-cols-[1fr_220px]">
        <SearchBar value={search} onChange={handleSearch} placeholder="Cari judul milestone..." />
        <div>
          <label htmlFor="milestone-status-filter" className="label">Filter status</label>
          <select
            id="milestone-status-filter"
            className="input"
            value={status}
            onChange={handleStatusFilter}
          >
            <option value="">Semua status</option>
            {STATUS_OPTIONS.map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        </div>
      </Card>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700" role="alert">
          <p>{error}</p>
          <Button variant="ghost" className="mt-2 px-0" onClick={loadMilestones}>Coba lagi</Button>
        </div>
      )}

      {loading && <p className="text-sm text-slate-500" role="status">Memuat milestone...</p>}

      {!loading && !error && milestones.length === 0 && (
        <Card className="text-center">
          <h2 className="font-semibold text-slate-900">Belum ada milestone</h2>
          <p className="mt-2 text-sm text-slate-600">
            {user.role === 'penyedia'
              ? 'Tambahkan milestone pada pesanan yang sedang dikerjakan.'
              : 'Milestone dari penyedia akan muncul di sini.'}
          </p>
        </Card>
      )}

      <div className="space-y-4">
        {milestones.map((milestone) => {
          const order = findOrder(milestone);
          const providerOwner = order ? isProviderOwner(order, user) : false;
          const clientOwner = order ? isClientOwner(order, user) : false;
          const canEditContent = providerOwner
            && ['belum', 'revisi'].includes(milestone.status)
            && order && !['selesai', 'dibatalkan'].includes(order.status);
          const canSubmit = providerOwner && ['belum', 'revisi'].includes(milestone.status);
          const canReview = clientOwner && milestone.status === 'diajukan';
          const canDelete = providerOwner && order && order.status !== 'selesai';

          return (
            <Card key={milestone.id}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-bold text-slate-900">{milestone.judul}</h2>
                    <Badge>{milestone.status}</Badge>
                  </div>
                  <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Pesanan #{milestone.order_id}
                  </p>
                </div>
                <p className="text-sm text-slate-600">Tenggat: {formatDate(milestone.tenggat)}</p>
              </div>
              <p className="mt-3 text-sm leading-6 text-slate-600">{milestone.deskripsi}</p>

              <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                <Button variant="ghost" onClick={() => openDetail(milestone)}>Detail</Button>
                {canEditContent && (
                  <Button variant="ghost" onClick={() => openEditModal(milestone)}>Ubah</Button>
                )}
                {canSubmit && (
                  <Button loading={statusLoading === milestone.id} onClick={() => handleStatusChange(milestone, 'diajukan')}>
                    Ajukan
                  </Button>
                )}
                {canReview && (
                  <>
                    <Button loading={statusLoading === milestone.id} onClick={() => handleStatusChange(milestone, 'disetujui')}>
                      Setujui
                    </Button>
                    <Button variant="secondary" loading={statusLoading === milestone.id} onClick={() => handleStatusChange(milestone, 'revisi')}>
                      Minta revisi
                    </Button>
                  </>
                )}
                {canDelete && (
                  <Button variant="danger" onClick={() => setDeleteTarget(milestone)}>Hapus</Button>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      <Pagination
        page={pagination.page || page}
        totalPages={pagination.totalPages}
        onPageChange={handlePageChange}
        disabled={loading}
      />

      <MilestoneFormModal
        open={modal.open}
        milestone={modal.milestone}
        orders={manageableOrders}
        loadingOrders={loadingOrders}
        onClose={() => setModal({ open: false, milestone: null })}
        onSave={handleSave}
        saving={saving}
      />

      <Modal open={detailOpen} onClose={closeDetail} title="Detail milestone">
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
          <div className="space-y-4 text-sm">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-lg font-bold text-slate-900">{detail.judul}</h3>
              <Badge>{detail.status}</Badge>
            </div>
            <p className="text-slate-600">{detail.deskripsi}</p>
            <div>
              <p className="font-semibold text-slate-700">Pesanan</p>
              <p className="mt-1 text-slate-600">#{detail.order_id}</p>
            </div>
            <div>
              <p className="font-semibold text-slate-700">Tenggat</p>
              <p className="mt-1 text-slate-600">{formatDate(detail.tenggat)}</p>
            </div>
            <div className="flex justify-end">
              <Button variant="secondary" onClick={closeDetail}>Tutup</Button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus milestone"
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
