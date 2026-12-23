import { useEffect, useState } from 'react';
import { getPortfolios } from '../api/portfolios';
import { getService } from '../api/services';
import { Button, Modal } from './ui';
import { formatRupiah } from '../utils/format';

export default function ServiceDetailModal({ serviceId, onClose }) {
  const [service, setService] = useState(null);
  const [portfolios, setPortfolios] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!serviceId) return undefined;
    let active = true;
    setLoading(true);
    setError('');
    setService(null);
    setPortfolios([]);

    Promise.all([
      getService(serviceId),
      getPortfolios({ page: 1, limit: 100 })
    ])
      .then(([serviceData, portfolioData]) => {
        if (!active) return;
        const nextService = serviceData.data || serviceData;
        setService(nextService);
        setPortfolios(
          (Array.isArray(portfolioData.data) ? portfolioData.data : [])
            .filter((portfolio) => Number(portfolio.penyedia_id) === Number(nextService.penyedia_id))
        );
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || 'Detail jasa gagal dimuat.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [serviceId]);

  return (
    <Modal open={Boolean(serviceId)} onClose={onClose} title="Detail jasa">
      {loading && <p role="status">Memuat detail...</p>}
      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">
          {error}
        </div>
      )}
      {!loading && !error && service && (
        <div className="space-y-5">
          <div>
            <p className="text-sm font-semibold text-indigo-600">{service.kategori}</p>
            <h3 className="mt-1 text-xl font-bold text-slate-900">{service.judul}</h3>
            <p className="mt-3 text-sm leading-6 text-slate-600">{service.deskripsi}</p>
          </div>
          <div className="grid gap-3 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-2">
            <div>
              <p className="text-slate-500">Harga</p>
              <p className="mt-1 font-bold text-indigo-700">{formatRupiah(service.harga)}</p>
            </div>
            <div>
              <p className="text-slate-500">Estimasi</p>
              <p className="mt-1 font-semibold text-slate-700">{service.lama_hari} hari</p>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-slate-900">Portofolio penyedia</h4>
            {portfolios.length === 0 ? (
              <p className="mt-2 text-sm text-slate-500">Belum ada portofolio untuk penyedia ini.</p>
            ) : (
              <div className="mt-3 space-y-3">
                {portfolios.map((portfolio) => (
                  <div key={portfolio.id} className="rounded-xl border border-slate-200 p-4">
                    <h5 className="font-semibold text-slate-900">{portfolio.judul}</h5>
                    <p className="mt-1 text-sm leading-6 text-slate-600">{portfolio.deskripsi}</p>
                    <a
                      href={portfolio.tautan}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 inline-flex text-sm font-semibold text-indigo-700 hover:underline"
                    >
                      Buka proyek
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end">
            <Button variant="secondary" onClick={onClose}>Tutup</Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
