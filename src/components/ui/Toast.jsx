import { useEffect, useRef } from 'react';

export default function Toast({ message, type = 'success', onClose }) {
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(() => onCloseRef.current?.(), 4000);
    return () => clearTimeout(timer);
  }, [message]);

  if (!message) return null;

  const styles = type === 'error'
    ? 'border-red-200 bg-red-50 text-red-800'
    : 'border-emerald-200 bg-emerald-50 text-emerald-800';

  return (
    <div className={`fixed right-4 top-4 z-[60] flex max-w-sm items-start gap-3 rounded-xl border p-4 shadow-lg ${styles}`} role="status">
      <span className="text-sm">{message}</span>
      <button
        type="button"
        onClick={() => onCloseRef.current?.()}
        className="ml-auto text-lg leading-none"
        aria-label="Tutup notifikasi"
      >
        ×
      </button>
    </div>
  );
}
