import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import ReviewFormModal from '../ReviewFormModal';

const orders = [
  { id: 3, service: { judul: 'Aplikasi inventaris' } }
];

describe('Form ulasan', () => {
  it('mewajibkan pesanan dan komentar', () => {
    const onSave = vi.fn();
    render(
      <ReviewFormModal
        open
        review={null}
        orders={orders}
        loadingOrders={false}
        onClose={vi.fn()}
        onSave={onSave}
        saving={false}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Kirim ulasan' }));
    expect(screen.getByText('Pilih pesanan yang akan diberi ulasan.')).toBeInTheDocument();
    expect(screen.getByText('Komentar wajib diisi.')).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });

  it('mengirim rating sebagai angka', async () => {
    const onSave = vi.fn().mockResolvedValue({});
    render(
      <ReviewFormModal
        open
        review={null}
        orders={orders}
        loadingOrders={false}
        onClose={vi.fn()}
        onSave={onSave}
        saving={false}
      />
    );

    fireEvent.change(screen.getByLabelText('Pesanan selesai'), { target: { value: '3' } });
    fireEvent.change(screen.getByLabelText('Rating'), { target: { value: '4' } });
    fireEvent.change(screen.getByLabelText('Komentar'), {
      target: { value: 'Pengerjaan rapi dan tepat waktu.' }
    });
    fireEvent.click(screen.getByRole('button', { name: 'Kirim ulasan' }));

    await waitFor(() => {
      expect(onSave).toHaveBeenCalledWith({
        order_id: 3,
        rating: 4,
        komentar: 'Pengerjaan rapi dan tepat waktu.'
      });
    });
  });
});
