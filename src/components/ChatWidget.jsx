import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { sendChatMessage } from '../api/chat';
import { formatRupiah } from '../utils/format';

const WELCOME_MESSAGE = {
  id: 'welcome',
  role: 'assistant',
  text: 'Halo! Saya asisten Ngulik. Ceritakan jasa IT yang Anda butuhkan, misalnya “website untuk toko online”.'
};

const SUGGESTIONS = [
  'Website toko online',
  'Aplikasi mobile',
  'Desain logo'
];

function normalizeServices(services) {
  if (!Array.isArray(services)) return [];

  return services
    .filter((service) => (
      service
      && Number.isInteger(Number(service.id))
      && Number(service.id) > 0
      && typeof service.judul === 'string'
    ))
    .slice(0, 5);
}

function ChatIcon({ open }) {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      {open ? (
        <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
      ) : (
        <path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z" strokeLinecap="round" strokeLinejoin="round" />
      )}
    </svg>
  );
}

export default function ChatWidget() {
  const inputId = useId();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef(null);
  const messagesEndRef = useRef(null);
  const messageCounter = useRef(0);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView?.({ block: 'nearest' });
  }, [messages, sending]);

  function nextMessageId(role) {
    messageCounter.current += 1;
    return `${role}-${messageCounter.current}`;
  }

  async function sendMessage(value) {
    const message = value.trim();
    if (!message || sending) return;

    setMessages((current) => [
      ...current,
      { id: nextMessageId('user'), role: 'user', text: message }
    ]);
    setInput('');
    setError('');
    setSending(true);

    try {
      const data = await sendChatMessage(message);
      if (typeof data?.reply !== 'string' || !data.reply.trim()) {
        throw new Error('Respons asisten tidak valid. Silakan coba lagi.');
      }

      setMessages((current) => [
        ...current,
        {
          id: nextMessageId('assistant'),
          role: 'assistant',
          text: data.reply,
          services: normalizeServices(data.services)
        }
      ]);
    } catch (requestError) {
      setError(requestError?.message || 'Asisten belum dapat dihubungi. Silakan coba lagi.');
    } finally {
      setSending(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    sendMessage(input);
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      sendMessage(input);
    }
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end sm:bottom-6 sm:right-6">
      {open && (
        <section
          id="asisten-ngulik"
          role="dialog"
          aria-label="Asisten Ngulik"
          className="mb-3 flex h-[32rem] max-h-[calc(100vh-7rem)] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        >
          <div className="flex items-start justify-between gap-3 border-b border-slate-200 bg-white p-4">
            <div>
              <h2 className="font-bold text-slate-900">Asisten Ngulik</h2>
              <p className="mt-1 text-xs text-slate-500">Cari jasa IT sesuai kebutuhan Anda</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
              aria-label="Tutup asisten"
            >
              <ChatIcon open />
            </button>
          </div>

          <div
            className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4"
            role="log"
            aria-live="polite"
            aria-label="Percakapan asisten"
          >
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm leading-6 ${
                    message.role === 'user'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{message.text}</p>
                  {message.services?.length > 0 && (
                    <div className="mt-3 space-y-2 border-t border-slate-200 pt-3">
                      {message.services.map((service) => (
                        <Link
                          key={service.id}
                          to={`/jasa?service=${encodeURIComponent(service.id)}`}
                          onClick={() => setOpen(false)}
                          className="block rounded-lg border border-slate-200 bg-white p-3 text-slate-700 transition-colors hover:border-indigo-300 hover:bg-indigo-50"
                        >
                          <span className="block font-semibold text-slate-900">{service.judul}</span>
                          <span className="mt-1 block text-xs text-slate-500">{service.kategori}</span>
                          {service.harga !== undefined && service.harga !== null && (
                            <span className="mt-1 block text-xs font-semibold text-indigo-700">
                              {formatRupiah(service.harga)}
                            </span>
                          )}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {sending && (
              <p className="text-sm text-slate-500" role="status">
                Asisten sedang mencari jasa...
              </p>
            )}
            <div ref={messagesEndRef} />
          </div>

          {messages.length === 1 && !sending && (
            <div className="flex flex-wrap gap-2 px-4 pb-3">
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => sendMessage(suggestion)}
                  className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 transition-colors hover:bg-indigo-100"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          )}

          {error && (
            <p className="mx-4 mb-2 rounded-lg bg-red-50 p-2 text-xs text-red-700" role="alert">
              {error}
            </p>
          )}

          <form onSubmit={handleSubmit} className="border-t border-slate-200 p-3">
            <label htmlFor={inputId} className="sr-only">Pesan untuk asisten</label>
            <div className="flex items-end gap-2">
              <textarea
                id={inputId}
                ref={inputRef}
                rows={2}
                maxLength={2000}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Contoh: saya butuh website toko online"
                className="max-h-24 min-h-[2.5rem] flex-1 resize-none rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                className="btn-primary px-3"
              >
                {sending ? 'Mengirim...' : 'Kirim'}
              </button>
            </div>
            <p className="mt-1 text-xs text-slate-400">Enter untuk kirim, Shift+Enter untuk baris baru.</p>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-lg transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2"
        aria-label={open ? 'Tutup asisten Ngulik' : 'Buka asisten Ngulik'}
        aria-expanded={open}
        aria-controls="asisten-ngulik"
      >
        <ChatIcon open={open} />
        <span>{open ? 'Tutup' : 'Asisten'}</span>
      </button>
    </div>
  );
}
