import { useEffect, useState } from 'react';
import { Button, Input, Modal } from './ui';

const emptyForm = { order_id: '', rating: '5', komentar: '' };

export default function ReviewFormModal({
  open,
  review,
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

    setForm(review ? {
      order_id: String(review.order_id || ''),
      rating: String(review.rating || '5'),
      komentar: review.komentar || ''
    } : { ...emptyForm });
    setErrors({});
    setSubmitError('');
  }, [open, review]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
    setSubmitError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    const rating = Number(form.rating);

    if (!review && !form.order_id) nextErrors.order_id = 'Pilih pesanan yang akan diberi ulasan.';
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      nextErrors.rating = 'Rating harus berupa bilangan 1 sampai 5.';
    }
    if (!form.komentar.trim()) nextErrors.komentar = 'Komentar wajib diisi.';
    if (form.komentar.trim().length > 5000) {
      nextErrors.komentar = 'Komentar maksimal 5000 karakter.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitError('');

    try {
      await onSave({
        ...(review ? {} : { order_id: Number(form.order_id) }),
        rating,
        komentar: form.komentar.trim()
      });
    } catch (error) {
      setSubmitError(error.message || 'Data ulasan gagal disimpan.');
    }
  }

  return (
    <Modal
      open={open}
      onClose={saving ? () => {} : onClose}
      title={review ? 'Ubah ulasan' : 'Tulis ulasan'}
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {submitError && (
          <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">
            {submitError}
          </div>
        )}

        {!review && (
          <div>
            <label htmlFor="review-order" className="label">Pesanan selesai</label>
            <select
              id="review-order"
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
                  #{order.id} — {order.service?.judul || 'Pesanan'}
                </option>
              ))}
            </select>
            {errors.order_id && <p className="mt-1 text-xs text-red-600">{errors.order_id}</p>}
            {!loadingOrders && orders.length === 0 && (
              <p className="mt-1 text-xs text-slate-500">
                Belum ada pesanan selesai yang belum diulas.
              </p>
            )}
          </div>
        )}

        <div>
          <label htmlFor="review-rating" className="label">Rating</label>
          <select
            id="review-rating"
            name="rating"
            className={`input ${errors.rating ? 'border-red-500' : ''}`}
            value={form.rating}
            onChange={handleChange}
            aria-invalid={errors.rating ? true : undefined}
          >
            {[1, 2, 3, 4, 5].map((value) => (
              <option key={value} value={value}>{value} dari 5</option>
            ))}
          </select>
          {errors.rating && <p className="mt-1 text-xs text-red-600">{errors.rating}</p>}
        </div>

        <Input
          label="Komentar"
          name="komentar"
          as="textarea"
          rows={5}
          value={form.komentar}
          onChange={handleChange}
          error={errors.komentar}
          hint="Ceritakan pengalaman Anda, maksimal 5000 karakter"
          placeholder="Bagaimana kualitas pengerjaannya?"
          required
        />

        <div className="flex justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={onClose} disabled={saving}>Batal</Button>
          <Button type="submit" loading={saving} disabled={!review && !loadingOrders && orders.length === 0}>
            {review ? 'Simpan perubahan' : 'Kirim ulasan'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
