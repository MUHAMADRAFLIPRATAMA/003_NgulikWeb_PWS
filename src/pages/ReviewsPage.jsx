import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  createReview,
  deleteReview,
  getReview,
  getReviews,
  updateReview
} from '../api/reviews';
import { getOrders } from '../api/orders';
import {
  Button,
  Card,
  ConfirmDialog,
  Modal,
  Pagination,
  SearchBar,
  Toast
} from '../components/ui';
import ReviewFormModal from '../components/ReviewFormModal';

const PAGE_SIZE = 6;

function isClientOwner(order, user) {
  return order && user.role === 'klien' && Number(order.klien_id) === Number(user.id);
}

export default function ReviewsPage() {
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [orders, setOrders] = useState([]);
  const [allReviews, setAllReviews] = useState([]);
  const [optionsLoading, setOptionsLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 0
  });
  const [search, setSearch] = useState('');
  const [rating, setRating] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);
  const [modal, setModal] = useState({ open: false, review: null });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [detail, setDetail] = useState(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');

  const loadReviews = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const data = await getReviews({ search, rating, page, limit: PAGE_SIZE });
      setReviews(Array.isArray(data.data) ? data.data : []);
      setPagination(data.pagination || {
        page,
        limit: PAGE_SIZE,
        total: 0,
        totalPages: 0
      });
    } catch (requestError) {
      setError(requestError.message || 'Daftar ulasan gagal dimuat.');
    } finally {
      setLoading(false);
    }
  }, [search, rating, page]);

  const loadOptions = useCallback(async () => {
    setOptionsLoading(true);

    try {
      const [ordersData, reviewsData] = await Promise.all([
        getOrders({ page: 1, limit: 100 }),
        getReviews({ page: 1, limit: 100 })
      ]);
      setOrders(Array.isArray(ordersData.data) ? ordersData.data : []);
      setAllReviews(Array.isArray(reviewsData.data) ? reviewsData.data : []);
    } catch (requestError) {
      setToast({ type: 'error', message: requestError.message || 'Opsi ulasan gagal dimuat.' });
    } finally {
      setOptionsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  useEffect(() => {
    loadOptions();
  }, [loadOptions]);

  const closeToast = useCallback(() => setToast(null), []);

  function handleSearch(value) {
    setSearch(value);
    setPage(1);
  }

  function handleRatingFilter(event) {
    setRating(event.target.value);
    setPage(1);
  }

  function handlePageChange(nextPage) {
    setPage(nextPage);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function findOrder(review) {
    return orders.find((order) => Number(order.id) === Number(review.order_id));
  }

  function openCreateModal() {
    setModal({ open: true, review: null });
  }

  function openEditModal(review) {
    setModal({ open: true, review });
  }

  async function openDetail(review) {
    setDetail(review);
    setDetailOpen(true);
    setDetailLoading(true);
    setDetailError('');

    try {
      const data = await getReview(review.id);
      setDetail(data.data || data);
    } catch (requestError) {
      setDetailError(requestError.message || 'Detail ulasan gagal dimuat.');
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
      if (modal.review) {
        await updateReview(modal.review.id, payload);
      } else {
        await createReview(payload);
      }

      const wasEditing = Boolean(modal.review);
      setModal({ open: false, review: null });
      setToast({
        type: 'success',
        message: wasEditing ? 'Ulasan berhasil diperbarui.' : 'Ulasan berhasil ditambahkan.'
      });
      await Promise.all([loadReviews(), loadOptions()]);
    } catch (requestError) {
      setToast({
        type: 'error',
        message: requestError.message || 'Ulasan gagal disimpan.'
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
      await deleteReview(deleteTarget.id);
      setDeleteTarget(null);
      setToast({ type: 'success', message: 'Ulasan berhasil dihapus.' });
      await Promise.all([loadReviews(), loadOptions()]);
    } catch (requestError) {
      setToast({
        type: 'error',
        message: requestError.message || 'Ulasan gagal dihapus.'
      });
    } finally {
      setDeleting(false);
    }
  }

  const availableOrders = orders.filter((order) => (
    isClientOwner(order, user)
    && order.status === 'selesai'
    && !allReviews.some((review) => Number(review.order_id) === Number(order.id))
  ));

  return (
    <div className="space-y-6">
      <Toast message={toast?.message} type={toast?.type} onClose={closeToast} />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Ulasan</h1>
          <p className="mt-2 text-sm text-slate-600">
            Beri penilaian untuk pesanan yang sudah selesai.
          </p>
        </div>
        <Button onClick={openCreateModal}>Tulis ulasan</Button>
      </div>

      <Card className="grid gap-4 md:grid-cols-[1fr_220px]">
        <SearchBar value={search} onChange={handleSearch} placeholder="Cari komentar ulasan..." />
        <div>
          <label htmlFor="review-rating-filter" className="label">Filter rating</label>
          <select
            id="review-rating-filter"
            className="input"
            value={rating}
            onChange={handleRatingFilter}
          >
            <option value="">Semua rating</option>
            {[1, 2, 3, 4, 5].map((value) => (
              <option key={value} value={value}>{value} bintang</option>
            ))}
          </select>
        </div>
      </Card>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700" role="alert">
          <p>{error}</p>
          <Button variant="ghost" className="mt-2 px-0" onClick={loadReviews}>Coba lagi</Button>
        </div>
      )}

      {loading && <p className="text-sm text-slate-500" role="status">Memuat ulasan...</p>}

      {!loading && !error && reviews.length === 0 && (
        <Card className="text-center">
          <h2 className="font-semibold text-slate-900">Belum ada ulasan</h2>
          <p className="mt-2 text-sm text-slate-600">
            Ulasan dapat ditulis setelah pesanan berstatus selesai.
          </p>
        </Card>
      )}

      <div className="space-y-4">
        {reviews.map((review) => {
          const order = findOrder(review);
          const canManage = isClientOwner(order, user) && order.status === 'selesai';

          return (
            <Card key={review.id}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-amber-600">
                    {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
                    <span className="ml-2 text-slate-500">{review.rating}/5</span>
                  </p>
                  <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Pesanan #{review.order_id}
                  </p>
                </div>
              </div>
              <p className="mt-3 text-sm leading-6 text-slate-600">{review.komentar}</p>

              <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                <Button variant="ghost" onClick={() => openDetail(review)}>Detail</Button>
                {canManage && (
                  <>
                    <Button variant="ghost" onClick={() => openEditModal(review)}>Ubah</Button>
                    <Button variant="danger" onClick={() => setDeleteTarget(review)}>Hapus</Button>
                  </>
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

      <ReviewFormModal
        open={modal.open}
        review={modal.review}
        orders={availableOrders}
        loadingOrders={optionsLoading}
        onClose={() => setModal({ open: false, review: null })}
        onSave={handleSave}
        saving={saving}
      />

      <Modal open={detailOpen} onClose={closeDetail} title="Detail ulasan">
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
            <p className="text-lg text-amber-600">
              {'★'.repeat(detail.rating)}{'☆'.repeat(5 - detail.rating)}
              <span className="ml-2 text-slate-500">{detail.rating}/5</span>
            </p>
            <p className="text-slate-600">{detail.komentar}</p>
            <div>
              <p className="font-semibold text-slate-700">Pesanan</p>
              <p className="mt-1 text-slate-600">#{detail.order_id}</p>
            </div>
            <div className="flex justify-end">
              <Button variant="secondary" onClick={closeDetail}>Tutup</Button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus ulasan"
        message="Yakin ingin menghapus ulasan ini?"
        onClose={() => {
          if (!deleting) setDeleteTarget(null);
        }}
        onConfirm={handleDelete}
        loading={deleting}
      />
    </div>
  );
}
