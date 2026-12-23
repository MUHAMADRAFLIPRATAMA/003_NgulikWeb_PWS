import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import PortfolioCard from '../PortfolioCard';
import PortfolioFormModal from '../PortfolioFormModal';

function fillValidForm() {
  fireEvent.change(screen.getByLabelText('Judul'), {
    target: { value: 'Aplikasi inventaris' }
  });
  fireEvent.change(screen.getByLabelText('Deskripsi'), {
    target: { value: 'Aplikasi manajemen barang.' }
  });
  fireEvent.change(screen.getByLabelText('Tautan'), {
    target: { value: 'https://github.com/contoh/aplikasi' }
  });
}

describe('Fitur portofolio', () => {
  it('menolak form kosong dan tautan tidak valid', () => {
    const onSave = vi.fn();
    render(
      <PortfolioFormModal
        open
        portfolio={null}
        onClose={vi.fn()}
        onSave={onSave}
        saving={false}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Tambah portofolio' }));
    expect(screen.getByText('Judul wajib diisi.')).toBeInTheDocument();
    expect(screen.getByText('Deskripsi wajib diisi.')).toBeInTheDocument();
    expect(screen.getByText('Tautan wajib diisi.')).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();

    fillValidForm();
    fireEvent.change(screen.getByLabelText('Tautan'), {
      target: { value: 'bukan-url' }
    });
    fireEvent.click(screen.getByRole('button', { name: 'Tambah portofolio' }));
    expect(screen.getByText('Format tautan tidak valid. Contoh: https://github.com/...')).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });

  it('mengirim field sesuai API ketika form valid', async () => {
    const onSave = vi.fn().mockResolvedValue({});
    render(
      <PortfolioFormModal
        open
        portfolio={null}
        onClose={vi.fn()}
        onSave={onSave}
        saving={false}
      />
    );

    fillValidForm();
    fireEvent.click(screen.getByRole('button', { name: 'Tambah portofolio' }));

    await waitFor(() => {
      expect(onSave).toHaveBeenCalledWith({
        judul: 'Aplikasi inventaris',
        deskripsi: 'Aplikasi manajemen barang.',
        tautan: 'https://github.com/contoh/aplikasi'
      });
    });
  });

  it('hanya menampilkan aksi kelola untuk pemilik', () => {
    const onEdit = vi.fn();
    const onDelete = vi.fn();
    const onDetail = vi.fn();
    const portfolio = {
      id: 1,
      penyedia_id: 7,
      judul: 'Website sekolah',
      deskripsi: 'Website profil sekolah.',
      tautan: 'https://example.com'
    };

    render(
      <PortfolioCard
        portfolio={portfolio}
        canManage
        onEdit={onEdit}
        onDelete={onDelete}
        onDetail={onDetail}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Lihat detail' }));
    fireEvent.click(screen.getByRole('button', { name: 'Ubah' }));
    fireEvent.click(screen.getByRole('button', { name: 'Hapus' }));
    expect(onDetail).toHaveBeenCalledWith(portfolio);
    expect(onEdit).toHaveBeenCalledWith(portfolio);
    expect(onDelete).toHaveBeenCalledWith(portfolio);
  });
});
