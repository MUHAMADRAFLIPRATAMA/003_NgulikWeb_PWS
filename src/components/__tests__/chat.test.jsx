import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ChatWidget from '../ChatWidget';
import { sendChatMessage } from '../../api/chat';

vi.mock('../../api/chat', () => ({
  sendChatMessage: vi.fn()
}));

function renderWidget() {
  return render(
    <MemoryRouter>
      <ChatWidget />
    </MemoryRouter>
  );
}

function openWidget() {
  fireEvent.click(screen.getByRole('button', { name: 'Buka asisten Ngulik' }));
}

function sendMessage(message) {
  fireEvent.change(screen.getByLabelText('Pesan untuk asisten'), {
    target: { value: message }
  });
  fireEvent.click(screen.getByRole('button', { name: 'Kirim' }));
}

describe('Widget asisten mencari jasa', () => {
  beforeEach(() => {
    sendChatMessage.mockReset();
  });

  it('mengirim pesan dan menampilkan rekomendasi dengan tautan detail', async () => {
    sendChatMessage.mockResolvedValue({
      reply: 'Saya rekomendasikan Website toko online.',
      services: [{
        id: 7,
        judul: 'Website toko online',
        kategori: 'Web',
        harga: 250000,
        lama_hari: 7
      }]
    });
    renderWidget();
    openWidget();

    expect(screen.getByRole('dialog', { name: 'Asisten Ngulik' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Kirim' })).toBeDisabled();
    sendMessage('Saya butuh website untuk toko online');

    await waitFor(() => {
      expect(sendChatMessage).toHaveBeenCalledWith('Saya butuh website untuk toko online');
    });
    expect(await screen.findByText('Saya rekomendasikan Website toko online.')).toBeInTheDocument();

    const detailLink = screen.getByRole('link', { name: /Website toko online/ });
    expect(detailLink).toHaveAttribute('href', '/jasa?service=7');
    fireEvent.click(detailLink);
    expect(screen.queryByRole('dialog', { name: 'Asisten Ngulik' })).not.toBeInTheDocument();
  });

  it('menampilkan error ketika asisten tidak dapat dihubungi', async () => {
    sendChatMessage.mockRejectedValue(new Error('Asisten AI sedang tidak dapat dihubungi.'));
    renderWidget();
    openWidget();
    sendMessage('Website');

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Asisten AI sedang tidak dapat dihubungi.'
    );
  });

  it('mengirim saran pertanyaan tanpa perlu mengetik ulang', async () => {
    sendChatMessage.mockResolvedValue({ reply: 'Berikut pilihan jasanya.', services: [] });
    renderWidget();
    openWidget();

    fireEvent.click(screen.getByRole('button', { name: 'Aplikasi mobile' }));

    await waitFor(() => {
      expect(sendChatMessage).toHaveBeenCalledWith('Aplikasi mobile');
    });
    expect(await screen.findByText('Berikut pilihan jasanya.')).toBeInTheDocument();
  });
});
