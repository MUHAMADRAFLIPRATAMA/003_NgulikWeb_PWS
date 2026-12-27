import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import ServicesPage from '../ServicesPage';
import { AuthProvider } from '../../context/AuthContext';
import { getService, getServices } from '../../api/services';
import { getPortfolios } from '../../api/portfolios';

vi.mock('../../api/services', () => ({
  getServices: vi.fn(),
  getService: vi.fn(),
  createService: vi.fn(),
  updateService: vi.fn(),
  deleteService: vi.fn()
}));

vi.mock('../../api/portfolios', () => ({
  getPortfolios: vi.fn()
}));

function LocationDisplay() {
  const location = useLocation();
  return <div data-testid="location">{location.pathname}{location.search}</div>;
}

describe('Deep link rekomendasi jasa', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.clearAllMocks();
    getServices.mockResolvedValue({
      data: [],
      pagination: { page: 1, limit: 6, total: 0, totalPages: 0 }
    });
    getService.mockResolvedValue({
      data: {
        id: 7,
        penyedia_id: 10,
        judul: 'Website toko online',
        kategori: 'Web',
        deskripsi: 'Pembuatan website responsif.',
        harga: 250000,
        lama_hari: 7
      }
    });
    getPortfolios.mockResolvedValue({ data: [] });
  });

  it('membuka detail dari query service dan menghapus query saat ditutup', async () => {
    render(
      <MemoryRouter initialEntries={['/jasa?service=7']}>
        <AuthProvider>
          <LocationDisplay />
          <ServicesPage />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(await screen.findByRole('dialog', { name: 'Detail jasa' })).toBeInTheDocument();
    expect(await screen.findByText('Website toko online')).toBeInTheDocument();
    expect(getService).toHaveBeenCalledWith(7);
    expect(screen.getByTestId('location')).toHaveTextContent('/jasa?service=7');

    fireEvent.click(screen.getByRole('button', { name: 'Tutup modal' }));

    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: 'Detail jasa' })).not.toBeInTheDocument();
    });
    expect(screen.getByTestId('location')).toHaveTextContent('/jasa');
  });
});
