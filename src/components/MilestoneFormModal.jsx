import { useEffect, useState } from 'react';
import { Button, Input, Modal } from './ui';

const emptyForm = {
  order_id: '',
  judul: '',
  deskripsi: '',
  tenggat: ''
};

function toDateTimeLocal(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}

export default function MilestoneFormModal({
  open,
  milestone,
  orders,
  loadingOrders,
  onClose,
  onSave,
  saving
}) {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (!open) return;

    setForm(milestone ? {
      order_id: String(milestone.order_id || ''),
      judul: milestone.judul || '',
      deskripsi: milestone.deskripsi || '',
      tenggat: toDateTimeLocal(milestone.tenggat)
    } : { ...emptyForm });
    setErrors({});
    setSubmitError('');
  }, [open, milestone]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
    setSubmitError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    const deadline = new Date(form.tenggat);

    if (!milestone && !form.order_id) nextErrors.order_id = 'Pilih pesanan.';
    if (!form.judul.trim()) nextErrors.judul = 'Judul wajib diisi.';
    if (!form.deskripsi.trim()) nextErrors.deskripsi = 'Deskripsi wajib diisi.';
    if (!form.tenggat || Number.isNaN(deadline.getTime())) {
      nextErrors.tenggat = 'Tenggat wajib diisi dengan tanggal yang valid.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitError('');

    try {
      await onSave({
        ...(milestone ? {} : { order_id: Number(form.order_id) }),
        judul: form.judul.trim(),
        deskripsi: form.deskripsi.trim(),
        tenggat: deadline.toISOString()
      });
    } catch (error) {
      setSubmitError(error.message || 'Data milestone gagal disimpan.');
    }
  }

  return (
    <Modal
      open={open}
      onClose={saving ? () => {} : onClose}
      title={milestone ? 'Ubah milestone' : 'Tambah milestone'}
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {submitError && (
          <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">
            {submitError}
          </div>
        )}

        {!milestone && (
          <div>
            <label htmlFor="milestone-order" className="label">Pesanan</label>
            <select
              id="milestone-order"
              name="order_id"
              className={`input ${errors.order_id ? 'border-red-500' : ''}`}
              value={form.order_id}
              onChange={handleChange}
              disabled={loadingOrders}
              aria-invalid={errors.order_id ? true : undefined}
            >
              <option value="">
                {loadingOrders ? 'Memuat pesanan...' : 'Pilih pesanan'}
              </option>
              {orders.map((order) => (
                <option key={order.id} value={order.id}>
                  #{order.id} — {order.service?.judul || 'Pesanan'} ({order.status})
                </option>
              ))}
            </select>
            {errors.order_id && <p className="mt-1 text-xs text-red-600">{errors.order_id}</p>}
            {!loadingOrders && orders.length === 0 && (
              <p className="mt-1 text-xs text-slate-500">Belum ada pesanan yang dapat dikelola.</p>
            )}
          </div>
        )}

        <Input
          label="Judul"
          name="judul"
          value={form.judul}
          onChange={handleChange}
          error={errors.judul}
          placeholder="Contoh: Desain halaman utama"
          required
        />
        <Input
          label="Deskripsi"
          name="deskripsi"
          as="textarea"
          rows={4}
          value={form.deskripsi}
          onChange={handleChange}
          error={errors.deskripsi}
          placeholder="Jelaskan hasil milestone"
          required
        />
        <Input
          label="Tenggat"
          name="tenggat"
          type="datetime-local"
          value={form.tenggat}
          onChange={handleChange}
          error={errors.tenggat}
          required
        />

        <div className="flex justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={onClose} disabled={saving}>Batal</Button>
          <Button type="submit" loading={saving} disabled={!milestone && !loadingOrders && orders.length === 0}>
            {milestone ? 'Simpan perubahan' : 'Tambah milestone'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
