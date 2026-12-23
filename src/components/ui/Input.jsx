import { useId } from 'react';

export default function Input({
  label,
  error,
  hint,
  as: Component = 'input',
  id,
  className = '',
  ...props
}) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const errorId = `${inputId}-error`;
  const hintId = `${inputId}-hint`;

  return (
    <div>
      {label && <label htmlFor={inputId} className="label">{label}</label>}
      <Component
        id={inputId}
        className={`input ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-100' : ''} ${className}`}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : hint ? hintId : undefined}
        {...props}
      />
      {error && <p id={errorId} className="mt-1.5 text-xs text-red-600 font-medium">{error}</p>}
      {!error && hint && <p id={hintId} className="mt-1.5 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}
