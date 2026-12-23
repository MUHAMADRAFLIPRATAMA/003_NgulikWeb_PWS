import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  Badge,
  Button,
  ConfirmDialog,
  Input,
  Modal,
  Pagination,
  SearchBar
} from '../index';

afterEach(() => {
  vi.useRealTimers();
  vi.clearAllMocks();
});

describe('Komponen UI bersama', () => {
  it('Button menjalankan klik dan menonaktifkan saat loading', () => {
    const onClick = vi.fn();
    render(
      <>
        <Button onClick={onClick}>Simpan</Button>
        <Button loading>Simpan</Button>
      </>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Simpan' }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Memproses...' })).toBeDisabled();
  });

  it('Input menautkan label dan menampilkan error', () => {
    const onChange = vi.fn();
    render(
      <Input
        label="Judul"
        error="Judul wajib diisi."
        value=""
        onChange={onChange}
      />
    );

    const input = screen.getByLabelText('Judul');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText('Judul wajib diisi.')).toBeInTheDocument();

    fireEvent.change(input, { target: { value: 'Website' } });
    expect(onChange).toHaveBeenCalled();
  });

  it('Modal terbuka saat open dan menutup dengan Escape', () => {
    const onClose = vi.fn();
    const { rerender } = render(
      <Modal open={false} onClose={onClose} title="Tambah jasa">
        <p>Konten modal</p>
      </Modal>
    );

    expect(screen.queryByText('Konten modal')).not.toBeInTheDocument();

    rerender(
      <Modal open onClose={onClose} title="Tambah jasa">
        <p>Konten modal</p>
      </Modal>
    );

    expect(screen.getByText('Konten modal')).toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalled();
  });

  it('ConfirmDialog memanggil aksi batal dan hapus', () => {
    const onClose = vi.fn();
    const onConfirm = vi.fn();
    render(
      <ConfirmDialog
        open
        message="Yakin ingin menghapus?"
        onClose={onClose}
        onConfirm={onConfirm}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Batal' }));
    fireEvent.click(screen.getByRole('button', { name: 'Hapus' }));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('Badge menampilkan status dan Pagination mengubah halaman', () => {
    const onPageChange = vi.fn();
    const { rerender } = render(
      <>
        <Badge>selesai</Badge>
        <Pagination page={2} totalPages={3} onPageChange={onPageChange} />
      </>
    );

    expect(screen.getByText('selesai')).toHaveClass('bg-emerald-100');
    fireEvent.click(screen.getByRole('button', { name: 'Sebelumnya' }));
    expect(onPageChange).toHaveBeenLastCalledWith(1);
    fireEvent.click(screen.getByRole('button', { name: 'Berikutnya' }));
    expect(onPageChange).toHaveBeenLastCalledWith(3);

    rerender(<Pagination page={1} totalPages={1} onPageChange={onPageChange} />);
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  });

  it('SearchBar tidak memanggil onChange saat mount dan memakai debounce', () => {
    vi.useFakeTimers();
    const onChange = vi.fn();
    render(<SearchBar value="" onChange={onChange} debounce={400} />);

    expect(onChange).not.toHaveBeenCalled();
    fireEvent.change(screen.getByRole('searchbox'), {
      target: { value: 'website' }
    });

    act(() => {
      vi.advanceTimersByTime(399);
    });
    expect(onChange).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(onChange).toHaveBeenCalledWith('website');
  });
});
