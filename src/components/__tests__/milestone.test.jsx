import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import MilestoneFormModal from '../MilestoneFormModal';

const orders = [
  { id: 8, status: 'dikerjakan', service: { judul: 'Website sekolah' } }
];

describe('Form milestone', () => {
  it('mewajibkan isi milestone', () => {
    const onSave = vi.fn();
    render(
      <MilestoneFormModal
        open
        milestone={null}
        orders={orders}
        loadingOrders={false}
        onClose={vi.fn()}
        onSave={onSave}
        saving={false}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Tambah milestone' }));
    expect(screen.getByText('Pilih pesanan.')).toBeInTheDocument();
    expect(screen.getByText('Judul wajib diisi.')).toBeInTheDocument();
    expect(screen.getByText('Deskripsi wajib diisi.')).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });

  it('mengirim tenggat dalam format ISO', async () => {
    const onSave = vi.fn().mockResolvedValue({});
    render(
      <MilestoneFormModal
        open
        milestone={null}
        orders={orders}
        loadingOrders={false}
        onClose={vi.fn()}
        onSave={onSave}
        saving={false}
      />
    );

    fireEvent.change(screen.getByLabelText('Pesanan'), { target: { value: '8' } });
    fireEvent.change(screen.getByLabelText('Judul'), { target: { value: 'Desain utama' } });
    fireEvent.change(screen.getByLabelText('Deskripsi'), { target: { value: 'Desain responsif.' } });
    fireEvent.change(screen.getByLabelText('Tenggat'), { target: { value: '2026-12-30T23:59' } });
    fireEvent.click(screen.getByRole('button', { name: 'Tambah milestone' }));

    await waitFor(() => {
      expect(onSave).toHaveBeenCalledWith({
        order_id: 8,
        judul: 'Desain utama',
        deskripsi: 'Desain responsif.',
        tenggat: new Date('2026-12-30T23:59').toISOString()
      });
    });
  });
});
