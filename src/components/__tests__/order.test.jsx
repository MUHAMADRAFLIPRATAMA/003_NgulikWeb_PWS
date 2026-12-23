import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import OrderFormModal from '../OrderFormModal';

const services = [
  { id: 4, judul: 'Website toko', harga: 1500000 }
];

describe('Form pesanan', () => {
  it('mewajibkan jasa saat membuat pesanan', () => {
    const onSave = vi.fn();
    render(
      <OrderFormModal
        open
        order={null}
        services={services}
        loadingServices={false}
        onClose={vi.fn()}
        onSave={onSave}
        saving={false}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Buat pesanan' }));
    expect(screen.getByText('Pilih jasa yang ingin dipesan.')).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });

  it('mengirim service_id sebagai angka dan catatan', async () => {
    const onSave = vi.fn().mockResolvedValue({});
    render(
      <OrderFormModal
        open
        order={null}
        services={services}
        loadingServices={false}
        onClose={vi.fn()}
        onSave={onSave}
        saving={false}
      />
    );

    fireEvent.change(screen.getByLabelText('Jasa'), { target: { value: '4' } });
    fireEvent.change(screen.getByLabelText('Catatan'), {
      target: { value: 'Butuh website toko online.' }
    });
    fireEvent.click(screen.getByRole('button', { name: 'Buat pesanan' }));

    await waitFor(() => {
      expect(onSave).toHaveBeenCalledWith({
        service_id: 4,
        catatan: 'Butuh website toko online.'
      });
    });
  });
});
