import { useEffect, useState } from 'react';
import { Button, Input, Modal } from './ui';

const emptyForm = {
  judul: '',
  kategori: '',
  deskripsi: '',
  harga: '',
  lama_hari: ''
};

function validate(form) {
  const errors = {};

  if (!form.judul.trim()) errors.judul = 'Judul wajib diisi.';
  if (!form.kategori.trim()) errors.kategori = 'Kategori wajib diisi.';
  if (!form.deskripsi.trim()) errors.deskripsi = 'Deskripsi wajib diisi.';

  if (form.harga === '') {
    errors.harga = 'Harga wajib diisi.';
  } else if (!Number.isFinite(Number(form.harga)) || Number(form.harga) < 0) {
    errors.harga = 'Harga harus berupa angka positif atau nol.';
  }

  if (form.lama_hari === '') {
    errors.lama_hari = 'Lama hari wajib diisi.';
  } else if (!Number.isInteger(Number(form.lama_hari)) || Number(form.lama_hari) < 1) {
    errors.lama_hari = 'Lama hari harus berupa bilangan bulat minimal 1.';
  }

  return errors;
}

export default function ServiceFormModal({ open, service, onClose, onSave, saving }) {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (!open) return;

    setForm(service ? {
      judul: service.judul || '',
      kategori: service.kategori || '',
      deskripsi: service.deskripsi || '',
      harga: String(service.harga ?? ''),
      lama_hari: String(service.lama_hari ?? '')
    } : { ...emptyForm });
    setErrors({});
    setSubmitError('');
  }, [open, service]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
    setSubmitError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validate(form);

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitError('');

    try {
      await onSave({
        judul: form.judul.trim(),
        kategori: form.kategori.trim(),
        deskripsi: form.deskripsi.trim(),
        harga: Number(form.harga),
        lama_hari: Number(form.lama_hari)
      });
    } catch (error) {
      setSubmitError(error.message || 'Data jasa gagal disimpan.');
    }
  }

  return (
    <Modal
      open={open}
      onClose={saving ? () => {} : onClose}
      title={service ? 'Ubah jasa' : 'Tambah jasa'}
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {submitError && (
          <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">
            {submitError}
          </div>
        )}

        <Input
          label="Judul"
          name="judul"
          value={form.judul}
          onChange={handleChange}
          error={errors.judul}
          placeholder="Contoh: Pengembangan website"
          required
        />
        <Input
          label="Kategori"
          name="kategori"
          value={form.kategori}
          onChange={handleChange}
          error={errors.kategori}
          placeholder="Contoh: Web Development"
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
          placeholder="Jelaskan jasa yang Anda tawarkan"
          required
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Harga (Rp)"
            name="harga"
            type="number"
            min="0"
            step="1"
            value={form.harga}
            onChange={handleChange}
            error={errors.harga}
            placeholder="1500000"
            required
          />
          <Input
            label="Lama pengerjaan (hari)"
            name="lama_hari"
            type="number"
            min="1"
            step="1"
            value={form.lama_hari}
            onChange={handleChange}
            error={errors.lama_hari}
            placeholder="7"
            required
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={onClose} disabled={saving}>Batal</Button>
          <Button type="submit" loading={saving}>
            {service ? 'Simpan perubahan' : 'Tambah jasa'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
