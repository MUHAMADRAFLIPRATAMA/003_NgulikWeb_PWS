import { useEffect, useState } from 'react';
import { Button, Input, Modal } from './ui';

const emptyForm = {
  judul: '',
  deskripsi: '',
  tautan: ''
};

function validate(form) {
  const errors = {};

  if (!form.judul.trim()) errors.judul = 'Judul wajib diisi.';
  if (!form.deskripsi.trim()) errors.deskripsi = 'Deskripsi wajib diisi.';
  if (!form.tautan.trim()) {
    errors.tautan = 'Tautan wajib diisi.';
  } else {
    try {
      const url = new URL(form.tautan.trim());
      if (!['http:', 'https:'].includes(url.protocol)) {
        errors.tautan = 'Tautan harus menggunakan HTTP atau HTTPS.';
      }
    } catch {
      errors.tautan = 'Format tautan tidak valid. Contoh: https://github.com/...';
    }
  }

  return errors;
}

export default function PortfolioFormModal({ open, portfolio, onClose, onSave, saving }) {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (!open) return;

    setForm(portfolio ? {
      judul: portfolio.judul || '',
      deskripsi: portfolio.deskripsi || '',
      tautan: portfolio.tautan || ''
    } : { ...emptyForm });
    setErrors({});
    setSubmitError('');
  }, [open, portfolio]);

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
        deskripsi: form.deskripsi.trim(),
        tautan: form.tautan.trim()
      });
    } catch (error) {
      setSubmitError(error.message || 'Data portofolio gagal disimpan.');
    }
  }

  return (
    <Modal
      open={open}
      onClose={saving ? () => {} : onClose}
      title={portfolio ? 'Ubah portofolio' : 'Tambah portofolio'}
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
          placeholder="Contoh: Aplikasi inventaris"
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
          placeholder="Jelaskan proyek atau karya Anda"
          required
        />
        <Input
          label="Tautan"
          name="tautan"
          type="url"
          value={form.tautan}
          onChange={handleChange}
          error={errors.tautan}
          hint="Gunakan URL lengkap dengan https://"
          placeholder="https://github.com/username/proyek"
          required
        />

        <div className="flex justify-end gap-3 pt-2">
          <Button variant="secondary" onClick={onClose} disabled={saving}>Batal</Button>
          <Button type="submit" loading={saving}>
            {portfolio ? 'Simpan perubahan' : 'Tambah portofolio'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
