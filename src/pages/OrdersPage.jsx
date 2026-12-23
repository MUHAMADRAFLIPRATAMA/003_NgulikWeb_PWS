import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  createOrder,
  deleteOrder,
  getOrder,
  getOrders,
  updateOrder
} from '../api/orders';
import { getServices } from '../api/services';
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
import OrderFormModal from '../components/OrderFormModal';
import { formatRupiah } from '../utils/format';

const PAGE_SIZE = 6;
const STATUS_OPTIONS = ['menunggu', 'diterima', 'dikerjakan', 'selesai', 'dibatalkan'];

function isClientOwner(order, user) {
  return user.role === 'klien' && Number(order.klien_id) === Number(user.id);
}

function isProviderOwner(order, user) {
  const providerId = order.service?.penyedia_id ?? order.penyedia_id;
  return user.role === 'penyedia' && Number(providerId) === Number(user.id);
}

export default function OrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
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
  const [modal, setModal] = useState({ open: false, order: null });
  const [services, setServices] = useState([]);
  const [loadingServices, setLoadingServices] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [statusLoading, setStatusLoading] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const data = await getOrders({ search, status, page, limit: PAGE_SIZE });
      setOrders(Array.isArray(data.data) ? data.data : []);
      setPagination(data.pagination || {
        page,
        limit: PAGE_SIZE,
        total: 0,
        totalPages: 0
      });
    } catch (requestError) {
      setError(requestError.message || 'Daftar pesanan gagal dimuat.');
    } finally {
      setLoading(false);
    }
  }, [search, status, page]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  useEffect(() => {
    if (!modal.open || modal.order) return undefined;
    let active = true;
    setLoadingServices(true);

    getServices({ page: 1, limit: 100 })
      .then((data) => {
        if (active) setServices(Array.isArray(data.data) ? data.data : []);
      })
      .catch((requestError) => {
        if (active) {
          setToast({ type: 'error', message: requestError.message || 'Daftar jasa gagal dimuat.' });
        }
      })
      .finally(() => {
        if (active) setLoadingServices(false);
      });

    return () => {
      active = false;
    };
  }, [modal.open, modal.order]);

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

  function openCreateModal() {
    setModal({ open: true, order: null });
  }

  function openEditModal(order) {
    setModal({ open: true, order });
  }

  async function openDetail(order) {
    setDetail(order);
    setDetailOpen(true);
    setDetailLoading(true);
    setDetailError('');

    try {
      const data = await getOrder(order.id);
      setDetail(data.data || data);
    } catch (requestError) {
      setDetailError(requestError.message || 'Detail pesanan gagal dimuat.');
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
      if (modal.order) {
        await updateOrder(modal.order.id, payload);
      } else {
        await createOrder(payload);
      }

      const wasEditing = Boolean(modal.order);
      setModal({ open: false, order: null });
      setToast({
        type: 'success',
        message: wasEditing ? 'Pesanan berhasil diperbarui.' : 'Pesanan berhasil dibuat.'
      });
      await loadOrders();
    } catch (requestError) {
      setToast({
        type: 'error',
        message: requestError.message || 'Pesanan gagal disimpan.'
      });
      throw requestError;
    } finally {
      setSaving(false);
    }
  }

  async function handleStatusChange(order, nextStatus) {
    setStatusLoading(order.id);

    try {
      await updateOrder(order.id, { status: nextStatus });
      setToast({ type: 'success', message: 'Status pesanan berhasil diubah.' });
      await loadOrders();
    } catch (requestError) {
      setToast({
        type: 'error',
        message: requestError.message || 'Status pesanan gagal diubah.'
      });
    } finally {
      setStatusLoading(null);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);

    try {
      await deleteOrder(deleteTarget.id);
      setDeleteTarget(null);
      setToast({ type: 'success', message: 'Pesanan berhasil dihapus.' });
      await loadOrders();
    } catch (requestError) {
      setToast({
        type: 'error',
        message: requestError.message || 'Pesanan gagal dihapus.'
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
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Pesanan</h1>
          <p className="mt-2 text-sm text-slate-600">
            Pantau pesanan, catatan, harga, dan status pengerjaan.
          </p>
        </div>
        {user.role === 'klien' && <Button onClick={openCreateModal}>Buat pesanan</Button>}
      </div>

      <Card className="grid gap-4 md:grid-cols-[1fr_220px]">
        <SearchBar value={search} onChange={handleSearch} placeholder="Cari catatan pesanan..." />
        <div>
          <label htmlFor="order-status-filter" className="label">Filter status</label>
          <select
            id="order-status-filter"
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
          <Button variant="ghost" className="mt-2 px-0" onClick={loadOrders}>Coba lagi</Button>
        </div>
      )}

      {loading && <p className="text-sm text-slate-500" role="status">Memuat pesanan...</p>}

      {!loading && !error && orders.length === 0 && (
        <Card className="text-center">
          <h2 className="font-semibold text-slate-900">Belum ada pesanan</h2>
          <p className="mt-2 text-sm text-slate-600">
            {user.role === 'klien'
              ? 'Pilih jasa dari halaman Jasa atau buat pesanan baru.'
              : 'Pesanan dari klien akan muncul di sini.'}
          </p>
        </Card>
      )}

      <div className="space-y-4">
        {orders.map((order) => {
          const clientOwner = isClientOwner(order, user);
          const providerOwner = isProviderOwner(order, user);

          return (
            <Card key={order.id}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-bold text-slate-900">
                      {order.service?.judul || `Pesanan #${order.id}`}
                    </h2>
                    <Badge>{order.status}</Badge>
                  </div>
                  <p className="mt-2 text-sm text-slate-600">
                    {order.catatan || 'Tidak ada catatan.'}
                  </p>
                </div>
                <p className="text-lg font-bold text-indigo-700">
                  {formatRupiah(order.harga_disepakati)}
                </p>
              </div>

              <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                <Button variant="ghost" onClick={() => openDetail(order)}>Detail</Button>

                {clientOwner && order.status === 'menunggu' && (
                  <Button variant="ghost" onClick={() => openEditModal(order)}>Ubah catatan</Button>
                )}
                {clientOwner && ['menunggu', 'diterima'].includes(order.status) && (
                  <Button
                    variant="secondary"
                    loading={statusLoading === order.id}
                    onClick={() => handleStatusChange(order, 'dibatalkan')}
                  >
                    Batalkan
                  </Button>
                )}
                {clientOwner && order.status === 'menunggu' && (
                  <Button variant="danger" onClick={() => setDeleteTarget(order)}>Hapus</Button>
                )}

                {providerOwner && order.status === 'menunggu' && (
                  <Button loading={statusLoading === order.id} onClick={() => handleStatusChange(order, 'diterima')}>
                    Terima pesanan
                  </Button>
                )}
                {providerOwner && order.status === 'diterima' && (
                  <Button loading={statusLoading === order.id} onClick={() => handleStatusChange(order, 'dikerjakan')}>
                    Mulai mengerjakan
                  </Button>
                )}
                {providerOwner && order.status === 'dikerjakan' && (
                  <Button loading={statusLoading === order.id} onClick={() => handleStatusChange(order, 'selesai')}>
                    Tandai selesai
                  </Button>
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

      <OrderFormModal
        open={modal.open}
        order={modal.order}
        services={services}
        loadingServices={loadingServices}
        onClose={() => setModal({ open: false, order: null })}
        onSave={handleSave}
        saving={saving}
      />

      <Modal open={detailOpen} onClose={closeDetail} title="Detail pesanan">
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
              <h3 className="text-lg font-bold text-slate-900">
                {detail.service?.judul || `Pesanan #${detail.id}`}
              </h3>
              <Badge>{detail.status}</Badge>
            </div>
            <div>
              <p className="font-semibold text-slate-700">Catatan</p>
              <p className="mt-1 text-slate-600">{detail.catatan || 'Tidak ada catatan.'}</p>
            </div>
            <div>
              <p className="font-semibold text-slate-700">Harga disepakati</p>
              <p className="mt-1 text-indigo-700">{formatRupiah(detail.harga_disepakati)}</p>
            </div>
            {detail.service && (
              <div>
                <p className="font-semibold text-slate-700">Estimasi pengerjaan</p>
                <p className="mt-1 text-slate-600">{detail.service.lama_hari} hari</p>
              </div>
            )}
            <div className="flex justify-end">
              <Button variant="secondary" onClick={closeDetail}>Tutup</Button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus pesanan"
        message={`Yakin ingin menghapus pesanan #${deleteTarget?.id || ''}? Hapus hanya tersedia saat status menunggu.`}
        onClose={() => {
          if (!deleting) setDeleteTarget(null);
        }}
        onConfirm={handleDelete}
        loading={deleting}
      />
    </div>
  );
}
