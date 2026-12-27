import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  createService,
  deleteService,
  getServices,
  updateService
} from '../api/services';
import {
  Button,
  Card,
  ConfirmDialog,
  Input,
  Pagination,
  SearchBar,
  Toast
} from '../components/ui';
import ServiceCard from '../components/ServiceCard';
import ServiceFormModal from '../components/ServiceFormModal';
import ServiceDetailModal from '../components/ServiceDetailModal';

const PAGE_SIZE = 6;
const EMPTY_FILTERS = { kategori: '', harga_min: '', harga_max: '' };

export default function ServicesPage() {
  const { user, isAuthenticated } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const serviceParam = searchParams.get('service');
  const [services, setServices] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 0
  });
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(EMPTY_FILTERS);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);
  const [modal, setModal] = useState({ open: false, service: null });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [detailServiceId, setDetailServiceId] = useState(null);

  const loadServices = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const data = await getServices({
        search,
        ...appliedFilters,
        page,
        limit: PAGE_SIZE
      });
      setServices(Array.isArray(data.data) ? data.data : []);
      setPagination(data.pagination || {
        page,
        limit: PAGE_SIZE,
        total: 0,
        totalPages: 0
      });
    } catch (requestError) {
      setError(requestError.message || 'Daftar jasa gagal dimuat.');
    } finally {
      setLoading(false);
    }
  }, [search, appliedFilters, page]);

  useEffect(() => {
    loadServices();
  }, [loadServices]);

  useEffect(() => {
    if (!serviceParam) return;
    const id = Number(serviceParam);
    if (Number.isInteger(id) && id > 0) {
      setDetailServiceId(id);
    }
  }, [serviceParam]);

  const closeToast = useCallback(() => setToast(null), []);

  function handleSearch(value) {
    setSearch(value);
    setPage(1);
  }

  function handleFilterChange(event) {
    const { name, value } = event.target;
    setFilters((current) => ({ ...current, [name]: value }));
  }

  function applyFilters(event) {
    event.preventDefault();
    setAppliedFilters({ ...filters });
    setPage(1);
  }

  function resetFilters() {
    setFilters({ ...EMPTY_FILTERS });
    setAppliedFilters({ ...EMPTY_FILTERS });
    setPage(1);
  }

  function handlePageChange(nextPage) {
    setPage(nextPage);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function closeDetail() {
    setDetailServiceId(null);
    if (!serviceParam) return;

    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('service');
    setSearchParams(nextParams, { replace: true });
  }

  function openCreateModal() {
    setModal({ open: true, service: null });
  }

  function openEditModal(service) {
    setModal({ open: true, service });
  }

  async function handleSave(payload) {
    setSaving(true);

    try {
      if (modal.service) {
        await updateService(modal.service.id, payload);
      } else {
        await createService(payload);
      }

      setModal({ open: false, service: null });
      setToast({
        type: 'success',
        message: modal.service ? 'Jasa berhasil diperbarui.' : 'Jasa berhasil ditambahkan.'
      });
      await loadServices();
    } catch (requestError) {
      setToast({
        type: 'error',
        message: requestError.message || 'Jasa gagal disimpan.'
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
      await deleteService(deleteTarget.id);
      setDeleteTarget(null);
      setToast({ type: 'success', message: 'Jasa berhasil dihapus.' });
      await loadServices();
    } catch (requestError) {
      setToast({
        type: 'error',
        message: requestError.message || 'Jasa gagal dihapus.'
      });
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <Toast
        message={toast?.message}
        type={toast?.type}
        onClose={closeToast}
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Jasa IT</h1>
          <p className="mt-2 text-sm text-slate-600">
            Temukan jasa dari mahasiswa IT atau kelola jasa Anda.
          </p>
        </div>
        {isAuthenticated && user.role === 'penyedia' && (
          <Button onClick={openCreateModal}>Tambah jasa</Button>
        )}
      </div>

      <Card className="space-y-4">
        <SearchBar
          value={search}
          onChange={handleSearch}
          placeholder="Cari judul jasa..."
        />
        <form onSubmit={applyFilters} className="grid gap-4 md:grid-cols-4">
          <Input
            label="Kategori"
            name="kategori"
            value={filters.kategori}
            onChange={handleFilterChange}
            placeholder="Semua kategori"
          />
          <Input
            label="Harga minimum"
            name="harga_min"
            type="number"
            min="0"
            value={filters.harga_min}
            onChange={handleFilterChange}
            placeholder="Rp 0"
          />
          <Input
            label="Harga maksimum"
            name="harga_max"
            type="number"
            min="0"
            value={filters.harga_max}
            onChange={handleFilterChange}
            placeholder="Maksimal"
          />
          <div className="flex items-end gap-2">
            <Button type="submit">Terapkan</Button>
            <Button variant="ghost" onClick={resetFilters}>Reset</Button>
          </div>
        </form>
      </Card>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700" role="alert">
          <p>{error}</p>
          <Button variant="ghost" className="mt-2 px-0" onClick={loadServices}>Coba lagi</Button>
        </div>
      )}

      {loading && <p className="text-sm text-slate-500" role="status">Memuat jasa...</p>}

      {!loading && !error && services.length === 0 && (
        <Card className="text-center">
          <h2 className="font-semibold text-slate-900">Belum ada jasa</h2>
          <p className="mt-2 text-sm text-slate-600">
            Coba ubah kata pencarian atau filter, atau tambahkan jasa baru.
          </p>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {services.map((service) => (
          <ServiceCard
            key={service.id}
            service={service}
            canManage={isAuthenticated
              && user.role === 'penyedia'
              && Number(service.penyedia_id) === Number(user.id)}
            onEdit={openEditModal}
            onDelete={setDeleteTarget}
            onDetail={(service) => setDetailServiceId(service.id)}
          />
        ))}
      </div>

      <Pagination
        page={pagination.page || page}
        totalPages={pagination.totalPages}
        onPageChange={handlePageChange}
        disabled={loading}
      />

      <ServiceFormModal
        open={modal.open}
        service={modal.service}
        onClose={() => setModal({ open: false, service: null })}
        onSave={handleSave}
        saving={saving}
      />

      <ServiceDetailModal
        serviceId={detailServiceId}
        onClose={closeDetail}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus jasa"
        message={`Yakin ingin menghapus "${deleteTarget?.judul || ''}"? Data yang sudah memiliki order tidak dapat dihapus.`}
        onClose={() => {
          if (!deleting) setDeleteTarget(null);
        }}
        onConfirm={handleDelete}
        loading={deleting}
      />
    </div>
  );
}
