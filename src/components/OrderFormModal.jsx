import { useEffect, useState } from 'react';
import { Button, Input, Modal } from './ui';
import { formatRupiah } from '../utils/format';

const emptyForm = { service_id: '', catatan: '' };

export default function OrderFormModal({
  open,
  order,
  services,
  loadingServices,
  onClose,
  onSave,
  saving
}) {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (!open) return;

    setForm(order ? {
      service_id: String(order.service_id || ''),
      catatan: order.catatan || ''
    } : { ...emptyForm });
    setErrors({});
    setSubmitError('');
  }, [open, order]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
    setSubmitError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};

    if (!order && !form.service_id) {
      nextErrors.service_id = 'Pilih jasa yang ingin dipesan.';
    }
    if (form.catatan.length > 2000) {
      nextErrors.catatan = 'Catatan maksimal 2000 karakter.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitError('');

    try {
      await onSave(order ? {
        catatan: form.catatan.trim()
      } : {
        service_id: Number(form.service_id),
        catatan: form.catatan.trim()
      });
    } catch (error) {
      setSubmitError(error.message || 'Data pesanan gagal disimpan.');
    }
  }

  return (
    <Modal
      open={open}
      onClose={saving ? () => {} : onClose}
      title={order ? 'Ubah catatan pesanan' : 'Buat pesanan'}
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {submitError && (
          <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">
            {submitError}
          </div>
        )}

        {!order && (
          <div>
            <label htmlFor="order-service" className="label">Jasa</label>
            <select
              id="order-service"
              name="service_id"
              className={`input ${errors.service_id ? 'border-red-500' : ''}`}
              value={form.service_id}
              onChange={handleChange}
              disabled={loadingServices}
              aria-invalid={errors.service_id ? true : undefined}
            >
              <option value="">
                {loadingServices ? 'Memuat jasa...' : 'Pilih jasa'}
              </option>
              {services.map((service) => (
                <option key={service.id} value={service.id}>
                  {service.judul} — {formatRupiah(service.harga)}
                </option>
              ))}
            </select>
            {errors.service_id && <p className="mt-1 text-xs text-red-600">{errors.service_id}</p>}
            {!loadingServices && services.length === 0 && (
              <p className="mt-1 text-xs text-slate-500">Belum ada jasa yang tersedia.</p>
            )}
          </div>
        )}

        <Input
          label="Catatan"
          name="catatan"
          as="textarea"
          rows={4}
          value={form.catatan}
          onChange={handleChange}
          error={errors.catatan}
          hint="Opsional, maksimal 2000 karakter"
          placeholder="Ceritakan kebutuhan Anda"
        />

        <div className="flex justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={onClose} disabled={saving}>Batal</Button>
          <Button type="submit" loading={saving} disabled={!order && !loadingServices && services.length === 0}>
            {order ? 'Simpan perubahan' : 'Buat pesanan'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
