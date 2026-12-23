import { useEffect, useRef, useState } from 'react';

export default function SearchBar({
  value,
  onChange,
  placeholder = 'Cari...',
  debounce = 400
}) {
  const [localValue, setLocalValue] = useState(value);
  const onChangeRef = useRef(onChange);
  const isFirstRender = useRef(true);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return undefined;
    }

    const timer = setTimeout(() => {
      onChangeRef.current(localValue);
    }, debounce);

    return () => clearTimeout(timer);
  }, [localValue, debounce]);

  return (
    <div className="relative w-full">
      <input
        type="search"
        className="input pr-10"
        value={localValue}
        onChange={(event) => setLocalValue(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
      />
      {localValue && (
        <button
          type="button"
          onClick={() => setLocalValue('')}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
          aria-label="Hapus pencarian"
        >
          ×
        </button>
      )}
    </div>
  );
}
